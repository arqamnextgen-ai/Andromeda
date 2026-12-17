"""Tests for Phase 7: Experiment 001 (4-Arm Dual Intelligence Scientific Discovery)."""

from httpx import AsyncClient

from tests.conftest import register_and_login


async def test_experiment_001_four_arm_protocol_and_comparison(
    client: AsyncClient,
) -> None:
    _, pi_token = await register_and_login(
        client,
        email="pi@andromeda.research",
        username="pi_exp001",
        full_name="PI Experiment 001",
    )
    _, obs_token = await register_and_login(
        client,
        email="obs@andromeda.research",
        username="obs_exp001",
        full_name="Observer Exp 001",
    )
    pi_headers = {"Authorization": f"Bearer {pi_token}"}
    obs_headers = {"Authorization": f"Bearer {obs_token}"}

    # Before trials exist, comparison report reports insufficient_data with no fabricated numbers
    empty_cmp = (
        await client.get(
            "/api/v1/research/experiment-001/comparison", headers=pi_headers
        )
    ).json()
    assert empty_cmp["conclusion_status"] == "insufficient_data"
    assert empty_cmp["observed_collaboration_gain_accuracy"] is None

    # Observer cannot submit trials
    assert (
        await client.post(
            "/api/v1/research/experiment-001/trials",
            json={
                "arm": "human_only",
                "problem_title": "Unauthorized",
                "problem_statement": "Unauthorized trial",
                "human_hypothesis": "None",
                "human_confidence": 0.5,
                "completion_time_seconds": 10.0,
            },
            headers=obs_headers,
        )
    ).status_code == 403

    # Arm 1: Human Only
    t1 = (
        await client.post(
            "/api/v1/research/experiment-001/trials",
            json={
                "arm": "human_only",
                "domain": "mathematics",
                "problem_title": "Lower Bound Check",
                "problem_statement": "Given integer x > 0, find tightest integer lower bound.",
                "human_hypothesis": "x >= 1 holds for all positive integers.",
                "human_assumptions": ["x is integer"],
                "human_evidence_refs": ["proof:peano-1"],
                "human_confidence": 0.8,
                "human_cognitive_workload": 42.0,
                "completion_time_seconds": 45.0,
            },
            headers=pi_headers,
        )
    ).json()
    assert t1["human_reasoning_id"] is not None
    assert t1["ai_reasoning_id"] is None

    # Arm 2: Metaphor Only (with Z3 formal check)
    t2 = (
        await client.post(
            "/api/v1/research/experiment-001/trials",
            json={
                "arm": "metaphor_only",
                "domain": "mathematics",
                "problem_title": "Lower Bound Check",
                "problem_statement": "Given integer x > 0, find tightest integer lower bound.",
                "completion_time_seconds": 4.2,
                "symbolic_check": {
                    "variables": [{"name": "x", "var_type": "int"}],
                    "constraints": ["x > 0"],
                    "negate_conjecture": "x >= 1",
                },
            },
            headers=pi_headers,
        )
    ).json()
    assert t2["ai_reasoning_id"] is not None
    assert t2["human_cognitive_workload"] is None
    assert t2["verification_success"] is True

    # Arm 3: Conventional AI Assistance
    t3 = (
        await client.post(
            "/api/v1/research/experiment-001/trials",
            json={
                "arm": "conventional_ai_assistance",
                "domain": "mathematics",
                "problem_title": "Lower Bound Check",
                "problem_statement": "Given integer x > 0, find tightest integer lower bound.",
                "human_hypothesis": "Accepted AI draft hypothesis with minor edits.",
                "human_confidence": 0.7,
                "human_cognitive_workload": 30.0,
                "completion_time_seconds": 25.0,
            },
            headers=pi_headers,
        )
    ).json()
    assert t3["ai_reasoning_id"] is not None
    assert t3["collaboration_session_id"] is None

    # Arm 4: Andromeda Collaboration (full dual-intelligence + Z3 verification)
    t4 = (
        await client.post(
            "/api/v1/research/experiment-001/trials",
            json={
                "arm": "andromeda_collaboration",
                "domain": "mathematics",
                "problem_title": "Lower Bound Check",
                "problem_statement": "Given integer x > 0, find tightest integer lower bound.",
                "human_hypothesis": "x >= 1 holds for all positive integers.",
                "human_assumptions": ["x is integer"],
                "human_evidence_refs": ["proof:peano-1", "z3:check-1"],
                "human_confidence": 0.9,
                "human_cognitive_workload": 48.0,
                "human_decision": "approved",
                "completion_time_seconds": 38.0,
                "symbolic_check": {
                    "variables": [{"name": "x", "var_type": "int"}],
                    "constraints": ["x > 0"],
                    "negate_conjecture": "x >= 1",
                },
            },
            headers=pi_headers,
        )
    ).json()
    assert t4["collaboration_session_id"] is not None
    assert t4["verification_success"] is True
    assert t4["evidence_coverage_score"] == 1.0

    # Score all 4 trials against ground truth
    scores = [
        (t1["id"], True, 0.80, 0.85),
        (t2["id"], True, 0.75, 0.70),
        (t3["id"], False, 0.60, 0.65),
        (t4["id"], True, 0.95, 0.95),
    ]
    for tid, correct, acc, qual in scores:
        ev = await client.patch(
            f"/api/v1/research/experiment-001/trials/{tid}/evaluate",
            json={
                "ground_truth_correct": correct,
                "accuracy_score": acc,
                "reasoning_quality_score": qual,
                "evaluator_notes": "Evaluated against formal ground truth.",
            },
            headers=pi_headers,
        )
        assert ev.status_code == 200

    # Comparison report computes observed G = 0.95 - max(0.80, 0.75) = 0.15
    cmp_resp = (
        await client.get(
            "/api/v1/research/experiment-001/comparison", headers=pi_headers
        )
    ).json()
    assert cmp_resp["conclusion_status"] == "empirical_summary_ready"
    assert cmp_resp["observed_collaboration_gain_accuracy"] == 0.15
    assert len(cmp_resp["arms"]) == 4
