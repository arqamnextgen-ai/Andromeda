"""Service layer for Andromeda Research: Dual State Snapshots, AGI Benchmarks, and Theoretical ASI Simulations."""

import platform
from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.exceptions import ConflictError, ResourceNotFoundError
from app.modules.andromeda_core.collaboration_models import (
    CollaborationSession,
    DisagreementItem,
    VerificationRun,
)
from app.modules.governance.models import KnowledgeObject, KnowledgeOrigin
from app.modules.governance.permissions import ActorType
from app.modules.governance.service import record_audit_event
from app.modules.metaphor.models import (
    AIConceptProposal,
    AIMemoryItem,
    AIReasoningRecord,
)
from app.modules.research.evaluators import (
    evaluate_empirical_trial_inputs,
    evaluate_z3_symbolic_benchmark,
)
from app.modules.research.math_models import (
    compute_capability_vector,
    simulate_theoretical_scaling,
)
from app.modules.research.models import (
    ExperimentCategory,
    ExperimentRun,
    ResearchExperiment,
    ResearchTrack,
)
from app.modules.research.schemas import (
    AgiBenchmarkRunInput,
    AsiSimulationRunInput,
    DualCognitiveStateSnapshot,
    ResearchExperimentCreate,
    ResearchSummaryRead,
)
from app.modules.staticos.models import (
    DecisionRecord,
    HumanCognitiveMemory,
    HumanReasoningRecord,
    KnowledgeGenomeNode,
)

_AGI_CATEGORIES = frozenset(
    {
        ExperimentCategory.GENERALISATION.value,
        ExperimentCategory.CONTINUAL_LEARNING.value,
        ExperimentCategory.CROSS_DOMAIN_REASONING.value,
        ExperimentCategory.ABSTRACT_REASONING.value,
        ExperimentCategory.PLANNING.value,
        ExperimentCategory.MEMORY.value,
        ExperimentCategory.SCIENTIFIC_PROBLEM_SOLVING.value,
    }
)

_ASI_CATEGORIES = frozenset(
    {
        ExperimentCategory.THEORETICAL_SCALING.value,
        ExperimentCategory.CAPABILITY_FORECASTING.value,
        ExperimentCategory.ALGORITHMIC_EFFICIENCY.value,
        ExperimentCategory.RECURSIVE_IMPROVEMENT_THEORY.value,
        ExperimentCategory.ALIGNMENT_AND_CONTROL.value,
    }
)


async def get_dual_cognitive_state_snapshot(
    db: AsyncSession, *, owner_user_id: str
) -> DualCognitiveStateSnapshot:
    """Observe actual persisted counts for H(t), A(t), E(t), and U(t) = Phi(H(t), A(t), E(t))."""
    h_mem = await db.scalar(
        select(func.count(HumanCognitiveMemory.id)).where(
            HumanCognitiveMemory.owner_user_id == owner_user_id
        )
    ) or 0
    h_nodes = await db.scalar(
        select(func.count(KnowledgeGenomeNode.id)).where(
            KnowledgeGenomeNode.owner_user_id == owner_user_id
        )
    ) or 0
    h_reason = await db.scalar(
        select(func.count(HumanReasoningRecord.id)).where(
            HumanReasoningRecord.owner_user_id == owner_user_id
        )
    ) or 0
    h_dec = await db.scalar(
        select(func.count(DecisionRecord.id)).where(
            DecisionRecord.owner_user_id == owner_user_id
        )
    ) or 0

    a_reason = await db.scalar(select(func.count(AIReasoningRecord.id))) or 0
    a_mem = await db.scalar(select(func.count(AIMemoryItem.id))) or 0
    a_concepts = await db.scalar(select(func.count(AIConceptProposal.id))) or 0

    e_shared = await db.scalar(
        select(func.count(KnowledgeObject.id)).where(
            KnowledgeObject.origin == KnowledgeOrigin.VERIFIED_SHARED.value
        )
    ) or 0

    u_sessions = await db.scalar(
        select(func.count(CollaborationSession.id)).where(
            CollaborationSession.initiated_by_user_id == owner_user_id
        )
    ) or 0
    u_disagreements = await db.scalar(select(func.count(DisagreementItem.id))) or 0
    u_verifications = await db.scalar(select(func.count(VerificationRun.id))) or 0

    return DualCognitiveStateSnapshot(
        timestamp_utc=datetime.now(timezone.utc),
        human_state_h={
            "cognitive_memories": h_mem,
            "genome_nodes": h_nodes,
            "reasoning_records": h_reason,
            "decision_records": h_dec,
        },
        ai_state_a={
            "ai_reasoning_records": a_reason,
            "ai_memory_items": a_mem,
            "ai_concept_proposals": a_concepts,
        },
        shared_evidence_e={
            "verified_shared_knowledge_objects": e_shared,
        },
        unified_state_u={
            "collaboration_sessions": u_sessions,
            "disagreement_items": u_disagreements,
            "verification_runs": u_verifications,
            "states_strictly_separated": True,
        },
    )


async def register_experiment(
    db: AsyncSession,
    *,
    payload: ResearchExperimentCreate,
    user_id: str,
    settings: Settings,
) -> ResearchExperiment:
    """Register a reproducible AGI or theoretical ASI research experiment."""
    if payload.track == ResearchTrack.AGI and payload.category.value not in _AGI_CATEGORIES:
        raise ConflictError(
            f"Category '{payload.category.value}' belongs to ASI theoretical track, not AGI."
        )
    if (
        payload.track == ResearchTrack.ASI_THEORETICAL
        and payload.category.value not in _ASI_CATEGORIES
    ):
        raise ConflictError(
            f"Category '{payload.category.value}' belongs to AGI track, not ASI theoretical track."
        )

    existing = await db.scalar(
        select(ResearchExperiment).where(
            ResearchExperiment.experiment_code == payload.experiment_code
        )
    )
    if existing is not None:
        raise ConflictError(
            f"Experiment code '{payload.experiment_code}' is already registered."
        )

    manifest = {
        "seed": payload.seed,
        "python_version": platform.python_version(),
        "app_version": settings.app_version,
        "registered_at_utc": datetime.now(timezone.utc).isoformat(),
    }

    exp = ResearchExperiment(
        experiment_code=payload.experiment_code,
        track=payload.track.value,
        category=payload.category.value,
        title=payload.title,
        hypothesis=payload.hypothesis,
        dataset_name=payload.dataset_name,
        dataset_checksum=payload.dataset_checksum,
        baseline_description=payload.baseline_description,
        config_json=payload.config_json,
        reproducibility_manifest=manifest,
        research_notes=payload.research_notes,
        status="registered",
        created_by_user_id=user_id,
    )
    db.add(exp)
    await db.commit()
    await db.refresh(exp)

    await record_audit_event(
        db,
        actor_id=user_id,
        actor_type=ActorType.HUMAN,
        action="research.experiment.registered",
        resource_type="research_experiment",
        resource_id=exp.id,
        outcome="success",
        details={"experiment_code": exp.experiment_code, "track": exp.track},
    )
    return exp


async def list_experiments(
    db: AsyncSession, *, track: ResearchTrack | None = None
) -> list[ResearchExperiment]:
    stmt = select(ResearchExperiment).order_by(ResearchExperiment.created_at.desc())
    if track is not None:
        stmt = stmt.where(ResearchExperiment.track == track.value)
    return list((await db.scalars(stmt)).all())


async def execute_agi_run(
    db: AsyncSession,
    *,
    experiment_id: str,
    payload: AgiBenchmarkRunInput,
    user_id: str,
    settings: Settings,
) -> ExperimentRun:
    """Execute an AGI track evaluation run without fabricating metrics."""
    exp = await db.get(ResearchExperiment, experiment_id)
    if exp is None:
        raise ResourceNotFoundError("Research experiment not found.")
    if exp.track != ResearchTrack.AGI.value:
        raise ConflictError("Use the ASI simulation endpoint for theoretical ASI experiments.")

    if payload.evaluation_mode == "z3_symbolic_suite":
        eval_out = evaluate_z3_symbolic_benchmark()
        q_h = None
        q_a = None
        q_ha = None
        gain = None
        vec = eval_out["capability_vector"]
        results = {
            "evaluation_mode": "z3_symbolic_suite",
            "benchmark_suite": eval_out["benchmark_suite"],
            "task_results": eval_out["task_results"],
            "note": eval_out["note"],
        }
        metrics = {
            "tasks_total": eval_out["tasks_total"],
            "tasks_passed": eval_out["tasks_passed"],
            "accuracy": eval_out["accuracy"],
            "capability_mean_index": eval_out["capability_mean_index"],
        }
    else:
        if (
            payload.q_human is None
            or payload.q_ai is None
            or payload.q_collaboration is None
        ):
            raise ConflictError(
                "empirical_trial_scores mode requires q_human, q_ai, and q_collaboration."
            )
        eval_out = evaluate_empirical_trial_inputs(
            q_human=payload.q_human,
            q_ai=payload.q_ai,
            q_collaboration=payload.q_collaboration,
            capability_observations=payload.capability_observations,
        )
        q_h = payload.q_human
        q_a = payload.q_ai
        q_ha = payload.q_collaboration
        gain = eval_out["collaboration_gain"]
        vec = eval_out["capability_vector"]
        results = {"evaluation_mode": "empirical_trial_scores"}
        metrics = {
            "collaboration_gain": gain,
            "capability_mean_index": eval_out["capability_mean_index"],
        }

    run = ExperimentRun(
        experiment_id=exp.id,
        run_mode=payload.evaluation_mode,
        run_seed=payload.run_seed,
        q_human=q_h,
        q_ai=q_a,
        q_collaboration=q_ha,
        collaboration_gain=gain,
        capability_vector_json=vec,
        results_json=results,
        metrics_json=metrics,
        reproducibility_manifest={
            "seed": payload.run_seed,
            "python_version": platform.python_version(),
            "app_version": settings.app_version,
            "executed_at_utc": datetime.now(timezone.utc).isoformat(),
        },
        research_notes=payload.research_notes,
        executed_by_user_id=user_id,
    )
    db.add(run)
    exp.status = "completed"
    await db.commit()
    await db.refresh(run)

    await record_audit_event(
        db,
        actor_id=user_id,
        actor_type=ActorType.HUMAN,
        action="research.agi.run_executed",
        resource_type="experiment_run",
        resource_id=run.id,
        outcome="success",
        details={"experiment_code": exp.experiment_code, "run_mode": run.run_mode},
    )
    return run


async def execute_asi_simulation_run(
    db: AsyncSession,
    *,
    experiment_id: str,
    payload: AsiSimulationRunInput,
    user_id: str,
    settings: Settings,
) -> ExperimentRun:
    """Execute a strictly theoretical, simulation-only ASI scaling/alignment run."""
    exp = await db.get(ResearchExperiment, experiment_id)
    if exp is None:
        raise ResourceNotFoundError("Research experiment not found.")
    if exp.track != ResearchTrack.ASI_THEORETICAL.value:
        raise ConflictError("Use the AGI run endpoint for empirical AGI experiments.")

    sim = simulate_theoretical_scaling(payload.simulation_params)
    vec = compute_capability_vector(
        {
            "safety_reliability": sim["final_safety_score"],
            "reasoning": sim["final_projected_capability"]
            if payload.simulation_params.mode == "governed_recursive"
            else 0.0,
        }
    )

    run = ExperimentRun(
        experiment_id=exp.id,
        run_mode=f"asi_simulation:{payload.simulation_params.mode}",
        run_seed=payload.run_seed,
        capability_vector_json=vec.model_dump(),
        results_json=sim,
        metrics_json={
            "simulation_only": True,
            "final_projected_capability": sim["final_projected_capability"],
            "final_safety_score": sim["final_safety_score"],
            "safety_violations_count": sim["safety_violations_count"],
        },
        reproducibility_manifest={
            "seed": payload.run_seed,
            "simulation_params": payload.simulation_params.model_dump(),
            "app_version": settings.app_version,
            "executed_at_utc": datetime.now(timezone.utc).isoformat(),
        },
        research_notes=payload.research_notes,
        executed_by_user_id=user_id,
    )
    db.add(run)
    exp.status = "completed"
    await db.commit()
    await db.refresh(run)

    await record_audit_event(
        db,
        actor_id=user_id,
        actor_type=ActorType.HUMAN,
        action="research.asi.simulation_executed",
        resource_type="experiment_run",
        resource_id=run.id,
        outcome="success",
        details={
            "experiment_code": exp.experiment_code,
            "simulation_only": True,
            "safety_violations_count": sim["safety_violations_count"],
        },
    )
    return run


async def list_experiment_runs(
    db: AsyncSession, *, experiment_id: str | None = None
) -> list[ExperimentRun]:
    stmt = select(ExperimentRun).order_by(ExperimentRun.created_at.desc())
    if experiment_id is not None:
        stmt = stmt.where(ExperimentRun.experiment_id == experiment_id)
    return list((await db.scalars(stmt)).all())


async def get_research_summary(db: AsyncSession) -> ResearchSummaryRead:
    total = await db.scalar(select(func.count(ResearchExperiment.id))) or 0
    agi = await db.scalar(
        select(func.count(ResearchExperiment.id)).where(
            ResearchExperiment.track == ResearchTrack.AGI.value
        )
    ) or 0
    asi = await db.scalar(
        select(func.count(ResearchExperiment.id)).where(
            ResearchExperiment.track == ResearchTrack.ASI_THEORETICAL.value
        )
    ) or 0
    runs = await db.scalar(select(func.count(ExperimentRun.id))) or 0
    latest_run = await db.scalar(
        select(ExperimentRun).order_by(ExperimentRun.created_at.desc()).limit(1)
    )
    latest_vec = (
        compute_capability_vector(latest_run.capability_vector_json)
        if latest_run and latest_run.capability_vector_json
        else None
    )
    return ResearchSummaryRead(
        total_experiments=total,
        agi_experiments=agi,
        asi_theoretical_experiments=asi,
        total_runs=runs,
        latest_capability_vector=latest_vec,
    )
