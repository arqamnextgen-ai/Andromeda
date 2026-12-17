"""SQLAlchemy 2.0 persistence models for StaticOS (Human Intelligence Subsystem)."""

from datetime import datetime
from enum import Enum
from uuid import uuid4

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.modules.governance.models import utc_now


class MemoryKind(str, Enum):
    """Classification of human-entered cognitive memory items."""

    EPISODIC = "episodic"
    SEMANTIC = "semantic"
    PROCEDURAL = "procedural"
    OBSERVATION = "observation"
    QUESTION = "question"


class GenomeNodeType(str, Enum):
    """Node types in a researcher's Knowledge Genome."""

    CONCEPT = "concept"
    AXIOM = "axiom"
    THEORY = "theory"
    METHOD = "method"
    PHENOMENON = "phenomenon"
    OPEN_QUESTION = "open_question"


class GenomeRelationType(str, Enum):
    """Typed directed relationships between Knowledge Genome concepts."""

    SUPPORTS = "supports"
    CONTRADICTS = "contradicts"
    GENERALIZES = "generalizes"
    DEPENDS_ON = "depends_on"
    ANALOGOUS_TO = "analogous_to"
    REFINES = "refines"


class OutcomeStatus(str, Enum):
    """Observed empirical outcome for a human reasoning record."""

    PENDING = "pending"
    CONFIRMED = "confirmed"
    REFUTED = "refuted"
    INCONCLUSIVE = "inconclusive"


class HumanCognitiveMemory(Base):
    """User-owned human cognitive memory record, strictly isolated from AI writes."""

    __tablename__ = "human_cognitive_memories"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    owner_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    title: Mapped[str] = mapped_column(String(200))
    content: Mapped[str] = mapped_column(Text)
    is_encrypted: Mapped[bool] = mapped_column(Boolean, default=False)
    memory_kind: Mapped[str] = mapped_column(
        String(32), default=MemoryKind.SEMANTIC.value, index=True
    )
    domain: Mapped[str] = mapped_column(String(80), default="general", index=True)
    tags: Mapped[list] = mapped_column(JSON, default=list)
    source_ref: Mapped[str | None] = mapped_column(String(300), nullable=True)
    confidence: Mapped[float] = mapped_column(Float, default=0.7)
    is_authorized_for_core: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, index=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )


class KnowledgeGenomeNode(Base):
    """Concept node inside a human investigator's Knowledge Genome."""

    __tablename__ = "knowledge_genome_nodes"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    owner_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    label: Mapped[str] = mapped_column(String(160), index=True)
    domain: Mapped[str] = mapped_column(String(80), default="general", index=True)
    node_type: Mapped[str] = mapped_column(
        String(32), default=GenomeNodeType.CONCEPT.value
    )
    definition: Mapped[str] = mapped_column(Text, default="")
    evidence_refs: Mapped[list] = mapped_column(JSON, default=list)
    confidence: Mapped[float] = mapped_column(Float, default=0.7)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )


class KnowledgeGenomeEdge(Base):
    """Directed semantic relationship connecting two Knowledge Genome nodes."""

    __tablename__ = "knowledge_genome_edges"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    owner_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    source_node_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("knowledge_genome_nodes.id"), index=True
    )
    target_node_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("knowledge_genome_nodes.id"), index=True
    )
    relation_type: Mapped[str] = mapped_column(String(32), index=True)
    strength: Mapped[float] = mapped_column(Float, default=0.8)
    rationale: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class HumanReasoningRecord(Base):
    """Evidence-linked independent human hypothesis and confidence calibration record."""

    __tablename__ = "human_reasoning_records"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    owner_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    knowledge_object_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("knowledge_objects.id"), nullable=True
    )
    title: Mapped[str] = mapped_column(String(220))
    domain: Mapped[str] = mapped_column(String(80), default="general", index=True)
    problem_statement: Mapped[str] = mapped_column(Text)
    hypothesis: Mapped[str] = mapped_column(Text)
    assumptions: Mapped[list] = mapped_column(JSON, default=list)
    evidence_refs: Mapped[list] = mapped_column(JSON, default=list)
    initial_confidence: Mapped[float] = mapped_column(Float)
    observed_outcome: Mapped[str] = mapped_column(
        String(32), default=OutcomeStatus.PENDING.value, index=True
    )
    outcome_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_authorized_for_core: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, index=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )


class DecisionRecord(Base):
    """Preserved human decision rationale and retrospective outcome tracking."""

    __tablename__ = "decision_records"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    owner_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    linked_reasoning_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("human_reasoning_records.id"), nullable=True
    )
    title: Mapped[str] = mapped_column(String(220))
    domain: Mapped[str] = mapped_column(String(80), default="general", index=True)
    context: Mapped[str] = mapped_column(Text)
    options_considered: Mapped[list] = mapped_column(JSON, default=list)
    chosen_option: Mapped[str] = mapped_column(String(240))
    rationale: Mapped[str] = mapped_column(Text)
    expected_outcome: Mapped[str] = mapped_column(Text)
    confidence: Mapped[float] = mapped_column(Float)
    actual_outcome: Mapped[str | None] = mapped_column(Text, nullable=True)
    retrospective_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )
