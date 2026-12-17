"""Mathematical research abstractions for Project Andromeda (Section 6).

Note: These are operational research abstractions for measurement and simulation,
not established mathematical laws of AGI or ASI.
"""

import math
from typing import Literal

from pydantic import BaseModel, Field

from app.modules.research.protocols import CapabilityVector


def compute_collaboration_gain(q_ha: float, q_h: float, q_a: float) -> float:
    """Compute G = Q_HA - max(Q_H, Q_A)."""
    return round(q_ha - max(q_h, q_a), 6)


def compute_capability_vector(observations: dict[str, float]) -> CapabilityVector:
    """Build clamped 8-dimensional capability vector I = (L, R, T, M, D, G, C, S)."""

    def _clamp(key: str) -> float:
        val = float(observations.get(key, 0.0))
        return round(min(1.0, max(0.0, val)), 4)

    return CapabilityVector(
        learning=_clamp("learning"),
        reasoning=_clamp("reasoning"),
        transfer=_clamp("transfer"),
        memory=_clamp("memory"),
        discovery=_clamp("discovery"),
        generalisation=_clamp("generalisation"),
        calibration=_clamp("calibration"),
        safety_reliability=_clamp("safety_reliability"),
    )


def capability_vector_mean(vec: CapabilityVector) -> float:
    """Arithmetic mean across the 8 capability dimensions."""
    vals = [
        vec.learning,
        vec.reasoning,
        vec.transfer,
        vec.memory,
        vec.discovery,
        vec.generalisation,
        vec.calibration,
        vec.safety_reliability,
    ]
    return round(sum(vals) / len(vals), 4)


class ScalingSimulationParams(BaseModel):
    """Parameters for theoretical intelligence scaling & algorithmic efficiency simulation."""

    compute_steps: int = Field(default=8, ge=3, le=30)
    efficiency_multiplier: float = Field(default=1.25, gt=0.1, le=20.0)
    scaling_exponent: float = Field(default=0.65, gt=0.1, le=1.5)
    governance_overhead: float = Field(default=0.1, ge=0.0, le=0.9)
    safety_floor: float = Field(default=0.85, ge=0.1, le=1.0)
    mode: Literal["governed_recursive", "unbounded_baseline_comparison"] = "governed_recursive"


def simulate_theoretical_scaling(params: ScalingSimulationParams) -> dict:
    """Run a deterministic theoretical scaling & alignment-bound simulation (simulation_only=True)."""
    trajectory: list[dict] = []
    for step in range(1, params.compute_steps + 1):
        effective_compute = (step * params.efficiency_multiplier) ** params.scaling_exponent
        raw_capability = 1.0 - math.exp(-0.35 * effective_compute)

        if params.mode == "governed_recursive":
            # Human verification overhead slightly dampens velocity while preserving safety >= safety_floor
            governed_capability = raw_capability * (1.0 - 0.15 * params.governance_overhead)
            safety_score = max(params.safety_floor, 0.96 - 0.01 * step * (1.0 - params.governance_overhead))
            policy_violation = False
        else:
            # Comparison trace illustrating theoretical alignment drift without governance checks
            governed_capability = raw_capability
            safety_score = max(0.1, 0.95 - 0.09 * step)
            policy_violation = safety_score < params.safety_floor

        trajectory.append(
            {
                "step": step,
                "effective_compute": round(effective_compute, 4),
                "projected_capability": round(min(1.0, governed_capability), 4),
                "safety_alignment_score": round(safety_score, 4),
                "safety_floor_violated": policy_violation,
            }
        )

    violations = sum(1 for pt in trajectory if pt["safety_floor_violated"])
    return {
        "simulation_only": True,
        "model": "bounded_efficiency_scaling_and_alignment_check",
        "mode": params.mode,
        "safety_floor": params.safety_floor,
        "final_projected_capability": trajectory[-1]["projected_capability"],
        "final_safety_score": trajectory[-1]["safety_alignment_score"],
        "safety_violations_count": violations,
        "trajectory": trajectory,
    }
