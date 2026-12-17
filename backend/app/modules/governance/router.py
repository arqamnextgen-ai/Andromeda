"""Authentication and Governance API routes."""

from fastapi import APIRouter, Depends, Query, Request, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.modules.governance import hardening_models as _hardening_models  # noqa: F401
from app.modules.governance.dependencies import (
    AuthenticatedPrincipal,
    get_current_principal,
    require_operational_system,
    require_permission,
)
from app.modules.governance.models import (
    ApprovalRequest,
    ApprovalStatus,
    AuditLog,
    OperationalMode,
    User,
)
from app.modules.governance.permissions import (
    Permission,
    Role,
    list_effective_permissions,
)
from app.modules.governance.hardening_models import (
    DataRetentionPolicy,
    ModelVersionRecord,
)
from app.modules.governance.hardening_service import (
    get_security_posture,
    register_and_activate_model_version,
    rollback_model_version,
    run_governed_sandbox,
    upsert_retention_policy,
)
from app.modules.governance.schemas import (
    ApprovalRequestCreate,
    ApprovalRequestRead,
    ApprovalResolveRequest,
    AuditLogRead,
    GovernanceStatusRead,
    LoginRequest,
    ModelRollbackRequest,
    ModelVersionCreate,
    ModelVersionRead,
    RetentionPolicyRead,
    RetentionPolicyUpdate,
    SandboxExecuteRequest,
    SandboxExecuteResponse,
    SecurityPostureRead,
    ShutdownRequest,
    SystemControlRead,
    TokenResponse,
    UserCreate,
    UserRead,
    UserRoleUpdate,
    UserWithPermissions,
)
from app.modules.governance.service import (
    authenticate_user,
    create_approval_request,
    ensure_system_control_state,
    register_user,
    resolve_approval_request,
    set_operational_mode,
    update_user_role,
)

auth_router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])
governance_router = APIRouter(prefix="/api/v1/governance", tags=["Andromeda Governance"])


def _client_ip(request: Request) -> str | None:
    return request.client.host if request.client else None


def _to_user_with_permissions(
    user: User, principal_actor_type: str = "human"
) -> UserWithPermissions:
    from app.modules.governance.permissions import ActorType

    role = Role(user.role)
    actor_type = ActorType(principal_actor_type)
    return UserWithPermissions(
        id=user.id,
        email=user.email,
        username=user.username,
        full_name=user.full_name,
        role=role,
        is_active=user.is_active,
        created_at=user.created_at,
        actor_type=actor_type,
        permissions=list_effective_permissions(role, actor_type),
    )


@auth_router.post(
    "/register",
    response_model=UserRead,
    status_code=status.HTTP_201_CREATED,
)
async def register(
    payload: UserCreate,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> User:
    """Register a user. First account bootstraps as governance_admin; subsequent accounts default to observer."""
    return await register_user(
        db,
        email=payload.email,
        username=payload.username,
        full_name=payload.full_name,
        password=payload.password,
        ip_address=_client_ip(request),
    )


@auth_router.post("/login", response_model=TokenResponse)
async def login(
    payload: LoginRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> TokenResponse:
    """Authenticate and issue a signed JWT bearer token."""
    user, token = await authenticate_user(
        db,
        identifier=payload.identifier,
        password=payload.password,
        settings=settings,
        ip_address=_client_ip(request),
    )
    return TokenResponse(
        access_token=token,
        expires_in_minutes=settings.access_token_expire_minutes,
        user=_to_user_with_permissions(user),
    )


@auth_router.get("/me", response_model=UserWithPermissions)
async def read_me(
    principal: AuthenticatedPrincipal = Depends(get_current_principal),
) -> UserWithPermissions:
    """Return current authenticated user profile and effective RBAC permissions."""
    return _to_user_with_permissions(principal.user, principal.actor_type.value)


@governance_router.get("/status", response_model=GovernanceStatusRead)
async def get_governance_status(
    _: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_STATUS_READ)
    ),
    db: AsyncSession = Depends(get_db),
) -> GovernanceStatusRead:
    """Read current governance operational mode, pending approval count, and system posture."""
    state = await ensure_system_control_state(db)
    pending_approvals = await db.scalar(
        select(func.count(ApprovalRequest.id)).where(
            ApprovalRequest.status == ApprovalStatus.PENDING.value
        )
    ) or 0
    total_users = await db.scalar(select(func.count(User.id))) or 0
    total_audit_events = await db.scalar(select(func.count(AuditLog.id))) or 0
    return GovernanceStatusRead(
        control_state=SystemControlRead.model_validate(state),
        pending_approvals=pending_approvals,
        total_users=total_users,
        total_audit_events=total_audit_events,
        ai_governance_modification_allowed=False,
    )


@governance_router.get("/users", response_model=list[UserRead])
async def list_users(
    _: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_USERS_MANAGE)
    ),
    db: AsyncSession = Depends(get_db),
) -> list[User]:
    """List all registered researcher and governance accounts."""
    result = await db.scalars(select(User).order_by(User.created_at.asc()))
    return list(result.all())


@governance_router.patch("/users/{user_id}/role", response_model=UserRead)
async def change_user_role(
    user_id: str,
    payload: UserRoleUpdate,
    request: Request,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_USERS_MANAGE)
    ),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Assign RBAC role or active status (governance_admin only)."""
    return await update_user_role(
        db,
        target_user_id=user_id,
        new_role=payload.role,
        is_active=payload.is_active,
        acting_admin=principal.user,
        ip_address=_client_ip(request),
    )


@governance_router.post("/shutdown", response_model=SystemControlRead)
async def trigger_emergency_shutdown(
    payload: ShutdownRequest,
    request: Request,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_SHUTDOWN)
    ),
    db: AsyncSession = Depends(get_db),
) -> SystemControlRead:
    """Activate human-enforced Emergency Shutdown across non-governance subsystems."""
    state = await set_operational_mode(
        db,
        mode=OperationalMode.EMERGENCY_SHUTDOWN,
        reason=payload.reason,
        acting_user=principal.user,
        ip_address=_client_ip(request),
    )
    return SystemControlRead.model_validate(state)


@governance_router.post("/recover", response_model=SystemControlRead)
async def recover_system(
    payload: ShutdownRequest,
    request: Request,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_RECOVER)
    ),
    db: AsyncSession = Depends(get_db),
) -> SystemControlRead:
    """Restore normal operational mode (governance_admin only)."""
    state = await set_operational_mode(
        db,
        mode=OperationalMode.NORMAL,
        reason=payload.reason,
        acting_user=principal.user,
        ip_address=_client_ip(request),
    )
    return SystemControlRead.model_validate(state)


@governance_router.get("/audit-logs", response_model=list[AuditLogRead])
async def list_audit_logs(
    limit: int = Query(default=50, ge=1, le=200),
    _: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_AUDIT_READ)
    ),
    db: AsyncSession = Depends(get_db),
) -> list[AuditLog]:
    """Read immutable audit trail in reverse chronological order."""
    result = await db.scalars(
        select(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit)
    )
    return list(result.all())


@governance_router.get("/approvals", response_model=list[ApprovalRequestRead])
async def list_approvals(
    status_filter: ApprovalStatus | None = Query(default=None),
    _: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_STATUS_READ)
    ),
    db: AsyncSession = Depends(get_db),
) -> list[ApprovalRequest]:
    """List human approval requests."""
    stmt = select(ApprovalRequest).order_by(ApprovalRequest.created_at.desc())
    if status_filter is not None:
        stmt = stmt.where(ApprovalRequest.status == status_filter.value)
    result = await db.scalars(stmt)
    return list(result.all())


@governance_router.post(
    "/approvals",
    response_model=ApprovalRequestRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_operational_system)],
)
async def submit_approval_request(
    payload: ApprovalRequestCreate,
    request: Request,
    principal: AuthenticatedPrincipal = Depends(get_current_principal),
    db: AsyncSession = Depends(get_db),
) -> ApprovalRequest:
    """Create a pending human approval gate record."""
    return await create_approval_request(
        db,
        request_type=payload.request_type.value,
        requested_by_actor_id=principal.user.id,
        requested_by_origin="human"
        if principal.actor_type.value == "human"
        else "metaphor",
        target_resource_type=payload.target_resource_type,
        target_resource_id=payload.target_resource_id,
        payload_summary=payload.payload_summary,
        ip_address=_client_ip(request),
    )


@governance_router.post(
    "/approvals/{approval_id}/resolve",
    response_model=ApprovalRequestRead,
)
async def resolve_approval(
    approval_id: str,
    payload: ApprovalResolveRequest,
    request: Request,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_APPROVE)
    ),
    db: AsyncSession = Depends(get_db),
) -> ApprovalRequest:
    """Approve or reject a pending human governance gate."""
    return await resolve_approval_request(
        db,
        approval_id=approval_id,
        decision=payload.decision,
        review_notes=payload.review_notes,
        reviewer=principal.user,
        ip_address=_client_ip(request),
    )


# --- Phase 8: Sandbox, Model Versioning, Retention & Security Posture ---
@governance_router.post(
    "/sandbox/execute",
    response_model=SandboxExecuteResponse,
    dependencies=[Depends(require_operational_system)],
)
async def execute_sandbox(
    payload: SandboxExecuteRequest,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_APPROVE)
    ),
    db: AsyncSession = Depends(get_db),
) -> SandboxExecuteResponse:
    """Execute AST-validated verification code inside an isolated Python subprocess."""
    res = await run_governed_sandbox(
        db,
        code=payload.code,
        timeout_seconds=payload.timeout_seconds,
        acting_user_id=principal.user.id,
    )
    return SandboxExecuteResponse(
        succeeded=res.succeeded,
        exit_code=res.exit_code,
        stdout=res.stdout,
        stderr=res.stderr,
        timed_out=res.timed_out,
    )


@governance_router.post(
    "/models",
    response_model=ModelVersionRead,
    status_code=status.HTTP_201_CREATED,
)
async def register_model(
    payload: ModelVersionCreate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_APPROVE)
    ),
    db: AsyncSession = Depends(get_db),
) -> ModelVersionRecord:
    return await register_and_activate_model_version(
        db,
        provider_name=payload.provider_name,
        model_identifier=payload.model_identifier,
        version_tag=payload.version_tag,
        notes=payload.notes,
        activate=payload.activate,
        approved_by_user_id=principal.user.id,
    )


@governance_router.get("/models", response_model=list[ModelVersionRead])
async def list_models(
    _: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_STATUS_READ)
    ),
    db: AsyncSession = Depends(get_db),
) -> list[ModelVersionRecord]:
    return list(
        (
            await db.scalars(
                select(ModelVersionRecord).order_by(ModelVersionRecord.created_at.desc())
            )
        ).all()
    )


@governance_router.post(
    "/models/{version_id}/rollback",
    response_model=ModelVersionRead,
)
async def rollback_model(
    version_id: str,
    payload: ModelRollbackRequest,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_APPROVE)
    ),
    db: AsyncSession = Depends(get_db),
) -> ModelVersionRecord:
    return await rollback_model_version(
        db,
        target_version_id=version_id,
        reason=payload.reason,
        acting_user_id=principal.user.id,
    )


@governance_router.put("/retention", response_model=RetentionPolicyRead)
async def update_retention(
    payload: RetentionPolicyUpdate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_USERS_MANAGE)
    ),
    db: AsyncSession = Depends(get_db),
) -> DataRetentionPolicy:
    return await upsert_retention_policy(
        db,
        resource_type=payload.resource_type,
        retention_days=payload.retention_days,
        acting_user_id=principal.user.id,
    )


@governance_router.get("/retention", response_model=list[RetentionPolicyRead])
async def list_retention(
    _: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_STATUS_READ)
    ),
    db: AsyncSession = Depends(get_db),
) -> list[DataRetentionPolicy]:
    return list((await db.scalars(select(DataRetentionPolicy))).all())


@governance_router.get("/security-posture", response_model=SecurityPostureRead)
async def read_security_posture(
    _: AuthenticatedPrincipal = Depends(
        require_permission(Permission.GOVERNANCE_AUDIT_READ)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SecurityPostureRead:
    data = await get_security_posture(db, settings=settings)
    return SecurityPostureRead(**data)
