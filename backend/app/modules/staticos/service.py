"""Service layer for StaticOS: Cognitive Memory, Knowledge Genome, Reasoning Mirror, Decision Intelligence, and Privacy."""

from datetime import datetime, timezone
from typing import TypeVar

from sqlalchemy import delete, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.exceptions import ConflictError, PermissionDeniedError, ResourceNotFoundError
from app.core.security import FieldCipher
from app.modules.governance.models import (
    KnowledgeObject,
    KnowledgeOrigin,
    PermissionScope,
    ReviewStatus,
)
from app.modules.governance.permissions import ActorType
from app.modules.governance.service import record_audit_event
from app.modules.staticos.models import (
    DecisionRecord,
    GenomeNodeType,
    GenomeRelationType,
    HumanCognitiveMemory,
    HumanReasoningRecord,
    KnowledgeGenomeEdge,
    KnowledgeGenomeNode,
    OutcomeStatus,
)
from app.modules.staticos.schemas import (
    CalibrationBin,
    CalibrationReport,
    CognitiveMemoryCreate,
    CognitiveMemoryRead,
    CognitiveMemoryUpdate,
    ConceptualGapItem,
    DecisionOutcomeUpdate,
    DecisionRecordCreate,
    DiscoveryMatch,
    GenomeEdgeCreate,
    GenomeGapReport,
    GenomeNodeCreate,
    GenomeNodeUpdate,
    LearningEvolutionSummary,
    ReasoningOutcomeUpdate,
    ReasoningRecordCreate,
    StaticOSPrivacyExport,
)

ModelT = TypeVar("ModelT")


async def _get_owned_record(
    db: AsyncSession,
    model: type[ModelT],
    record_id: str,
    owner_user_id: str,
    label: str,
) -> ModelT:
    """Fetch a StaticOS record and verify strict human ownership."""
    record = await db.get(model, record_id)
    if record is None:
        raise ResourceNotFoundError(f"{label} not found.")
    if getattr(record, "owner_user_id", None) != owner_user_id:
        raise PermissionDeniedError(
            f"Access denied: {label} belongs to another cognitive owner."
        )
    return record


def _decrypt_memory_to_schema(
    memory: HumanCognitiveMemory, cipher: FieldCipher
) -> CognitiveMemoryRead:
    content = memory.content
    if memory.is_encrypted:
        if not cipher.is_configured:
            content = "[ENCRYPTED: DATA_ENCRYPTION_KEY unavailable]"
        else:
            content = cipher.decrypt(memory.content)
    return CognitiveMemoryRead(
        id=memory.id,
        owner_user_id=memory.owner_user_id,
        title=memory.title,
        content=content,
        is_encrypted=memory.is_encrypted,
        memory_kind=memory.memory_kind,
        domain=memory.domain,
        tags=list(memory.tags or []),
        source_ref=memory.source_ref,
        confidence=memory.confidence,
        is_authorized_for_core=memory.is_authorized_for_core,
        created_at=memory.created_at,
        updated_at=memory.updated_at,
    )


# --- Cognitive Memory ---
async def create_cognitive_memory(
    db: AsyncSession,
    *,
    owner_user_id: str,
    payload: CognitiveMemoryCreate,
    settings: Settings,
) -> CognitiveMemoryRead:
    cipher = FieldCipher(settings.data_encryption_key)
    stored_content = payload.content
    if payload.encrypt_content:
        if not cipher.is_configured:
            raise ConflictError(
                "DATA_ENCRYPTION_KEY is not configured; cannot encrypt cognitive memory."
            )
        stored_content = cipher.encrypt(payload.content)

    memory = HumanCognitiveMemory(
        owner_user_id=owner_user_id,
        title=payload.title,
        content=stored_content,
        is_encrypted=payload.encrypt_content,
        memory_kind=payload.memory_kind.value,
        domain=payload.domain.strip().lower(),
        tags=[t.strip().lower() for t in payload.tags if t.strip()],
        source_ref=payload.source_ref,
        confidence=payload.confidence,
    )
    db.add(memory)
    await db.commit()
    await db.refresh(memory)
    return _decrypt_memory_to_schema(memory, cipher)


async def list_cognitive_memories(
    db: AsyncSession,
    *,
    owner_user_id: str,
    settings: Settings,
    domain: str | None = None,
    tag: str | None = None,
) -> list[CognitiveMemoryRead]:
    stmt = (
        select(HumanCognitiveMemory)
        .where(HumanCognitiveMemory.owner_user_id == owner_user_id)
        .order_by(HumanCognitiveMemory.created_at.desc())
    )
    if domain:
        stmt = stmt.where(HumanCognitiveMemory.domain == domain.strip().lower())
    rows = list((await db.scalars(stmt)).all())
    cipher = FieldCipher(settings.data_encryption_key)
    results = [_decrypt_memory_to_schema(m, cipher) for m in rows]
    if tag:
        needle = tag.strip().lower()
        results = [r for r in results if needle in r.tags]
    return results


async def update_cognitive_memory(
    db: AsyncSession,
    *,
    memory_id: str,
    owner_user_id: str,
    payload: CognitiveMemoryUpdate,
    settings: Settings,
) -> CognitiveMemoryRead:
    memory = await _get_owned_record(
        db, HumanCognitiveMemory, memory_id, owner_user_id, "Cognitive memory"
    )
    cipher = FieldCipher(settings.data_encryption_key)

    if payload.title is not None:
        memory.title = payload.title
    if payload.content is not None:
        if memory.is_encrypted:
            if not cipher.is_configured:
                raise ConflictError(
                    "DATA_ENCRYPTION_KEY is not configured; cannot update encrypted memory."
                )
            memory.content = cipher.encrypt(payload.content)
        else:
            memory.content = payload.content
    if payload.memory_kind is not None:
        memory.memory_kind = payload.memory_kind.value
    if payload.domain is not None:
        memory.domain = payload.domain.strip().lower()
    if payload.tags is not None:
        memory.tags = [t.strip().lower() for t in payload.tags if t.strip()]
    if payload.source_ref is not None:
        memory.source_ref = payload.source_ref
    if payload.confidence is not None:
        memory.confidence = payload.confidence

    await db.commit()
    await db.refresh(memory)
    return _decrypt_memory_to_schema(memory, cipher)


async def delete_cognitive_memory(
    db: AsyncSession,
    *,
    memory_id: str,
    owner_user_id: str,
) -> None:
    memory = await _get_owned_record(
        db, HumanCognitiveMemory, memory_id, owner_user_id, "Cognitive memory"
    )
    await db.delete(memory)
    await db.commit()
    await record_audit_event(
        db,
        actor_id=owner_user_id,
        actor_type=ActorType.HUMAN,
        action="staticos.memory.deleted",
        resource_type="human_cognitive_memory",
        resource_id=memory_id,
        outcome="success",
    )


async def authorize_memory_for_core(
    db: AsyncSession,
    *,
    memory_id: str,
    owner_user_id: str,
    settings: Settings,
) -> CognitiveMemoryRead:
    memory = await _get_owned_record(
        db, HumanCognitiveMemory, memory_id, owner_user_id, "Cognitive memory"
    )
    memory.is_authorized_for_core = True
    await db.commit()
    await db.refresh(memory)

    await record_audit_event(
        db,
        actor_id=owner_user_id,
        actor_type=ActorType.HUMAN,
        action="staticos.memory.authorized_for_core",
        resource_type="human_cognitive_memory",
        resource_id=memory_id,
        outcome="success",
    )
    return _decrypt_memory_to_schema(memory, FieldCipher(settings.data_encryption_key))


# --- Knowledge Genome ---
async def create_genome_node(
    db: AsyncSession, *, owner_user_id: str, payload: GenomeNodeCreate
) -> KnowledgeGenomeNode:
    node = KnowledgeGenomeNode(
        owner_user_id=owner_user_id,
        label=payload.label.strip(),
        domain=payload.domain.strip().lower(),
        node_type=payload.node_type.value,
        definition=payload.definition,
        evidence_refs=payload.evidence_refs,
        confidence=payload.confidence,
    )
    db.add(node)
    await db.commit()
    await db.refresh(node)
    return node


async def update_genome_node(
    db: AsyncSession,
    *,
    node_id: str,
    owner_user_id: str,
    payload: GenomeNodeUpdate,
) -> KnowledgeGenomeNode:
    node = await _get_owned_record(
        db, KnowledgeGenomeNode, node_id, owner_user_id, "Knowledge Genome node"
    )
    if payload.label is not None:
        node.label = payload.label.strip()
    if payload.domain is not None:
        node.domain = payload.domain.strip().lower()
    if payload.node_type is not None:
        node.node_type = payload.node_type.value
    if payload.definition is not None:
        node.definition = payload.definition
    if payload.evidence_refs is not None:
        node.evidence_refs = payload.evidence_refs
    if payload.confidence is not None:
        node.confidence = payload.confidence
    await db.commit()
    await db.refresh(node)
    return node


async def delete_genome_node(
    db: AsyncSession, *, node_id: str, owner_user_id: str
) -> None:
    node = await _get_owned_record(
        db, KnowledgeGenomeNode, node_id, owner_user_id, "Knowledge Genome node"
    )
    await db.execute(
        delete(KnowledgeGenomeEdge).where(
            KnowledgeGenomeEdge.owner_user_id == owner_user_id,
            or_(
                KnowledgeGenomeEdge.source_node_id == node_id,
                KnowledgeGenomeEdge.target_node_id == node_id,
            ),
        )
    )
    await db.delete(node)
    await db.commit()


async def create_genome_edge(
    db: AsyncSession, *, owner_user_id: str, payload: GenomeEdgeCreate
) -> KnowledgeGenomeEdge:
    if payload.source_node_id == payload.target_node_id:
        raise ConflictError("Self-referential Knowledge Genome edges are not allowed.")
    await _get_owned_record(
        db,
        KnowledgeGenomeNode,
        payload.source_node_id,
        owner_user_id,
        "Source Knowledge Genome node",
    )
    await _get_owned_record(
        db,
        KnowledgeGenomeNode,
        payload.target_node_id,
        owner_user_id,
        "Target Knowledge Genome node",
    )
    edge = KnowledgeGenomeEdge(
        owner_user_id=owner_user_id,
        source_node_id=payload.source_node_id,
        target_node_id=payload.target_node_id,
        relation_type=payload.relation_type.value,
        strength=payload.strength,
        rationale=payload.rationale,
    )
    db.add(edge)
    await db.commit()
    await db.refresh(edge)
    return edge


async def get_genome_graph(
    db: AsyncSession, *, owner_user_id: str
) -> tuple[list[KnowledgeGenomeNode], list[KnowledgeGenomeEdge]]:
    nodes = list(
        (
            await db.scalars(
                select(KnowledgeGenomeNode)
                .where(KnowledgeGenomeNode.owner_user_id == owner_user_id)
                .order_by(KnowledgeGenomeNode.created_at.asc())
            )
        ).all()
    )
    edges = list(
        (
            await db.scalars(
                select(KnowledgeGenomeEdge)
                .where(KnowledgeGenomeEdge.owner_user_id == owner_user_id)
                .order_by(KnowledgeGenomeEdge.created_at.asc())
            )
        ).all()
    )
    return nodes, edges


async def analyze_genome_gaps(
    db: AsyncSession, *, owner_user_id: str
) -> GenomeGapReport:
    """Compute structural conceptual gaps across the user's Knowledge Genome."""
    nodes, edges = await get_genome_graph(db, owner_user_id=owner_user_id)
    node_map = {n.id: n for n in nodes}
    connected_ids: set[str] = set()
    cross_domain_bridged: set[str] = set()

    gaps: list[ConceptualGapItem] = []

    for edge in edges:
        connected_ids.add(edge.source_node_id)
        connected_ids.add(edge.target_node_id)
        src = node_map.get(edge.source_node_id)
        dst = node_map.get(edge.target_node_id)
        if src is None or dst is None:
            continue

        if edge.relation_type == GenomeRelationType.CONTRADICTS.value:
            gaps.append(
                ConceptualGapItem(
                    gap_type="unresolved_contradiction",
                    severity="high",
                    node_ids=[src.id, dst.id],
                    domain=src.domain,
                    description=(
                        f"Contradiction edge between '{src.label}' and '{dst.label}' "
                        "requires evidence reconciliation."
                    ),
                )
            )
        if (
            edge.relation_type == GenomeRelationType.DEPENDS_ON.value
            and dst.confidence < 0.5
        ):
            gaps.append(
                ConceptualGapItem(
                    gap_type="low_confidence_dependency",
                    severity="high",
                    node_ids=[src.id, dst.id],
                    domain=src.domain,
                    description=(
                        f"'{src.label}' depends on low-confidence node '{dst.label}' "
                        f"(confidence={dst.confidence:.2f})."
                    ),
                )
            )
        if src.domain != dst.domain and edge.relation_type in {
            GenomeRelationType.ANALOGOUS_TO.value,
            GenomeRelationType.GENERALIZES.value,
        }:
            cross_domain_bridged.add(src.domain)
            cross_domain_bridged.add(dst.domain)

    domains = sorted({n.domain for n in nodes})
    for node in nodes:
        if node.id not in connected_ids and len(nodes) > 1:
            gaps.append(
                ConceptualGapItem(
                    gap_type="isolated_concept",
                    severity="medium",
                    node_ids=[node.id],
                    domain=node.domain,
                    description=f"Concept '{node.label}' has no semantic edges.",
                )
            )
        if len(node.definition.strip()) < 10:
            gaps.append(
                ConceptualGapItem(
                    gap_type="missing_definition",
                    severity="low",
                    node_ids=[node.id],
                    domain=node.domain,
                    description=f"Concept '{node.label}' lacks an explicit working definition.",
                )
            )
        if (
            node.node_type != GenomeNodeType.OPEN_QUESTION.value
            and len(node.evidence_refs or []) == 0
        ):
            gaps.append(
                ConceptualGapItem(
                    gap_type="missing_evidence",
                    severity="medium",
                    node_ids=[node.id],
                    domain=node.domain,
                    description=f"'{node.label}' has no linked supporting evidence references.",
                )
            )

    if len(domains) >= 2:
        for domain in domains:
            if domain not in cross_domain_bridged:
                gaps.append(
                    ConceptualGapItem(
                        gap_type="unbridged_domain",
                        severity="low",
                        node_ids=[n.id for n in nodes if n.domain == domain],
                        domain=domain,
                        description=(
                            f"Domain '{domain}' has no cross-domain analogous_to or "
                            "generalizes links to other domains."
                        ),
                    )
                )

    return GenomeGapReport(
        total_nodes=len(nodes),
        total_edges=len(edges),
        domains=domains,
        gaps=gaps,
    )


# --- Reasoning Mirror & Metacognition ---
async def create_reasoning_record(
    db: AsyncSession, *, owner_user_id: str, payload: ReasoningRecordCreate
) -> HumanReasoningRecord:
    """Create an independent human reasoning record and register its provenance KnowledgeObject."""
    knowledge_obj = KnowledgeObject(
        origin=KnowledgeOrigin.HUMAN_STATICOS.value,
        owner_user_id=owner_user_id,
        title=payload.title,
        content=payload.hypothesis,
        evidence_refs=payload.evidence_refs,
        confidence=payload.initial_confidence,
        version=1,
        review_status=ReviewStatus.INDEPENDENT.value,
        permissions_scope=PermissionScope.PRIVATE_HUMAN.value,
    )
    db.add(knowledge_obj)
    await db.flush()

    record = HumanReasoningRecord(
        owner_user_id=owner_user_id,
        knowledge_object_id=knowledge_obj.id,
        title=payload.title,
        domain=payload.domain.strip().lower(),
        problem_statement=payload.problem_statement,
        hypothesis=payload.hypothesis,
        assumptions=payload.assumptions,
        evidence_refs=payload.evidence_refs,
        initial_confidence=payload.initial_confidence,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def list_reasoning_records(
    db: AsyncSession, *, owner_user_id: str
) -> list[HumanReasoningRecord]:
    return list(
        (
            await db.scalars(
                select(HumanReasoningRecord)
                .where(HumanReasoningRecord.owner_user_id == owner_user_id)
                .order_by(HumanReasoningRecord.created_at.desc())
            )
        ).all()
    )


async def update_reasoning_outcome(
    db: AsyncSession,
    *,
    record_id: str,
    owner_user_id: str,
    payload: ReasoningOutcomeUpdate,
) -> HumanReasoningRecord:
    record = await _get_owned_record(
        db, HumanReasoningRecord, record_id, owner_user_id, "Human reasoning record"
    )
    record.observed_outcome = payload.observed_outcome.value
    record.outcome_notes = payload.outcome_notes
    await db.commit()
    await db.refresh(record)
    return record


async def authorize_reasoning_for_core(
    db: AsyncSession, *, record_id: str, owner_user_id: str
) -> HumanReasoningRecord:
    record = await _get_owned_record(
        db, HumanReasoningRecord, record_id, owner_user_id, "Human reasoning record"
    )
    record.is_authorized_for_core = True
    if record.knowledge_object_id:
        ko = await db.get(KnowledgeObject, record.knowledge_object_id)
        if ko is not None:
            ko.permissions_scope = PermissionScope.SHARED_AUTHORIZED.value
    await db.commit()
    await db.refresh(record)

    await record_audit_event(
        db,
        actor_id=owner_user_id,
        actor_type=ActorType.HUMAN,
        action="staticos.reasoning.authorized_for_core",
        resource_type="human_reasoning_record",
        resource_id=record.id,
        outcome="success",
        details={"knowledge_object_id": record.knowledge_object_id},
    )
    return record


def compute_calibration_from_records(
    records: list[HumanReasoningRecord],
) -> CalibrationReport:
    """Compute Brier score and Expected Calibration Error from binary resolved records."""
    resolved = [
        r
        for r in records
        if r.observed_outcome
        in {OutcomeStatus.CONFIRMED.value, OutcomeStatus.REFUTED.value}
    ]
    if not resolved:
        return CalibrationReport(
            status="insufficient_data",
            total_records=len(records),
            resolved_binary_records=0,
            brier_score=None,
            expected_calibration_error=None,
            mean_confidence=None,
            empirical_accuracy=None,
            calibration_bias=None,
            bins=[],
        )

    pairs = [
        (
            r.initial_confidence,
            1.0 if r.observed_outcome == OutcomeStatus.CONFIRMED.value else 0.0,
        )
        for r in resolved
    ]
    n = len(pairs)
    brier = sum((p - y) ** 2 for p, y in pairs) / n
    mean_conf = sum(p for p, _ in pairs) / n
    emp_acc = sum(y for _, y in pairs) / n

    bin_edges = [
        (0.0, 0.2, "0.00-0.20"),
        (0.2, 0.4, "0.20-0.40"),
        (0.4, 0.6, "0.40-0.60"),
        (0.6, 0.8, "0.60-0.80"),
        (0.8, 1.01, "0.80-1.00"),
    ]
    bins: list[CalibrationBin] = []
    ece = 0.0
    for low, high, label in bin_edges:
        in_bin = [(p, y) for p, y in pairs if low <= p < high]
        if not in_bin:
            continue
        b_conf = sum(p for p, _ in in_bin) / len(in_bin)
        b_acc = sum(y for _, y in in_bin) / len(in_bin)
        ece += (len(in_bin) / n) * abs(b_acc - b_conf)
        bins.append(
            CalibrationBin(
                bin_label=label,
                count=len(in_bin),
                mean_confidence=round(b_conf, 4),
                empirical_accuracy=round(b_acc, 4),
            )
        )

    return CalibrationReport(
        status="computed",
        total_records=len(records),
        resolved_binary_records=n,
        brier_score=round(brier, 4),
        expected_calibration_error=round(ece, 4),
        mean_confidence=round(mean_conf, 4),
        empirical_accuracy=round(emp_acc, 4),
        calibration_bias=round(mean_conf - emp_acc, 4),
        bins=bins,
    )


# --- Decision Intelligence ---
async def create_decision_record(
    db: AsyncSession, *, owner_user_id: str, payload: DecisionRecordCreate
) -> DecisionRecord:
    if payload.linked_reasoning_id:
        await _get_owned_record(
            db,
            HumanReasoningRecord,
            payload.linked_reasoning_id,
            owner_user_id,
            "Linked reasoning record",
        )
    decision = DecisionRecord(
        owner_user_id=owner_user_id,
        linked_reasoning_id=payload.linked_reasoning_id,
        title=payload.title,
        domain=payload.domain.strip().lower(),
        context=payload.context,
        options_considered=payload.options_considered,
        chosen_option=payload.chosen_option,
        rationale=payload.rationale,
        expected_outcome=payload.expected_outcome,
        confidence=payload.confidence,
    )
    db.add(decision)
    await db.commit()
    await db.refresh(decision)
    return decision


async def list_decision_records(
    db: AsyncSession, *, owner_user_id: str
) -> list[DecisionRecord]:
    return list(
        (
            await db.scalars(
                select(DecisionRecord)
                .where(DecisionRecord.owner_user_id == owner_user_id)
                .order_by(DecisionRecord.created_at.desc())
            )
        ).all()
    )


async def update_decision_outcome(
    db: AsyncSession,
    *,
    decision_id: str,
    owner_user_id: str,
    payload: DecisionOutcomeUpdate,
) -> DecisionRecord:
    decision = await _get_owned_record(
        db, DecisionRecord, decision_id, owner_user_id, "Decision record"
    )
    decision.actual_outcome = payload.actual_outcome
    decision.retrospective_notes = payload.retrospective_notes
    await db.commit()
    await db.refresh(decision)
    return decision


# --- Cross-Domain Discovery, Learning Evolution & Privacy Export ---
async def search_discovery(
    db: AsyncSession,
    *,
    owner_user_id: str,
    query: str,
    domain: str | None,
    settings: Settings,
) -> list[DiscoveryMatch]:
    needle = query.strip().lower()
    domain_filter = domain.strip().lower() if domain else None
    matches: list[DiscoveryMatch] = []

    memories = await list_cognitive_memories(
        db, owner_user_id=owner_user_id, settings=settings, domain=domain_filter
    )
    for m in memories:
        if (
            not needle
            or needle in m.title.lower()
            or needle in m.content.lower()
            or any(needle in t for t in m.tags)
        ):
            matches.append(
                DiscoveryMatch(
                    record_type="memory",
                    id=m.id,
                    title=m.title,
                    domain=m.domain,
                    snippet=m.content[:180],
                    confidence=m.confidence,
                    created_at=m.created_at,
                )
            )

    nodes, _ = await get_genome_graph(db, owner_user_id=owner_user_id)
    for n in nodes:
        if domain_filter and n.domain != domain_filter:
            continue
        if not needle or needle in n.label.lower() or needle in n.definition.lower():
            matches.append(
                DiscoveryMatch(
                    record_type="genome_node",
                    id=n.id,
                    title=n.label,
                    domain=n.domain,
                    snippet=n.definition[:180],
                    confidence=n.confidence,
                    created_at=n.created_at,
                )
            )

    reasonings = await list_reasoning_records(db, owner_user_id=owner_user_id)
    for r in reasonings:
        if domain_filter and r.domain != domain_filter:
            continue
        if (
            not needle
            or needle in r.title.lower()
            or needle in r.hypothesis.lower()
            or needle in r.problem_statement.lower()
        ):
            matches.append(
                DiscoveryMatch(
                    record_type="reasoning",
                    id=r.id,
                    title=r.title,
                    domain=r.domain,
                    snippet=r.hypothesis[:180],
                    confidence=r.initial_confidence,
                    created_at=r.created_at,
                )
            )

    decisions = await list_decision_records(db, owner_user_id=owner_user_id)
    for d in decisions:
        if domain_filter and d.domain != domain_filter:
            continue
        if not needle or needle in d.title.lower() or needle in d.rationale.lower():
            matches.append(
                DiscoveryMatch(
                    record_type="decision",
                    id=d.id,
                    title=d.title,
                    domain=d.domain,
                    snippet=d.rationale[:180],
                    confidence=d.confidence,
                    created_at=d.created_at,
                )
            )

    matches.sort(key=lambda item: item.created_at, reverse=True)
    return matches


async def get_learning_evolution(
    db: AsyncSession, *, owner_user_id: str, settings: Settings
) -> LearningEvolutionSummary:
    memories = await list_cognitive_memories(
        db, owner_user_id=owner_user_id, settings=settings
    )
    nodes, edges = await get_genome_graph(db, owner_user_id=owner_user_id)
    reasonings = await list_reasoning_records(db, owner_user_id=owner_user_id)
    decisions = await list_decision_records(db, owner_user_id=owner_user_id)

    domains = sorted(
        {m.domain for m in memories}
        | {n.domain for n in nodes}
        | {r.domain for r in reasonings}
        | {d.domain for d in decisions}
    )
    return LearningEvolutionSummary(
        total_memories=len(memories),
        total_genome_nodes=len(nodes),
        total_genome_edges=len(edges),
        total_reasoning_records=len(reasonings),
        total_decisions=len(decisions),
        domains_active=domains,
        calibration=compute_calibration_from_records(reasonings),
    )


async def export_staticos_privacy_bundle(
    db: AsyncSession, *, owner_user_id: str, settings: Settings
) -> StaticOSPrivacyExport:
    memories = await list_cognitive_memories(
        db, owner_user_id=owner_user_id, settings=settings
    )
    nodes, edges = await get_genome_graph(db, owner_user_id=owner_user_id)
    reasonings = await list_reasoning_records(db, owner_user_id=owner_user_id)
    decisions = await list_decision_records(db, owner_user_id=owner_user_id)

    await record_audit_event(
        db,
        actor_id=owner_user_id,
        actor_type=ActorType.HUMAN,
        action="staticos.privacy.exported",
        resource_type="staticos_user_data",
        resource_id=owner_user_id,
        outcome="success",
        details={"memory_count": len(memories), "node_count": len(nodes)},
    )
    return StaticOSPrivacyExport(
        exported_at=datetime.now(timezone.utc),
        owner_user_id=owner_user_id,
        memories=memories,
        genome_nodes=nodes,
        genome_edges=edges,
        reasoning_records=reasonings,
        decisions=decisions,
    )
