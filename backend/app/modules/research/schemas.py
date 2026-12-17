"""Pydantic v2 schemas for Andromeda Research (Phase 6)."""

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from app.modules.research.math_models import ScalingSimulationParams
from app.modules.research.models import ExperimentCategory, ResearchTrack
from app.modules.research.protocols import CapabilityVector


class DualCognitiveStateSnapshot(BaseModel):
    """Observed empirical snapshot of H(t), A(t), E(t), and U(t) = Phi(H(t), A(t), E(t))."""

    timestamp_utc: datetime
    human_state_h: dict[str, int]
    ai_state_a: dict[str, int]
    shared_evidence_e: dict[str, int]
    unified_state_u: dict[str, Any]


class ResearchExperimentCreate(BaseModel):
    experiment_code: str = Field(min_length=3, max_length=48, pattern=r"^[A-Za-z0-9_-]+$")
    track: ResearchTrack
    category: ExperimentCategory
    title: str = Field(min_length=3, max_length=240)
    hypothesis: str = Field(min_length=5, max_length=10000)
    dataset_name: str = Field(min_length=2, max_length=200)
    dataset_checksum: str = Field(default="sha256:pending", max_length=128)
    baseline_description: str = Field(min_length=3, max_length=5000)
    config_json: dict[str, Any] = Field(default_factory=dict)
    seed: int = Field(default=42, ge=0)
    research_notes: str = Field(default="", max_length=10000)


class ResearchExperimentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    experiment_code: str
    track: ResearchTrack
    category: ExperimentCategory
    title: str
    hypothesis: str
    dataset_name: str
    dataset_checksum: str
    baseline_description: str
    config_json: dict[str, Any]
    reproducibility_manifest: dict[str, Any]
    research_notes: str
    status: str
    created_by_user_id: str
    created_at: datetime


class AgiBenchmarkRunInput(BaseModel):
    """Execute an AGI track run using either an in-process Z3 symbolic suite or observed trial metrics."""

    evaluation_mode: Literal["z3_symbolic_suite", "empirical_trial_scores"] = "z3_symbolic_suite"
    run_seed: int = Field(default=42, ge=0)
    q_human: float | None = Field(default=None, ge=0.0, le=1.0)
    q_ai: float | None = Field(default=None, ge=0.0, le=1.0)
    q_collaboration: float | None = Field(default=None, ge=0.0, le=1.0)
    capability_observations: dict[str, float] = Field(default_factory=dict)
    research_notes: str = Field(default="", max_length=5000)


class AsiSimulationRunInput(BaseModel):
    """Execute a strictly theoretical ASI scaling & alignment simulation."""

    run_seed: int = Field(default=42, ge=0)
    simulation_params: ScalingSimulationParams = Field(
        default_factory=ScalingSimulationParams
    )
    research_notes: str = Field(default="", max_length=5000)


class ExperimentRunRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    experiment_id: str
    run_mode: str
    run_seed: int
    q_human: float | None
    q_ai: float | None
    q_collaboration: float | None
    collaboration_gain: float | None
    capability_vector_json: dict[str, Any]
    results_json: dict[str, Any]
    metrics_json: dict[str, Any]
    reproducibility_manifest: dict[str, Any]
    research_notes: str
    executed_by_user_id: str
    created_at: datetime


class ResearchSummaryRead(BaseModel):
    total_experiments: int
    agi_experiments: int
    asi_theoretical_experiments: int
    total_runs: int
    latest_capability_vector: CapabilityVector | None
