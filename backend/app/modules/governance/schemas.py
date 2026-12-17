"""Pydantic v2 request and response schemas for Auth and Governance."""

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.modules.governance.models import (
    ApprovalRequestType,
    ApprovalStatus,
    OperationalMode,
)
from app.modules.governance.permissions import ActorType, Role


class UserCreate(BaseModel):
    """Registration payload. Role cannot be self-assigned by callers."""

    email: EmailStr
    username: str = Field(min_length=3, max_length=64, pattern=r"^[a-zA-Z0-9_-]+$")
    full_name: str = Field(min_length=2, max_length=120)
    password: str = Field(min_length=10, max_length=128)


class UserRead(BaseModel):
    """Public user representation (never exposes hashed_password)."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    email: EmailStr
    username: str
    full_name: str
    role: Role
    is_active: bool
    created_at: datetime


class UserWithPermissions(UserRead):
    """Authenticated user profile with effective RBAC permissions."""

    actor_type: ActorType = ActorType.HUMAN
    permissions: list[str]


class UserRoleUpdate(BaseModel):
    """Admin-only role assignment update."""

    role: Role
    is_active: bool | None = None


class LoginRequest(BaseModel):
    """Username/email + password login credentials."""

    identifier: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=1, max_length=128)


class TokenResponse(BaseModel):
    """JWT bearer token response."""

    access_token: str
    token_type: Literal["bearer"] = "bearer"
    expires_in_minutes: int
    user: UserWithPermissions


class ShutdownRequest(BaseModel):
    """Human-triggered emergency shutdown or recovery request."""

    reason: str = Field(min_length=5, max_length=500)


class SystemControlRead(BaseModel):
    """Current governance operational mode state."""

    model_config = ConfigDict(from_attributes=True)

    operational_mode: OperationalMode
    shutdown_reason: str | None
    updated_by_user_id: str | None
    updated_at: datetime


class GovernanceStatusRead(BaseModel):
    """Summary of governance posture and pending human approvals."""

    control_state: SystemControlRead
    pending_approvals: int
    total_users: int
    total_audit_events: int
    ai_governance_modification_allowed: bool = False


class AuditLogRead(BaseModel):
    """Serialized immutable audit trail entry."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    actor_id: str | None
    actor_type: str
    action: str
    resource_type: str
    resource_id: str | None
    outcome: str
    details_json: dict[str, Any]
    ip_address: str | None
    created_at: datetime


class ApprovalRequestCreate(BaseModel):
    """Submit a request requiring human governance approval."""

    request_type: ApprovalRequestType
    target_resource_type: str = Field(min_length=2, max_length=64)
    target_resource_id: str = Field(min_length=1, max_length=64)
    payload_summary: dict[str, Any] = Field(default_factory=dict)


class ApprovalResolveRequest(BaseModel):
    """Human reviewer decision on a pending approval request."""

    decision: Literal["approved", "rejected"]
    review_notes: str = Field(min_length=3, max_length=500)


class ApprovalRequestRead(BaseModel):
    """Serialized approval workflow record."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    request_type: ApprovalRequestType
    requested_by_actor_id: str
    requested_by_origin: str
    target_resource_type: str
    target_resource_id: str
    payload_summary: dict[str, Any]
    status: ApprovalStatus
    reviewed_by_user_id: str | None
    review_notes: str | None
    created_at: datetime
    reviewed_at: datetime | None


class ModuleStatusRead(BaseModel):
    """Honest subsystem implementation status registry."""

    key: str
    name: str
    subsystem_role: str
    phase: str
    status: Literal["implemented", "foundation_only", "planned_stub"]
    verification_status: Literal["Verified", "In Review", "Unverified", "Not Applicable"] = "Unverified"
    dependencies: list[str] = Field(default_factory=list)
    last_updated: str = "2026-12-17"
    summary: str
    implemented_capabilities: list[str]
    pending_capabilities: list[str]


# --- Phase 8: Sandbox, Model Versioning, Retention & Security Posture ---
class SandboxExecuteRequest(BaseModel):
    code: str = Field(min_length=1, max_length=8000)
    timeout_seconds: float = Field(default=3.0, ge=0.5, le=5.0)


class SandboxExecuteResponse(BaseModel):
    succeeded: bool
    exit_code: int
    stdout: str
    stderr: str
    timed_out: bool


class ModelVersionCreate(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    provider_name: str = Field(min_length=2, max_length=64)
    model_identifier: str = Field(min_length=2, max_length=120)
    version_tag: str = Field(min_length=1, max_length=64)
    notes: str = Field(default="", max_length=1000)
    activate: bool = True


class ModelVersionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())

    id: str
    provider_name: str
    model_identifier: str
    version_tag: str
    config_digest: str
    is_active: bool
    rolled_back_from_id: str | None
    approved_by_user_id: str
    notes: str
    created_at: datetime


class ModelRollbackRequest(BaseModel):
    reason: str = Field(min_length=5, max_length=500)


class RetentionPolicyUpdate(BaseModel):
    resource_type: str = Field(min_length=2, max_length=64)
    retention_days: int = Field(ge=1, le=3650)


class RetentionPolicyRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    resource_type: str
    retention_days: int
    updated_by_user_id: str | None
    updated_at: datetime


class SecurityPostureRead(BaseModel):
    environment: str
    operational_mode: str
    field_encryption_configured: bool
    failed_logins_24h: int
    permission_denials_24h: int
    sandbox_blocks_24h: int
    ai_governance_modification_allowed: bool
    sandbox_isolation_mode: str
