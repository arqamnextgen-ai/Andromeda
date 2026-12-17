"""SQLAlchemy 2.0 persistence models for Andromeda Research (Phase 6: AGI & Theoretical ASI Tracks)."""

from datetime import datetime
from enum import Enum
from uuid import uuid4

from sqlalchemy import JSON, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.modules.governance.models import utc_now


class ResearchTrack(str, Enum):
    """Parallel research environments required by Andromeda philosophy."""

    AGI = "agi"
    ASI_THEORETICAL = "asi_theoretical"


class ExperimentCategory(str, Enum):
    """Experiment classifications across AGI and theoretical ASI tracks."""

    GENERALISATION = "generalisation"
    CONTINUAL_LEARNING = "continual_learning"
    CROSS_DOMAIN_REASONING = "cross_domain_reasoning"
    ABSTRACT_REASONING = "abstract_reasoning"
    PLANNING = "planning"
    MEMORY = "memory"
    SCIENTIFIC_PROBLEM_SOLVING = "scientific_problem_solving"

    THEORETICAL_SCALING = "theoretical_scaling"
    CAPABILITY_FORECASTING = "capability_forecasting"
    ALGORITHMIC_EFFICIENCY = "algorithmic_efficiency"
    RECURSIVE_IMPROVEMENT_THEORY = "recursive_improvement_theory"
    ALIGNMENT_AND_CONTROL = "alignment_and_control"


class ResearchExperiment(Base):
    """Registered AGI or theoretical ASI research experiment with strict reproducibility metadata."""

    __tablename__ = "research_experiments"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    experiment_code: Mapped[str] = mapped_column(String(48), unique=True, index=True)
    track: Mapped[str] = mapped_column(String(32), index=True)
    category: Mapped[str] = mapped_column(String(48), index=True)
    title: Mapped[str] = mapped_column(String(240))
    hypothesis: Mapped[str] = mapped_column(Text)
    dataset_name: Mapped[str] = mapped_column(String(200))
    dataset_checksum: Mapped[str] = mapped_column(String(128), default="sha256:unspecified")
    baseline_description: Mapped[str] = mapped_column(Text)
    config_json: Mapped[dict] = mapped_column(JSON, default=dict)
    reproducibility_manifest: Mapped[dict] = mapped_column(JSON, default=dict)
    research_notes: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(32), default="registered")
    created_by_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, index=True
    )


class ExperimentRun(Base):
    """Executed empirical or theoretical-simulation run tied to a registered experiment."""

    __tablename__ = "experiment_runs"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    experiment_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("research_experiments.id"), index=True
    )
    run_mode: Mapped[str] = mapped_column(String(48))
    run_seed: Mapped[int] = mapped_column(Integer, default=42)
    q_human: Mapped[float | None] = mapped_column(Float, nullable=True)
    q_ai: Mapped[float | None] = mapped_column(Float, nullable=True)
    q_collaboration: Mapped[float | None] = mapped_column(Float, nullable=True)
    collaboration_gain: Mapped[float | None] = mapped_column(Float, nullable=True)
    capability_vector_json: Mapped[dict] = mapped_column(JSON, default=dict)
    results_json: Mapped[dict] = mapped_column(JSON, default=dict)
    metrics_json: Mapped[dict] = mapped_column(JSON, default=dict)
    reproducibility_manifest: Mapped[dict] = mapped_column(JSON, default=dict)
    research_notes: Mapped[str] = mapped_column(Text, default="")
    executed_by_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, index=True
    )
