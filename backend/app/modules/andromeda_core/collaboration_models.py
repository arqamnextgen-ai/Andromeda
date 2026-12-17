"""SQLAlchemy 2.0 persistence models for Phase 5: Collaborative Reasoning, Disagreement Detection, Joint Discovery, and Verification."""

from datetime import datetime
from enum import Enum
from uuid import uuid4

from sqlalchemy import JSON, DateTime, Float, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.modules.governance.models import utc_now


class CollaborationStage(str, Enum):
    """Tracks progression along the 9-step Dual-Intelligence Protocol."""

    INDEPENDENT_ANALYSES_READY = "independent_analyses_ready"
    DISAGREEMENTS_MAPPED = "disagreements_mapped"
    DISCOVERY_GENERATED = "discovery_generated"
    VERIFIED = "verified"
    HUMAN_REVIEWED = "human_reviewed"
    PROMOTED = "promoted"


class DisagreementCategory(str, Enum):
    """Five epistemic comparison categories surfaced by the Disagreement Engine."""

    AGREEMENT = "agreement"
    CONTRADICTION = "contradiction"
    MISSING_INFORMATION = "missing_information"
    ALTERNATIVE_INTERPRETATION = "alternative_interpretation"
    UNVERIFIED_CLAIM = "unverified_claim"


class DiscoveryCandidateType(str, Enum):
    """Types of candidate hypotheses synthesized by the Joint Discovery Engine."""

    SYNTHESIS = "synthesis"
    DISCRIMINATING_TEST = "discriminating_test"
    FORMAL_CONJECTURE = "formal_conjecture"


class VerificationVerdict(str, Enum):
    """Outcomes from the Verification Engine."""

    UNVERIFIED = "unverified"
    FORMALLY_PROVED = "formally_proved"
    FORMALLY_REFUTED = "formally_refuted"
    EMPIRICALLY_SUPPORTED = "empirically_supported"
    INCONCLUSIVE = "inconclusive"


class CollaborationSession(Base):
    """Coordinates independent StaticOS and Metaphor reasoning through controlled Core comparison."""

    __tablename__ = "collaboration_sessions"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    initiated_by_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    title: Mapped[str] = mapped_column(String(240))
    domain: Mapped[str] = mapped_column(String(80), default="general", index=True)
    problem_statement: Mapped[str] = mapped_column(Text)

    human_reasoning_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("human_reasoning_records.id"), index=True
    )
    human_knowledge_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("knowledge_objects.id"), index=True
    )
    ai_reasoning_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("ai_reasoning_records.id"), index=True
    )
    ai_knowledge_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("knowledge_objects.id"), index=True
    )

    stage: Mapped[str] = mapped_column(
        String(40), default=CollaborationStage.INDEPENDENT_ANALYSES_READY.value
    )
    human_decision: Mapped[str] = mapped_column(String(32), default="pending")
    human_decision_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    approval_request_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("approval_requests.id"), nullable=True
    )
    promoted_knowledge_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("knowledge_objects.id"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, index=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )


class DisagreementItem(Base):
    """Structured finding produced by the Disagreement Detection Engine."""

    __tablename__ = "disagreement_items"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    session_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("collaboration_sessions.id"), index=True
    )
    category: Mapped[str] = mapped_column(String(40), index=True)
    severity: Mapped[str] = mapped_column(String(16), default="medium")
    summary: Mapped[str] = mapped_column(Text)
    human_position: Mapped[str] = mapped_column(Text, default="")
    ai_position: Mapped[str] = mapped_column(Text, default="")
    resolution_status: Mapped[str] = mapped_column(String(32), default="open")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class DiscoveryHypothesis(Base):
    """Candidate hypothesis synthesized by the Joint Discovery Engine."""

    __tablename__ = "discovery_hypotheses"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    session_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("collaboration_sessions.id"), index=True
    )
    candidate_type: Mapped[str] = mapped_column(String(32))
    title: Mapped[str] = mapped_column(String(220))
    hypothesis_statement: Mapped[str] = mapped_column(Text)
    testable_prediction: Mapped[str] = mapped_column(Text)
    confidence: Mapped[float] = mapped_column(Float, default=0.5)
    verification_status: Mapped[str] = mapped_column(
        String(32), default=VerificationVerdict.UNVERIFIED.value
    )
    verification_details: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class VerificationRun(Base):
    """Verification Engine audit record for a collaboration session or candidate hypothesis."""

    __tablename__ = "verification_runs"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    session_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("collaboration_sessions.id"), index=True
    )
    hypothesis_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("discovery_hypotheses.id"), nullable=True
    )
    method: Mapped[str] = mapped_column(String(32))
    verdict: Mapped[str] = mapped_column(String(32))
    evidence_coverage_score: Mapped[float] = mapped_column(Float, default=0.0)
    details_json: Mapped[dict] = mapped_column(JSON, default=dict)
    executed_by_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
