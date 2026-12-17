"""SQLAlchemy 2.0 models for Phase 8 Governance Hardening: Model Versions, Retention, and Sandbox Logs."""

from datetime import datetime
from uuid import uuid4

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.modules.governance.models import utc_now


class ModelVersionRecord(Base):
    """Tracks Metaphor provider/model versions and supports human-approved rollback."""

    __tablename__ = "model_version_records"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    provider_name: Mapped[str] = mapped_column(String(64), index=True)
    model_identifier: Mapped[str] = mapped_column(String(120))
    version_tag: Mapped[str] = mapped_column(String(64))
    config_digest: Mapped[str] = mapped_column(String(128))
    is_active: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    rolled_back_from_id: Mapped[str | None] = mapped_column(
        String(36), nullable=True
    )
    approved_by_user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), index=True
    )
    notes: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class DataRetentionPolicy(Base):
    """Governance-controlled retention thresholds (audit_logs protected >= 30 days)."""

    __tablename__ = "data_retention_policies"

    resource_type: Mapped[str] = mapped_column(String(64), primary_key=True)
    retention_days: Mapped[int] = mapped_column(Integer, default=365)
    updated_by_user_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now
    )
