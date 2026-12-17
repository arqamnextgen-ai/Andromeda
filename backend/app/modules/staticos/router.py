"""StaticOS API router: Human Intelligence Subsystem endpoints."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.core.exceptions import PermissionDeniedError
from app.modules.governance.dependencies import (
    AuthenticatedPrincipal,
    require_operational_system,
    require_permission,
)
from app.modules.governance.permissions import ActorType, Permission
from app.modules.staticos import models as _staticos_models  # noqa: F401
from app.modules.staticos.schemas import (
    CalibrationReport,
    CognitiveMemoryCreate,
    CognitiveMemoryRead,
    CognitiveMemoryUpdate,
    DecisionOutcomeUpdate,
    DecisionRecordCreate,
    DecisionRecordRead,
    DiscoveryMatch,
    GenomeEdgeCreate,
    GenomeEdgeRead,
    GenomeGapReport,
    GenomeGraphRead,
    GenomeNodeCreate,
    GenomeNodeRead,
    GenomeNodeUpdate,
    LearningEvolutionSummary,
    ReasoningOutcomeUpdate,
    ReasoningRecordCreate,
    ReasoningRecordRead,
    StaticOSPrivacyExport,
)
from app.modules.staticos.service import (
    analyze_genome_gaps,
    authorize_memory_for_core,
    authorize_reasoning_for_core,
    compute_calibration_from_records,
    create_cognitive_memory,
    create_decision_record,
    create_genome_edge,
    create_genome_node,
    create_reasoning_record,
    delete_cognitive_memory,
    delete_genome_node,
    export_staticos_privacy_bundle,
    get_genome_graph,
    get_learning_evolution,
    list_cognitive_memories,
    list_decision_records,
    list_reasoning_records,
    search_discovery,
    update_cognitive_memory,
    update_decision_outcome,
    update_genome_node,
    update_reasoning_outcome,
)

router = APIRouter(
    prefix="/api/v1/staticos",
    tags=["StaticOS (Human Intelligence)"],
    dependencies=[Depends(require_operational_system)],
)


def _ensure_human_principal(principal: AuthenticatedPrincipal) -> AuthenticatedPrincipal:
    if principal.actor_type != ActorType.HUMAN:
        raise PermissionDeniedError(
            "StaticOS personal cognitive records are restricted to human principals."
        )
    return principal


@router.get("/status")
async def staticos_status(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.STATICOS_READ)),
) -> dict:
    """Report Phase 2 StaticOS implementation readiness."""
    return {
        "subsystem": "StaticOS",
        "phase": "Phase 2",
        "status": "implemented",
        "implemented": True,
        "components": [
            "Cognitive Memory",
            "Knowledge Genome & Gap Detection",
            "Reasoning Mirror",
            "Metacognitive Calibration",
            "Decision Intelligence",
            "Discovery Interface",
            "Learning Evolution",
            "Cognitive Privacy & Export",
        ],
    }


# --- Cognitive Memory ---
@router.post(
    "/memories",
    response_model=CognitiveMemoryRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_memory(
    payload: CognitiveMemoryCreate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> CognitiveMemoryRead:
    _ensure_human_principal(principal)
    return await create_cognitive_memory(
        db, owner_user_id=principal.user.id, payload=payload, settings=settings
    )


@router.get("/memories", response_model=list[CognitiveMemoryRead])
async def get_memories(
    domain: str | None = Query(default=None),
    tag: str | None = Query(default=None),
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_READ)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> list[CognitiveMemoryRead]:
    _ensure_human_principal(principal)
    return await list_cognitive_memories(
        db,
        owner_user_id=principal.user.id,
        settings=settings,
        domain=domain,
        tag=tag,
    )


@router.patch("/memories/{memory_id}", response_model=CognitiveMemoryRead)
async def edit_memory(
    memory_id: str,
    payload: CognitiveMemoryUpdate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> CognitiveMemoryRead:
    _ensure_human_principal(principal)
    return await update_cognitive_memory(
        db,
        memory_id=memory_id,
        owner_user_id=principal.user.id,
        payload=payload,
        settings=settings,
    )


@router.delete("/memories/{memory_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_memory(
    memory_id: str,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> None:
    _ensure_human_principal(principal)
    await delete_cognitive_memory(
        db, memory_id=memory_id, owner_user_id=principal.user.id
    )


@router.post("/memories/{memory_id}/authorize-core", response_model=CognitiveMemoryRead)
async def authorize_memory_sharing(
    memory_id: str,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> CognitiveMemoryRead:
    _ensure_human_principal(principal)
    return await authorize_memory_for_core(
        db, memory_id=memory_id, owner_user_id=principal.user.id, settings=settings
    )


# --- Knowledge Genome ---
@router.post(
    "/genome/nodes",
    response_model=GenomeNodeRead,
    status_code=status.HTTP_201_CREATED,
)
async def add_genome_node(
    payload: GenomeNodeCreate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> GenomeNodeRead:
    _ensure_human_principal(principal)
    node = await create_genome_node(
        db, owner_user_id=principal.user.id, payload=payload
    )
    return GenomeNodeRead.model_validate(node)


@router.patch("/genome/nodes/{node_id}", response_model=GenomeNodeRead)
async def edit_genome_node(
    node_id: str,
    payload: GenomeNodeUpdate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> GenomeNodeRead:
    _ensure_human_principal(principal)
    node = await update_genome_node(
        db, node_id=node_id, owner_user_id=principal.user.id, payload=payload
    )
    return GenomeNodeRead.model_validate(node)


@router.delete("/genome/nodes/{node_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_genome_node(
    node_id: str,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> None:
    _ensure_human_principal(principal)
    await delete_genome_node(db, node_id=node_id, owner_user_id=principal.user.id)


@router.post(
    "/genome/edges",
    response_model=GenomeEdgeRead,
    status_code=status.HTTP_201_CREATED,
)
async def add_genome_edge(
    payload: GenomeEdgeCreate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> GenomeEdgeRead:
    _ensure_human_principal(principal)
    edge = await create_genome_edge(
        db, owner_user_id=principal.user.id, payload=payload
    )
    return GenomeEdgeRead.model_validate(edge)


@router.get("/genome/graph", response_model=GenomeGraphRead)
async def read_genome_graph(
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_READ)
    ),
    db: AsyncSession = Depends(get_db),
) -> GenomeGraphRead:
    _ensure_human_principal(principal)
    nodes, edges = await get_genome_graph(db, owner_user_id=principal.user.id)
    return GenomeGraphRead(
        nodes=[GenomeNodeRead.model_validate(n) for n in nodes],
        edges=[GenomeEdgeRead.model_validate(e) for e in edges],
    )


@router.get("/genome/gaps", response_model=GenomeGapReport)
async def read_genome_gaps(
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_READ)
    ),
    db: AsyncSession = Depends(get_db),
) -> GenomeGapReport:
    _ensure_human_principal(principal)
    return await analyze_genome_gaps(db, owner_user_id=principal.user.id)


# --- Reasoning Mirror & Metacognition ---
@router.post(
    "/reasoning",
    response_model=ReasoningRecordRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_reasoning(
    payload: ReasoningRecordCreate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> ReasoningRecordRead:
    _ensure_human_principal(principal)
    record = await create_reasoning_record(
        db, owner_user_id=principal.user.id, payload=payload
    )
    return ReasoningRecordRead.model_validate(record)


@router.get("/reasoning", response_model=list[ReasoningRecordRead])
async def get_reasonings(
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_READ)
    ),
    db: AsyncSession = Depends(get_db),
) -> list[ReasoningRecordRead]:
    _ensure_human_principal(principal)
    records = await list_reasoning_records(db, owner_user_id=principal.user.id)
    return [ReasoningRecordRead.model_validate(r) for r in records]


@router.patch("/reasoning/{record_id}/outcome", response_model=ReasoningRecordRead)
async def record_reasoning_outcome(
    record_id: str,
    payload: ReasoningOutcomeUpdate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> ReasoningRecordRead:
    _ensure_human_principal(principal)
    record = await update_reasoning_outcome(
        db, record_id=record_id, owner_user_id=principal.user.id, payload=payload
    )
    return ReasoningRecordRead.model_validate(record)


@router.post("/reasoning/{record_id}/authorize-core", response_model=ReasoningRecordRead)
async def authorize_reasoning_sharing(
    record_id: str,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> ReasoningRecordRead:
    _ensure_human_principal(principal)
    record = await authorize_reasoning_for_core(
        db, record_id=record_id, owner_user_id=principal.user.id
    )
    return ReasoningRecordRead.model_validate(record)


@router.get("/metacognition/calibration", response_model=CalibrationReport)
async def read_metacognition_calibration(
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_READ)
    ),
    db: AsyncSession = Depends(get_db),
) -> CalibrationReport:
    _ensure_human_principal(principal)
    records = await list_reasoning_records(db, owner_user_id=principal.user.id)
    return compute_calibration_from_records(records)


# --- Decision Intelligence ---
@router.post(
    "/decisions",
    response_model=DecisionRecordRead,
    status_code=status.HTTP_201_CREATED,
)
async def add_decision(
    payload: DecisionRecordCreate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> DecisionRecordRead:
    _ensure_human_principal(principal)
    record = await create_decision_record(
        db, owner_user_id=principal.user.id, payload=payload
    )
    return DecisionRecordRead.model_validate(record)


@router.get("/decisions", response_model=list[DecisionRecordRead])
async def get_decisions(
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_READ)
    ),
    db: AsyncSession = Depends(get_db),
) -> list[DecisionRecordRead]:
    _ensure_human_principal(principal)
    records = await list_decision_records(db, owner_user_id=principal.user.id)
    return [DecisionRecordRead.model_validate(r) for r in records]


@router.patch("/decisions/{decision_id}/outcome", response_model=DecisionRecordRead)
async def record_decision_outcome(
    decision_id: str,
    payload: DecisionOutcomeUpdate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_WRITE)
    ),
    db: AsyncSession = Depends(get_db),
) -> DecisionRecordRead:
    _ensure_human_principal(principal)
    record = await update_decision_outcome(
        db, decision_id=decision_id, owner_user_id=principal.user.id, payload=payload
    )
    return DecisionRecordRead.model_validate(record)


# --- Discovery, Learning Evolution & Cognitive Privacy ---
@router.get("/discovery", response_model=list[DiscoveryMatch])
async def discovery_search(
    q: str = Query(default="", max_length=200),
    domain: str | None = Query(default=None),
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_READ)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> list[DiscoveryMatch]:
    _ensure_human_principal(principal)
    return await search_discovery(
        db,
        owner_user_id=principal.user.id,
        query=q,
        domain=domain,
        settings=settings,
    )


@router.get("/learning-evolution", response_model=LearningEvolutionSummary)
async def read_learning_evolution(
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_READ)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> LearningEvolutionSummary:
    _ensure_human_principal(principal)
    return await get_learning_evolution(
        db, owner_user_id=principal.user.id, settings=settings
    )


@router.get("/privacy/export", response_model=StaticOSPrivacyExport)
async def export_privacy_bundle(
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.STATICOS_READ)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> StaticOSPrivacyExport:
    _ensure_human_principal(principal)
    return await export_staticos_privacy_bundle(
        db, owner_user_id=principal.user.id, settings=settings
    )
