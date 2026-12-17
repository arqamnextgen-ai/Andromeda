"""FastAPI dependencies for authentication, RBAC enforcement, and shutdown safety."""

from collections.abc import Callable, Coroutine
from dataclasses import dataclass
from typing import Any

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.core.exceptions import (
    AuthenticationError,
    GovernanceShutdownError,
    PermissionDeniedError,
)
from app.core.security import decode_access_token
from app.modules.governance.models import OperationalMode, User
from app.modules.governance.permissions import ActorType, Permission, Role, has_permission
from app.modules.governance.service import ensure_system_control_state, record_audit_event

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class AuthenticatedPrincipal:
    """Authenticated actor context attached to the request."""

    user: User
    role: Role
    actor_type: ActorType


async def get_current_principal(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> AuthenticatedPrincipal:
    """Validate Bearer JWT and return active AuthenticatedPrincipal."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise AuthenticationError("Missing bearer authentication token.")

    payload = decode_access_token(credentials.credentials, settings)
    user_id = payload.get("sub")
    actor_type_raw = payload.get("actor_type", ActorType.HUMAN.value)

    try:
        actor_type = ActorType(actor_type_raw)
    except ValueError as exc:
        raise AuthenticationError("Invalid actor_type claim in token.") from exc

    user = await db.get(User, user_id)
    if user is None or not user.is_active:
        raise AuthenticationError("Account not found or inactive.")

    try:
        role = Role(user.role)
    except ValueError as exc:
        raise AuthenticationError("Invalid role stored for user.") from exc

    return AuthenticatedPrincipal(user=user, role=role, actor_type=actor_type)


def require_permission(
    permission: Permission,
) -> Callable[..., Coroutine[Any, Any, AuthenticatedPrincipal]]:
    """Dependency factory enforcing RBAC permission and auditing denials."""

    async def _dependency(
        request: Request,
        principal: AuthenticatedPrincipal = Depends(get_current_principal),
        db: AsyncSession = Depends(get_db),
    ) -> AuthenticatedPrincipal:
        if not has_permission(principal.role, principal.actor_type, permission):
            await record_audit_event(
                db,
                actor_id=principal.user.id,
                actor_type=principal.actor_type,
                action="governance.permission.denied",
                resource_type="endpoint",
                resource_id=request.url.path,
                outcome="denied",
                details={
                    "required_permission": permission.value,
                    "role": principal.role.value,
                },
                ip_address=request.client.host if request.client else None,
            )
            raise PermissionDeniedError(
                f"Missing required permission: {permission.value}"
            )
        return principal

    return _dependency


async def require_operational_system(
    db: AsyncSession = Depends(get_db),
) -> None:
    """Fail closed when Emergency Shutdown is active."""
    state = await ensure_system_control_state(db)
    if state.operational_mode == OperationalMode.EMERGENCY_SHUTDOWN.value:
        raise GovernanceShutdownError(state.shutdown_reason)
