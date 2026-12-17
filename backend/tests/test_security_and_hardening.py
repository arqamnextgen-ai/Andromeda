"""Tests for Phase 8: Governed Sandbox, Security Headers, Model/Knowledge Rollback, Retention, and Posture."""

from httpx import AsyncClient

from tests.conftest import register_and_login


async def test_sandbox_ast_policy_isolation_and_timeout(client: AsyncClient) -> None:
    _, admin_token = await register_and_login(
        client,
        email="sec@andromeda.research",
        username="sec_admin",
        full_name="Security Admin",
    )
    _, obs_token = await register_and_login(
        client,
        email="obs@andromeda.research",
        username="obs_sec",
        full_name="Observer Sec",
    )
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    obs_headers = {"Authorization": f"Bearer {obs_token}"}

    # Observer lacks governance:approve -> 403
    assert (
        await client.post(
            "/api/v1/governance/sandbox/execute",
            json={"code": "print(1 + 1)"},
            headers=obs_headers,
        )
    ).status_code == 403

    # Allowed pure math execution
    ok = await client.post(
        "/api/v1/governance/sandbox/execute",
        json={"code": "import math\nprint(math.factorial(5))"},
        headers=admin_headers,
    )
    assert ok.status_code == 200, ok.text
    assert ok.json()["succeeded"] is True
    assert ok.json()["stdout"].strip() == "120"

    # Blocked unsafe import, builtin, and dunder escape
    for bad_code in [
        "import os\nprint(os.environ)",
        "open('secret.txt', 'w')",
        "print((1).__class__.__base__)",
        "eval('1+1')",
    ]:
        blocked = await client.post(
            "/api/v1/governance/sandbox/execute",
            json={"code": bad_code},
            headers=admin_headers,
        )
        assert blocked.status_code == 409

    # Timeout enforcement
    timeout_resp = await client.post(
        "/api/v1/governance/sandbox/execute",
        json={"code": "while True:\n    pass", "timeout_seconds": 0.6},
        headers=admin_headers,
    )
    assert timeout_resp.status_code == 200
    assert timeout_resp.json()["timed_out"] is True
    assert timeout_resp.json()["succeeded"] is False

    # Security posture reflects sandbox blocks and permission denials
    posture = await client.get(
        "/api/v1/governance/security-posture", headers=admin_headers
    )
    assert posture.status_code == 200
    p_data = posture.json()
    assert p_data["sandbox_blocks_24h"] == 4
    assert p_data["permission_denials_24h"] >= 1
    assert p_data["ai_governance_modification_allowed"] is False


async def test_model_rollback_retention_knowledge_rollback_and_headers(
    client: AsyncClient,
) -> None:
    _, admin_token = await register_and_login(
        client,
        email="rel@andromeda.research",
        username="rel_admin",
        full_name="Reliability Admin",
    )
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Verify HTTP security headers
    health_resp = await client.get("/api/v1/health")
    assert health_resp.headers["X-Content-Type-Options"] == "nosniff"
    assert health_resp.headers["X-Frame-Options"] == "DENY"

    gov_resp = await client.get(
        "/api/v1/governance/status", headers=admin_headers
    )
    assert gov_resp.headers["Cache-Control"] == "no-store"

    # Model versioning & rollback
    v1 = (
        await client.post(
            "/api/v1/governance/models",
            json={
                "provider_name": "metaphor-dev-stub",
                "model_identifier": "stub-v1",
                "version_tag": "1.0.0",
                "activate": True,
            },
            headers=admin_headers,
        )
    ).json()
    v2 = (
        await client.post(
            "/api/v1/governance/models",
            json={
                "provider_name": "openai-compatible",
                "model_identifier": "gpt-4o-mini",
                "version_tag": "2.0.0",
                "activate": True,
            },
            headers=admin_headers,
        )
    ).json()
    assert v2["is_active"] is True

    rb = (
        await client.post(
            f"/api/v1/governance/models/{v1['id']}/rollback",
            json={"reason": "Regression observed in calibration"},
            headers=admin_headers,
        )
    ).json()
    assert rb["is_active"] is True
    assert rb["rolled_back_from_id"] == v2["id"]

    # Retention policy protects audit_logs >= 30 days
    bad_ret = await client.put(
        "/api/v1/governance/retention",
        json={"resource_type": "audit_logs", "retention_days": 7},
        headers=admin_headers,
    )
    assert bad_ret.status_code == 409

    ok_ret = await client.put(
        "/api/v1/governance/retention",
        json={"resource_type": "audit_logs", "retention_days": 365},
        headers=admin_headers,
    )
    assert ok_ret.status_code == 200

    # KnowledgeObject revision rollback
    r_rec = (
        await client.post(
            "/api/v1/staticos/reasoning",
            json={
                "title": "Rollback Verification",
                "domain": "logic",
                "problem_statement": "Check knowledge revision rollback",
                "hypothesis": "Initial v1 hypothesis text.",
                "initial_confidence": 0.75,
            },
            headers=admin_headers,
        )
    ).json()
    ko_id = r_rec["knowledge_object_id"]

    # Request promotion creates revision v2
    await client.post(
        f"/api/v1/core/knowledge/{ko_id}/request-promotion",
        json={"rationale": "Generate revision snapshot"},
        headers=admin_headers,
    )
    # Roll back to version 2
    ko_rb = await client.post(
        f"/api/v1/core/knowledge/{ko_id}/rollback",
        json={"target_version": 2, "reason": "Verify revision recovery"},
        headers=admin_headers,
    )
    assert ko_rb.status_code == 200
    assert ko_rb.json()["version"] == 3
