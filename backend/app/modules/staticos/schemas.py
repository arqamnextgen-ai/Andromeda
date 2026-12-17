"""Pydantic v2 schemas for StaticOS components."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.modules.staticos.models import (
    GenomeNodeType,
    GenomeRelationType,
    MemoryKind,
    OutcomeStatus,
)


# --- Cognitive Memory ---
class CognitiveMemoryCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    content: str = Field(min_length=1, max_length=20000)
    memory_kind: MemoryKind = MemoryKind.SEMANTIC
    domain: str = Field(default="general", min_length=1, max_length=80)
    tags: list[str] = Field(default_factory=list, max_length=20)
    source_ref: str | None = Field(default=None, max_length=300)
    confidence: float = Field(default=0.7, ge=0.0, le=1.0)
    encrypt_content: bool = False


class CognitiveMemoryUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=200)
    content: str | None = Field(default=None, min_length=1, max_length=20000)
    memory_kind: MemoryKind | None = None
    domain: str | None = Field(default=None, min_length=1, max_length=80)
    tags: list[str] | None = Field(default=None, max_length=20)
    source_ref: str | None = Field(default=None, max_length=300)
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)


class CognitiveMemoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner_user_id: str
    title: str
    content: str
    is_encrypted: bool
    memory_kind: MemoryKind
    domain: str
    tags: list[str]
    source_ref: str | None
    confidence: float
    is_authorized_for_core: bool
    created_at: datetime
    updated_at: datetime


# --- Knowledge Genome ---
class GenomeNodeCreate(BaseModel):
    label: str = Field(min_length=1, max_length=160)
    domain: str = Field(default="general", min_length=1, max_length=80)
    node_type: GenomeNodeType = GenomeNodeType.CONCEPT
    definition: str = Field(default="", max_length=5000)
    evidence_refs: list[str] = Field(default_factory=list, max_length=30)
    confidence: float = Field(default=0.7, ge=0.0, le=1.0)


class GenomeNodeUpdate(BaseModel):
    label: str | None = Field(default=None, min_length=1, max_length=160)
    domain: str | None = Field(default=None, min_length=1, max_length=80)
    node_type: GenomeNodeType | None = None
    definition: str | None = Field(default=None, max_length=5000)
    evidence_refs: list[str] | None = Field(default=None, max_length=30)
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)


class GenomeNodeRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner_user_id: str
    label: str
    domain: str
    node_type: GenomeNodeType
    definition: str
    evidence_refs: list[str]
    confidence: float
    created_at: datetime
    updated_at: datetime


class GenomeEdgeCreate(BaseModel):
    source_node_id: str
    target_node_id: str
    relation_type: GenomeRelationType
    strength: float = Field(default=0.8, ge=0.0, le=1.0)
    rationale: str = Field(default="", max_length=2000)


class GenomeEdgeRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner_user_id: str
    source_node_id: str
    target_node_id: str
    relation_type: GenomeRelationType
    strength: float
    rationale: str
    created_at: datetime


class GenomeGraphRead(BaseModel):
    nodes: list[GenomeNodeRead]
    edges: list[GenomeEdgeRead]


class ConceptualGapItem(BaseModel):
    gap_type: Literal[
        "isolated_concept",
        "missing_evidence",
        "missing_definition",
        "low_confidence_dependency",
        "unresolved_contradiction",
        "unbridged_domain",
    ]
    severity: Literal["low", "medium", "high"]
    node_ids: list[str]
    domain: str
    description: str


class GenomeGapReport(BaseModel):
    total_nodes: int
    total_edges: int
    domains: list[str]
    gaps: list[ConceptualGapItem]


# --- Reasoning Mirror & Metacognition ---
class ReasoningRecordCreate(BaseModel):
    title: str = Field(min_length=2, max_length=220)
    domain: str = Field(default="general", min_length=1, max_length=80)
    problem_statement: str = Field(min_length=5, max_length=10000)
    hypothesis: str = Field(min_length=3, max_length=10000)
    assumptions: list[str] = Field(default_factory=list, max_length=30)
    evidence_refs: list[str] = Field(default_factory=list, max_length=30)
    initial_confidence: float = Field(ge=0.0, le=1.0)


class ReasoningOutcomeUpdate(BaseModel):
    observed_outcome: OutcomeStatus
    outcome_notes: str = Field(min_length=2, max_length=5000)


class ReasoningRecordRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner_user_id: str
    knowledge_object_id: str | None
    title: str
    domain: str
    problem_statement: str
    hypothesis: str
    assumptions: list[str]
    evidence_refs: list[str]
    initial_confidence: float
    observed_outcome: OutcomeStatus
    outcome_notes: str | None
    is_authorized_for_core: bool
    created_at: datetime
    updated_at: datetime


class CalibrationBin(BaseModel):
    bin_label: str
    count: int
    mean_confidence: float
    empirical_accuracy: float


class CalibrationReport(BaseModel):
    status: Literal["computed", "insufficient_data"]
    total_records: int
    resolved_binary_records: int
    brier_score: float | None
    expected_calibration_error: float | None
    mean_confidence: float | None
    empirical_accuracy: float | None
    calibration_bias: float | None
    bins: list[CalibrationBin]


# --- Decision Intelligence ---
class DecisionRecordCreate(BaseModel):
    title: str = Field(min_length=2, max_length=220)
    domain: str = Field(default="general", min_length=1, max_length=80)
    context: str = Field(min_length=5, max_length=10000)
    options_considered: list[str] = Field(min_length=1, max_length=20)
    chosen_option: str = Field(min_length=1, max_length=240)
    rationale: str = Field(min_length=3, max_length=10000)
    expected_outcome: str = Field(min_length=3, max_length=5000)
    confidence: float = Field(ge=0.0, le=1.0)
    linked_reasoning_id: str | None = None


class DecisionOutcomeUpdate(BaseModel):
    actual_outcome: str = Field(min_length=2, max_length=5000)
    retrospective_notes: str = Field(min_length=2, max_length=5000)


class DecisionRecordRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner_user_id: str
    linked_reasoning_id: str | None
    title: str
    domain: str
    context: str
    options_considered: list[str]
    chosen_option: str
    rationale: str
    expected_outcome: str
    confidence: float
    actual_outcome: str | None
    retrospective_notes: str | None
    created_at: datetime
    updated_at: datetime


# --- Discovery & Learning Evolution & Privacy ---
class DiscoveryMatch(BaseModel):
    record_type: Literal["memory", "genome_node", "reasoning", "decision"]
    id: str
    title: str
    domain: str
    snippet: str
    confidence: float
    created_at: datetime


class LearningEvolutionSummary(BaseModel):
    total_memories: int
    total_genome_nodes: int
    total_genome_edges: int
    total_reasoning_records: int
    total_decisions: int
    domains_active: list[str]
    calibration: CalibrationReport


class StaticOSPrivacyExport(BaseModel):
    exported_at: datetime
    owner_user_id: str
    memories: list[CognitiveMemoryRead]
    genome_nodes: list[GenomeNodeRead]
    genome_edges: list[GenomeEdgeRead]
    reasoning_records: list[ReasoningRecordRead]
    decisions: list[DecisionRecordRead]
