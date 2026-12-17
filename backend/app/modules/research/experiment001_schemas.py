"""Pydantic v2 schemas for Experiment 001 (Dual Intelligence Scientific Discovery)."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.modules.metaphor.schemas import SymbolicConstraintRequest
from app.modules.research.experiment001_models import ExperimentalArm


class Experiment001TrialCreate(BaseModel):
    """Submit a trial under one of the four comparative arms."""

    arm: ExperimentalArm
    domain: str = Field(default="general", min_length=1, max_length=80)
    problem_title: str = Field(min_length=3, max_length=220)
    problem_statement: str = Field(min_length=5, max_length=15000)

    # Human fields (required for human-involved arms)
    human_hypothesis: str | None = Field(default=None, max_length=10000)
    human_assumptions: list[str] = Field(default_factory=list, max_length=30)
    human_evidence_refs: list[str] = Field(default_factory=list, max_length=30)
    human_confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    human_cognitive_workload: float | None = Field(default=None, ge=0.0, le=100.0)
    human_decision: str | None = Field(default=None, max_length=48)

    completion_time_seconds: float = Field(gt=0.0, le=86400.0)
    metaphor_provider_name: str | None = None
    symbolic_check: SymbolicConstraintRequest | None = None


class Experiment001EvaluationInput(BaseModel):
    """Record objective ground-truth scoring for an executed trial."""

    ground_truth_correct: bool
    accuracy_score: float = Field(ge=0.0, le=1.0)
    reasoning_quality_score: float = Field(ge=0.0, le=1.0)
    evaluator_notes: str = Field(default="", max_length=3000)


class Experiment001TrialRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    participant_user_id: str
    arm: ExperimentalArm
    domain: str
    problem_title: str
    problem_statement: str
    final_hypothesis: str
    human_reasoning_id: str | None
    ai_reasoning_id: str | None
    collaboration_session_id: str | None
    stated_confidence: float
    evidence_coverage_score: float
    completion_time_seconds: float
    verification_success: bool | None
    human_cognitive_workload: float | None
    human_decision: str | None
    is_evaluated: bool
    ground_truth_correct: bool | None
    accuracy_score: float | None
    reasoning_quality_score: float | None
    brier_calibration_error: float | None
    evaluator_notes: str | None
    created_at: datetime
    evaluated_at: datetime | None


class ArmMetricsSummary(BaseModel):
    arm: ExperimentalArm
    total_trials: int
    evaluated_trials: int
    mean_accuracy: float | None
    mean_reasoning_quality: float | None
    mean_evidence_coverage: float | None
    mean_completion_time_seconds: float | None
    mean_brier_calibration_error: float | None
    verification_success_rate: float | None
    mean_human_cognitive_workload: float | None


class Experiment001ComparisonReport(BaseModel):
    experiment_name: str
    conclusion_status: Literal["insufficient_data", "empirical_summary_ready"]
    scientific_disclaimer: str
    arms: list[ArmMetricsSummary]
    observed_collaboration_gain_accuracy: float | None
