"""Tests for authentication, RBAC role management, and human-authority invariants."""

from httpx import AsyncClient

from app.modules.governance.permissions import (
    HUMAN_ONLY_PERMISSIONS,
    ActorType,
    Permission,
    Role,
    has_permission,
)
from tests.conftest import register_and_login


async def test_first_user_bootstraps_admin_and_second_defaults_to_observer(
    client: AsyncClient,
) -> None:
    admin_user, admin_token = await register_and_login(
        client,
        email="lead@andromeda.research",
        username="lead_arch",
        full_name="Lead Architect",
    )
    assert admin_user["role"] == "governance_admin"

    second_user, second_token = await register_and_login(
        client,
        email="researcher@andromeda.research",
        username="researcher_one",
        full_name="Researcher One",
    )
    assert second_user["role"] == "observer"

    # Observer cannot access audit logs or user management
    obs_headers = {"Authorization": f"Bearer {second_token}"}
    assert (await client.get("/api/v1/governance/audit-logs", headers=obs_headers)).status_code == 403
    assert (await client.get("/api/v1/governance/users", headers=obs_headers)).status_code == 403

    # Admin promotes second user to researcher
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    promote_resp = await client.patch(
        f"/api/v1/governance/users/{second_user['id']}/role",
        json={"role": "researcher"},
        headers=admin_headers,
    )
    assert promote_resp.status_code == 200
    assert promote_resp.json()["role"] == "researcher"

    # Admin cannot demote the last active governance_admin
    self_demote = await client.patch(
        f"/api/v1/governance/users/{admin_user['id']}/role",
        json={"role": "researcher"},
        headers=admin_headers,
    )
    assert self_demote.status_code == 409


async def test_invalid_login_and_me_endpoint(client: AsyncClient) -> None:
    await register_and_login(
        client,
        email="user@andromeda.research",
        username="valid_user",
        full_name="Valid User",
    )
    bad_login = await client.post(
        "/api/v1/auth/login",
        json={"identifier": "valid_user", "password": "WrongPassword!"},
    )
    assert bad_login.status_code == 401

    unauth_me = await client.get("/api/v1/auth/me")
    assert unauth_me.status_code == 401


def test_ai_actor_can_never_hold_human_only_governance_permissions() -> None:
    for role in Role:
        for perm in HUMAN_ONLY_PERMISSIONS:
            assert has_permission(role, ActorType.METAPHOR_AI, perm) is False
    assert (
        has_permission(Role.GOVERNANCE_ADMIN, ActorType.METAPHOR_AI, Permission.METAPHOR_ANALYZE)
        is True
    )
