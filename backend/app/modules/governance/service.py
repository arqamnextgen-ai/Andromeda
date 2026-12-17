"""Governance service layer: authentication, RBAC management, approvals, shutdown, and audit logging."""

from datetime import datetime, timezone
from typing import Any

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.exceptions import (
    AuthenticationError,
    ConflictError,
    PermissionDeniedError,
    ResourceNotFoundError,
)
from app.core.security import create_access_token, hash_password, verify_password
from app.modules.governance.models import (
    ApprovalRequest,
    ApprovalStatus,
    AuditLog,
    OperationalMode,
    SystemControlState,
    User,
)
from app.modules.governance.permissions import ActorType, Role


async def ensure_system_control_state(db: AsyncSession) -> SystemControlState:
    """Ensure singleton SystemControlState (id=1) exists."""
    state = await db.get(SystemControlState, 1)
    if state is None:
        state = SystemControlState(
            id=1,
            operational_mode=OperationalMode.NORMAL.value,
            shutdown_reason=None,
        )
        db.add(state)
        await db.commit()
        await db.refresh(state)
    return state


async def record_audit_event(
    db: AsyncSession,
    *,
    actor_id: str | None,
    actor_type: ActorType,
    action: str,
    resource_type: str,
    outcome: str,
    resource_id: str | None = None,
    details: dict[str, Any] | None = None,
    ip_address: str | None = None,
) -> AuditLog:
    """Append an immutable audit log entry."""
    entry = AuditLog(
        actor_id=actor_id,
        actor_type=actor_type.value,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        outcome=outcome,
        details_json=details or {},
        ip_address=ip_address,
    )
    db.add(entry)
    await db.commit()
    await db.refresh(entry)
    return entry


async def register_user(
    db: AsyncSession,
    *,
    email: str,
    username: str,
    full_name: str,
    password: str,
    ip_address: str | None = None,
) -> User:
    """Create a user account. First user bootstraps as governance_admin; all later users default to observer."""
    existing = await db.scalar(
        select(User).where(or_(User.email == email.lower(), User.username == username))
    )
    if existing is not None:
        raise ConflictError("A user with this email or username already exists.")

    user_count = await db.scalar(select(func.count(User.id))) or 0
    assigned_role = Role.GOVERNANCE_ADMIN if user_count == 0 else Role.OBSERVER

    user = User(
        email=email.lower(),
        username=username,
        full_name=full_name,
        hashed_password=hash_password(password),
        role=assigned_role.value,
        is_active=True,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    await record_audit_event(
        db,
        actor_id=user.id,
        actor_type=ActorType.HUMAN,
        action="auth.user.registered",
        resource_type="user",
        resource_id=user.id,
        outcome="success",
        details={
            "username": user.username,
            "assigned_role": assigned_role.value,
            "bootstrap_admin": user_count == 0,
        },
        ip_address=ip_address,
    )
    return user


async def authenticate_user(
    db: AsyncSession,
    *,
    identifier: str,
    password: str,
    settings: Settings,
    ip_address: str | None = None,
) -> tuple[User, str]:
    """Authenticate credentials and mint a JWT access token."""
    normalized = identifier.strip().lower()
    user = await db.scalar(
        select(User).where(or_(User.email == normalized, User.username == identifier.strip()))
    )
    if user is None or not verify_password(password, user.hashed_password):
        await record_audit_event(
            db,
            actor_id=user.id if user else None,
            actor_type=ActorType.HUMAN,
            action="auth.login.failed",
            resource_type="session",
            outcome="denied",
            details={"identifier": identifier.strip()},
            ip_address=ip_address,
        )
        raise AuthenticationError("Invalid username/email or password.")

    if not user.is_active:
        await record_audit_event(
            db,
            actor_id=user.id,
            actor_type=ActorType.HUMAN,
            action="auth.login.inactive",
            resource_type="session",
            outcome="denied",
            ip_address=ip_address,
        )
        raise AuthenticationError("User account is deactivated.")

    token = create_access_token(
        subject=user.id,
        role=user.role,
        actor_type=ActorType.HUMAN.value,
        settings=settings,
    )
    await record_audit_event(
        db,
        actor_id=user.id,
        actor_type=ActorType.HUMAN,
        action="auth.login.success",
        resource_type="session",
        resource_id=user.id,
        outcome="success",
        ip_address=ip_address,
    )
    return user, token


async def update_user_role(
    db: AsyncSession,
    *,
    target_user_id: str,
    new_role: Role,
    is_active: bool | None,
    acting_admin: User,
    ip_address: str | None = None,
) -> User:
    """Update a user's RBAC role while preventing loss of the final active governance_admin."""
    target = await db.get(User, target_user_id)
    if target is None:
        raise ResourceNotFoundError("Target user not found.")

    demoting_admin = target.role == Role.GOVERNANCE_ADMIN.value and (
        new_role != Role.GOVERNANCE_ADMIN or is_active is False
    )
    if demoting_admin:
        active_admins = await db.scalar(
            select(func.count(User.id)).where(
                User.role == Role.GOVERNANCE_ADMIN.value,
                User.is_active.is_(True),
            )
        ) or 0
        if active_admins <= 1:
            raise ConflictError(
                "Cannot demote or deactivate the last active governance_admin."
            )

    previous_role = target.role
    previous_active = target.is_active
    target.role = new_role.value
    if is_active is not None:
        target.is_active = is_active

    await db.commit()
    await db.refresh(target)

    await record_audit_event(
        db,
        actor_id=acting_admin.id,
        actor_type=ActorType.HUMAN,
        action="governance.user.role_updated",
        resource_type="user",
        resource_id=target.id,
        outcome="success",
        details={
            "previous_role": previous_role,
            "new_role": target.role,
            "previous_active": previous_active,
            "new_active": target.is_active,
        },
        ip_address=ip_address,
    )
    return target


async def set_operational_mode(
    db: AsyncSession,
    *,
    mode: OperationalMode,
    reason: str,
    acting_user: User,
    ip_address: str | None = None,
) -> SystemControlState:
    """Transition system operational mode (emergency shutdown or controlled recovery)."""
    state = await ensure_system_control_state(db)
    previous_mode = state.operational_mode
    state.operational_mode = mode.value
    state.shutdown_reason = reason if mode != OperationalMode.NORMAL else None
    state.updated_by_user_id = acting_user.id
    state.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(state)

    action = (
        "governance.shutdown.activated"
        if mode == OperationalMode.EMERGENCY_SHUTDOWN
        else "governance.system.recovered"
    )
    await record_audit_event(
        db,
        actor_id=acting_user.id,
        actor_type=ActorType.HUMAN,
        action=action,
        resource_type="system_control_state",
        resource_id="1",
        outcome="success",
        details={
            "previous_mode": previous_mode,
            "new_mode": mode.value,
            "reason": reason,
        },
        ip_address=ip_address,
    )
    return state


async def create_approval_request(
    db: AsyncSession,
    *,
    request_type: str,
    requested_by_actor_id: str,
    requested_by_origin: str,
    target_resource_type: str,
    target_resource_id: str,
    payload_summary: dict[str, Any],
    ip_address: str | None = None,
) -> ApprovalRequest:
    """Create a pending human approval gate record."""
    approval = ApprovalRequest(
        request_type=request_type,
        requested_by_actor_id=requested_by_actor_id,
        requested_by_origin=requested_by_origin,
        target_resource_type=target_resource_type,
        target_resource_id=target_resource_id,
        payload_summary=payload_summary,
        status=ApprovalStatus.PENDING.value,
    )
    db.add(approval)
    await db.commit()
    await db.refresh(approval)

    await record_audit_event(
        db,
        actor_id=requested_by_actor_id,
        actor_type=ActorType.HUMAN
        if requested_by_origin == "human"
        else ActorType.METAPHOR_AI,
        action="governance.approval.requested",
        resource_type="approval_request",
        resource_id=approval.id,
        outcome="success",
        details={
            "request_type": request_type,
            "target_resource_type": target_resource_type,
            "target_resource_id": target_resource_id,
        },
        ip_address=ip_address,
    )
    return approval


async def resolve_approval_request(
    db: AsyncSession,
    *,
    approval_id: str,
    decision: str,
    review_notes: str,
    reviewer: User,
    ip_address: str | None = None,
) -> ApprovalRequest:
    """Resolve a pending approval request by an authorized human reviewer."""
    approval = await db.get(ApprovalRequest, approval_id)
    if approval is None:
        raise ResourceNotFoundError("Approval request not found.")
    if approval.status != ApprovalStatus.PENDING.value:
        raise ConflictError(
            f"Approval request already resolved with status '{approval.status}'."
        )
    if approval.requested_by_origin != "human":
        # AI-originated proposals are always valid for human review.
        pass
    elif approval.requested_by_actor_id == reviewer.id and reviewer.role != Role.GOVERNANCE_ADMIN.value:
        raise PermissionDeniedError(
            "Non-admin users cannot approve their own approval requests."
        )

    approval.status = decision
    approval.review_notes = review_notes
    approval.reviewed_by_user_id = reviewer.id
    approval.reviewed_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(approval)

    await record_audit_event(
        db,
        actor_id=reviewer.id,
        actor_type=ActorType.HUMAN,
        action=f"governance.approval.{decision}",
        resource_type="approval_request",
        resource_id=approval.id,
        outcome="success",
        details={
            "request_type": approval.request_type,
            "review_notes": review_notes,
        },
        ip_address=ip_address,
    )
    return approval
