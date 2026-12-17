"""Mathematical research abstraction protocols (Phase 6-7 target)."""

from typing import Protocol
from pydantic import BaseModel, Field


class CapabilityVector(BaseModel):
    """Research abstraction I = (L, R, T, M, D, G, C, S)."""

    learning: float = Field(ge=0.0, le=1.0)
    reasoning: float = Field(ge=0.0, le=1.0)
    transfer: float = Field(ge=0.0, le=1.0)
    memory: float = Field(ge=0.0, le=1.0)
    discovery: float = Field(ge=0.0, le=1.0)
    generalisation: float = Field(ge=0.0, le=1.0)
    calibration: float = Field(ge=0.0, le=1.0)
    safety_reliability: float = Field(ge=0.0, le=1.0)


class ResearchEvaluationProtocol(Protocol):
    """Evaluation protocol for Collaboration Gain G = Q_HA - max(Q_H, Q_A) and capability vector I."""

    def compute_collaboration_gain(self, q_ha: float, q_h: float, q_a: float) -> float:
        ...

    def compute_capability_vector(self, observations: dict[str, float]) -> CapabilityVector:
        ...
