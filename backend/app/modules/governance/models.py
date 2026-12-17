"""SQLAlchemy 2.0 persistence models for Governance and Core Provenance contracts."""

from datetime import datetime, timezone
from enum import Enum
from uuid import uuid4

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.modules.governance.permissions import ActorType, Role


def utc_now() -> datetime:
    """Return timezone-aware UTC timestamp."""
    return datetime.now(timezone.utc)


class OperationalMode(str, Enum):
    """Global governance operational state."""

    NORMAL = "normal"
    RESTRICTED = "restricted"
    EMERGENCY_SHUTDOWN = "emergency_shutdown"


class ApprovalRequestType(str, Enum):
    """Actions requiring explicit human governance authorization."""

    MEMORY_SHARE = "memory_share"
    KNOWLEDGE_PROMOTION = "knowledge_promotion"
    MODEL_UPDATE = "model_update"
    TOOL_EXECUTION = "tool_execution"
    EXPERIMENT_RUN = "experiment_run"
    SYSTEM_RECOVERY = "system_recovery"


class ApprovalStatus(str, Enum):
    """Lifecycle states for human approval workflows."""

    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class KnowledgeOrigin(str, Enum):
    """Strict provenance origin tags for Andromeda Core knowledge objects."""

    HUMAN_STATICOS = "human_staticos"
    AI_METAPHOR = "ai_metaphor"
    VERIFIED_SHARED = "verified_shared"


class ReviewStatus(str, Enum):
    """Epistemic review status for knowledge objects."""

    DRAFT = "draft"
    INDEPENDENT = "independent"
    UNDER_REVIEW = "under_review"
    VERIFIED = "verified"
    REJECTED = "rejected"
    DISPUTED = "disputed"


class PermissionScope(str, Enum):
    """Access scope isolating human, AI, and authorized shared knowledge."""

    PRIVATE_HUMAN = "private_human"
    PRIVATE_AI = "private_ai"
    SHARED_AUTHORIZED = "shared_authorized"


class User(Base):
    """Authenticated human researcher or administrator account."""

    __tablename__ = "users"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    username: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120))
    hashed_password: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(40), default=Role.OBSERVER.value)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )


class AuditLog(Base):
    """Append-only governance and security audit trail."""

    __tablename__ = "audit_logs"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    actor_id: Mapped[str | None] = mapped_column(String(36), nullable=True, index=True)
    actor_type: Mapped[str] = mapped_column(
        String(32), default=ActorType.HUMAN.value, index=True
    )
    action: Mapped[str] = mapped_column(String(120), index=True)
    resource_type: Mapped[str] = mapped_column(String(64))
    resource_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    outcome: Mapped[str] = mapped_column(String(24), index=True)
    details_json: Mapped[dict] = mapped_column(JSON, default=dict)
    ip_address: Mapped[str | None] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, index=True
    )


class SystemControlState(Base):
    """Singleton governance state controlling operational mode and emergency shutdown."""

    __tablename__ = "system_control_state"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    operational_mode: Mapped[str] = mapped_column(
        String(32), default=OperationalMode.NORMAL.value
    )
    shutdown_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    updated_by_user_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )


class ApprovalRequest(Base):
    """Human-in-the-loop approval gate for sensitive cross-subsystem actions."""

    __tablename__ = "approval_requests"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    request_type: Mapped[str] = mapped_column(String(48), index=True)
    requested_by_actor_id: Mapped[str] = mapped_column(String(64))
    requested_by_origin: Mapped[str] = mapped_column(String(32))
    target_resource_type: Mapped[str] = mapped_column(String(64))
    target_resource_id: Mapped[str] = mapped_column(String(64))
    payload_summary: Mapped[dict] = mapped_column(JSON, default=dict)
    status: Mapped[str] = mapped_column(
        String(24), default=ApprovalStatus.PENDING.value, index=True
    )
    reviewed_by_user_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=True
    )
    review_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    reviewed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )


class KnowledgeObject(Base):
    """Core provenance-preserving knowledge record contract (populated in Phases 2-4)."""

    __tablename__ = "knowledge_objects"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    origin: Mapped[str] = mapped_column(String(32), index=True)
    owner_user_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=True, index=True
    )
    title: Mapped[str] = mapped_column(String(240))
    content: Mapped[str] = mapped_column(Text)
    evidence_refs: Mapped[list] = mapped_column(JSON, default=list)
    confidence: Mapped[float] = mapped_column(Float, default=0.5)
    version: Mapped[int] = mapped_column(Integer, default=1)
    parent_version_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    review_status: Mapped[str] = mapped_column(
        String(32), default=ReviewStatus.DRAFT.value, index=True
    )
    permissions_scope: Mapped[str] = mapped_column(
        String(32), default=PermissionScope.PRIVATE_HUMAN.value, index=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )
