"""Service layer for Andromeda Core: Dual Knowledge Representation, Translation, Provenance, and Gated Promotion."""

import re

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import (
    ConflictError,
    PermissionDeniedError,
    ResourceNotFoundError,
)
from app.modules.andromeda_core.models import (
    CrossIntelligenceTranslation,
    EvidenceLink,
    KnowledgeRevision,
    TargetRepresentation,
)
from app.modules.andromeda_core.schemas import (
    DualKnowledgePartitionRead,
    EvidenceLinkCreate,
    EvidenceLinkRead,
    KnowledgeObjectRead,
    KnowledgeRevisionRead,
    ProvenanceLineageRead,
    TranslationRead,
)
from app.modules.governance.models import (
    ApprovalRequest,
    ApprovalRequestType,
    ApprovalStatus,
    KnowledgeObject,
    KnowledgeOrigin,
    PermissionScope,
    ReviewStatus,
)
from app.modules.governance.permissions import ActorType
from app.modules.governance.service import create_approval_request, record_audit_event

_STOPWORDS = frozenset(
    {
        "that",
        "this",
        "with",
        "from",
        "have",
        "will",
        "would",
        "could",
        "should",
        "their",
        "there",
        "about",
        "which",
        "when",
        "where",
        "into",
        "between",
        "under",
        "over",
        "only",
        "also",
        "more",
        "than",
        "such",
        "been",
        "being",
        "were",
        "they",
        "them",
        "then",
        "does",
        "must",
    }
)

_MATH_EXPR_RE = re.compile(
    r"[A-Za-z0-9_()+*\-/^\s]+(?:==|!=|<=|>=|=|<|>)[A-Za-z0-9_()+*\-/^\s.,]+"
)


async def _get_readable_knowledge(
    db: AsyncSession, knowledge_id: str, current_user_id: str, actor_type: ActorType
) -> KnowledgeObject:
    """Fetch a KnowledgeObject while enforcing human-private isolation boundaries."""
    ko = await db.get(KnowledgeObject, knowledge_id)
    if ko is None:
        raise ResourceNotFoundError("Knowledge object not found.")
    if ko.permissions_scope == PermissionScope.PRIVATE_HUMAN.value:
        if actor_type != ActorType.HUMAN or ko.owner_user_id != current_user_id:
            raise PermissionDeniedError(
                "Private StaticOS knowledge object has not been authorized for shared Core access."
            )
    return ko


async def _record_revision(
    db: AsyncSession,
    ko: KnowledgeObject,
    *,
    actor_id: str,
    note: str,
) -> KnowledgeRevision:
    rev = KnowledgeRevision(
        knowledge_object_id=ko.id,
        version=ko.version,
        origin=ko.origin,
        content=ko.content,
        evidence_refs=list(ko.evidence_refs or []),
        confidence=ko.confidence,
        review_status=ko.review_status,
        permissions_scope=ko.permissions_scope,
        changed_by_actor_id=actor_id,
        change_note=note,
    )
    db.add(rev)
    return rev


async def get_dual_knowledge_partition(
    db: AsyncSession, *, current_user_id: str, actor_type: ActorType
) -> DualKnowledgePartitionRead:
    """Return strictly partitioned human, AI, and verified shared knowledge records."""
    rows = list(
        (
            await db.scalars(
                select(KnowledgeObject).order_by(KnowledgeObject.created_at.desc())
            )
        ).all()
    )

    human_records: list[KnowledgeObjectRead] = []
    machine_records: list[KnowledgeObjectRead] = []
    verified_shared: list[KnowledgeObjectRead] = []

    for ko in rows:
        if ko.permissions_scope == PermissionScope.PRIVATE_HUMAN.value:
            if actor_type != ActorType.HUMAN or ko.owner_user_id != current_user_id:
                continue

        item = KnowledgeObjectRead.model_validate(ko)
        if ko.origin == KnowledgeOrigin.HUMAN_STATICOS.value:
            human_records.append(item)
        elif ko.origin == KnowledgeOrigin.AI_METAPHOR.value:
            machine_records.append(item)
        elif ko.origin == KnowledgeOrigin.VERIFIED_SHARED.value:
            verified_shared.append(item)

    return DualKnowledgePartitionRead(
        human_records=human_records,
        machine_records=machine_records,
        verified_shared=verified_shared,
    )


async def authorize_ai_knowledge_for_core(
    db: AsyncSession, *, knowledge_id: str, acting_user_id: str
) -> KnowledgeObject:
    """Allow an authorized human researcher to expose a Metaphor AI record to shared Core review."""
    ko = await db.get(KnowledgeObject, knowledge_id)
    if ko is None:
        raise ResourceNotFoundError("Knowledge object not found.")
    if ko.origin != KnowledgeOrigin.AI_METAPHOR.value:
        raise ConflictError(
            "Only ai_metaphor knowledge objects can be authorized via this endpoint."
        )
    ko.permissions_scope = PermissionScope.SHARED_AUTHORIZED.value
    ko.version += 1
    await _record_revision(
        db, ko, actor_id=acting_user_id, note="Authorized AI record for Core review"
    )
    await db.commit()
    await db.refresh(ko)

    await record_audit_event(
        db,
        actor_id=acting_user_id,
        actor_type=ActorType.HUMAN,
        action="core.ai_knowledge.authorized",
        resource_type="knowledge_object",
        resource_id=ko.id,
        outcome="success",
    )
    return ko


async def translate_knowledge_object(
    db: AsyncSession,
    *,
    knowledge_id: str,
    target_representation: TargetRepresentation,
    acting_user_id: str,
    actor_type: ActorType,
) -> CrossIntelligenceTranslation:
    """Create a non-destructive Cross-Intelligence Translation frame."""
    ko = await _get_readable_knowledge(db, knowledge_id, acting_user_id, actor_type)

    raw_sentences = re.split(r"[.;\n]+", ko.content)
    claims = [s.strip() for s in raw_sentences if len(s.strip()) >= 3]

    math_matches = [m.strip() for m in _MATH_EXPR_RE.findall(ko.content) if len(m.strip()) >= 3]

    tokens = re.findall(r"[A-Za-z][A-Za-z0-9_-]{3,}", f"{ko.title} {ko.content}".lower())
    seen: list[str] = []
    for tok in tokens:
        if tok not in _STOPWORDS and tok not in seen:
            seen.append(tok)
        if len(seen) >= 15:
            break

    fidelity_notes = [
        f"Non-destructive translation from origin '{ko.origin}' to '{target_representation.value}'.",
        "Source KnowledgeObject remains unmodified to preserve symmetric independence.",
    ]
    if not math_matches:
        fidelity_notes.append(
            "No explicit algebraic/relational predicates detected; symbolic mapping remains qualitative."
        )
    if target_representation == TargetRepresentation.METAPHOR_SYMBOLIC_FRAME:
        fidelity_notes.append(
            "Natural-language claims require explicit variable typing before Z3 SMT evaluation."
        )

    translation = CrossIntelligenceTranslation(
        source_knowledge_id=ko.id,
        source_origin=ko.origin,
        target_representation=target_representation.value,
        canonical_claims=claims,
        extracted_terms=seen,
        symbolic_expressions=math_matches,
        translation_fidelity_notes=fidelity_notes,
        created_by_user_id=acting_user_id,
    )
    db.add(translation)
    await db.commit()
    await db.refresh(translation)

    await record_audit_event(
        db,
        actor_id=acting_user_id,
        actor_type=actor_type,
        action="core.translation.created",
        resource_type="cross_intelligence_translation",
        resource_id=translation.id,
        outcome="success",
        details={
            "source_knowledge_id": ko.id,
            "target_representation": target_representation.value,
        },
    )
    return translation


async def attach_evidence_link(
    db: AsyncSession,
    *,
    knowledge_id: str,
    payload: EvidenceLinkCreate,
    acting_user_id: str,
    actor_type: ActorType,
) -> EvidenceLink:
    """Attach structured provenance evidence and snapshot a KnowledgeRevision."""
    ko = await _get_readable_knowledge(db, knowledge_id, acting_user_id, actor_type)
    if ko.origin == KnowledgeOrigin.HUMAN_STATICOS.value and ko.owner_user_id != acting_user_id:
        raise PermissionDeniedError(
            "Cannot attach evidence directly to another researcher's human record."
        )

    link = EvidenceLink(
        knowledge_object_id=ko.id,
        evidence_ref=payload.evidence_ref.strip(),
        evidence_type=payload.evidence_type.value,
        source_origin=ko.origin,
        verification_note=payload.verification_note,
        added_by_user_id=acting_user_id,
    )
    db.add(link)

    refs = list(ko.evidence_refs or [])
    if payload.evidence_ref.strip() not in refs:
        refs.append(payload.evidence_ref.strip())
        ko.evidence_refs = refs

    ko.version += 1
    await _record_revision(
        db,
        ko,
        actor_id=acting_user_id,
        note=f"Attached {payload.evidence_type.value} evidence: {payload.evidence_ref.strip()}",
    )
    await db.commit()
    await db.refresh(link)
    return link


async def get_provenance_lineage(
    db: AsyncSession,
    *,
    knowledge_id: str,
    current_user_id: str,
    actor_type: ActorType,
) -> ProvenanceLineageRead:
    """Return full provenance, revisions, evidence, translations, and governance approvals."""
    ko = await _get_readable_knowledge(db, knowledge_id, current_user_id, actor_type)

    parent_obj = None
    if ko.parent_version_id:
        parent = await db.get(KnowledgeObject, ko.parent_version_id)
        if parent is not None and (
            parent.permissions_scope != PermissionScope.PRIVATE_HUMAN.value
            or parent.owner_user_id == current_user_id
        ):
            parent_obj = KnowledgeObjectRead.model_validate(parent)

    revisions = list(
        (
            await db.scalars(
                select(KnowledgeRevision)
                .where(KnowledgeRevision.knowledge_object_id == ko.id)
                .order_by(KnowledgeRevision.version.asc())
            )
        ).all()
    )
    evidence_links = list(
        (
            await db.scalars(
                select(EvidenceLink)
                .where(EvidenceLink.knowledge_object_id == ko.id)
                .order_by(EvidenceLink.created_at.asc())
            )
        ).all()
    )
    translations = list(
        (
            await db.scalars(
                select(CrossIntelligenceTranslation)
                .where(CrossIntelligenceTranslation.source_knowledge_id == ko.id)
                .order_by(CrossIntelligenceTranslation.created_at.desc())
            )
        ).all()
    )
    approvals = list(
        (
            await db.scalars(
                select(ApprovalRequest)
                .where(
                    ApprovalRequest.target_resource_type == "knowledge_object",
                    ApprovalRequest.target_resource_id == ko.id,
                )
                .order_by(ApprovalRequest.created_at.desc())
            )
        ).all()
    )

    return ProvenanceLineageRead(
        knowledge_object=KnowledgeObjectRead.model_validate(ko),
        parent_object=parent_obj,
        revisions=[KnowledgeRevisionRead.model_validate(r) for r in revisions],
        evidence_links=[EvidenceLinkRead.model_validate(e) for e in evidence_links],
        translations=[TranslationRead.model_validate(t) for t in translations],
        related_approvals=[
            {
                "id": a.id,
                "request_type": a.request_type,
                "status": a.status,
                "reviewed_by_user_id": a.reviewed_by_user_id,
                "review_notes": a.review_notes,
                "created_at": a.created_at.isoformat(),
            }
            for a in approvals
        ],
    )


async def request_knowledge_promotion(
    db: AsyncSession,
    *,
    knowledge_id: str,
    rationale: str,
    acting_user_id: str,
    actor_type: ActorType,
) -> ApprovalRequest:
    """Submit a Governance approval request to promote a knowledge object into verified_shared."""
    ko = await _get_readable_knowledge(db, knowledge_id, acting_user_id, actor_type)
    if ko.origin == KnowledgeOrigin.VERIFIED_SHARED.value:
        raise ConflictError("Knowledge object is already in verified_shared storage.")

    ko.review_status = ReviewStatus.UNDER_REVIEW.value
    if ko.permissions_scope == PermissionScope.PRIVATE_HUMAN.value:
        ko.permissions_scope = PermissionScope.SHARED_AUTHORIZED.value
    ko.version += 1
    await _record_revision(
        db, ko, actor_id=acting_user_id, note="Submitted for Governance promotion review"
    )
    await db.commit()

    return await create_approval_request(
        db,
        request_type=ApprovalRequestType.KNOWLEDGE_PROMOTION.value,
        requested_by_actor_id=acting_user_id,
        requested_by_origin="human" if actor_type == ActorType.HUMAN else "metaphor",
        target_resource_type="knowledge_object",
        target_resource_id=ko.id,
        payload_summary={
            "source_origin": ko.origin,
            "title": ko.title,
            "rationale": rationale,
        },
    )


async def promote_knowledge_with_approval(
    db: AsyncSession,
    *,
    knowledge_id: str,
    approval_id: str,
    promotion_note: str,
    acting_user_id: str,
    actor_type: ActorType,
) -> KnowledgeObject:
    """Promote an independent knowledge object to verified_shared ONLY with an approved Governance gate."""
    if actor_type != ActorType.HUMAN:
        raise PermissionDeniedError(
            "Only authorized human principals can promote knowledge into verified_shared."
        )

    source = await _get_readable_knowledge(db, knowledge_id, acting_user_id, actor_type)
    if source.origin == KnowledgeOrigin.VERIFIED_SHARED.value:
        raise ConflictError("Source object is already verified_shared.")

    approval = await db.get(ApprovalRequest, approval_id)
    if approval is None:
        raise ResourceNotFoundError("Governance approval request not found.")
    if approval.request_type != ApprovalRequestType.KNOWLEDGE_PROMOTION.value:
        raise ConflictError("Approval request is not a knowledge_promotion gate.")
    if approval.target_resource_id != source.id:
        raise ConflictError(
            "Approval request target_resource_id does not match this knowledge object."
        )
    if approval.status != ApprovalStatus.APPROVED.value:
        raise ConflictError(
            f"Cannot promote knowledge object: approval status is '{approval.status}', expected 'approved'."
        )

    # Create a new verified_shared KnowledgeObject while preserving the original source intact
    promoted = KnowledgeObject(
        origin=KnowledgeOrigin.VERIFIED_SHARED.value,
        owner_user_id=source.owner_user_id,
        title=source.title,
        content=source.content,
        evidence_refs=list(source.evidence_refs or []),
        confidence=source.confidence,
        version=1,
        parent_version_id=source.id,
        review_status=ReviewStatus.VERIFIED.value,
        permissions_scope=PermissionScope.SHARED_AUTHORIZED.value,
    )
    db.add(promoted)
    await db.flush()

    await _record_revision(
        db,
        promoted,
        actor_id=acting_user_id,
        note=f"Promoted from {source.origin} ({source.id}) via approval {approval.id}: {promotion_note}",
    )

    source.review_status = ReviewStatus.VERIFIED.value
    source.permissions_scope = PermissionScope.SHARED_AUTHORIZED.value
    source.version += 1
    await _record_revision(
        db,
        source,
        actor_id=acting_user_id,
        note=f"Promoted copy created in verified_shared ({promoted.id})",
    )

    await db.commit()
    await db.refresh(promoted)

    await record_audit_event(
        db,
        actor_id=acting_user_id,
        actor_type=ActorType.HUMAN,
        action="core.knowledge.promoted",
        resource_type="knowledge_object",
        resource_id=promoted.id,
        outcome="success",
        details={
            "source_knowledge_id": source.id,
            "source_origin": source.origin,
            "approval_id": approval.id,
        },
    )
    return promoted
