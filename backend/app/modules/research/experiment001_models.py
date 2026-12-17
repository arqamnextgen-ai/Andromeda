"""SQLAlchemy 2.0 persistence model for Experiment 001: Dual Intelligence Scientific Discovery."""

from datetime import datetime
from enum import Enum
from uuid import uuid4

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.modules.governance.models import utc_now


class ExperimentalArm(str, Enum):
    """Four required comparative arms for Experiment 001."""

    HUMAN_ONLY = "human_only"
    METAPHOR_ONLY = "metaphor_only"
    CONVENTIONAL_AI = "conventional_ai_assistance"
    ANDROMEDA_COLLABORATION = "andromeda_collaboration"


class Experiment001Trial(Base):
    """Empirical trial record for Experiment 001 across all 7 required metrics."""

    __tablename__ = "experiment_001_trials"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    participant_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    arm: Mapped[str] = mapped_column(String(40), index=True)
    domain: Mapped[str] = mapped_column(String(80), default="general", index=True)
    problem_title: Mapped[str] = mapped_column(String(220))
    problem_statement: Mapped[str] = mapped_column(Text)
    final_hypothesis: Mapped[str] = mapped_column(Text)

    # Linked subsystem artifacts
    human_reasoning_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("human_reasoning_records.id"), nullable=True
    )
    ai_reasoning_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("ai_reasoning_records.id"), nullable=True
    )
    collaboration_session_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("collaboration_sessions.id"), nullable=True
    )

    # Measured & evaluated metrics (Section 8)
    stated_confidence: Mapped[float] = mapped_column(Float)
    evidence_coverage_score: Mapped[float] = mapped_column(Float, default=0.0)
    completion_time_seconds: Mapped[float] = mapped_column(Float)
    verification_success: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    human_cognitive_workload: Mapped[float | None] = mapped_column(Float, nullable=True)
    human_decision: Mapped[str | None] = mapped_column(String(48), nullable=True)

    # Ground-truth evaluation fields (populated during evaluation)
    is_evaluated: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    ground_truth_correct: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    accuracy_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    reasoning_quality_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    brier_calibration_error: Mapped[float | None] = mapped_column(Float, nullable=True)
    evaluator_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, index=True
    )
    evaluated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
