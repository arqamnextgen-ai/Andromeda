"""Tests for Phase 2 StaticOS: Cognitive Memory, Knowledge Genome, Reasoning Mirror, Calibration, Decisions, and Privacy."""

from cryptography.fernet import Fernet
from httpx import AsyncClient

from app.core.config import Settings, get_settings
from app.core.security import create_access_token
from app.modules.governance.permissions import ActorType, Role
from tests.conftest import register_and_login


async def _setup_two_researchers(client: AsyncClient) -> tuple[dict, str, dict, str]:
    admin, admin_token = await register_and_login(
        client,
        email="pi@andromeda.research",
        username="pi_lead",
        full_name="Principal Investigator",
    )
    res_b, res_b_token = await register_and_login(
        client,
        email="bob@andromeda.research",
        username="researcher_bob",
        full_name="Researcher Bob",
    )
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    await client.patch(
        f"/api/v1/governance/users/{res_b['id']}/role",
        json={"role": "researcher"},
        headers=admin_headers,
    )
    return admin, admin_token, res_b, res_b_token


async def test_cognitive_memory_crud_and_owner_isolation(client: AsyncClient) -> None:
    _, token_a, _, token_b = await _setup_two_researchers(client)
    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # Create memory as Researcher A
    create_resp = await client.post(
        "/api/v1/staticos/memories",
        json={
            "title": "Symmetry Breaking Observation",
            "content": "Independent priors prevent premature consensus collapse.",
            "memory_kind": "observation",
            "domain": "Cognitive_Science",
            "tags": ["priors", "epistemology"],
            "confidence": 0.85,
        },
        headers=headers_a,
    )
    assert create_resp.status_code == 201, create_resp.text
    mem = create_resp.json()
    assert mem["domain"] == "cognitive_science"
    assert mem["is_authorized_for_core"] is False

    # Researcher B cannot see, modify, or delete Researcher A's memory
    list_b = await client.get("/api/v1/staticos/memories", headers=headers_b)
    assert list_b.status_code == 200
    assert list_b.json() == []

    edit_b = await client.patch(
        f"/api/v1/staticos/memories/{mem['id']}",
        json={"title": "Tampered"},
        headers=headers_b,
    )
    assert edit_b.status_code == 403

    del_b = await client.delete(
        f"/api/v1/staticos/memories/{mem['id']}", headers=headers_b
    )
    assert del_b.status_code == 403

    # Researcher A edits, filters, authorizes for Core, and deletes
    edit_a = await client.patch(
        f"/api/v1/staticos/memories/{mem['id']}",
        json={"confidence": 0.92},
        headers=headers_a,
    )
    assert edit_a.status_code == 200
    assert edit_a.json()["confidence"] == 0.92

    auth_a = await client.post(
        f"/api/v1/staticos/memories/{mem['id']}/authorize-core",
        headers=headers_a,
    )
    assert auth_a.status_code == 200
    assert auth_a.json()["is_authorized_for_core"] is True

    del_a = await client.delete(
        f"/api/v1/staticos/memories/{mem['id']}", headers=headers_a
    )
    assert del_a.status_code == 204


async def test_encrypted_memory_requires_key_and_round_trips(
    client: AsyncClient, test_settings: Settings
) -> None:
    _, token_a = await register_and_login(
        client,
        email="alice@andromeda.research",
        username="alice",
        full_name="Alice Researcher",
    )
    headers = {"Authorization": f"Bearer {token_a}"}

    # Fails cleanly when DATA_ENCRYPTION_KEY is absent
    no_key_resp = await client.post(
        "/api/v1/staticos/memories",
        json={
            "title": "Private Note",
            "content": "Sensitive draft hypothesis",
            "encrypt_content": True,
        },
        headers=headers,
    )
    assert no_key_resp.status_code == 409

    # Configure encryption key via app dependency override and test round-trip
    enc_settings = test_settings.model_copy(
        update={"data_encryption_key": Fernet.generate_key().decode("utf-8")}
    )
    client._transport.app.dependency_overrides[get_settings] = lambda: enc_settings  # type: ignore[attr-defined]

    ok_resp = await client.post(
        "/api/v1/staticos/memories",
        json={
            "title": "Encrypted Note",
            "content": "Confidential proof sketch",
            "encrypt_content": True,
        },
        headers=headers,
    )
    assert ok_resp.status_code == 201
    assert ok_resp.json()["is_encrypted"] is True
    assert ok_resp.json()["content"] == "Confidential proof sketch"


async def test_knowledge_genome_and_structural_gap_detection(
    client: AsyncClient,
) -> None:
    _, token_a = await register_and_login(
        client,
        email="genome@andromeda.research",
        username="genome_user",
        full_name="Genome Architect",
    )
    headers = {"Authorization": f"Bearer {token_a}"}

    n1 = (
        await client.post(
            "/api/v1/staticos/genome/nodes",
            json={
                "label": "Bayesian Calibration",
                "domain": "statistics",
                "node_type": "theory",
                "definition": "Alignment of forecast probabilities with observed frequencies.",
                "evidence_refs": ["doi:10.1111/brier1950"],
                "confidence": 0.9,
            },
            headers=headers,
        )
    ).json()
    n2 = (
        await client.post(
            "/api/v1/staticos/genome/nodes",
            json={
                "label": "Unverified Scaling Assumption",
                "domain": "ml_theory",
                "node_type": "concept",
                "definition": "",
                "evidence_refs": [],
                "confidence": 0.35,
            },
            headers=headers,
        )
    ).json()
    n3 = (
        await client.post(
            "/api/v1/staticos/genome/nodes",
            json={
                "label": "Isolated Axiom",
                "domain": "logic",
                "node_type": "axiom",
                "definition": "A standalone formal premise awaiting linkage.",
                "evidence_refs": ["ref:axioms-1"],
                "confidence": 0.8,
            },
            headers=headers,
        )
    ).json()

    # Self-edge rejected
    self_edge = await client.post(
        "/api/v1/staticos/genome/edges",
        json={
            "source_node_id": n1["id"],
            "target_node_id": n1["id"],
            "relation_type": "supports",
        },
        headers=headers,
    )
    assert self_edge.status_code == 409

    # Add depends_on (low confidence target) and contradicts edge
    await client.post(
        "/api/v1/staticos/genome/edges",
        json={
            "source_node_id": n1["id"],
            "target_node_id": n2["id"],
            "relation_type": "depends_on",
            "rationale": "Testing low confidence dependency detection",
        },
        headers=headers,
    )
    await client.post(
        "/api/v1/staticos/genome/edges",
        json={
            "source_node_id": n1["id"],
            "target_node_id": n2["id"],
            "relation_type": "contradicts",
            "rationale": "Tension in empirical regime",
        },
        headers=headers,
    )

    gaps_resp = await client.get("/api/v1/staticos/genome/gaps", headers=headers)
    assert gaps_resp.status_code == 200
    gap_report = gaps_resp.json()
    assert gap_report["total_nodes"] == 3
    assert gap_report["total_edges"] == 2
    gap_types = {g["gap_type"] for g in gap_report["gaps"]}
    assert "isolated_concept" in gap_types
    assert "missing_definition" in gap_types
    assert "missing_evidence" in gap_types
    assert "low_confidence_dependency" in gap_types
    assert "unresolved_contradiction" in gap_types
    assert "unbridged_domain" in gap_types


async def test_reasoning_mirror_calibration_decisions_discovery_and_ai_isolation(
    client: AsyncClient, test_settings: Settings
) -> None:
    user, token = await register_and_login(
        client,
        email="scientist@andromeda.research",
        username="scientist_x",
        full_name="Scientist X",
    )
    headers = {"Authorization": f"Bearer {token}"}

    # Calibration before resolved outcomes reports insufficient_data (no fabricated numbers)
    cal_empty = await client.get(
        "/api/v1/staticos/metacognition/calibration", headers=headers
    )
    assert cal_empty.status_code == 200
    assert cal_empty.json()["status"] == "insufficient_data"
    assert cal_empty.json()["brier_score"] is None

    # Create two reasoning records and resolve them
    r1 = (
        await client.post(
            "/api/v1/staticos/reasoning",
            json={
                "title": "Pre-commitment reduces anchoring",
                "domain": "cognitive_science",
                "problem_statement": "Does independent recording prior to AI output preserve hypothesis diversity?",
                "hypothesis": "Independent pre-commitment increases hypothesis diversity.",
                "assumptions": ["Participants record hypotheses honestly"],
                "evidence_refs": ["study:pilot-01"],
                "initial_confidence": 0.8,
            },
            headers=headers,
        )
    ).json()
    r2 = (
        await client.post(
            "/api/v1/staticos/reasoning",
            json={
                "title": "Linear scaling assumption",
                "domain": "ml_theory",
                "problem_statement": "Does accuracy scale linearly in OOD regime?",
                "hypothesis": "Accuracy scales linearly.",
                "assumptions": ["IID distribution"],
                "evidence_refs": ["study:pilot-02"],
                "initial_confidence": 0.6,
            },
            headers=headers,
        )
    ).json()

    await client.patch(
        f"/api/v1/staticos/reasoning/{r1['id']}/outcome",
        json={"observed_outcome": "confirmed", "outcome_notes": "Verified in trial"},
        headers=headers,
    )
    await client.patch(
        f"/api/v1/staticos/reasoning/{r2['id']}/outcome",
        json={"observed_outcome": "refuted", "outcome_notes": "Sublinear drop observed"},
        headers=headers,
    )
    await client.post(
        f"/api/v1/staticos/reasoning/{r1['id']}/authorize-core", headers=headers
    )

    cal_computed = await client.get(
        "/api/v1/staticos/metacognition/calibration", headers=headers
    )
    cal = cal_computed.json()
    assert cal["status"] == "computed"
    assert cal["resolved_binary_records"] == 2
    # Brier = ((0.8-1)^2 + (0.6-0)^2)/2 = (0.04 + 0.36)/2 = 0.2
    assert cal["brier_score"] == 0.2

    # Decision record & retrospective outcome
    dec = (
        await client.post(
            "/api/v1/staticos/decisions",
            json={
                "title": "Adopt 4-arm protocol",
                "domain": "methodology",
                "context": "Need clean separation between conventional AI and Andromeda",
                "options_considered": ["2-arm", "4-arm"],
                "chosen_option": "4-arm",
                "rationale": "Isolates pre-commitment from disagreement surfacing",
                "expected_outcome": "Measurable calibration difference",
                "confidence": 0.85,
                "linked_reasoning_id": r1["id"],
            },
            headers=headers,
        )
    ).json()
    dec_upd = await client.patch(
        f"/api/v1/staticos/decisions/{dec['id']}/outcome",
        json={
            "actual_outcome": "Protocol accepted by review",
            "retrospective_notes": "Clear separation achieved",
        },
        headers=headers,
    )
    assert dec_upd.status_code == 200
    assert dec_upd.json()["actual_outcome"] == "Protocol accepted by review"

    # Discovery search & Learning evolution & Privacy export
    disc = await client.get(
        "/api/v1/staticos/discovery?q=anchoring", headers=headers
    )
    assert disc.status_code == 200
    assert len(disc.json()) == 1

    evo = await client.get("/api/v1/staticos/learning-evolution", headers=headers)
    assert evo.status_code == 200
    assert evo.json()["total_reasoning_records"] == 2
    assert evo.json()["total_decisions"] == 1

    export_resp = await client.get("/api/v1/staticos/privacy/export", headers=headers)
    assert export_resp.status_code == 200
    assert len(export_resp.json()["reasoning_records"]) == 2

    # Metaphor AI actor token is strictly denied access to StaticOS
    ai_token = create_access_token(
        subject=user["id"],
        role=Role.GOVERNANCE_ADMIN.value,
        actor_type=ActorType.METAPHOR_AI.value,
        settings=test_settings,
    )
    ai_resp = await client.get(
        "/api/v1/staticos/memories",
        headers={"Authorization": f"Bearer {ai_token}"},
    )
    assert ai_resp.status_code == 403
