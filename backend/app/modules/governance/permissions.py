"""Role-based access control definitions and human-authority invariants."""

from enum import Enum


class Role(str, Enum):
    """Canonical human governance and research roles."""

    GOVERNANCE_ADMIN = "governance_admin"
    PRINCIPAL_INVESTIGATOR = "principal_investigator"
    RESEARCHER = "researcher"
    AUDITOR = "auditor"
    OBSERVER = "observer"


class ActorType(str, Enum):
    """Distinguishes human principals from system or AI subsystem actors."""

    HUMAN = "human"
    SYSTEM = "system"
    METAPHOR_AI = "metaphor_ai"


class Permission(str, Enum):
    """Granular capability permissions enforced server-side."""

    GOVERNANCE_STATUS_READ = "governance:status:read"
    GOVERNANCE_AUDIT_READ = "governance:audit:read"
    GOVERNANCE_APPROVE = "governance:approve"
    GOVERNANCE_SHUTDOWN = "governance:shutdown"
    GOVERNANCE_RECOVER = "governance:recover"
    GOVERNANCE_USERS_MANAGE = "governance:users:manage"

    STATICOS_READ = "staticos:record:read"
    STATICOS_WRITE = "staticos:record:write"

    METAPHOR_ANALYZE = "metaphor:analyze"

    CORE_READ = "core:read"
    CORE_PROMOTE = "core:promote"

    RESEARCH_READ = "research:read"
    RESEARCH_RUN = "research:experiment:run"


# Permissions that can NEVER be delegated to or exercised by AI subsystems.
HUMAN_ONLY_PERMISSIONS: frozenset[Permission] = frozenset(
    {
        Permission.GOVERNANCE_APPROVE,
        Permission.GOVERNANCE_SHUTDOWN,
        Permission.GOVERNANCE_RECOVER,
        Permission.GOVERNANCE_USERS_MANAGE,
        Permission.CORE_PROMOTE,
        Permission.STATICOS_WRITE,
    }
)


ROLE_PERMISSIONS: dict[Role, frozenset[Permission]] = {
    Role.GOVERNANCE_ADMIN: frozenset(Permission),
    Role.PRINCIPAL_INVESTIGATOR: frozenset(
        {
            Permission.GOVERNANCE_STATUS_READ,
            Permission.GOVERNANCE_AUDIT_READ,
            Permission.GOVERNANCE_APPROVE,
            Permission.GOVERNANCE_SHUTDOWN,
            Permission.STATICOS_READ,
            Permission.STATICOS_WRITE,
            Permission.METAPHOR_ANALYZE,
            Permission.CORE_READ,
            Permission.CORE_PROMOTE,
            Permission.RESEARCH_READ,
            Permission.RESEARCH_RUN,
        }
    ),
    Role.RESEARCHER: frozenset(
        {
            Permission.GOVERNANCE_STATUS_READ,
            Permission.STATICOS_READ,
            Permission.STATICOS_WRITE,
            Permission.METAPHOR_ANALYZE,
            Permission.CORE_READ,
            Permission.RESEARCH_READ,
            Permission.RESEARCH_RUN,
        }
    ),
    Role.AUDITOR: frozenset(
        {
            Permission.GOVERNANCE_STATUS_READ,
            Permission.GOVERNANCE_AUDIT_READ,
            Permission.CORE_READ,
            Permission.RESEARCH_READ,
        }
    ),
    Role.OBSERVER: frozenset(
        {
            Permission.GOVERNANCE_STATUS_READ,
            Permission.CORE_READ,
            Permission.RESEARCH_READ,
        }
    ),
}


def has_permission(role: Role, actor_type: ActorType, permission: Permission) -> bool:
    """Evaluate permission while enforcing that non-human actors never hold human-only authority."""
    if actor_type != ActorType.HUMAN and permission in HUMAN_ONLY_PERMISSIONS:
        return False
    if actor_type == ActorType.METAPHOR_AI:
        return permission in {Permission.METAPHOR_ANALYZE, Permission.CORE_READ}
    return permission in ROLE_PERMISSIONS.get(role, frozenset())


def list_effective_permissions(role: Role, actor_type: ActorType) -> list[str]:
    """Return sorted list of granted permission strings for a role and actor type."""
    return sorted(
        perm.value for perm in Permission if has_permission(role, actor_type, perm)
    )
