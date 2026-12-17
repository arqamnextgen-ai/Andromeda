"""StaticOS interface contracts (Phase 2 implementation target)."""

from typing import Protocol
from pydantic import BaseModel


class HumanReasoningInput(BaseModel):
    """Structured human hypothesis and evidence submission."""

    title: str
    hypothesis: str
    assumptions: list[str]
    evidence_refs: list[str]
    confidence: float


class StaticOSProtocol(Protocol):
    """Contract for human-originated cognitive memory and reasoning records."""

    async def create_human_record(self, user_id: str, payload: HumanReasoningInput) -> dict:
        ...

    async def export_authorized_subset(self, user_id: str, record_ids: list[str]) -> list[dict]:
        ...
