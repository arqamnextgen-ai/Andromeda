"""Pydantic v2 schemas for Phase 5 Collaboration, Disagreement, Discovery, and Verification."""

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from app.modules.andromeda_core.collaboration_models import (
    CollaborationStage,
    DisagreementCategory,
    DiscoveryCandidateType,
    VerificationVerdict,
)
from app.modules.metaphor.schemas import SymbolicConstraintRequest


class CollaborationSessionCreate(BaseModel):
    """Steps 1-3: Human independent commitment + independent Metaphor analysis on same problem."""

    title: str = Field(min_length=2, max_length=240)
    domain: str = Field(default="general", min_length=1, max_length=80)
    problem_statement: str = Field(min_length=5, max_length=15000)

    human_hypothesis: str = Field(min_length=3, max_length=10000)
    human_assumptions: list[str] = Field(default_factory=list, max_length=30)
    human_evidence_refs: list[str] = Field(default_factory=list, max_length=30)
    human_confidence: float = Field(ge=0.0, le=1.0)

    metaphor_provider_name: str | None = None
    symbolic_check: SymbolicConstraintRequest | None = None


class DisagreementItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    session_id: str
    category: DisagreementCategory
    severity: str
    summary: str
    human_position: str
    ai_position: str
    resolution_status: str
    created_at: datetime


class DisagreementResolutionInput(BaseModel):
    resolution_status: Literal["open", "resolved_by_human", "dismissed"]


class DiscoveryHypothesisRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    session_id: str
    candidate_type: DiscoveryCandidateType
    title: str
    hypothesis_statement: str
    testable_prediction: str
    confidence: float
    verification_status: VerificationVerdict
    verification_details: dict[str, Any]
    created_at: datetime


class VerificationRunInput(BaseModel):
    hypothesis_id: str | None = None
    symbolic_check: SymbolicConstraintRequest | None = None


class VerificationRunRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    session_id: str
    hypothesis_id: str | None
    method: str
    verdict: VerificationVerdict
    evidence_coverage_score: float
    details_json: dict[str, Any]
    executed_by_user_id: str
    created_at: datetime


class HumanReviewDecisionInput(BaseModel):
    decision: Literal["approved", "rejected", "needs_revision"]
    notes: str = Field(min_length=3, max_length=2000)
    selected_hypothesis_id: str | None = None


class CollaborationSessionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    initiated_by_user_id: str
    title: str
    domain: str
    problem_statement: str
    human_reasoning_id: str
    human_knowledge_id: str
    ai_reasoning_id: str
    ai_knowledge_id: str
    stage: CollaborationStage
    human_decision: str
    human_decision_notes: str | None
    approval_request_id: str | None
    promoted_knowledge_id: str | None
    created_at: datetime
    updated_at: datetime


class CollaborationSessionDetailRead(BaseModel):
    session: CollaborationSessionRead
    human_hypothesis: str
    human_assumptions: list[str]
    human_evidence_refs: list[str]
    human_confidence: float
    ai_hypothesis: str
    ai_provider: str
    ai_is_stub: bool
    ai_assumptions: list[str]
    ai_uncertainty_notes: list[str]
    ai_confidence: float
    disagreements: list[DisagreementItemRead]
    discoveries: list[DiscoveryHypothesisRead]
    verifications: list[VerificationRunRead]
