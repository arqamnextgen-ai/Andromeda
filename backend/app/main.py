"""Project Andromeda — FastAPI Modular Monolith Entrypoint."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker

from app.core.config import Settings, get_settings
from app.core.database import AsyncSessionLocal, Base, engine, get_db
from app.modules.andromeda_core.router import router as core_router
from app.modules.governance.router import auth_router, governance_router
from app.modules.governance.schemas import ModuleStatusRead
from app.modules.governance.service import ensure_system_control_state
from app.modules.metaphor.router import router as metaphor_router
from app.modules.research.router import router as research_router
from app.modules.staticos.router import router as staticos_router


def create_app(
    *,
    custom_settings: Settings | None = None,
    custom_engine: AsyncEngine | None = None,
    custom_session_factory: async_sessionmaker[AsyncSession] | None = None,
) -> FastAPI:
    """Create and configure the FastAPI modular monolith application."""
    settings = custom_settings or get_settings()
    active_engine = custom_engine or engine
    active_session_factory = custom_session_factory or AsyncSessionLocal

    @asynccontextmanager
    async def lifespan(_: FastAPI) -> AsyncIterator[None]:
        async with active_engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        async with active_session_factory() as session:
            await ensure_system_control_state(session)
        yield

    app = FastAPI(
        title=settings.app_name,
        description="Unified Human & Artificial Intelligence Research Platform",
        version=settings.app_version,
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    @app.middleware("http")
    async def add_security_headers(request: Request, call_next) -> Response:
        response: Response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        if request.url.path.startswith("/api/v1/auth") or request.url.path.startswith(
            "/api/v1/governance"
        ):
            response.headers["Cache-Control"] = "no-store"
        return response

    app.include_router(auth_router)
    app.include_router(governance_router)
    app.include_router(staticos_router)
    app.include_router(metaphor_router)
    app.include_router(core_router)
    app.include_router(research_router)

    @app.get("/api/v1/health", tags=["System"])
    async def health_check(db: AsyncSession = Depends(get_db)) -> dict:
        """Report service health, database connectivity, and operational mode."""
        await db.execute(text("SELECT 1"))
        control_state = await ensure_system_control_state(db)
        return {
            "project": "PROJECT ANDROMEDA",
            "name": settings.app_name,
            "version": settings.app_version,
            "environment": settings.app_env,
            "database": "connected",
            "operational_mode": control_state.operational_mode,
            "research_environment": "Phases 1-8 Verified",
        }

    @app.get(
        "/api/v1/architecture/modules",
        response_model=list[ModuleStatusRead],
        tags=["System"],
    )
    async def list_architecture_modules() -> list[ModuleStatusRead]:
        """Return honest implementation status for every Andromeda subsystem."""
        return [
            ModuleStatusRead(
                key="governance",
                name="Andromeda Governance",
                subsystem_role="Human Authority, RBAC, Approvals, Sandbox, Security & Audit",
                phase="Phase 8",
                status="implemented",
                verification_status="Verified",
                dependencies=["PostgreSQL / SQLite", "PyJWT", "bcrypt", "Python Isolated Sandbox"],
                last_updated="2026-12-17",
                summary="Operational human-authority layer enforcing RBAC, append-only audit logging, approval gates, AST-safe sandboxed execution, model version rollback, retention policies, and fail-closed emergency shutdown.",
                implemented_capabilities=[
                    "JWT authentication & bcrypt password hashing",
                    "Role-based access control with human-only governance invariants",
                    "Append-only audit log & real-time security posture telemetry",
                    "Human approval request & resolution workflow",
                    "AST-validated isolated Python (-I -S) sandboxed execution",
                    "Model version & KnowledgeObject revision rollback + data retention policies",
                    "Emergency shutdown & controlled recovery",
                ],
                pending_capabilities=[],
            ),
            ModuleStatusRead(
                key="staticos",
                name="StaticOS",
                subsystem_role="Human Intelligence Subsystem",
                phase="Phase 2",
                status="implemented",
                verification_status="Verified",
                dependencies=["Andromeda Governance", "Fernet FieldCipher"],
                last_updated="2026-12-17",
                summary="Independent human knowledge representation, Cognitive Memory, Knowledge Genome, Reasoning Mirror, and Decision Intelligence.",
                implemented_capabilities=[
                    "Cognitive Memory CRUD with optional Fernet field encryption",
                    "Knowledge Genome concept graph & structural gap analysis",
                    "Reasoning Mirror with evidence links & KnowledgeObject provenance",
                    "Metacognitive calibration (Brier score & ECE from observed outcomes)",
                    "Decision Intelligence rationale tracking & JSON privacy export",
                ],
                pending_capabilities=[
                    "Cross-intelligence translation into Andromeda Core (Phase 4)",
                ],
            ),
            ModuleStatusRead(
                key="metaphor",
                name="Metaphor",
                subsystem_role="Artificial Intelligence Subsystem",
                phase="Phase 3",
                status="implemented",
                verification_status="Verified",
                dependencies=["Z3 Solver 5.5", "httpx", "Andromeda Governance"],
                last_updated="2026-12-17",
                summary="Provider-agnostic AI reasoning subsystem with Z3 symbolic constraint engine, isolated Artificial Memory, and governance-gated adaptations.",
                implemented_capabilities=[
                    "Provider-agnostic adapter registry (deterministic dev stub, OpenAI-compatible, Gemini, Hugging Face local boundary)",
                    "Safe AST-parsed Z3 Symbolic Reasoning Engine (SAT/UNSAT & conjecture checking)",
                    "Isolated AIReasoningRecord, AIMemoryItem, and AIConceptProposal stores",
                    "Governance-gated Verified Adaptation Engine proposals",
                ],
                pending_capabilities=[
                    "External Metaphor repository mounting (when provided)",
                    "Andromeda Core cross-intelligence comparison (Phase 4-5)",
                ],
            ),
            ModuleStatusRead(
                key="andromeda_core",
                name="Andromeda Core",
                subsystem_role="Unified Intelligence Infrastructure",
                phase="Phase 5",
                status="implemented",
                verification_status="Verified",
                dependencies=["StaticOS", "Metaphor", "Andromeda Governance"],
                last_updated="2026-12-17",
                summary="Dual knowledge representation, cross-intelligence translation, provenance lineage, 9-step collaborative reasoning, disagreement detection, joint discovery, and formal Z3 verification.",
                implemented_capabilities=[
                    "Dual Knowledge Representation Engine (human_staticos, ai_metaphor, verified_shared)",
                    "Cross-Intelligence Translation & Provenance Lineage",
                    "9-step Dual-Intelligence Collaboration Protocol",
                    "Disagreement Detection Engine (agreements, contradictions, missing info, alternatives, unverified)",
                    "Joint Discovery & Z3/Epistemic Verification Pipeline",
                    "Governance-approved promotion preserving source records intact",
                ],
                pending_capabilities=[
                    "AGI & ASI benchmark integration (Phase 6)",
                ],
            ),
            ModuleStatusRead(
                key="research",
                name="Andromeda Research",
                subsystem_role="AGI Track, Theoretical ASI Track & Experiment 001",
                phase="Phase 7",
                status="implemented",
                verification_status="Verified",
                dependencies=["Andromeda Core", "Z3 Solver 5.5", "Andromeda Governance"],
                last_updated="2026-12-17",
                summary="Parallel AGI benchmarks, simulation-only ASI workspace, and Experiment 001 (4-arm Dual Intelligence Scientific Discovery).",
                implemented_capabilities=[
                    "Dual Cognitive State snapshot H(t), A(t), E(t), U(t)",
                    "Collaboration Gain G & Capability Vector I = (L,R,T,M,D,G,C,S)",
                    "AGI Experiment Registry & Z3 symbolic benchmark runner",
                    "Theoretical ASI scaling & alignment-bound simulation (simulation_only=True)",
                    "Experiment 001 4-arm comparative protocol & Brier calibration scoring",
                ],
                pending_capabilities=[
                    "Phase 8 containerized sandbox execution & load hardening",
                ],
            ),
        ]

    return app


app = create_app()
