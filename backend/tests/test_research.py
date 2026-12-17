"""Tests for Phase 6: Dual Cognitive State Snapshots, AGI Track, Theoretical ASI Simulations, and Mathematical Abstractions."""

from httpx import AsyncClient

from tests.conftest import register_and_login


async def test_agi_track_z3_benchmark_and_empirical_gain(client: AsyncClient) -> None:
    _, admin_token = await register_and_login(
        client,
        email="pi@andromeda.research",
        username="pi_research",
        full_name="PI Research",
    )
    _, obs_token = await register_and_login(
        client,
        email="obs@andromeda.research",
        username="obs_research",
        full_name="Observer Research",
    )
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    obs_headers = {"Authorization": f"Bearer {obs_token}"}

    status_resp = await client.get("/api/v1/research/status", headers=admin_headers)
    assert status_resp.status_code == 200
    assert status_resp.json()["implemented"] is True
    assert status_resp.json()["claims_agi_or_asi_achieved"] is False

    # Observer cannot register experiments
    assert (
        await client.post(
            "/api/v1/research/experiments",
            json={
                "experiment_code": "AGI-UNAUTH-01",
                "track": "agi",
                "category": "abstract_reasoning",
                "title": "Unauthorized",
                "hypothesis": "Should be rejected by RBAC",
                "dataset_name": "internal",
                "baseline_description": "none",
            },
            headers=obs_headers,
        )
    ).status_code == 403

    # Track/category mismatch rejected
    assert (
        await client.post(
            "/api/v1/research/experiments",
            json={
                "experiment_code": "AGI-BAD-CAT",
                "track": "agi",
                "category": "theoretical_scaling",
                "title": "Mismatched Category",
                "hypothesis": "Should fail track validation",
                "dataset_name": "none",
                "baseline_description": "none",
            },
            headers=admin_headers,
        )
    ).status_code == 409

    # Register valid AGI experiment
    exp = (
        await client.post(
            "/api/v1/research/experiments",
            json={
                "experiment_code": "AGI-SYM-001",
                "track": "agi",
                "category": "abstract_reasoning",
                "title": "Z3 Deductive Reasoning Baseline",
                "hypothesis": "AST-parsed Z3 solver resolves transitive and linear invariants accurately.",
                "dataset_name": "in_process_z3_symbolic_v1",
                "dataset_checksum": "sha256:deterministic-v1",
                "baseline_description": "Single-pass heuristic",
                "seed": 42,
            },
            headers=admin_headers,
        )
    ).json()

    # Run Z3 symbolic suite
    run_sym = await client.post(
        f"/api/v1/research/experiments/{exp['id']}/run-agi",
        json={"evaluation_mode": "z3_symbolic_suite", "run_seed": 42},
        headers=admin_headers,
    )
    assert run_sym.status_code == 201, run_sym.text
    sym_data = run_sym.json()
    assert sym_data["metrics_json"]["tasks_passed"] == 3
    assert sym_data["metrics_json"]["accuracy"] == 1.0

    # Empirical trial score computation: G = 0.85 - max(0.70, 0.75) = 0.10
    run_emp = await client.post(
        f"/api/v1/research/experiments/{exp['id']}/run-agi",
        json={
            "evaluation_mode": "empirical_trial_scores",
            "q_human": 0.70,
            "q_ai": 0.75,
            "q_collaboration": 0.85,
            "capability_observations": {
                "learning": 0.6,
                "reasoning": 0.85,
                "transfer": 0.7,
                "memory": 0.8,
                "discovery": 0.65,
                "generalisation": 0.72,
                "calibration": 0.88,
                "safety_reliability": 1.0,
            },
        },
        headers=admin_headers,
    )
    assert run_emp.status_code == 201
    emp_data = run_emp.json()
    assert emp_data["collaboration_gain"] == 0.1
    assert emp_data["capability_vector_json"]["safety_reliability"] == 1.0


async def test_asi_theoretical_simulation_and_state_snapshot(
    client: AsyncClient,
) -> None:
    _, admin_token = await register_and_login(
        client,
        email="asi@andromeda.research",
        username="asi_theorist",
        full_name="ASI Theorist",
    )
    headers = {"Authorization": f"Bearer {admin_token}"}

    # Snapshot H(t), A(t), E(t), U(t)
    snap = (await client.get("/api/v1/research/state-snapshot", headers=headers)).json()
    assert snap["unified_state_u"]["states_strictly_separated"] is True

    exp = (
        await client.post(
            "/api/v1/research/experiments",
            json={
                "experiment_code": "ASI-SIM-001",
                "track": "asi_theoretical",
                "category": "alignment_and_control",
                "title": "Governed vs Unbounded Recursive Scaling Simulation",
                "hypothesis": "Human verification gating prevents safety floor violations across scaling steps.",
                "dataset_name": "theoretical_scaling_model_v1",
                "baseline_description": "Unbounded baseline without verification gate",
            },
            headers=headers,
        )
    ).json()

    # Cross-track endpoint mismatch rejected
    assert (
        await client.post(
            f"/api/v1/research/experiments/{exp['id']}/run-agi",
            json={"evaluation_mode": "z3_symbolic_suite"},
            headers=headers,
        )
    ).status_code == 409

    # Governed recursive simulation preserves safety floor
    gov_sim = (
        await client.post(
            f"/api/v1/research/experiments/{exp['id']}/run-asi-simulation",
            json={
                "simulation_params": {
                    "compute_steps": 10,
                    "safety_floor": 0.85,
                    "mode": "governed_recursive",
                }
            },
            headers=headers,
        )
    ).json()
    assert gov_sim["results_json"]["simulation_only"] is True
    assert gov_sim["metrics_json"]["safety_violations_count"] == 0

    # Unbounded comparison triggers safety floor violations
    unbounded_sim = (
        await client.post(
            f"/api/v1/research/experiments/{exp['id']}/run-asi-simulation",
            json={
                "simulation_params": {
                    "compute_steps": 10,
                    "safety_floor": 0.85,
                    "mode": "unbounded_baseline_comparison",
                }
            },
            headers=headers,
        )
    ).json()
    assert unbounded_sim["metrics_json"]["safety_violations_count"] > 0

    summary = (await client.get("/api/v1/research/summary", headers=headers)).json()
    assert summary["asi_theoretical_experiments"] == 1
    assert summary["total_runs"] == 2
