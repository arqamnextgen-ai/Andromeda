# ANDROMEDA — Capability Status (Verified vs. Proposed)

Honest inventory of what actually exists and passes automated verification in `E:\ANDROMEDA` versus conceptual/proposed roadmap items.

| Capability | Subsystem | Status | Notes |
| :--- | :--- | :--- | :--- |
| JWT Auth, bcrypt, RBAC & Human-Only Invariants | Andromeda Governance | **Verified** | Tested in `test_auth_and_rbac.py` |
| Append-Only Audit Logs, Approvals, Shutdown & Recovery | Andromeda Governance | **Verified** | Tested in `test_audit_and_governance.py`, `test_health_and_shutdown.py` |
| AST-Safe Isolated Python Sandbox (`python -I -S`) | Andromeda Governance | **Verified** | Tested in `test_security_and_hardening.py` |
| Model Version Rollback & Data Retention Guardrails | Andromeda Governance | **Verified** | Tested in `test_security_and_hardening.py` |
| Cognitive Memory (CRUD + Optional Fernet Encryption) | StaticOS | **Verified** | Tested in `test_staticos.py` |
| Knowledge Genome & Structural Gap Detection | StaticOS | **Verified** | Tested in `test_staticos.py` |
| Reasoning Mirror, Brier/ECE Calibration & Decisions | StaticOS | **Verified** | Tested in `test_staticos.py` |
| Provider-Agnostic AI Adapters | Metaphor | **Implemented (Stub Default)** | `metaphor-dev-stub` active (`is_stub=True`); OpenAI-compatible & Gemini require server keys; HF local requires `torch`/`transformers` |
| AST-Safe Z3 SMT Symbolic Solver (`z3-solver 5.5`) | Metaphor | **Verified** | Tested in `test_metaphor.py` |
| Dual Knowledge Partitions, Translation & Lineage | Andromeda Core | **Verified** | Tested in `test_andromeda_core.py` |
| 9-Step Collaboration, Disagreement & Verification | Andromeda Core | **Verified** | Tested in `test_collaboration.py` |
| Dual State Snapshots, AGI Benchmarks, ASI Simulations | Andromeda Research | **Verified** | ASI simulations strictly `simulation_only=True`; tested in `test_research.py` |
| Experiment 001 (4-Arm Comparative Protocol) | Andromeda Research | **Verified (No Claims)** | Ready for empirical trials; zero fabricated metrics |
| Agent Factory & Autonomous Multi-Agent Orchestration | Proposed Layer | **Proposed** | Conceptual roadmap only; not implemented in backend |
| Multimodal Interfaces (Audio/Vision/Spatial Input) | Proposed Layer | **Proposed** | Conceptual roadmap only; not implemented in backend |
| Expanded External Tool Connectors | Proposed Layer | **Proposed** | Only AST-safe math sandbox exists today |
| Consolidation / Vector Memory (Qdrant / Neo4j) | Proposed Layer | **Proposed** | SQLAlchemy relational storage active today |
| AURIX Integration | Separate Project | **Not Merged** | Remains a distinct separate project |
