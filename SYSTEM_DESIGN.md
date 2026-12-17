# PROJECT ANDROMEDA — System Design Specification

**Architecture:** Modular Monolith (Phase 1–7) with strict internal domain boundaries
**Subsystems:** `StaticOS` (Human) | `Metaphor` (AI) | `Andromeda Core` (Unified Protocol) | `Andromeda Governance` (Authority & Safety) | `Andromeda Research` (AGI & ASI Tracks)

---

## 1. Architectural Philosophy & Invariants

1. **Symmetric-Independent Intelligence:**
   - `StaticOS` and `Metaphor` store knowledge in logically isolated domains (`human_records` vs `machine_records`) and maintain separate reasoning histories.
   - Cross-intelligence transfer occurs exclusively through `Andromeda Core` translation and collaboration protocols.
   - Neither subsystem can silently overwrite or mutate the other's records.

2. **Human Authority (Non-Negotiable):**
   - `Andromeda Governance` sits above all subsystems.
   - Only authenticated human principals with explicit RBAC roles (`principal_investigator`, `governance_admin`, `researcher`) can approve knowledge promotion, external tool execution, model updates, or system recovery.
   - AI actors (`system_metaphor`) operate with least-privilege, read-scoped or proposal-only capabilities and are programmatically blocked from modifying permissions, roles, retention policies, or shutdown state.

3. **Modular Monolith Boundaries:**
   - Single deployable FastAPI service with cleanly separated Python packages under `backend/app/modules/`.
   - Cross-module communication uses typed Pydantic contracts / internal service interfaces (`protocols.py`), never direct cross-module table writes.

---

## 2. Repository & Module Layout

```text
E:\ANDROMEDA\
├── ARCHITECTURE_AUDIT.md
├── SYSTEM_DESIGN.md
├── IMPLEMENTATION_PLAN.md
├── RESEARCH_ROADMAP.md
├── .gitignore
├── backend/
│   ├── pyproject.toml
│   ├── .env.example
│   ├── app/
│   │   ├── main.py
│   │   ├── core/
│   │   │   ├── config.py          # Pydantic Settings, environment validation
│   │   │   ├── database.py        # Async SQLAlchemy 2.0 engine & session
│   │   │   ├── security.py        # Password hashing, JWT, field encryption helpers
│   │   │   └── exceptions.py      # Domain & governance exceptions
│   │   └── modules/
│   │       ├── governance/        # Phase 1: Auth, RBAC, Audit Log, Approvals, Shutdown
│   │       ├── staticos/          # Phase 2: Human Cognitive Memory, Knowledge Genome, Reasoning Mirror
│   │       ├── metaphor/          # Phase 3: AI Adapter Interfaces, Neural/Symbolic stubs & engines
│   │       ├── andromeda_core/    # Phase 4-5: Dual Representation, Translation, Disagreement, Verification
│   │       └── research/          # Phase 6-7: Mathematical Abstractions, AGI/ASI Tracks, Experiment 001
│   └── tests/
│       ├── conftest.py
│       ├── test_health_and_shutdown.py
│       ├── test_auth_and_rbac.py
│       └── test_audit_and_governance.py
└── frontend/                      # Phase 1 shell -> full Research Lab UI
    ├── package.json
    ├── tsconfig.json
    ├── tailwind.config.ts
    └── src/
```

---

## 3. Proposed Database Schema (Phase 1 Foundation + Core Knowledge Contract)

All tables use UUID primary keys (`CHAR(36)` / native Postgres `UUID`), UTC timestamps, and explicit foreign-key integrity.

### 3.1 Governance & Security Tables (Implemented in Phase 1)

1. **`users`**
   - `id` (UUID, PK)
   - `email` (String, unique, indexed)
   - `username` (String, unique, indexed)
   - `full_name` (String)
   - `hashed_password` (String, bcrypt)
   - `role` (Enum: `governance_admin`, `principal_investigator`, `researcher`, `auditor`, `observer`)
   - `is_active` (Boolean)
   - `created_at`, `updated_at` (DateTime UTC)

2. **`permissions` & `role_permissions`**
   - Explicit granular permission strings (e.g., `governance:shutdown`, `governance:approve`, `governance:audit:read`, `staticos:record:write`, `metaphor:analyze`, `core:promote`, `research:experiment:run`).
   - Enforced server-side via FastAPI dependencies; AI service identities cannot hold `governance:*` or `core:promote` permissions.

3. **`audit_logs`** *(Append-Only)*
   - `id` (UUID, PK)
   - `sequence_number` (Integer/BigInt monotonic or timestamp-ordered)
   - `actor_id` (UUID nullable for unauthenticated failures)
   - `actor_type` (Enum: `human`, `system`, `metaphor_ai`)
   - `action` (String, indexed — e.g. `auth.login.success`, `governance.shutdown.activated`)
   - `resource_type` (String)
   - `resource_id` (String, nullable)
   - `outcome` (Enum: `success`, `denied`, `error`)
   - `details_json` (JSON — sanitized metadata, never secrets)
   - `ip_address` (String, nullable)
   - `created_at` (DateTime UTC, indexed)

4. **`system_control_state`** *(Singleton / Versioned Governance State)*
   - `id` (Integer, PK = 1)
   - `operational_mode` (Enum: `normal`, `restricted`, `emergency_shutdown`)
   - `shutdown_reason` (Text, nullable)
   - `updated_by_user_id` (UUID, FK `users.id`)
   - `updated_at` (DateTime UTC)

5. **`approval_requests`** *(Human Authority Gate)*
   - `id` (UUID, PK)
   - `request_type` (Enum: `memory_share`, `knowledge_promotion`, `model_update`, `tool_execution`, `experiment_run`, `system_recovery`)
   - `requested_by_actor_id` (String)
   - `requested_by_origin` (Enum: `human`, `metaphor`)
   - `target_resource_type` (String)
   - `target_resource_id` (String)
   - `payload_summary` (JSON)
   - `status` (Enum: `pending`, `approved`, `rejected`, `expired`)
   - `reviewed_by_user_id` (UUID, FK `users.id`, nullable)
   - `review_notes` (Text, nullable)
   - `created_at`, `reviewed_at` (DateTime UTC)

### 3.2 Core Knowledge & Subsystem Tables (Schema Reserved in Phase 1, Populated in Phases 2–7)

6. **`knowledge_objects`** *(Andromeda Core Provenance Contract)*
   - `id` (UUID, PK)
   - `origin` (Enum: `human_staticos`, `ai_metaphor`, `verified_shared`)
   - `owner_user_id` (UUID, FK `users.id`, nullable for machine-originated)
   - `title` (String)
   - `content` (Text)
   - `evidence_refs` (JSON)
   - `confidence` (Float `[0.0, 1.0]`)
   - `version` (Integer, default 1)
   - `parent_version_id` (UUID, nullable)
   - `review_status` (Enum: `draft`, `independent`, `under_review`, `verified`, `rejected`, `disputed`)
   - `permissions_scope` (Enum: `private_human`, `private_ai`, `shared_authorized`)
   - `created_at`, `updated_at` (DateTime UTC)

7. **Future Phase Tables (Designed Now, Built in Phases 2–7):**
   - Phase 2 (`StaticOS`): `human_cognitive_memories`, `knowledge_genome_nodes`, `knowledge_genome_edges`, `human_reasoning_records`, `decision_records`.
   - Phase 3 (`Metaphor`): `ai_reasoning_records`, `ai_hypotheses`, `model_provider_configs`, `metaphor_memory_items`.
   - Phase 4–5 (`Andromeda Core`): `collaboration_sessions`, `disagreement_reports`, `verification_runs`.
   - Phase 6–7 (`Research`): `research_experiments`, `experiment_runs`, `experiment_metrics`, `capability_evaluations`.

---

## 4. Proposed Module Interfaces (Python Protocols / Service Contracts)

```python
# 1. Governance Interface (Authoritative Gatekeeper)
class GovernanceServiceProtocol(Protocol):
    async def check_permission(self, user: User, permission: str) -> bool: ...
    async def assert_operational(self, allow_during_shutdown: bool = False) -> None: ...
    async def record_audit(self, actor_id: str | None, actor_type: str, action: str,
                           resource_type: str, outcome: str, details: dict) -> AuditLog: ...
    async def request_approval(self, req: ApprovalCreate) -> ApprovalRequest: ...
    async def resolve_approval(self, approval_id: UUID, reviewer: User, decision: str, notes: str) -> ApprovalRequest: ...

# 2. StaticOS Interface (Human Intelligence Subsystem)
class StaticOSProtocol(Protocol):
    async def create_human_record(self, user_id: UUID, payload: HumanReasoningInput) -> KnowledgeObject: ...
    async def get_human_state(self, user_id: UUID) -> HumanCognitiveStateSnapshot: ...
    async def export_authorized_subset(self, user_id: UUID, record_ids: list[UUID]) -> list[KnowledgeObject]: ...

# 3. Metaphor Interface (AI Intelligence Subsystem — Provider Agnostic)
class MetaphorProviderAdapter(Protocol):
    provider_name: str
    is_stub: bool
    async def analyze_problem(self, prompt: StructuredProblemInput) -> AIReasoningOutput: ...
    async def health_check(self) -> ProviderHealth: ...

# 4. Andromeda Core Interface (Controlled Collaboration)
class AndromedaCoreProtocol(Protocol):
    async def run_comparison(self, human_record_id: UUID, ai_record_id: UUID) -> DisagreementReport: ...
    async def verify_claim(self, claim_id: UUID) -> VerificationResult: ...
    async def promote_to_shared(self, knowledge_id: UUID, approval_id: UUID) -> KnowledgeObject: ...

# 5. Research Evaluation Interface (Mathematical Abstractions)
class ResearchEvaluationProtocol(Protocol):
    def compute_collaboration_gain(self, q_ha: float, q_h: float, q_a: float) -> float: ...
    def compute_capability_vector(self, metrics: CapabilityInputs) -> CapabilityVector: ...
```

---

## 5. Phase 1 API Surface

- `GET /api/v1/health` — Service liveness, DB connectivity, and current operational mode (`normal` / `restricted` / `emergency_shutdown`).
- `POST /api/v1/auth/register` — Controlled researcher registration (defaults to lowest privilege `observer` or admin-only bootstrap when users already exist).
- `POST /api/v1/auth/login` — OAuth2/JSON login returning JWT bearer token.
- `GET /api/v1/auth/me` — Current authenticated user profile and effective RBAC permissions.
- `GET /api/v1/governance/status` — Governance state, operational mode, pending approval counts.
- `POST /api/v1/governance/shutdown` — Trigger Emergency Shutdown (requires `governance:shutdown` permission; blocks non-governance mutating endpoints).
- `POST /api/v1/governance/recover` — Restore `normal` mode from shutdown (requires `governance:shutdown` + explicit reason).
- `GET /api/v1/governance/audit-logs` — Query append-only audit trail (requires `governance:audit:read`).
- `GET /api/v1/governance/approvals` / `POST /api/v1/governance/approvals/{id}/resolve` — Human approval queue & decision logging.
- `GET /api/v1/architecture/modules` — Honest registry of subsystem implementation status (`Phase 1 implemented` vs `Planned`).

---

## 6. UI Visual Direction (Research Laboratory Aesthetic)

- **Palette:** Deep Midnight Navy (`#060A14`) canvas, Graphite surfaces (`#0E1525`, `#151E32`), hairline borders (`#1F2A44`), restrained Electric Blue (`#3B82F6`) and Violet (`#7C3AED`) accents, Silver/White typography (`#E2E8F0` / `#94A3B8`).
- **Provenance Badges (Global Standard):**
  - `HUMAN ORIGIN (StaticOS)` — Silver/Cyan border tag
  - `AI ORIGIN (Metaphor)` — Violet border tag
  - `VERIFIED SHARED (Core)` — Emerald/Blue verified tag
- **Honesty Principle:** Sections belonging to Phases 2–7 display structured architectural specifications and empty/locked states rather than mocked charts or fabricated AI output.
