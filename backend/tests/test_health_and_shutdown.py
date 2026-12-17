"""Tests for system health, honest module registry, and emergency shutdown safety."""

from httpx import AsyncClient

from tests.conftest import register_and_login


async def test_health_and_architecture_modules_are_honest(client: AsyncClient) -> None:
    health_resp = await client.get("/api/v1/health")
    assert health_resp.status_code == 200
    health = health_resp.json()
    assert health["project"] == "PROJECT ANDROMEDA"
    assert health["database"] == "connected"
    assert health["operational_mode"] == "normal"

    modules_resp = await client.get("/api/v1/architecture/modules")
    assert modules_resp.status_code == 200
    modules = {m["key"]: m for m in modules_resp.json()}
    assert modules["governance"]["status"] == "implemented"
    assert modules["staticos"]["status"] == "implemented"
    assert modules["metaphor"]["status"] == "implemented"
    assert modules["andromeda_core"]["status"] == "implemented"
    assert modules["research"]["status"] == "implemented"


async def test_emergency_shutdown_blocks_subsystems_until_admin_recovers(
    client: AsyncClient,
) -> None:
    _, admin_token = await register_and_login(
        client,
        email="admin@andromeda.research",
        username="pi_admin",
        full_name="Principal Investigator",
    )
    obs_user, obs_token = await register_and_login(
        client,
        email="observer@andromeda.research",
        username="observer_one",
        full_name="Observer One",
    )
    assert obs_user["role"] == "observer"

    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    obs_headers = {"Authorization": f"Bearer {obs_token}"}

    # Before shutdown, subsystem status endpoint returns 200 for authorized role (501 for write)
    core_before = await client.get("/api/v1/core/status", headers=obs_headers)
    assert core_before.status_code == 200

    # Observer cannot trigger emergency shutdown
    obs_shutdown = await client.post(
        "/api/v1/governance/shutdown",
        json={"reason": "Unauthorized attempt"},
        headers=obs_headers,
    )
    assert obs_shutdown.status_code == 403

    # Admin triggers emergency shutdown
    shutdown_resp = await client.post(
        "/api/v1/governance/shutdown",
        json={"reason": "Safety verification drill"},
        headers=admin_headers,
    )
    assert shutdown_resp.status_code == 200
    assert shutdown_resp.json()["operational_mode"] == "emergency_shutdown"

    # Health reports emergency_shutdown; subsystem endpoints fail closed with 503
    health_during = await client.get("/api/v1/health")
    assert health_during.json()["operational_mode"] == "emergency_shutdown"

    core_during = await client.get("/api/v1/core/status", headers=obs_headers)
    assert core_during.status_code == 503
    assert core_during.json()["detail"]["code"] == "EMERGENCY_SHUTDOWN_ACTIVE"

    research_during = await client.get("/api/v1/research/status", headers=obs_headers)
    assert research_during.status_code == 503

    # Admin recovers system
    recover_resp = await client.post(
        "/api/v1/governance/recover",
        json={"reason": "Drill complete, invariants verified"},
        headers=admin_headers,
    )
    assert recover_resp.status_code == 200
    assert recover_resp.json()["operational_mode"] == "normal"

    core_after = await client.get("/api/v1/core/status", headers=obs_headers)
    assert core_after.status_code == 200
