"""Andromeda Core API router: Dual Representation, Translation, Provenance, and Gated Promotion."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.modules.andromeda_core import collaboration_models as _collab_models  # noqa: F401
from app.modules.andromeda_core import models as _core_models  # noqa: F401
from app.modules.andromeda_core.collaboration_schemas import (
    CollaborationSessionCreate,
    CollaborationSessionDetailRead,
    CollaborationSessionRead,
    DisagreementItemRead,
    DisagreementResolutionInput,
    HumanReviewDecisionInput,
    VerificationRunInput,
    VerificationRunRead,
)
from app.modules.andromeda_core.collaboration_service import (
    get_collaboration_session_detail,
    initiate_collaboration_session,
    list_collaboration_sessions,
    promote_collaboration_to_shared,
    resolve_disagreement_item,
    submit_human_review_decision,
    verify_collaboration_claim,
)
from app.modules.andromeda_core.schemas import (
    DualKnowledgePartitionRead,
    EvidenceLinkCreate,
    EvidenceLinkRead,
    KnowledgeObjectRead,
    PromoteKnowledgeInput,
    PromotionRequestInput,
    ProvenanceLineageRead,
    TranslateKnowledgeRequest,
    TranslationRead,
)
from app.modules.andromeda_core.service import (
    attach_evidence_link,
    authorize_ai_knowledge_for_core,
    get_dual_knowledge_partition,
    get_provenance_lineage,
    promote_knowledge_with_approval,
    request_knowledge_promotion,
    translate_knowledge_object,
)
from pydantic import BaseModel, Field

from app.core.config import Settings, get_settings
from app.modules.governance.dependencies import (
    AuthenticatedPrincipal,
    require_operational_system,
    require_permission,
)
from app.modules.governance.permissions import Permission
from app.modules.governance.schemas import ApprovalRequestRead
from app.modules.governance.hardening_service import rollback_knowledge_to_revision

router = APIRouter(
    prefix="/api/v1/core",
    tags=["Andromeda Core"],
    dependencies=[Depends(require_operational_system)],
)


@router.get("/status")
async def core_status(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.CORE_READ)),
) -> dict:
    """Report Phase 4 Andromeda Core implementation readiness."""
    return {
        "subsystem": "Andromeda Core",
        "phase": "Phase 5",
        "status": "implemented",
        "implemented": True,
        "components": [
            "Dual Knowledge Representation Engine",
            "Cross-Intelligence Translation Engine",
            "Evidence & Provenance Engine",
            "Governance-Gated Promotion",
            "9-step Collaborative Reasoning Orchestrator",
            "Disagreement Detection Engine",
            "Joint Discovery & Formal Verification Pipeline",
        ],
    }


@router.get("/knowledge", response_model=DualKnowledgePartitionRead)
async def read_dual_knowledge(
    principal: AuthenticatedPrincipal = Depends(require_permission(Permission.CORE_READ)),
    db: AsyncSession = Depends(get_db),
) -> DualKnowledgePartitionRead:
    """List partitioned human, AI, and verified shared knowledge records."""
    return await get_dual_knowledge_partition(
        db, current_user_id=principal.user.id, actor_type=principal.actor_type
    )


@router.post("/knowledge/{knowledge_id}/authorize-ai", response_model=KnowledgeObjectRead)
async def authorize_ai_record(
    knowledge_id: str,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.CORE_PROMOTE)
    ),
    db: AsyncSession = Depends(get_db),
) -> KnowledgeObjectRead:
    """Human authorization exposing an ai_metaphor record for shared Core review."""
    ko = await authorize_ai_knowledge_for_core(
        db, knowledge_id=knowledge_id, acting_user_id=principal.user.id
    )
    return KnowledgeObjectRead.model_validate(ko)


@router.post(
    "/knowledge/{knowledge_id}/translate",
    response_model=TranslationRead,
    status_code=status.HTTP_201_CREATED,
)
async def translate_knowledge(
    knowledge_id: str,
    payload: TranslateKnowledgeRequest,
    principal: AuthenticatedPrincipal = Depends(require_permission(Permission.CORE_READ)),
    db: AsyncSession = Depends(get_db),
) -> TranslationRead:
    """Generate a non-destructive Cross-Intelligence Translation frame."""
    tr = await translate_knowledge_object(
        db,
        knowledge_id=knowledge_id,
        target_representation=payload.target_representation,
        acting_user_id=principal.user.id,
        actor_type=principal.actor_type,
    )
    return TranslationRead.model_validate(tr)


@router.post(
    "/knowledge/{knowledge_id}/evidence",
    response_model=EvidenceLinkRead,
    status_code=status.HTTP_201_CREATED,
)
async def add_evidence(
    knowledge_id: str,
    payload: EvidenceLinkCreate,
    principal: AuthenticatedPrincipal = Depends(require_permission(Permission.CORE_READ)),
    db: AsyncSession = Depends(get_db),
) -> EvidenceLinkRead:
    """Attach structured provenance evidence to a readable knowledge object."""
    link = await attach_evidence_link(
        db,
        knowledge_id=knowledge_id,
        payload=payload,
        acting_user_id=principal.user.id,
        actor_type=principal.actor_type,
    )
    return EvidenceLinkRead.model_validate(link)


@router.get("/knowledge/{knowledge_id}/provenance", response_model=ProvenanceLineageRead)
async def read_provenance(
    knowledge_id: str,
    principal: AuthenticatedPrincipal = Depends(require_permission(Permission.CORE_READ)),
    db: AsyncSession = Depends(get_db),
) -> ProvenanceLineageRead:
    """Inspect full revision, evidence, translation, and approval lineage."""
    return await get_provenance_lineage(
        db,
        knowledge_id=knowledge_id,
        current_user_id=principal.user.id,
        actor_type=principal.actor_type,
    )


@router.post(
    "/knowledge/{knowledge_id}/request-promotion",
    response_model=ApprovalRequestRead,
    status_code=status.HTTP_201_CREATED,
)
async def request_promotion(
    knowledge_id: str,
    payload: PromotionRequestInput,
    principal: AuthenticatedPrincipal = Depends(require_permission(Permission.CORE_READ)),
    db: AsyncSession = Depends(get_db),
) -> ApprovalRequestRead:
    """Create a Governance approval gate for promoting knowledge into verified_shared."""
    approval = await request_knowledge_promotion(
        db,
        knowledge_id=knowledge_id,
        rationale=payload.rationale,
        acting_user_id=principal.user.id,
        actor_type=principal.actor_type,
    )
    return ApprovalRequestRead.model_validate(approval)


@router.post(
    "/knowledge/{knowledge_id}/promote",
    response_model=KnowledgeObjectRead,
    status_code=status.HTTP_201_CREATED,
)
async def promote_knowledge(
    knowledge_id: str,
    payload: PromoteKnowledgeInput,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.CORE_PROMOTE)
    ),
    db: AsyncSession = Depends(get_db),
) -> KnowledgeObjectRead:
    """Promote an independent record into verified_shared using an approved Governance gate."""
    promoted = await promote_knowledge_with_approval(
        db,
        knowledge_id=knowledge_id,
        approval_id=payload.approval_id,
        promotion_note=payload.promotion_note,
        acting_user_id=principal.user.id,
        actor_type=principal.actor_type,
    )
    return KnowledgeObjectRead.model_validate(promoted)


# --- Phase 5: 9-Step Collaborative Reasoning, Disagreement, Discovery & Verification ---
@router.post(
    "/collaborations",
    response_model=CollaborationSessionDetailRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_collaboration(
    payload: CollaborationSessionCreate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> CollaborationSessionDetailRead:
    """Steps 1-6: Record independent human & Metaphor analyses, map disagreements, and synthesize candidates."""
    return await initiate_collaboration_session(
        db, user_id=principal.user.id, payload=payload, settings=settings
    )


@router.get("/collaborations", response_model=list[CollaborationSessionRead])
async def get_collaborations(
    principal: AuthenticatedPrincipal = Depends(require_permission(Permission.CORE_READ)),
    db: AsyncSession = Depends(get_db),
) -> list[CollaborationSessionRead]:
    sessions = await list_collaboration_sessions(db, user_id=principal.user.id)
    return [CollaborationSessionRead.model_validate(s) for s in sessions]


@router.get(
    "/collaborations/{session_id}",
    response_model=CollaborationSessionDetailRead,
)
async def get_collaboration_detail(
    session_id: str,
    principal: AuthenticatedPrincipal = Depends(require_permission(Permission.CORE_READ)),
    db: AsyncSession = Depends(get_db),
) -> CollaborationSessionDetailRead:
    return await get_collaboration_session_detail(
        db, session_id=session_id, current_user_id=principal.user.id
    )


@router.patch(
    "/disagreements/{disagreement_id}",
    response_model=DisagreementItemRead,
)
async def update_disagreement_resolution(
    disagreement_id: str,
    payload: DisagreementResolutionInput,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> DisagreementItemRead:
    item = await resolve_disagreement_item(
        db,
        disagreement_id=disagreement_id,
        resolution_status=payload.resolution_status,
        current_user_id=principal.user.id,
    )
    return DisagreementItemRead.model_validate(item)


@router.post(
    "/collaborations/{session_id}/verify",
    response_model=VerificationRunRead,
    status_code=status.HTTP_201_CREATED,
)
async def run_verification(
    session_id: str,
    payload: VerificationRunInput,
    principal: AuthenticatedPrincipal = Depends(require_permission(Permission.CORE_READ)),
    db: AsyncSession = Depends(get_db),
) -> VerificationRunRead:
    """Step 7: Verification Engine evaluating formal Z3 SMT constraints or epistemic consistency."""
    run = await verify_collaboration_claim(
        db,
        session_id=session_id,
        payload=payload,
        current_user_id=principal.user.id,
    )
    return VerificationRunRead.model_validate(run)


@router.post(
    "/collaborations/{session_id}/review",
    response_model=CollaborationSessionRead,
)
async def review_collaboration(
    session_id: str,
    payload: HumanReviewDecisionInput,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> CollaborationSessionRead:
    """Step 8: Record human review decision and open Governance approval gate if approved."""
    session = await submit_human_review_decision(
        db,
        session_id=session_id,
        payload=payload,
        current_user_id=principal.user.id,
    )
    return CollaborationSessionRead.model_validate(session)


@router.post(
    "/collaborations/{session_id}/promote",
    response_model=KnowledgeObjectRead,
    status_code=status.HTTP_201_CREATED,
)
async def promote_collaboration(
    session_id: str,
    payload: PromoteKnowledgeInput,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.CORE_PROMOTE)
    ),
    db: AsyncSession = Depends(get_db),
) -> KnowledgeObjectRead:
    """Step 9: Promote Governance-approved collaboration outcome into verified_shared."""
    promoted = await promote_collaboration_to_shared(
        db,
        session_id=session_id,
        approval_id=payload.approval_id,
        acting_user_id=principal.user.id,
        actor_type=principal.actor_type,
    )
    return KnowledgeObjectRead.model_validate(promoted)


class KnowledgeRollbackInput(BaseModel):
    target_version: int = Field(ge=1)
    reason: str = Field(min_length=3, max_length=500)


@router.post("/knowledge/{knowledge_id}/rollback", response_model=KnowledgeObjectRead)
async def rollback_knowledge(
    knowledge_id: str,
    payload: KnowledgeRollbackInput,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.CORE_PROMOTE)
    ),
    db: AsyncSession = Depends(get_db),
) -> KnowledgeObjectRead:
    """Restore a KnowledgeObject to a historical revision while preserving full history."""
    ko = await rollback_knowledge_to_revision(
        db,
        knowledge_id=knowledge_id,
        target_version=payload.target_version,
        reason=payload.reason,
        acting_user_id=principal.user.id,
    )
    return KnowledgeObjectRead.model_validate(ko)
