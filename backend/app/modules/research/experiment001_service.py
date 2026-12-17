"""Service layer for Experiment 001: Dual Intelligence Scientific Discovery (4-Arm Protocol)."""

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.exceptions import ConflictError, ResourceNotFoundError
from app.modules.andromeda_core.collaboration_models import VerificationVerdict
from app.modules.andromeda_core.collaboration_schemas import (
    CollaborationSessionCreate,
    VerificationRunInput,
)
from app.modules.andromeda_core.collaboration_service import (
    initiate_collaboration_session,
    verify_collaboration_claim,
)
from app.modules.governance.permissions import ActorType
from app.modules.governance.service import record_audit_event
from app.modules.metaphor.models import SymbolicStatus
from app.modules.metaphor.schemas import MetaphorAnalyzeRequest
from app.modules.metaphor.service import run_metaphor_analysis
from app.modules.research.experiment001_models import (
    ExperimentalArm,
    Experiment001Trial,
)
from app.modules.research.experiment001_schemas import (
    ArmMetricsSummary,
    Experiment001ComparisonReport,
    Experiment001EvaluationInput,
    Experiment001TrialCreate,
)
from app.modules.research.math_models import compute_collaboration_gain
from app.modules.staticos.schemas import ReasoningRecordCreate
from app.modules.staticos.service import create_reasoning_record


def _evidence_coverage(
    evidence_refs: list[str], symbolic_verified: bool | None
) -> float:
    """Compute deterministic [0.0, 1.0] evidence coverage from refs + formal check."""
    ref_score = min(0.7, len(evidence_refs) * 0.35)
    sym_score = 0.3 if symbolic_verified is True else 0.0
    return round(min(1.0, ref_score + sym_score), 4)


def _mean_or_none(values: list[float]) -> float | None:
    if not values:
        return None
    return round(sum(values) / len(values), 4)


async def run_experiment001_trial(
    db: AsyncSession,
    *,
    user_id: str,
    payload: Experiment001TrialCreate,
    settings: Settings,
) -> Experiment001Trial:
    """Execute one controlled trial in one of the 4 Experiment 001 comparative arms."""
    human_reasoning_id: str | None = None
    ai_reasoning_id: str | None = None
    collaboration_session_id: str | None = None
    verification_success: bool | None = None
    final_hypothesis: str
    stated_confidence: float
    evidence_coverage: float

    if payload.arm == ExperimentalArm.HUMAN_ONLY:
        if not payload.human_hypothesis or payload.human_confidence is None:
            raise ConflictError(
                "human_only arm requires human_hypothesis and human_confidence."
            )
        h_rec = await create_reasoning_record(
            db,
            owner_user_id=user_id,
            payload=ReasoningRecordCreate(
                title=payload.problem_title,
                domain=payload.domain,
                problem_statement=payload.problem_statement,
                hypothesis=payload.human_hypothesis,
                assumptions=payload.human_assumptions,
                evidence_refs=payload.human_evidence_refs,
                initial_confidence=payload.human_confidence,
            ),
        )
        human_reasoning_id = h_rec.id
        final_hypothesis = h_rec.hypothesis
        stated_confidence = h_rec.initial_confidence
        evidence_coverage = _evidence_coverage(payload.human_evidence_refs, None)

    elif payload.arm == ExperimentalArm.METAPHOR_ONLY:
        ai_rec = await run_metaphor_analysis(
            db,
            requested_by_user_id=user_id,
            payload=MetaphorAnalyzeRequest(
                problem_id=f"exp001-{payload.problem_title[:24]}",
                domain=payload.domain,
                statement=payload.problem_statement,
                authorized_context=[],
                provider_name=payload.metaphor_provider_name,
                symbolic_check=payload.symbolic_check,
            ),
            settings=settings,
        )
        ai_reasoning_id = ai_rec.id
        final_hypothesis = ai_rec.hypothesis
        stated_confidence = ai_rec.confidence
        if payload.symbolic_check is not None:
            conj = ai_rec.symbolic_report.get("conjecture_proved")
            verification_success = (
                conj is True
                or (conj is None and ai_rec.symbolic_status == SymbolicStatus.SAT.value)
            )
        evidence_coverage = _evidence_coverage([], verification_success)

    elif payload.arm == ExperimentalArm.CONVENTIONAL_AI:
        # Conventional baseline: AI runs first without independent human pre-commitment
        if not payload.human_hypothesis or payload.human_confidence is None:
            raise ConflictError(
                "conventional_ai_assistance arm requires human_hypothesis (post-AI) and human_confidence."
            )
        ai_rec = await run_metaphor_analysis(
            db,
            requested_by_user_id=user_id,
            payload=MetaphorAnalyzeRequest(
                problem_id=f"conv-{payload.problem_title[:24]}",
                domain=payload.domain,
                statement=payload.problem_statement,
                authorized_context=[],
                provider_name=payload.metaphor_provider_name,
                symbolic_check=None,
            ),
            settings=settings,
        )
        ai_reasoning_id = ai_rec.id
        final_hypothesis = payload.human_hypothesis
        stated_confidence = payload.human_confidence
        evidence_coverage = _evidence_coverage(payload.human_evidence_refs, None)

    else:  # ExperimentalArm.ANDROMEDA_COLLABORATION
        if not payload.human_hypothesis or payload.human_confidence is None:
            raise ConflictError(
                "andromeda_collaboration arm requires human_hypothesis and human_confidence."
            )
        detail = await initiate_collaboration_session(
            db,
            user_id=user_id,
            payload=CollaborationSessionCreate(
                title=payload.problem_title,
                domain=payload.domain,
                problem_statement=payload.problem_statement,
                human_hypothesis=payload.human_hypothesis,
                human_assumptions=payload.human_assumptions,
                human_evidence_refs=payload.human_evidence_refs,
                human_confidence=payload.human_confidence,
                metaphor_provider_name=payload.metaphor_provider_name,
                symbolic_check=payload.symbolic_check,
            ),
            settings=settings,
        )
        collaboration_session_id = detail.session.id
        human_reasoning_id = detail.session.human_reasoning_id
        ai_reasoning_id = detail.session.ai_reasoning_id

        ver_run = await verify_collaboration_claim(
            db,
            session_id=detail.session.id,
            payload=VerificationRunInput(
                hypothesis_id=detail.discoveries[0].id if detail.discoveries else None,
                symbolic_check=payload.symbolic_check,
            ),
            current_user_id=user_id,
        )
        verification_success = ver_run.verdict in {
            VerificationVerdict.FORMALLY_PROVED.value,
            VerificationVerdict.EMPIRICALLY_SUPPORTED.value,
        }
        final_hypothesis = detail.human_hypothesis
        stated_confidence = payload.human_confidence
        evidence_coverage = _evidence_coverage(
            payload.human_evidence_refs, verification_success
        )

    trial = Experiment001Trial(
        participant_user_id=user_id,
        arm=payload.arm.value,
        domain=payload.domain.strip().lower(),
        problem_title=payload.problem_title,
        problem_statement=payload.problem_statement,
        final_hypothesis=final_hypothesis,
        human_reasoning_id=human_reasoning_id,
        ai_reasoning_id=ai_reasoning_id,
        collaboration_session_id=collaboration_session_id,
        stated_confidence=stated_confidence,
        evidence_coverage_score=evidence_coverage,
        completion_time_seconds=payload.completion_time_seconds,
        verification_success=verification_success,
        human_cognitive_workload=(
            None
            if payload.arm == ExperimentalArm.METAPHOR_ONLY
            else payload.human_cognitive_workload
        ),
        human_decision=payload.human_decision,
    )
    db.add(trial)
    await db.commit()
    await db.refresh(trial)

    await record_audit_event(
        db,
        actor_id=user_id,
        actor_type=ActorType.HUMAN,
        action="research.exp001.trial_recorded",
        resource_type="experiment_001_trial",
        resource_id=trial.id,
        outcome="success",
        details={"arm": trial.arm, "problem_title": trial.problem_title},
    )
    return trial


async def evaluate_experiment001_trial(
    db: AsyncSession,
    *,
    trial_id: str,
    payload: Experiment001EvaluationInput,
    evaluator_user_id: str,
) -> Experiment001Trial:
    """Record objective ground-truth evaluation and Brier calibration error."""
    trial = await db.get(Experiment001Trial, trial_id)
    if trial is None:
        raise ResourceNotFoundError("Experiment 001 trial not found.")

    target = 1.0 if payload.ground_truth_correct else 0.0
    brier_err = round((trial.stated_confidence - target) ** 2, 4)

    trial.is_evaluated = True
    trial.ground_truth_correct = payload.ground_truth_correct
    trial.accuracy_score = payload.accuracy_score
    trial.reasoning_quality_score = payload.reasoning_quality_score
    trial.brier_calibration_error = brier_err
    trial.evaluator_notes = payload.evaluator_notes
    trial.evaluated_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(trial)

    await record_audit_event(
        db,
        actor_id=evaluator_user_id,
        actor_type=ActorType.HUMAN,
        action="research.exp001.trial_evaluated",
        resource_type="experiment_001_trial",
        resource_id=trial.id,
        outcome="success",
        details={
            "arm": trial.arm,
            "accuracy_score": payload.accuracy_score,
            "brier_calibration_error": brier_err,
        },
    )
    return trial


async def list_experiment001_trials(db: AsyncSession) -> list[Experiment001Trial]:
    return list(
        (
            await db.scalars(
                select(Experiment001Trial).order_by(Experiment001Trial.created_at.desc())
            )
        ).all()
    )


async def build_experiment001_comparison(
    db: AsyncSession,
) -> Experiment001ComparisonReport:
    """Aggregate empirical metrics across all 4 arms without fabricating missing results."""
    trials = await list_experiment001_trials(db)
    by_arm: dict[ExperimentalArm, list[Experiment001Trial]] = {
        arm: [] for arm in ExperimentalArm
    }
    for t in trials:
        try:
            by_arm[ExperimentalArm(t.arm)].append(t)
        except ValueError:
            continue

    summaries: list[ArmMetricsSummary] = []
    mean_acc_by_arm: dict[ExperimentalArm, float | None] = {}

    for arm in ExperimentalArm:
        group = by_arm[arm]
        evaluated = [t for t in group if t.is_evaluated]
        ver_trials = [t for t in group if t.verification_success is not None]
        workloads = [
            t.human_cognitive_workload
            for t in group
            if t.human_cognitive_workload is not None
        ]

        mean_acc = _mean_or_none(
            [t.accuracy_score for t in evaluated if t.accuracy_score is not None]
        )
        mean_acc_by_arm[arm] = mean_acc

        summaries.append(
            ArmMetricsSummary(
                arm=arm,
                total_trials=len(group),
                evaluated_trials=len(evaluated),
                mean_accuracy=mean_acc,
                mean_reasoning_quality=_mean_or_none(
                    [
                        t.reasoning_quality_score
                        for t in evaluated
                        if t.reasoning_quality_score is not None
                    ]
                ),
                mean_evidence_coverage=_mean_or_none(
                    [t.evidence_coverage_score for t in group]
                ),
                mean_completion_time_seconds=_mean_or_none(
                    [t.completion_time_seconds for t in group]
                ),
                mean_brier_calibration_error=_mean_or_none(
                    [
                        t.brier_calibration_error
                        for t in evaluated
                        if t.brier_calibration_error is not None
                    ]
                ),
                verification_success_rate=_mean_or_none(
                    [1.0 if t.verification_success else 0.0 for t in ver_trials]
                ),
                mean_human_cognitive_workload=_mean_or_none(workloads),
            )
        )

    q_h = mean_acc_by_arm[ExperimentalArm.HUMAN_ONLY]
    q_a = mean_acc_by_arm[ExperimentalArm.METAPHOR_ONLY]
    q_ha = mean_acc_by_arm[ExperimentalArm.ANDROMEDA_COLLABORATION]

    gain = (
        compute_collaboration_gain(q_ha, q_h, q_a)
        if q_h is not None and q_a is not None and q_ha is not None
        else None
    )
    all_four_evaluated = all(s.evaluated_trials > 0 for s in summaries)

    return Experiment001ComparisonReport(
        experiment_name="EXPERIMENT 001 — DUAL INTELLIGENCE SCIENTIFIC DISCOVERY",
        conclusion_status=(
            "empirical_summary_ready" if all_four_evaluated else "insufficient_data"
        ),
        scientific_disclaimer=(
            "Empirical metrics reflect only recorded and evaluated trials. "
            "Collaboration superiority is never assumed without statistically grounded observation."
        ),
        arms=summaries,
        observed_collaboration_gain_accuracy=gain,
    )
