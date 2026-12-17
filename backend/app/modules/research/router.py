"""Andromeda Research API router: AGI Track, Theoretical ASI Track, and Mathematical Abstractions."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.modules.governance.dependencies import (
    AuthenticatedPrincipal,
    require_operational_system,
    require_permission,
)
from app.modules.governance.permissions import Permission
from app.modules.research import experiment001_models as _exp001_models  # noqa: F401
from app.modules.research import models as _research_models  # noqa: F401
from app.modules.research.experiment001_schemas import (
    Experiment001ComparisonReport,
    Experiment001EvaluationInput,
    Experiment001TrialCreate,
    Experiment001TrialRead,
)
from app.modules.research.experiment001_service import (
    build_experiment001_comparison,
    evaluate_experiment001_trial,
    list_experiment001_trials,
    run_experiment001_trial,
)
from app.modules.research.models import ResearchTrack
from app.modules.research.schemas import (
    AgiBenchmarkRunInput,
    AsiSimulationRunInput,
    DualCognitiveStateSnapshot,
    ExperimentRunRead,
    ResearchExperimentCreate,
    ResearchExperimentRead,
    ResearchSummaryRead,
)
from app.modules.research.service import (
    execute_agi_run,
    execute_asi_simulation_run,
    get_dual_cognitive_state_snapshot,
    get_research_summary,
    list_experiment_runs,
    list_experiments,
    register_experiment,
)

router = APIRouter(
    prefix="/api/v1/research",
    tags=["Andromeda Research (AGI & ASI)"],
    dependencies=[Depends(require_operational_system)],
)


@router.get("/status")
async def research_status(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.RESEARCH_READ)),
) -> dict:
    """Report Phase 6 Research Laboratory status."""
    return {
        "subsystem": "Andromeda Research",
        "phase": "Phase 7",
        "status": "implemented",
        "implemented": True,
        "tracks": {
            "agi_track": "implemented",
            "asi_track": "implemented_theoretical_simulation_only",
            "experiment_001": "implemented_4_arm_protocol",
        },
        "claims_agi_or_asi_achieved": False,
    }


@router.get("/summary", response_model=ResearchSummaryRead)
async def read_research_summary(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.RESEARCH_READ)),
    db: AsyncSession = Depends(get_db),
) -> ResearchSummaryRead:
    return await get_research_summary(db)


@router.get("/state-snapshot", response_model=DualCognitiveStateSnapshot)
async def read_state_snapshot(
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.RESEARCH_READ)
    ),
    db: AsyncSession = Depends(get_db),
) -> DualCognitiveStateSnapshot:
    """Return observed empirical counts for H(t), A(t), E(t), and U(t)."""
    return await get_dual_cognitive_state_snapshot(
        db, owner_user_id=principal.user.id
    )


@router.post(
    "/experiments",
    response_model=ResearchExperimentRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_experiment(
    payload: ResearchExperimentCreate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.RESEARCH_RUN)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> ResearchExperimentRead:
    exp = await register_experiment(
        db, payload=payload, user_id=principal.user.id, settings=settings
    )
    return ResearchExperimentRead.model_validate(exp)


@router.get("/experiments", response_model=list[ResearchExperimentRead])
async def get_experiments(
    track: ResearchTrack | None = Query(default=None),
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.RESEARCH_READ)),
    db: AsyncSession = Depends(get_db),
) -> list[ResearchExperimentRead]:
    items = await list_experiments(db, track=track)
    return [ResearchExperimentRead.model_validate(e) for e in items]


@router.post(
    "/experiments/{experiment_id}/run-agi",
    response_model=ExperimentRunRead,
    status_code=status.HTTP_201_CREATED,
)
async def run_agi_experiment(
    experiment_id: str,
    payload: AgiBenchmarkRunInput,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.RESEARCH_RUN)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> ExperimentRunRead:
    run = await execute_agi_run(
        db,
        experiment_id=experiment_id,
        payload=payload,
        user_id=principal.user.id,
        settings=settings,
    )
    return ExperimentRunRead.model_validate(run)


@router.post(
    "/experiments/{experiment_id}/run-asi-simulation",
    response_model=ExperimentRunRead,
    status_code=status.HTTP_201_CREATED,
)
async def run_asi_simulation(
    experiment_id: str,
    payload: AsiSimulationRunInput,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.RESEARCH_RUN)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> ExperimentRunRead:
    run = await execute_asi_simulation_run(
        db,
        experiment_id=experiment_id,
        payload=payload,
        user_id=principal.user.id,
        settings=settings,
    )
    return ExperimentRunRead.model_validate(run)


@router.get("/runs", response_model=list[ExperimentRunRead])
async def get_experiment_runs(
    experiment_id: str | None = Query(default=None),
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.RESEARCH_READ)),
    db: AsyncSession = Depends(get_db),
) -> list[ExperimentRunRead]:
    runs = await list_experiment_runs(db, experiment_id=experiment_id)
    return [ExperimentRunRead.model_validate(r) for r in runs]


# --- Phase 7: Experiment 001 (Dual Intelligence Scientific Discovery) ---
@router.post(
    "/experiment-001/trials",
    response_model=Experiment001TrialRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_exp001_trial(
    payload: Experiment001TrialCreate,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.RESEARCH_RUN)
    ),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> Experiment001TrialRead:
    trial = await run_experiment001_trial(
        db, user_id=principal.user.id, payload=payload, settings=settings
    )
    return Experiment001TrialRead.model_validate(trial)


@router.get("/experiment-001/trials", response_model=list[Experiment001TrialRead])
async def get_exp001_trials(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.RESEARCH_READ)),
    db: AsyncSession = Depends(get_db),
) -> list[Experiment001TrialRead]:
    trials = await list_experiment001_trials(db)
    return [Experiment001TrialRead.model_validate(t) for t in trials]


@router.patch(
    "/experiment-001/trials/{trial_id}/evaluate",
    response_model=Experiment001TrialRead,
)
async def score_exp001_trial(
    trial_id: str,
    payload: Experiment001EvaluationInput,
    principal: AuthenticatedPrincipal = Depends(
        require_permission(Permission.RESEARCH_RUN)
    ),
    db: AsyncSession = Depends(get_db),
) -> Experiment001TrialRead:
    trial = await evaluate_experiment001_trial(
        db,
        trial_id=trial_id,
        payload=payload,
        evaluator_user_id=principal.user.id,
    )
    return Experiment001TrialRead.model_validate(trial)


@router.get(
    "/experiment-001/comparison",
    response_model=Experiment001ComparisonReport,
)
async def get_exp001_comparison(
    _: AuthenticatedPrincipal = Depends(require_permission(Permission.RESEARCH_READ)),
    db: AsyncSession = Depends(get_db),
) -> Experiment001ComparisonReport:
    return await build_experiment001_comparison(db)
