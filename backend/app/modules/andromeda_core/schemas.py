"""Pydantic v2 schemas for Andromeda Core (Phase 4)."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from app.modules.andromeda_core.models import EvidenceType, TargetRepresentation
from app.modules.governance.models import (
    KnowledgeOrigin,
    PermissionScope,
    ReviewStatus,
)


class KnowledgeObjectRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    origin: KnowledgeOrigin
    owner_user_id: str | None
    title: str
    content: str
    evidence_refs: list[str]
    confidence: float
    version: int
    parent_version_id: str | None
    review_status: ReviewStatus
    permissions_scope: PermissionScope
    created_at: datetime
    updated_at: datetime


class DualKnowledgePartitionRead(BaseModel):
    """Partitioned view preserving strict separation of human, AI, and verified shared knowledge."""

    human_records: list[KnowledgeObjectRead]
    machine_records: list[KnowledgeObjectRead]
    verified_shared: list[KnowledgeObjectRead]


class KnowledgeRevisionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    knowledge_object_id: str
    version: int
    origin: str
    content: str
    evidence_refs: list[str]
    confidence: float
    review_status: str
    permissions_scope: str
    changed_by_actor_id: str
    change_note: str
    created_at: datetime


class EvidenceLinkCreate(BaseModel):
    evidence_ref: str = Field(min_length=2, max_length=400)
    evidence_type: EvidenceType = EvidenceType.OBSERVATION
    verification_note: str = Field(default="", max_length=2000)


class EvidenceLinkRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    knowledge_object_id: str
    evidence_ref: str
    evidence_type: EvidenceType
    source_origin: str
    verification_note: str
    added_by_user_id: str
    created_at: datetime


class TranslateKnowledgeRequest(BaseModel):
    target_representation: TargetRepresentation = (
        TargetRepresentation.CANONICAL_CORE_FRAME
    )


class TranslationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    source_knowledge_id: str
    source_origin: str
    target_representation: TargetRepresentation
    canonical_claims: list[str]
    extracted_terms: list[str]
    symbolic_expressions: list[str]
    translation_fidelity_notes: list[str]
    created_by_user_id: str
    created_at: datetime


class PromotionRequestInput(BaseModel):
    rationale: str = Field(min_length=5, max_length=1000)


class PromoteKnowledgeInput(BaseModel):
    approval_id: str
    promotion_note: str = Field(default="Promoted after Governance approval", max_length=500)


class ProvenanceLineageRead(BaseModel):
    knowledge_object: KnowledgeObjectRead
    parent_object: KnowledgeObjectRead | None
    revisions: list[KnowledgeRevisionRead]
    evidence_links: list[EvidenceLinkRead]
    translations: list[TranslationRead]
    related_approvals: list[dict[str, Any]]
