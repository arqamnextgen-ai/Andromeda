"""Tests for Phase 3 Metaphor: Provider Adapters, Z3 Symbolic Reasoning, Memory Isolation, and Gated Adaptations."""

from httpx import AsyncClient

from tests.conftest import register_and_login


async def test_metaphor_providers_and_honest_stub_status(client: AsyncClient) -> None:
    _, token = await register_and_login(
        client,
        email="lead@andromeda.research",
        username="lead_pi",
        full_name="Lead PI",
    )
    headers = {"Authorization": f"Bearer {token}"}

    status_resp = await client.get("/api/v1/metaphor/status", headers=headers)
    assert status_resp.status_code == 200
    body = status_resp.json()
    assert body["implemented"] is True
    assert body["z3_available"] is True

    providers_resp = await client.get("/api/v1/metaphor/providers", headers=headers)
    assert providers_resp.status_code == 200
    providers = {p["provider_name"]: p for p in providers_resp.json()}
    assert providers["metaphor-dev-stub"]["is_stub"] is True
    assert providers["metaphor-dev-stub"]["status"] == "stub_only"
    assert providers["openai-compatible"]["configured"] is False
    assert providers["gemini-api"]["configured"] is False

    # Calling an unconfigured external provider fails cleanly instead of faking output
    unconf_resp = await client.post(
        "/api/v1/metaphor/analyze",
        json={
            "problem_id": "prob-ext-01",
            "statement": "Evaluate thermal stability bounds.",
            "provider_name": "openai-compatible",
        },
        headers=headers,
    )
    assert unconf_resp.status_code == 409


async def test_z3_symbolic_reasoning_proof_counterexample_and_ast_safety(
    client: AsyncClient,
) -> None:
    _, token = await register_and_login(
        client,
        email="sym@andromeda.research",
        username="sym_researcher",
        full_name="Symbolic Researcher",
    )
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Satisfiability with concrete witness
    sat_resp = await client.post(
        "/api/v1/metaphor/symbolic/check",
        json={
            "variables": [
                {"name": "x", "var_type": "int"},
                {"name": "y", "var_type": "int"},
            ],
            "constraints": ["x + y == 10", "x > 6", "y >= 1"],
        },
        headers=headers,
    )
    assert sat_resp.status_code == 200
    sat_data = sat_resp.json()
    assert sat_data["status"] == "sat"
    assert int(sat_data["model_witness"]["x"]) + int(sat_data["model_witness"]["y"]) == 10

    # 2. Formal boolean proof via negation UNSAT
    proof_resp = await client.post(
        "/api/v1/metaphor/symbolic/check",
        json={
            "variables": [
                {"name": "p", "var_type": "bool"},
                {"name": "q", "var_type": "bool"},
            ],
            "constraints": ["Implies(p, q)", "p == True"],
            "negate_conjecture": "q == True",
        },
        headers=headers,
    )
    assert proof_resp.status_code == 200
    assert proof_resp.json()["conjecture_proved"] is True

    # 3. Counterexample refutation
    refute_resp = await client.post(
        "/api/v1/metaphor/symbolic/check",
        json={
            "variables": [{"name": "x", "var_type": "int"}],
            "constraints": ["x > 0"],
            "negate_conjecture": "x > 5",
        },
        headers=headers,
    )
    assert refute_resp.status_code == 200
    assert refute_resp.json()["conjecture_proved"] is False

    # 4. Unsafe expression injection is rejected by AST validator
    unsafe_resp = await client.post(
        "/api/v1/metaphor/symbolic/check",
        json={
            "variables": [{"name": "x", "var_type": "int"}],
            "constraints": ["__import__('os').system('echo pwned')"],
        },
        headers=headers,
    )
    assert unsafe_resp.status_code == 409


async def test_metaphor_analysis_isolation_and_governance_gated_adaptation(
    client: AsyncClient,
) -> None:
    _, token = await register_and_login(
        client,
        email="iso@andromeda.research",
        username="iso_pi",
        full_name="Isolation PI",
    )
    headers = {"Authorization": f"Bearer {token}"}

    # Analyze problem with a refuted Z3 conjecture -> confidence capped & isolated AI stores populated
    analyze_resp = await client.post(
        "/api/v1/metaphor/analyze",
        json={
            "problem_id": "prob-001",
            "domain": "mathematics",
            "statement": "Test whether positivity implies value exceeds 5.",
            "symbolic_check": {
                "variables": [{"name": "x", "var_type": "int"}],
                "constraints": ["x > 0"],
                "negate_conjecture": "x > 5",
            },
        },
        headers=headers,
    )
    assert analyze_resp.status_code == 201, analyze_resp.text
    rec = analyze_resp.json()
    assert rec["is_stub"] is True
    assert rec["confidence"] <= 0.35
    assert rec["is_authorized_for_core"] is False
    assert any("counterexample" in note.lower() for note in rec["uncertainty_notes"])

    # Confirm StaticOS human memory remains completely untouched
    staticos_mems = await client.get("/api/v1/staticos/memories", headers=headers)
    assert staticos_mems.status_code == 200
    assert staticos_mems.json() == []

    # Confirm Metaphor's own isolated memory & concepts recorded the analysis
    ai_mems = await client.get("/api/v1/metaphor/memories", headers=headers)
    assert ai_mems.status_code == 200
    assert len(ai_mems.json()) == 1
    assert ai_mems.json()[0]["is_verified"] is False

    ai_concepts = await client.get("/api/v1/metaphor/concepts", headers=headers)
    assert len(ai_concepts.json()) == 1

    # Adaptation proposal creates a Governance approval request (never self-applied)
    adapt_resp = await client.post(
        "/api/v1/metaphor/adaptations",
        json={
            "target_component": "symbolic_timeout_policy",
            "proposed_change": "Increase solver timeout from 3s to 5s for nonlinear arithmetic.",
            "rationale": "Avoid premature unknown results on polynomial constraints.",
        },
        headers=headers,
    )
    assert adapt_resp.status_code == 201
    adapt = adapt_resp.json()
    assert adapt["status"] == "pending_human_approval"

    approvals = await client.get("/api/v1/governance/approvals", headers=headers)
    assert any(a["id"] == adapt["approval_request_id"] for a in approvals.json())
