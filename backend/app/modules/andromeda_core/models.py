"""SQLAlchemy 2.0 persistence models for Andromeda Core (Phase 4: Dual Representation, Translation, Provenance)."""

from datetime import datetime
from enum import Enum
from uuid import uuid4

from sqlalchemy import JSON, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.modules.governance.models import utc_now


class EvidenceType(str, Enum):
    """Classification of structured provenance evidence."""

    EMPIRICAL_DATASET = "empirical_dataset"
    PEER_REVIEWED_PAPER = "peer_reviewed_paper"
    FORMAL_PROOF = "formal_proof"
    OBSERVATION = "observation"
    BENCHMARK_RUN = "benchmark_run"


class TargetRepresentation(str, Enum):
    """Target representation schema for Cross-Intelligence Translation."""

    CANONICAL_CORE_FRAME = "canonical_core_frame"
    STATICOS_GENOME_FRAME = "staticos_genome_frame"
    METAPHOR_SYMBOLIC_FRAME = "metaphor_symbolic_frame"


class KnowledgeRevision(Base):
    """Immutable version snapshot for a KnowledgeObject."""

    __tablename__ = "knowledge_revisions"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    knowledge_object_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("knowledge_objects.id"), index=True
    )
    version: Mapped[int] = mapped_column(Integer)
    origin: Mapped[str] = mapped_column(String(32))
    content: Mapped[str] = mapped_column(Text)
    evidence_refs: Mapped[list] = mapped_column(JSON, default=list)
    confidence: Mapped[float] = mapped_column(Float)
    review_status: Mapped[str] = mapped_column(String(32))
    permissions_scope: Mapped[str] = mapped_column(String(32))
    changed_by_actor_id: Mapped[str] = mapped_column(String(64))
    change_note: Mapped[str] = mapped_column(String(300), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class EvidenceLink(Base):
    """Explicit provenance evidence record attached to a KnowledgeObject."""

    __tablename__ = "evidence_links"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    knowledge_object_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("knowledge_objects.id"), index=True
    )
    evidence_ref: Mapped[str] = mapped_column(String(400))
    evidence_type: Mapped[str] = mapped_column(
        String(32), default=EvidenceType.OBSERVATION.value
    )
    source_origin: Mapped[str] = mapped_column(String(32))
    verification_note: Mapped[str] = mapped_column(Text, default="")
    added_by_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class CrossIntelligenceTranslation(Base):
    """Non-destructive translation between StaticOS, Metaphor, and Core canonical frames."""

    __tablename__ = "cross_intelligence_translations"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    source_knowledge_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("knowledge_objects.id"), index=True
    )
    source_origin: Mapped[str] = mapped_column(String(32))
    target_representation: Mapped[str] = mapped_column(
        String(40), default=TargetRepresentation.CANONICAL_CORE_FRAME.value
    )
    canonical_claims: Mapped[list] = mapped_column(JSON, default=list)
    extracted_terms: Mapped[list] = mapped_column(JSON, default=list)
    symbolic_expressions: Mapped[list] = mapped_column(JSON, default=list)
    translation_fidelity_notes: Mapped[list] = mapped_column(JSON, default=list)
    created_by_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
