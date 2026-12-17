"""Tests for Phase 5: 9-Step Collaborative Reasoning, Disagreement Engine, Joint Discovery, and Verification."""

from httpx import AsyncClient

from tests.conftest import register_and_login


async def test_nine_step_collaboration_workflow_and_isolation(
    client: AsyncClient,
) -> None:
    _, admin_token = await register_and_login(
        client,
        email="pi@andromeda.research",
        username="pi_collab",
        full_name="PI Collaboration",
    )
    res_b, token_b = await register_and_login(
        client,
        email="bob@andromeda.research",
        username="bob_collab",
        full_name="Bob Collaboration",
    )
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    b_headers = {"Authorization": f"Bearer {token_b}"}

    await client.patch(
        f"/api/v1/governance/users/{res_b['id']}/role",
        json={"role": "researcher"},
        headers=admin_headers,
    )

    # Steps 1-6: Initiate session with high-confidence human claim vs symbolic refutation
    create_resp = await client.post(
        "/api/v1/core/collaborations",
        json={
            "title": "Bounded Positivity Conjecture",
            "domain": "mathematics",
            "problem_statement": "Given integer x > 0, does x > 5 always hold?",
            "human_hypothesis": "x > 5 always holds and remains true for positive integers.",
            "human_assumptions": ["x is positive integer"],
            "human_evidence_refs": [],
            "human_confidence": 0.9,
            "symbolic_check": {
                "variables": [{"name": "x", "var_type": "int"}],
                "constraints": ["x > 0"],
                "negate_conjecture": "x > 5",
            },
        },
        headers=admin_headers,
    )
    assert create_resp.status_code == 201, create_resp.text
    detail = create_resp.json()
    session = detail["session"]
    assert session["stage"] == "discovery_generated"

    # Disagreements detected: contradiction (confidence gap / polarity), missing_information, unverified_claim
    categories = {d["category"] for d in detail["disagreements"]}
    assert "contradiction" in categories
    assert "missing_information" in categories
    assert "unverified_claim" in categories

    # Joint Discovery synthesized discriminating_test and synthesis candidates
    cand_types = {h["candidate_type"] for h in detail["discoveries"]}
    assert "discriminating_test" in cand_types
    assert "synthesis" in cand_types

    # Researcher B cannot read PI's collaboration session
    assert (
        await client.get(
            f"/api/v1/core/collaborations/{session['id']}", headers=b_headers
        )
    ).status_code == 403

    # Resolve a disagreement item
    dis_id = detail["disagreements"][0]["id"]
    res_dis = await client.patch(
        f"/api/v1/core/disagreements/{dis_id}",
        json={"resolution_status": "resolved_by_human"},
        headers=admin_headers,
    )
    assert res_dis.status_code == 200
    assert res_dis.json()["resolution_status"] == "resolved_by_human"

    # Step 7: Verification Engine (Z3 formal refutation then Z3 formal proof of corrected bound)
    hyp_id = detail["discoveries"][0]["id"]
    refute_ver = await client.post(
        f"/api/v1/core/collaborations/{session['id']}/verify",
        json={
            "hypothesis_id": hyp_id,
            "symbolic_check": {
                "variables": [{"name": "x", "var_type": "int"}],
                "constraints": ["x > 0"],
                "negate_conjecture": "x > 5",
            },
        },
        headers=admin_headers,
    )
    assert refute_ver.status_code == 201
    assert refute_ver.json()["verdict"] == "formally_refuted"

    proof_ver = await client.post(
        f"/api/v1/core/collaborations/{session['id']}/verify",
        json={
            "hypothesis_id": hyp_id,
            "symbolic_check": {
                "variables": [{"name": "x", "var_type": "int"}],
                "constraints": ["x > 0"],
                "negate_conjecture": "x >= 1",
            },
        },
        headers=admin_headers,
    )
    assert proof_ver.status_code == 201
    assert proof_ver.json()["verdict"] == "formally_proved"

    # Step 8: Human review approval creates Governance ApprovalRequest
    rev_resp = await client.post(
        f"/api/v1/core/collaborations/{session['id']}/review",
        json={
            "decision": "approved",
            "notes": "Corrected lower bound x >= 1 verified via Z3.",
            "selected_hypothesis_id": hyp_id,
        },
        headers=admin_headers,
    )
    assert rev_resp.status_code == 200
    approval_id = rev_resp.json()["approval_request_id"]
    assert approval_id is not None

    # Step 9: Cannot promote before Governance approval resolves
    assert (
        await client.post(
            f"/api/v1/core/collaborations/{session['id']}/promote",
            json={"approval_id": approval_id},
            headers=admin_headers,
        )
    ).status_code == 409

    # Resolve Governance gate and promote
    await client.post(
        f"/api/v1/governance/approvals/{approval_id}/resolve",
        json={"decision": "approved", "review_notes": "Approved for E(t)"},
        headers=admin_headers,
    )
    prom_resp = await client.post(
        f"/api/v1/core/collaborations/{session['id']}/promote",
        json={"approval_id": approval_id},
        headers=admin_headers,
    )
    assert prom_resp.status_code == 201, prom_resp.text
    promoted = prom_resp.json()
    assert promoted["origin"] == "verified_shared"

    # Both original human_staticos and ai_metaphor records remain intact
    part = (await client.get("/api/v1/core/knowledge", headers=admin_headers)).json()
    assert any(k["id"] == session["human_knowledge_id"] for k in part["human_records"])
    assert any(k["id"] == session["ai_knowledge_id"] for k in part["machine_records"])
    assert any(k["id"] == promoted["id"] for k in part["verified_shared"])

    # Audit log contains full collaboration lifecycle
    logs = (
        await client.get(
            "/api/v1/governance/audit-logs?limit=50", headers=admin_headers
        )
    ).json()
    actions = {l["action"] for l in logs}
    assert "core.collaboration.initiated" in actions
    assert "core.collaboration.verified" in actions
    assert "core.collaboration.review_approved" in actions
    assert "core.collaboration.promoted" in actions
