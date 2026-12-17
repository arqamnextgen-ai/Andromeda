"""Metaphor API router: Artificial Intelligence Subsystem endpoints."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.modules.governance.dependencies import (
    AuthenticatedPrincipal,
    require_operational_system,
    require_permission,
)
from app.modules.governance.permissions import Permission
from app.modules.metaphor import models as _metaphor_models  # noqa: F401
from app.modules.metaphor.schemas import (
    AdaptationProposalCreate,
    AIAdaptationProposalRead,
    AIConceptProposalRead,
    AIMemoryItemRead,
    AIReasoningRecordRead,
    MetaphorAnalyzeRequest,
    ProviderStatusRead,
    SymbolicCheckResult,
    SymbolicConstraintRequest,
)
from app.modules.metaphor.service import (
    list_adaptation_proposals,
    list_ai_concept_proposals,
    list_ai_memories,
    list_ai_reasoning_records,
    list_provider_statuses,
    run_metaphor_analysis,
    submit_adaptation_proposal,
)
from app.modules.metaphor.symbolic import Z3_AVAILABLE, evaluate_symbolic_constraints

router = APIRouter(
    prefix="/api/v1/metaphor",
    tags=["Metaphor (Artificial Intelligence)"],
    dependencies=[Depends(require_operational_system)],
)


@router.get("/status")
async def metaphor_status(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.METAPHOR_ANALYZE)),
    settings: Settings = Depends(get_settings),
) -> dict:
    """Report Phase 3 Metaphor subsystem readiness and provider adapter states."""
    providers = await list_provider_statuses(settings)
    return {
        "subsystem": "Metaphor",
        "phase": "Phase 3",
        "status": "implemented",
        "implemented": True,
        "external_repo_detected": False,
        "z3_available": Z3_AVAILABLE,
        "providers": [p.model_dump() for p in providers],
    }


@router.get("/providers", response_model=list[ProviderStatusRead])
async def get_providers(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.METAPHOR_ANALYZE)),
    settings: Settings = Depends(get_settings),
) -> list[ProviderStatusRead]:
    """List registered Metaphor model adapters and configuration status."""
    return await list_provider_statuses(settings)


@router.post("/symbolic/check", response_model=SymbolicCheckResult)
async def check_symbolic_constraints(
    payload: SymbolicConstraintRequest,
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.METAPHOR_ANALYZE)),
) -> SymbolicCheckResult:
    """Run safe AST-parsed Z3 satisfiability / conjecture check."""
    return evaluate_symbolic_constraints(payload)


@router.post(
    "/analyze",
    response_model=AIReasoningRecordRead,
    status_code=status.HTTP_201_CREATED,
)
async def analyze_problem(
    payload: MetaphorAnalyzeRequest,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.METAPHOR_ANALYZE)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> AIReasoningRecordRead:
    """Run independent Metaphor analysis and persist isolated AI reasoning record."""
    record = await run_metaphor_analysis(
        db,
        requested_by_user_id=principal.user.id,
        payload=payload,
        settings=settings,
    )
    return AIReasoningRecordRead.model_validate(record)


@router.get("/reasoning", response_model=list[AIReasoningRecordRead])
async def get_ai_reasoning_records(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.METAPHOR_ANALYZE)),
    db: AsyncSession = Depends(get_db),
) -> list[AIReasoningRecordRead]:
    records = await list_ai_reasoning_records(db)
    return [AIReasoningRecordRead.model_validate(r) for r in records]


@router.get("/memories", response_model=list[AIMemoryItemRead])
async def get_ai_memories(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.METAPHOR_ANALYZE)),
    db: AsyncSession = Depends(get_db),
) -> list[AIMemoryItemRead]:
    items = await list_ai_memories(db)
    return [AIMemoryItemRead.model_validate(i) for i in items]


@router.get("/concepts", response_model=list[AIConceptProposalRead])
async def get_ai_concepts(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.METAPHOR_ANALYZE)),
    db: AsyncSession = Depends(get_db),
) -> list[AIConceptProposalRead]:
    concepts = await list_ai_concept_proposals(db)
    return [AIConceptProposalRead.model_validate(c) for c in concepts]


@router.post(
    "/adaptations",
    response_model=AIAdaptationProposalRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_adaptation_proposal(
    payload: AdaptationProposalCreate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.METAPHOR_ANALYZE)
    ),
    db: AsyncSession = Depends(get_db),
) -> AIAdaptationProposalRead:
    """Submit a Verified Adaptation Engine proposal requiring Governance approval."""
    proposal = await submit_adaptation_proposal(
        db, proposed_by_user_id=principal.user.id, payload=payload
    )
    return AIAdaptationProposalRead.model_validate(proposal)


@router.get("/adaptations", response_model=list[AIAdaptationProposalRead])
async def get_adaptation_proposals(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.METAPHOR_ANALYZE)),
    db: AsyncSession = Depends(get_db),
) -> list[AIAdaptationProposalRead]:
    proposals = await list_adaptation_proposals(db)
    return [AIAdaptationProposalRead.model_validate(p) for p in proposals]
