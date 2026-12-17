"""Service layer for Metaphor (Artificial Intelligence Subsystem)."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.exceptions import ResourceNotFoundError
from app.modules.governance.models import (
    ApprovalRequestType,
    KnowledgeObject,
    KnowledgeOrigin,
    PermissionScope,
    ReviewStatus,
)
from app.modules.governance.permissions import ActorType
from app.modules.governance.service import create_approval_request, record_audit_event
from app.modules.metaphor.adapters import AdapterOutput, get_adapter_registry
from app.modules.metaphor.models import (
    AIAdaptationProposal,
    AIConceptProposal,
    AIMemoryItem,
    AIMemoryType,
    AIReasoningRecord,
    SymbolicStatus,
)
from app.modules.metaphor.protocols import StructuredProblemInput
from app.modules.metaphor.schemas import (
    AdaptationProposalCreate,
    MetaphorAnalyzeRequest,
    ProviderStatusRead,
    SymbolicCheckResult,
)
from app.modules.metaphor.symbolic import evaluate_symbolic_constraints


async def list_provider_statuses(settings: Settings) -> list[ProviderStatusRead]:
    """Return honest health & readiness for all registered Metaphor adapters."""
    registry = get_adapter_registry(settings)
    statuses: list[ProviderStatusRead] = []
    for adapter in registry.values():
        statuses.append(await adapter.health_check())  # type: ignore[attr-defined]
    return statuses


async def run_metaphor_analysis(
    db: AsyncSession,
    *,
    requested_by_user_id: str,
    payload: MetaphorAnalyzeRequest,
    settings: Settings,
) -> AIReasoningRecord:
    """Run independent Metaphor analysis (provider adapter + optional Z3 symbolic check)."""
    registry = get_adapter_registry(settings)
    provider_key = payload.provider_name or settings.metaphor_default_provider
    adapter = registry.get(provider_key)
    if adapter is None:
        raise ResourceNotFoundError(
            f"Unknown Metaphor provider '{provider_key}'. Available: {sorted(registry.keys())}"
        )

    adapter_output: AdapterOutput = await adapter.analyze_problem(  # type: ignore[attr-defined]
        StructuredProblemInput(
            problem_id=payload.problem_id,
            statement=payload.statement,
            authorized_context=payload.authorized_context,
        )
    )

    symbolic_status = SymbolicStatus.NOT_RUN.value
    symbolic_report: dict = {}
    uncertainty_notes = list(adapter_output.reasoning.uncertainty_notes)
    confidence = adapter_output.reasoning.confidence

    if payload.symbolic_check is not None:
        sym_res: SymbolicCheckResult = evaluate_symbolic_constraints(payload.symbolic_check)
        symbolic_status = sym_res.status.value
        symbolic_report = sym_res.model_dump(mode="json")
        if sym_res.conjecture_proved is False:
            confidence = min(confidence, 0.35)
            uncertainty_notes.append(
                f"Z3 counterexample refuted conjecture: {sym_res.model_witness}"
            )

    knowledge_obj = KnowledgeObject(
        origin=KnowledgeOrigin.AI_METAPHOR.value,
        owner_user_id=None,
        title=f"[Metaphor] {payload.problem_id}",
        content=adapter_output.reasoning.hypothesis,
        evidence_refs=[],
        confidence=confidence,
        version=1,
        review_status=ReviewStatus.INDEPENDENT.value,
        permissions_scope=PermissionScope.PRIVATE_AI.value,
    )
    db.add(knowledge_obj)
    await db.flush()

    record = AIReasoningRecord(
        requested_by_user_id=requested_by_user_id,
        knowledge_object_id=knowledge_obj.id,
        problem_id=payload.problem_id,
        domain=payload.domain.strip().lower(),
        problem_statement=payload.statement,
        provider_name=adapter_output.reasoning.provider_name,
        is_stub=adapter_output.reasoning.is_stub,
        hypothesis=adapter_output.reasoning.hypothesis,
        reasoning_steps=adapter_output.reasoning.reasoning_steps,
        assumptions=adapter_output.assumptions,
        uncertainty_notes=uncertainty_notes,
        symbolic_status=symbolic_status,
        symbolic_report=symbolic_report,
        confidence=confidence,
        is_authorized_for_core=False,
    )
    db.add(record)
    await db.flush()

    memory_item = AIMemoryItem(
        source_reasoning_id=record.id,
        memory_type=AIMemoryType.SYMBOLIC_LEMMA.value
        if payload.symbolic_check is not None
        else AIMemoryType.PATTERN.value,
        domain=record.domain,
        title=f"Analysis Pattern: {payload.problem_id}",
        content=record.hypothesis,
        confidence=confidence,
        is_verified=False,
    )
    db.add(memory_item)

    for concept in adapter_output.proposed_concepts:
        db.add(
            AIConceptProposal(
                source_reasoning_id=record.id,
                label=concept["label"],
                domain=record.domain,
                relation_hypothesis=concept["relation_hypothesis"],
                formal_constraints=payload.symbolic_check.constraints
                if payload.symbolic_check
                else [],
                confidence=confidence,
            )
        )

    await db.commit()
    await db.refresh(record)

    await record_audit_event(
        db,
        actor_id=record.id,
        actor_type=ActorType.METAPHOR_AI,
        action="metaphor.analysis.completed",
        resource_type="ai_reasoning_record",
        resource_id=record.id,
        outcome="success",
        details={
            "provider_name": record.provider_name,
            "is_stub": record.is_stub,
            "symbolic_status": record.symbolic_status,
            "requested_by_user_id": requested_by_user_id,
        },
    )
    return record


async def list_ai_reasoning_records(db: AsyncSession) -> list[AIReasoningRecord]:
    return list(
        (
            await db.scalars(
                select(AIReasoningRecord).order_by(AIReasoningRecord.created_at.desc())
            )
        ).all()
    )


async def list_ai_memories(db: AsyncSession) -> list[AIMemoryItem]:
    return list(
        (
            await db.scalars(
                select(AIMemoryItem).order_by(AIMemoryItem.created_at.desc())
            )
        ).all()
    )


async def list_ai_concept_proposals(db: AsyncSession) -> list[AIConceptProposal]:
    return list(
        (
            await db.scalars(
                select(AIConceptProposal).order_by(AIConceptProposal.created_at.desc())
            )
        ).all()
    )


async def submit_adaptation_proposal(
    db: AsyncSession,
    *,
    proposed_by_user_id: str,
    payload: AdaptationProposalCreate,
) -> AIAdaptationProposal:
    """Create a Governance-gated adaptation proposal (never self-applied by AI)."""
    approval = await create_approval_request(
        db,
        request_type=ApprovalRequestType.MODEL_UPDATE.value,
        requested_by_actor_id=proposed_by_user_id,
        requested_by_origin="metaphor",
        target_resource_type="metaphor_adaptation",
        target_resource_id=payload.target_component,
        payload_summary={
            "proposed_change": payload.proposed_change,
            "rationale": payload.rationale,
        },
    )
    proposal = AIAdaptationProposal(
        proposed_by_user_id=proposed_by_user_id,
        approval_request_id=approval.id,
        target_component=payload.target_component,
        proposed_change=payload.proposed_change,
        rationale=payload.rationale,
        status="pending_human_approval",
    )
    db.add(proposal)
    await db.commit()
    await db.refresh(proposal)
    return proposal


async def list_adaptation_proposals(db: AsyncSession) -> list[AIAdaptationProposal]:
    return list(
        (
            await db.scalars(
                select(AIAdaptationProposal).order_by(
                    AIAdaptationProposal.created_at.desc()
                )
            )
        ).all()
    )
