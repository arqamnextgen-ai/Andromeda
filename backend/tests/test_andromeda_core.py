"""Tests for Phase 4 Andromeda Core: Dual Knowledge Representation, Translation, Provenance, and Gated Promotion."""

from httpx import AsyncClient

from app.core.config import Settings
from app.core.security import create_access_token
from app.modules.governance.permissions import ActorType, Role
from tests.conftest import register_and_login


async def test_dual_partition_privacy_translation_and_evidence(
    client: AsyncClient,
) -> None:
    _, token_a = await register_and_login(
        client,
        email="pi@andromeda.research",
        username="pi_core",
        full_name="PI Core",
    )
    res_b, token_b = await register_and_login(
        client,
        email="bob@andromeda.research",
        username="bob_core",
        full_name="Bob Core",
    )
    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    await client.patch(
        f"/api/v1/governance/users/{res_b['id']}/role",
        json={"role": "researcher"},
        headers=headers_a,
    )

    # Create independent human reasoning (private by default) and AI analysis
    human_rec = (
        await client.post(
            "/api/v1/staticos/reasoning",
            json={
                "title": "Collaboration Gain Bound",
                "domain": "decision_theory",
                "problem_statement": "Evaluate G = Q_HA - max(Q_H, Q_A) under independence.",
                "hypothesis": "G > 0 holds when error correlations remain below threshold.",
                "assumptions": ["Independent error distributions"],
                "evidence_refs": ["doc:pilot-01"],
                "initial_confidence": 0.78,
            },
            headers=headers_a,
        )
    ).json()
    human_ko_id = human_rec["knowledge_object_id"]

    ai_rec = (
        await client.post(
            "/api/v1/metaphor/analyze",
            json={
                "problem_id": "core-prob-01",
                "domain": "decision_theory",
                "statement": "Analyze collaboration gain G = Q_HA - max(Q_H, Q_A).",
            },
            headers=headers_a,
        )
    ).json()
    ai_ko_id = ai_rec["knowledge_object_id"]

    # Partitioned view for PI shows both human and machine separately; verified_shared is empty
    part_a = (await client.get("/api/v1/core/knowledge", headers=headers_a)).json()
    assert len(part_a["human_records"]) == 1
    assert len(part_a["machine_records"]) == 1
    assert part_a["verified_shared"] == []

    # Researcher B cannot see or translate PI's private_human record
    part_b = (await client.get("/api/v1/core/knowledge", headers=headers_b)).json()
    assert part_b["human_records"] == []
    assert (
        await client.post(
            f"/api/v1/core/knowledge/{human_ko_id}/translate",
            json={"target_representation": "metaphor_symbolic_frame"},
            headers=headers_b,
        )
    ).status_code == 403

    # PI translates human record non-destructively (extracts symbolic expressions)
    tr_resp = await client.post(
        f"/api/v1/core/knowledge/{human_ko_id}/translate",
        json={"target_representation": "metaphor_symbolic_frame"},
        headers=headers_a,
    )
    assert tr_resp.status_code == 201, tr_resp.text
    tr = tr_resp.json()
    assert tr["source_origin"] == "human_staticos"
    assert len(tr["canonical_claims"]) >= 1
    assert len(tr["symbolic_expressions"]) >= 1

    # Attach provenance evidence and verify revision & lineage
    ev_resp = await client.post(
        f"/api/v1/core/knowledge/{ai_ko_id}/evidence",
        json={
            "evidence_ref": "z3:check-run-42",
            "evidence_type": "formal_proof",
            "verification_note": "Checked inequality consistency",
        },
        headers=headers_a,
    )
    assert ev_resp.status_code == 201

    prov = (
        await client.get(
            f"/api/v1/core/knowledge/{ai_ko_id}/provenance", headers=headers_a
        )
    ).json()
    assert prov["knowledge_object"]["version"] == 2
    assert len(prov["evidence_links"]) == 1
    assert len(prov["revisions"]) == 1


async def test_governance_gated_promotion_preserves_source_records(
    client: AsyncClient, test_settings: Settings
) -> None:
    admin, admin_token = await register_and_login(
        client,
        email="admin@andromeda.research",
        username="core_admin",
        full_name="Core Admin",
    )
    res_user, res_token = await register_and_login(
        client,
        email="res@andromeda.research",
        username="core_res",
        full_name="Core Researcher",
    )
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    res_headers = {"Authorization": f"Bearer {res_token}"}

    await client.patch(
        f"/api/v1/governance/users/{res_user['id']}/role",
        json={"role": "researcher"},
        headers=admin_headers,
    )

    # Researcher creates human reasoning record
    r_rec = (
        await client.post(
            "/api/v1/staticos/reasoning",
            json={
                "title": "Energy Conservation Check",
                "domain": "physics",
                "problem_statement": "Check closed system energy invariance.",
                "hypothesis": "Total energy E remains constant in closed inertial frame.",
                "assumptions": ["No external work"],
                "evidence_refs": ["exp:calorimetry-01"],
                "initial_confidence": 0.9,
            },
            headers=res_headers,
        )
    ).json()
    ko_id = r_rec["knowledge_object_id"]

    # Researcher requests promotion -> creates pending Governance ApprovalRequest
    req_resp = await client.post(
        f"/api/v1/core/knowledge/{ko_id}/request-promotion",
        json={"rationale": "Ready for verified shared repository"},
        headers=res_headers,
    )
    assert req_resp.status_code == 201
    approval_id = req_resp.json()["id"]

    # Researcher lacks core:promote permission -> 403
    assert (
        await client.post(
            f"/api/v1/core/knowledge/{ko_id}/promote",
            json={"approval_id": approval_id},
            headers=res_headers,
        )
    ).status_code == 403

    # Admin cannot promote while approval is still pending -> 409
    assert (
        await client.post(
            f"/api/v1/core/knowledge/{ko_id}/promote",
            json={"approval_id": approval_id},
            headers=admin_headers,
        )
    ).status_code == 409

    # AI actor cannot promote even with admin role claim -> 403
    ai_token = create_access_token(
        subject=admin["id"],
        role=Role.GOVERNANCE_ADMIN.value,
        actor_type=ActorType.METAPHOR_AI.value,
        settings=test_settings,
    )
    assert (
        await client.post(
            f"/api/v1/core/knowledge/{ko_id}/promote",
            json={"approval_id": approval_id},
            headers={"Authorization": f"Bearer {ai_token}"},
        )
    ).status_code == 403

    # Admin approves the Governance gate, then promotes
    res_app = await client.post(
        f"/api/v1/governance/approvals/{approval_id}/resolve",
        json={"decision": "approved", "review_notes": "Verified by PI"},
        headers=admin_headers,
    )
    assert res_app.status_code == 200

    prom_resp = await client.post(
        f"/api/v1/core/knowledge/{ko_id}/promote",
        json={"approval_id": approval_id, "promotion_note": "Approved for shared E(t)"},
        headers=admin_headers,
    )
    assert prom_resp.status_code == 201, prom_resp.text
    promoted = prom_resp.json()
    assert promoted["origin"] == "verified_shared"
    assert promoted["parent_version_id"] == ko_id
    assert promoted["review_status"] == "verified"

    # Original human_staticos record stays intact in human_records alongside new verified_shared
    partition = (
        await client.get("/api/v1/core/knowledge", headers=admin_headers)
    ).json()
    assert any(item["id"] == ko_id for item in partition["human_records"])
    assert any(item["id"] == promoted["id"] for item in partition["verified_shared"])
