"""Phase 8 Governance Hardening service: Model Version Rollback, Data Retention, Sandbox, and Security Posture."""

import hashlib
from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.exceptions import ConflictError, ResourceNotFoundError
from app.modules.andromeda_core.models import KnowledgeRevision
from app.modules.andromeda_core.service import _record_revision
from app.modules.governance.hardening_models import (
    DataRetentionPolicy,
    ModelVersionRecord,
)
from app.modules.governance.models import AuditLog, KnowledgeObject, SystemControlState
from app.modules.governance.permissions import ActorType
from app.modules.governance.sandbox import SandboxResult, execute_in_sandbox
from app.modules.governance.service import ensure_system_control_state, record_audit_event


async def run_governed_sandbox(
    db: AsyncSession,
    *,
    code: str,
    timeout_seconds: float,
    acting_user_id: str,
) -> SandboxResult:
    """Execute validated snippet in isolated sandbox and emit immutable audit log."""
    try:
        res = execute_in_sandbox(code, timeout_seconds=timeout_seconds)
    except ConflictError as exc:
        await record_audit_event(
            db,
            actor_id=acting_user_id,
            actor_type=ActorType.HUMAN,
            action="governance.sandbox.blocked",
            resource_type="sandbox",
            outcome="denied",
            details={"reason": exc.detail},
        )
        raise

    await record_audit_event(
        db,
        actor_id=acting_user_id,
        actor_type=ActorType.HUMAN,
        action="governance.sandbox.executed",
        resource_type="sandbox",
        outcome="success" if res.succeeded else "error",
        details={"exit_code": res.exit_code, "timed_out": res.timed_out},
    )
    return res


async def register_and_activate_model_version(
    db: AsyncSession,
    *,
    provider_name: str,
    model_identifier: str,
    version_tag: str,
    notes: str,
    activate: bool,
    approved_by_user_id: str,
) -> ModelVersionRecord:
    digest = hashlib.sha256(
        f"{provider_name}:{model_identifier}:{version_tag}".encode("utf-8")
    ).hexdigest()

    if activate:
        existing_active = list(
            (
                await db.scalars(
                    select(ModelVersionRecord).where(
                        ModelVersionRecord.is_active.is_(True)
                    )
                )
            ).all()
        )
        for row in existing_active:
            row.is_active = False

    record = ModelVersionRecord(
        provider_name=provider_name,
        model_identifier=model_identifier,
        version_tag=version_tag,
        config_digest=f"sha256:{digest[:16]}",
        is_active=activate,
        approved_by_user_id=approved_by_user_id,
        notes=notes,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)

    await record_audit_event(
        db,
        actor_id=approved_by_user_id,
        actor_type=ActorType.HUMAN,
        action="governance.model.registered",
        resource_type="model_version",
        resource_id=record.id,
        outcome="success",
        details={
            "provider_name": provider_name,
            "version_tag": version_tag,
            "activated": activate,
        },
    )
    return record


async def rollback_model_version(
    db: AsyncSession,
    *,
    target_version_id: str,
    reason: str,
    acting_user_id: str,
) -> ModelVersionRecord:
    target = await db.get(ModelVersionRecord, target_version_id)
    if target is None:
        raise ResourceNotFoundError("Target model version record not found.")

    active_rows = list(
        (
            await db.scalars(
                select(ModelVersionRecord).where(ModelVersionRecord.is_active.is_(True))
            )
        ).all()
    )
    previous_id = active_rows[0].id if active_rows else None
    for row in active_rows:
        row.is_active = False

    target.is_active = True
    target.rolled_back_from_id = previous_id
    await db.commit()
    await db.refresh(target)

    await record_audit_event(
        db,
        actor_id=acting_user_id,
        actor_type=ActorType.HUMAN,
        action="governance.model.rolled_back",
        resource_type="model_version",
        resource_id=target.id,
        outcome="success",
        details={"previous_version_id": previous_id, "reason": reason},
    )
    return target


async def upsert_retention_policy(
    db: AsyncSession,
    *,
    resource_type: str,
    retention_days: int,
    acting_user_id: str,
) -> DataRetentionPolicy:
    if resource_type == "audit_logs" and retention_days < 30:
        raise ConflictError("audit_logs retention cannot be reduced below 30 days.")
    if retention_days < 1:
        raise ConflictError("retention_days must be at least 1.")

    policy = await db.get(DataRetentionPolicy, resource_type)
    if policy is None:
        policy = DataRetentionPolicy(
            resource_type=resource_type,
            retention_days=retention_days,
            updated_by_user_id=acting_user_id,
        )
        db.add(policy)
    else:
        policy.retention_days = retention_days
        policy.updated_by_user_id = acting_user_id

    await db.commit()
    await db.refresh(policy)

    await record_audit_event(
        db,
        actor_id=acting_user_id,
        actor_type=ActorType.HUMAN,
        action="governance.retention.updated",
        resource_type="data_retention_policy",
        resource_id=resource_type,
        outcome="success",
        details={"retention_days": retention_days},
    )
    return policy


async def rollback_knowledge_to_revision(
    db: AsyncSession,
    *,
    knowledge_id: str,
    target_version: int,
    reason: str,
    acting_user_id: str,
) -> KnowledgeObject:
    """Restore a KnowledgeObject to a historical revision by appending a new forward version."""
    ko = await db.get(KnowledgeObject, knowledge_id)
    if ko is None:
        raise ResourceNotFoundError("Knowledge object not found.")

    rev = await db.scalar(
        select(KnowledgeRevision).where(
            KnowledgeRevision.knowledge_object_id == knowledge_id,
            KnowledgeRevision.version == target_version,
        )
    )
    if rev is None:
        raise ResourceNotFoundError(
            f"Revision version {target_version} not found for knowledge object."
        )

    ko.content = rev.content
    ko.evidence_refs = list(rev.evidence_refs or [])
    ko.confidence = rev.confidence
    ko.version += 1
    await _record_revision(
        db,
        ko,
        actor_id=acting_user_id,
        note=f"Rolled back content to version {target_version}: {reason}",
    )
    await db.commit()
    await db.refresh(ko)

    await record_audit_event(
        db,
        actor_id=acting_user_id,
        actor_type=ActorType.HUMAN,
        action="core.knowledge.rolled_back",
        resource_type="knowledge_object",
        resource_id=ko.id,
        outcome="success",
        details={"target_version": target_version, "new_version": ko.version, "reason": reason},
    )
    return ko


async def get_security_posture(db: AsyncSession, *, settings: Settings) -> dict:
    """Aggregate real-time security & monitoring telemetry from AuditLog and Settings."""
    state: SystemControlState = await ensure_system_control_state(db)
    since = datetime.now(timezone.utc) - timedelta(hours=24)

    failed_logins_24h = await db.scalar(
        select(func.count(AuditLog.id)).where(
            AuditLog.action == "auth.login.failed",
            AuditLog.created_at >= since,
        )
    ) or 0
    permission_denials_24h = await db.scalar(
        select(func.count(AuditLog.id)).where(
            AuditLog.action == "governance.permission.denied",
            AuditLog.created_at >= since,
        )
    ) or 0
    sandbox_blocks_24h = await db.scalar(
        select(func.count(AuditLog.id)).where(
            AuditLog.action == "governance.sandbox.blocked",
            AuditLog.created_at >= since,
        )
    ) or 0

    return {
        "environment": settings.app_env,
        "operational_mode": state.operational_mode,
        "field_encryption_configured": bool(settings.data_encryption_key),
        "failed_logins_24h": failed_logins_24h,
        "permission_denials_24h": permission_denials_24h,
        "sandbox_blocks_24h": sandbox_blocks_24h,
        "ai_governance_modification_allowed": False,
        "sandbox_isolation_mode": "ast_whitelist + python -I -S",
    }
