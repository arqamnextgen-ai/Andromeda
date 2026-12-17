"""Provider-agnostic Metaphor AI subsystem protocols (Phase 3 target)."""

from typing import Protocol
from pydantic import BaseModel, Field


class StructuredProblemInput(BaseModel):
    """Sanitized problem input passed to Metaphor without unshared private memory."""

    problem_id: str
    statement: str
    authorized_context: list[str] = Field(default_factory=list)


class AIReasoningOutput(BaseModel):
    """Independent machine-originated reasoning record."""

    provider_name: str
    is_stub: bool
    hypothesis: str
    reasoning_steps: list[str]
    confidence: float
    uncertainty_notes: list[str]


class MetaphorProviderAdapter(Protocol):
    """Adapter interface isolating Metaphor from any single LLM or model vendor."""

    provider_name: str
    is_stub: bool

    async def analyze_problem(self, payload: StructuredProblemInput) -> AIReasoningOutput:
        ...

    async def health_check(self) -> dict:
        ...
