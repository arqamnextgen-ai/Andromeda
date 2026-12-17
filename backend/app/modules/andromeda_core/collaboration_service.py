"""Service layer for Phase 5: 9-Step Dual-Intelligence Collaboration, Disagreement Detection, Joint Discovery, and Verification."""

import re

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.exceptions import (
    ConflictError,
    PermissionDeniedError,
    ResourceNotFoundError,
)
from app.modules.andromeda_core.collaboration_models import (
    CollaborationSession,
    CollaborationStage,
    DisagreementCategory,
    DisagreementItem,
    DiscoveryCandidateType,
    DiscoveryHypothesis,
    VerificationRun,
    VerificationVerdict,
)
from app.modules.andromeda_core.collaboration_schemas import (
    CollaborationSessionCreate,
    CollaborationSessionDetailRead,
    CollaborationSessionRead,
    DisagreementItemRead,
    DiscoveryHypothesisRead,
    HumanReviewDecisionInput,
    VerificationRunInput,
    VerificationRunRead,
)
from app.modules.andromeda_core.service import _record_revision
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
from app.modules.metaphor.models import AIReasoningRecord, SymbolicStatus
from app.modules.metaphor.schemas import MetaphorAnalyzeRequest
from app.modules.metaphor.service import run_metaphor_analysis
from app.modules.metaphor.symbolic import evaluate_symbolic_constraints
from app.modules.staticos.models import HumanReasoningRecord
from app.modules.staticos.schemas import ReasoningRecordCreate
from app.modules.staticos.service import create_reasoning_record

_STOPWORDS = frozenset(
    {
        "that", "this", "with", "from", "have", "will", "would", "could",
        "should", "their", "there", "about", "which", "when", "where", "into",
        "between", "under", "over", "only", "also", "more", "than", "such",
        "been", "being", "were", "they", "them", "then", "does", "must",
        "candidate", "formalization", "requires", "empirical", "testability",
        "explicit", "boundary", "conditions", "stub", "analysis",
    }
)

_NEGATIVE_MARKERS = frozenset(
    {"not", "never", "false", "refutes", "fails", "impossible", "decreases", "cannot", "invalid", "violates"}
)
_POSITIVE_MARKERS = frozenset(
    {"always", "true", "confirms", "holds", "valid", "increases", "invariant", "constant", "satisfied", "preserved"}
)


def _extract_terms(text: str) -> set[str]:
    tokens = re.findall(r"[A-Za-z][A-Za-z0-9_-]{3,}", text.lower())
    return {t for t in tokens if t not in _STOPWORDS}


def _polarity(text: str) -> str:
    tokens = set(re.findall(r"[a-z]+", text.lower()))
    neg = len(tokens & _NEGATIVE_MARKERS)
    pos = len(tokens & _POSITIVE_MARKERS)
    if neg > pos:
        return "negative"
    if pos > neg:
        return "positive"
    return "neutral"


def _build_disagreements(
    session_id: str,
    human_rec: HumanReasoningRecord,
    ai_rec: AIReasoningRecord,
) -> list[DisagreementItem]:
    """Deterministically compare human and AI reasoning records across 5 epistemic categories."""
    items: list[DisagreementItem] = []

    h_terms = _extract_terms(human_rec.hypothesis)
    a_terms = _extract_terms(ai_rec.hypothesis)
    shared_terms = sorted(h_terms & a_terms)
    h_only = sorted(h_terms - a_terms)
    a_only = sorted(a_terms - h_terms)

    h_pol = _polarity(human_rec.hypothesis)
    a_pol = _polarity(ai_rec.hypothesis)
    conf_gap = abs(human_rec.initial_confidence - ai_rec.confidence)

    # 1. Contradictions
    if (h_pol != "neutral" and a_pol != "neutral" and h_pol != a_pol) or (
        ai_rec.symbolic_status == SymbolicStatus.UNSAT.value and human_rec.initial_confidence >= 0.7
    ):
        items.append(
            DisagreementItem(
                session_id=session_id,
                category=DisagreementCategory.CONTRADICTION.value,
                severity="high",
                summary=(
                    "Opposing epistemic polarity or symbolic refutation detected between "
                    "StaticOS human hypothesis and Metaphor analysis."
                ),
                human_position=f"{human_rec.hypothesis} (polarity={h_pol}, conf={human_rec.initial_confidence:.2f})",
                ai_position=f"{ai_rec.hypothesis} (polarity={a_pol}, symbolic={ai_rec.symbolic_status}, conf={ai_rec.confidence:.2f})",
            )
        )
    elif conf_gap > 0.35:
        items.append(
            DisagreementItem(
                session_id=session_id,
                category=DisagreementCategory.CONTRADICTION.value,
                severity="medium",
                summary=(
                    f"Substantial confidence divergence ({conf_gap:.2f}) between "
                    "human prior and Metaphor confidence estimate."
                ),
                human_position=f"Confidence {human_rec.initial_confidence:.2f}",
                ai_position=f"Confidence {ai_rec.confidence:.2f}",
            )
        )

    # 2. Agreements
    if shared_terms and not (h_pol != "neutral" and a_pol != "neutral" and h_pol != a_pol):
        items.append(
            DisagreementItem(
                session_id=session_id,
                category=DisagreementCategory.AGREEMENT.value,
                severity="low",
                summary=f"Aligned conceptual vocabulary on shared terms: {', '.join(shared_terms[:6])}.",
                human_position=human_rec.hypothesis,
                ai_position=ai_rec.hypothesis,
            )
        )

    # 3. Missing Information
    if not human_rec.evidence_refs:
        items.append(
            DisagreementItem(
                session_id=session_id,
                category=DisagreementCategory.MISSING_INFORMATION.value,
                severity="medium",
                summary="Human reasoning record has no linked empirical or formal evidence references.",
                human_position="0 evidence references attached.",
                ai_position=f"Symbolic status: {ai_rec.symbolic_status}",
            )
        )
    if len(human_rec.assumptions) != len(ai_rec.assumptions):
        items.append(
            DisagreementItem(
                session_id=session_id,
                category=DisagreementCategory.MISSING_INFORMATION.value,
                severity="low",
                summary=(
                    f"Asymmetric explicit assumptions: StaticOS lists {len(human_rec.assumptions)} "
                    f"while Metaphor lists {len(ai_rec.assumptions)}."
                ),
                human_position="; ".join(human_rec.assumptions) or "None specified",
                ai_position="; ".join(ai_rec.assumptions) or "None specified",
            )
        )

    # 4. Alternative Interpretations
    if h_only or a_only:
        items.append(
            DisagreementItem(
                session_id=session_id,
                category=DisagreementCategory.ALTERNATIVE_INTERPRETATION.value,
                severity="low",
                summary=(
                    "Distinct conceptual framing across subsystems: "
                    f"human-unique={', '.join(h_only[:4]) or 'none'}; "
                    f"AI-unique={', '.join(a_only[:4]) or 'none'}."
                ),
                human_position=human_rec.hypothesis,
                ai_position=ai_rec.hypothesis,
            )
        )

    # 5. Unverified Claims
    if ai_rec.is_stub or ai_rec.symbolic_status in {
        SymbolicStatus.NOT_RUN.value,
        SymbolicStatus.UNKNOWN.value,
        SymbolicStatus.UNAVAILABLE.value,
    }:
        items.append(
            DisagreementItem(
                session_id=session_id,
                category=DisagreementCategory.UNVERIFIED_CLAIM.value,
                severity="medium",
                summary=(
                    "Claims have not yet passed formal verification "
                    f"(provider={ai_rec.provider_name}, is_stub={ai_rec.is_stub}, symbolic={ai_rec.symbolic_status})."
                ),
                human_position=human_rec.hypothesis,
                ai_position=ai_rec.hypothesis,
            )
        )

    return items


def _build_discoveries(
    session_id: str,
    human_rec: HumanReasoningRecord,
    ai_rec: AIReasoningRecord,
    disagreements: list[DisagreementItem],
) -> list[DiscoveryHypothesis]:
    """Synthesize testable candidate hypotheses from dual-intelligence comparison."""
    candidates: list[DiscoveryHypothesis] = []
    has_contradiction = any(
        d.category == DisagreementCategory.CONTRADICTION.value for d in disagreements
    )

    if has_contradiction:
        candidates.append(
            DiscoveryHypothesis(
                session_id=session_id,
                candidate_type=DiscoveryCandidateType.DISCRIMINATING_TEST.value,
                title=f"Discriminating Test: {human_rec.title}",
                hypothesis_statement=(
                    f"Determine boundary conditions distinguishing human hypothesis ('{human_rec.hypothesis[:120]}') "
                    f"from Metaphor analysis ('{ai_rec.hypothesis[:120]}')."
                ),
                testable_prediction=(
                    "Evaluate formal counterexample or controlled empirical observation where the two claims diverge."
                ),
                confidence=round((human_rec.initial_confidence + ai_rec.confidence) / 2, 3),
            )
        )

    candidates.append(
        DiscoveryHypothesis(
            session_id=session_id,
            candidate_type=DiscoveryCandidateType.SYNTHESIS.value,
            title=f"Dual Synthesis Candidate: {human_rec.title}",
            hypothesis_statement=(
                f"Joint hypothesis integrating StaticOS assumptions ({len(human_rec.assumptions)}) "
                f"with Metaphor structural derivation ({ai_rec.provider_name})."
            ),
            testable_prediction=(
                "Combined assumptions must satisfy Z3 consistency and empirical evidence checks without contradiction."
            ),
            confidence=round(min(human_rec.initial_confidence, ai_rec.confidence), 3),
        )
    )
    return candidates


async def initiate_collaboration_session(
    db: AsyncSession,
    *,
    user_id: str,
    payload: CollaborationSessionCreate,
    settings: Settings,
) -> CollaborationSessionDetailRead:
    """Execute Steps 1-6: independent human & AI analyses, disagreement mapping, and discovery synthesis."""
    # Step 1-2: StaticOS independent human commitment
    human_rec = await create_reasoning_record(
        db,
        owner_user_id=user_id,
        payload=ReasoningRecordCreate(
            title=payload.title,
            domain=payload.domain,
            problem_statement=payload.problem_statement,
            hypothesis=payload.human_hypothesis,
            assumptions=payload.human_assumptions,
            evidence_refs=payload.human_evidence_refs,
            initial_confidence=payload.human_confidence,
        ),
    )

    # Step 3: Metaphor independent analysis (zero access to private StaticOS state)
    ai_rec = await run_metaphor_analysis(
        db,
        requested_by_user_id=user_id,
        payload=MetaphorAnalyzeRequest(
            problem_id=f"collab-{human_rec.id[:8]}",
            domain=payload.domain,
            statement=payload.problem_statement,
            authorized_context=[],
            provider_name=payload.metaphor_provider_name,
            symbolic_check=payload.symbolic_check,
        ),
        settings=settings,
    )

    session = CollaborationSession(
        initiated_by_user_id=user_id,
        title=payload.title,
        domain=payload.domain.strip().lower(),
        problem_statement=payload.problem_statement,
        human_reasoning_id=human_rec.id,
        human_knowledge_id=human_rec.knowledge_object_id or "",
        ai_reasoning_id=ai_rec.id,
        ai_knowledge_id=ai_rec.knowledge_object_id or "",
        stage=CollaborationStage.DISCOVERY_GENERATED.value,
    )
    db.add(session)
    await db.flush()

    # Step 4-5: Disagreement Detection Engine
    disagreements = _build_disagreements(session.id, human_rec, ai_rec)
    for d in disagreements:
        db.add(d)

    # Step 6: Joint Discovery Engine
    discoveries = _build_discoveries(session.id, human_rec, ai_rec, disagreements)
    for h in discoveries:
        db.add(h)

    await db.commit()
    await db.refresh(session)

    await record_audit_event(
        db,
        actor_id=user_id,
        actor_type=ActorType.HUMAN,
        action="core.collaboration.initiated",
        resource_type="collaboration_session",
        resource_id=session.id,
        outcome="success",
        details={
            "human_reasoning_id": human_rec.id,
            "ai_reasoning_id": ai_rec.id,
            "disagreements_count": len(disagreements),
            "discoveries_count": len(discoveries),
        },
    )
    return await get_collaboration_session_detail(
        db, session_id=session.id, current_user_id=user_id
    )


async def list_collaboration_sessions(
    db: AsyncSession, *, user_id: str
) -> list[CollaborationSession]:
    return list(
        (
            await db.scalars(
                select(CollaborationSession)
                .where(CollaborationSession.initiated_by_user_id == user_id)
                .order_by(CollaborationSession.created_at.desc())
            )
        ).all()
    )


async def _get_owned_session(
    db: AsyncSession, session_id: str, current_user_id: str
) -> CollaborationSession:
    session = await db.get(CollaborationSession, session_id)
    if session is None:
        raise ResourceNotFoundError("Collaboration session not found.")
    if session.initiated_by_user_id != current_user_id:
        raise PermissionDeniedError(
            "Collaboration session belongs to another principal."
        )
    return session


async def get_collaboration_session_detail(
    db: AsyncSession, *, session_id: str, current_user_id: str
) -> CollaborationSessionDetailRead:
    session = await _get_owned_session(db, session_id, current_user_id)
    human_rec = await db.get(HumanReasoningRecord, session.human_reasoning_id)
    ai_rec = await db.get(AIReasoningRecord, session.ai_reasoning_id)
    if human_rec is None or ai_rec is None:
        raise ResourceNotFoundError("Underlying reasoning records not found.")

    disagreements = list(
        (
            await db.scalars(
                select(DisagreementItem)
                .where(DisagreementItem.session_id == session.id)
                .order_by(DisagreementItem.created_at.asc())
            )
        ).all()
    )
    discoveries = list(
        (
            await db.scalars(
                select(DiscoveryHypothesis)
                .where(DiscoveryHypothesis.session_id == session.id)
                .order_by(DiscoveryHypothesis.created_at.asc())
            )
        ).all()
    )
    verifications = list(
        (
            await db.scalars(
                select(VerificationRun)
                .where(VerificationRun.session_id == session.id)
                .order_by(VerificationRun.created_at.desc())
            )
        ).all()
    )

    return CollaborationSessionDetailRead(
        session=CollaborationSessionRead.model_validate(session),
        human_hypothesis=human_rec.hypothesis,
        human_assumptions=list(human_rec.assumptions or []),
        human_evidence_refs=list(human_rec.evidence_refs or []),
        human_confidence=human_rec.initial_confidence,
        ai_hypothesis=ai_rec.hypothesis,
        ai_provider=ai_rec.provider_name,
        ai_is_stub=ai_rec.is_stub,
        ai_assumptions=list(ai_rec.assumptions or []),
        ai_uncertainty_notes=list(ai_rec.uncertainty_notes or []),
        ai_confidence=ai_rec.confidence,
        disagreements=[DisagreementItemRead.model_validate(d) for d in disagreements],
        discoveries=[DiscoveryHypothesisRead.model_validate(h) for h in discoveries],
        verifications=[VerificationRunRead.model_validate(v) for v in verifications],
    )


async def resolve_disagreement_item(
    db: AsyncSession,
    *,
    disagreement_id: str,
    resolution_status: str,
    current_user_id: str,
) -> DisagreementItem:
    item = await db.get(DisagreementItem, disagreement_id)
    if item is None:
        raise ResourceNotFoundError("Disagreement item not found.")
    await _get_owned_session(db, item.session_id, current_user_id)
    item.resolution_status = resolution_status
    await db.commit()
    await db.refresh(item)
    return item


async def verify_collaboration_claim(
    db: AsyncSession,
    *,
    session_id: str,
    payload: VerificationRunInput,
    current_user_id: str,
) -> VerificationRun:
    """Step 7: Verification Engine evaluating formal Z3 constraints or epistemic consistency."""
    session = await _get_owned_session(db, session_id, current_user_id)
    human_rec = await db.get(HumanReasoningRecord, session.human_reasoning_id)
    ai_rec = await db.get(AIReasoningRecord, session.ai_reasoning_id)
    if human_rec is None or ai_rec is None:
        raise ResourceNotFoundError("Session reasoning records missing.")

    hypothesis = None
    if payload.hypothesis_id:
        hypothesis = await db.get(DiscoveryHypothesis, payload.hypothesis_id)
        if hypothesis is None or hypothesis.session_id != session.id:
            raise ResourceNotFoundError("Discovery hypothesis not found in session.")

    if payload.symbolic_check is not None:
        sym = evaluate_symbolic_constraints(payload.symbolic_check)
        if sym.conjecture_proved is True:
            verdict = VerificationVerdict.FORMALLY_PROVED
        elif sym.conjecture_proved is False or sym.status == SymbolicStatus.UNSAT:
            verdict = VerificationVerdict.FORMALLY_REFUTED
        elif sym.status == SymbolicStatus.SAT:
            verdict = VerificationVerdict.EMPIRICALLY_SUPPORTED
        else:
            verdict = VerificationVerdict.INCONCLUSIVE

        coverage = 1.0 if verdict == VerificationVerdict.FORMALLY_PROVED else 0.5
        run = VerificationRun(
            session_id=session.id,
            hypothesis_id=payload.hypothesis_id,
            method="z3_smt",
            verdict=verdict.value,
            evidence_coverage_score=coverage,
            details_json=sym.model_dump(mode="json"),
            executed_by_user_id=current_user_id,
        )
    else:
        disagreements = list(
            (
                await db.scalars(
                    select(DisagreementItem).where(
                        DisagreementItem.session_id == session.id
                    )
                )
            ).all()
        )
        open_high = [
            d
            for d in disagreements
            if d.severity == "high" and d.resolution_status == "open"
        ]
        ev_score = min(1.0, len(human_rec.evidence_refs or []) * 0.5)
        if open_high:
            verdict = VerificationVerdict.INCONCLUSIVE
        elif ev_score >= 0.5:
            verdict = VerificationVerdict.EMPIRICALLY_SUPPORTED
        else:
            verdict = VerificationVerdict.INCONCLUSIVE

        run = VerificationRun(
            session_id=session.id,
            hypothesis_id=payload.hypothesis_id,
            method="epistemic_consistency",
            verdict=verdict.value,
            evidence_coverage_score=ev_score,
            details_json={
                "open_high_contradictions": len(open_high),
                "human_evidence_refs": len(human_rec.evidence_refs or []),
                "ai_symbolic_status": ai_rec.symbolic_status,
            },
            executed_by_user_id=current_user_id,
        )

    db.add(run)
    if hypothesis is not None:
        hypothesis.verification_status = run.verdict
        hypothesis.verification_details = run.details_json

    session.stage = CollaborationStage.VERIFIED.value
    await db.commit()
    await db.refresh(run)

    await record_audit_event(
        db,
        actor_id=current_user_id,
        actor_type=ActorType.HUMAN,
        action="core.collaboration.verified",
        resource_type="verification_run",
        resource_id=run.id,
        outcome="success",
        details={"session_id": session.id, "method": run.method, "verdict": run.verdict},
    )
    return run


async def submit_human_review_decision(
    db: AsyncSession,
    *,
    session_id: str,
    payload: HumanReviewDecisionInput,
    current_user_id: str,
) -> CollaborationSession:
    """Step 8: Human reviews results and optionally requests Governance promotion gate."""
    session = await _get_owned_session(db, session_id, current_user_id)
    session.human_decision = payload.decision
    session.human_decision_notes = payload.notes
    session.stage = CollaborationStage.HUMAN_REVIEWED.value

    if payload.decision == "approved" and session.approval_request_id is None:
        # Expose human record for Governance inspection upon explicit human approval
        human_ko = await db.get(KnowledgeObject, session.human_knowledge_id)
        if human_ko is not None and human_ko.permissions_scope == PermissionScope.PRIVATE_HUMAN.value:
            human_ko.permissions_scope = PermissionScope.SHARED_AUTHORIZED.value
            human_ko.review_status = ReviewStatus.UNDER_REVIEW.value
            human_ko.version += 1
            await _record_revision(
                db,
                human_ko,
                actor_id=current_user_id,
                note="Exposed for Governance promotion via Step 8 human review",
            )
        await db.commit()

        approval = await create_approval_request(
            db,
            request_type=ApprovalRequestType.KNOWLEDGE_PROMOTION.value,
            requested_by_actor_id=current_user_id,
            requested_by_origin="human",
            target_resource_type="collaboration_session",
            target_resource_id=session.id,
            payload_summary={
                "title": session.title,
                "human_decision_notes": payload.notes,
                "selected_hypothesis_id": payload.selected_hypothesis_id,
            },
        )
        session.approval_request_id = approval.id

    await db.commit()
    await db.refresh(session)

    await record_audit_event(
        db,
        actor_id=current_user_id,
        actor_type=ActorType.HUMAN,
        action=f"core.collaboration.review_{payload.decision}",
        resource_type="collaboration_session",
        resource_id=session.id,
        outcome="success",
        details={"approval_request_id": session.approval_request_id},
    )
    return session


async def promote_collaboration_to_shared(
    db: AsyncSession,
    *,
    session_id: str,
    approval_id: str,
    acting_user_id: str,
    actor_type: ActorType,
) -> KnowledgeObject:
    """Step 9: Promote approved collaborative finding into verified_shared without overwriting StaticOS/Metaphor."""
    if actor_type != ActorType.HUMAN:
        raise PermissionDeniedError(
            "Only authorized human principals can promote collaborative knowledge."
        )
    session = await db.get(CollaborationSession, session_id)
    if session is None:
        raise ResourceNotFoundError("Collaboration session not found.")
    if session.promoted_knowledge_id is not None:
        raise ConflictError("Collaboration session has already been promoted.")

    approval = await db.get(ApprovalRequest, approval_id)
    if approval is None:
        raise ResourceNotFoundError("Governance approval request not found.")
    if approval.request_type != ApprovalRequestType.KNOWLEDGE_PROMOTION.value:
        raise ConflictError("Approval request is not a knowledge_promotion gate.")
    if approval.target_resource_id != session.id:
        raise ConflictError("Approval request does not target this collaboration session.")
    if approval.status != ApprovalStatus.APPROVED.value:
        raise ConflictError(
            f"Approval request status is '{approval.status}', expected 'approved'."
        )

    human_rec = await db.get(HumanReasoningRecord, session.human_reasoning_id)
    ai_rec = await db.get(AIReasoningRecord, session.ai_reasoning_id)
    if human_rec is None or ai_rec is None:
        raise ResourceNotFoundError("Underlying reasoning records missing.")

    promoted = KnowledgeObject(
        origin=KnowledgeOrigin.VERIFIED_SHARED.value,
        owner_user_id=session.initiated_by_user_id,
        title=f"[Verified Collaboration] {session.title}",
        content=(
            f"Human Position (StaticOS): {human_rec.hypothesis}\n"
            f"AI Analysis (Metaphor / {ai_rec.provider_name}): {ai_rec.hypothesis}\n"
            f"Review Notes: {session.human_decision_notes or ''}"
        ),
        evidence_refs=list(human_rec.evidence_refs or []),
        confidence=round((human_rec.initial_confidence + ai_rec.confidence) / 2, 3),
        version=1,
        parent_version_id=session.human_knowledge_id,
        review_status=ReviewStatus.VERIFIED.value,
        permissions_scope=PermissionScope.SHARED_AUTHORIZED.value,
    )
    db.add(promoted)
    await db.flush()

    await _record_revision(
        db,
        promoted,
        actor_id=acting_user_id,
        note=f"Promoted from collaboration session {session.id} via approval {approval.id}",
    )

    session.promoted_knowledge_id = promoted.id
    session.stage = CollaborationStage.PROMOTED.value
    await db.commit()
    await db.refresh(promoted)

    await record_audit_event(
        db,
        actor_id=acting_user_id,
        actor_type=ActorType.HUMAN,
        action="core.collaboration.promoted",
        resource_type="knowledge_object",
        resource_id=promoted.id,
        outcome="success",
        details={"session_id": session.id, "approval_id": approval.id},
    )
    return promoted
