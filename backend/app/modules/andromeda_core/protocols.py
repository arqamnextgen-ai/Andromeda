"""Andromeda Core interface contracts for dual representation & controlled exchange."""

from typing import Protocol


class AndromedaCoreProtocol(Protocol):
    """Contract for comparison, disagreement detection, verification, and gated promotion."""

    async def run_comparison(self, human_record_id: str, ai_record_id: str) -> dict:
        ...

    async def promote_to_shared(self, knowledge_id: str, approval_id: str) -> dict:
        ...
