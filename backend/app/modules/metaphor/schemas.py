"""Pydantic v2 schemas for Metaphor AI Subsystem."""

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from app.modules.metaphor.models import AIMemoryType, SymbolicStatus


class SymbolicVariableSpec(BaseModel):
    """Variable declaration for Z3 constraint solving."""

    name: str = Field(min_length=1, max_length=40, pattern=r"^[a-zA-Z_][a-zA-Z0-9_]*$")
    var_type: Literal["int", "real", "bool"] = "real"


class SymbolicConstraintRequest(BaseModel):
    """Structured constraint satisfiability check for the Symbolic Reasoning Engine."""

    variables: list[SymbolicVariableSpec] = Field(min_length=1, max_length=30)
    constraints: list[str] = Field(min_length=1, max_length=50)
    negate_conjecture: str | None = Field(default=None, max_length=500)


class SymbolicCheckResult(BaseModel):
    """Result from Z3 constraint solver."""

    model_config = ConfigDict(protected_namespaces=())

    engine: str
    status: SymbolicStatus
    model_witness: dict[str, Any] = Field(default_factory=dict)
    checked_constraints: list[str] = Field(default_factory=list)
    conjecture_proved: bool | None = None
    notes: str = ""


class MetaphorAnalyzeRequest(BaseModel):
    """Independent problem analysis request to Metaphor."""

    problem_id: str = Field(min_length=2, max_length=64)
    domain: str = Field(default="general", min_length=1, max_length=80)
    statement: str = Field(min_length=5, max_length=15000)
    authorized_context: list[str] = Field(default_factory=list, max_length=30)
    provider_name: str | None = None
    symbolic_check: SymbolicConstraintRequest | None = None


class ProviderStatusRead(BaseModel):
    """Honest health & configuration state for a Metaphor provider adapter."""

    provider_name: str
    is_stub: bool
    configured: bool
    status: Literal["ready", "stub_only", "unconfigured", "unavailable"]
    detail: str


class AIReasoningRecordRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    requested_by_user_id: str
    knowledge_object_id: str | None
    problem_id: str
    domain: str
    problem_statement: str
    provider_name: str
    is_stub: bool
    hypothesis: str
    reasoning_steps: list[str]
    assumptions: list[str]
    uncertainty_notes: list[str]
    symbolic_status: SymbolicStatus
    symbolic_report: dict[str, Any]
    confidence: float
    is_authorized_for_core: bool
    created_at: datetime


class AIMemoryItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    source_reasoning_id: str | None
    memory_type: AIMemoryType
    domain: str
    title: str
    content: str
    confidence: float
    is_verified: bool
    created_at: datetime


class AIConceptProposalRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    source_reasoning_id: str | None
    label: str
    domain: str
    relation_hypothesis: str
    formal_constraints: list[str]
    confidence: float
    status: str
    created_at: datetime


class AdaptationProposalCreate(BaseModel):
    """Submit a Verified Adaptation proposal gated by human Governance approval."""

    target_component: str = Field(min_length=2, max_length=120)
    proposed_change: str = Field(min_length=5, max_length=5000)
    rationale: str = Field(min_length=5, max_length=5000)


class AIAdaptationProposalRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    proposed_by_user_id: str
    approval_request_id: str
    target_component: str
    proposed_change: str
    rationale: str
    status: str
    created_at: datetime
