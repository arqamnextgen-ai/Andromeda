export interface HealthResponse {
  project: string;
  name: string;
  version: string;
  environment: string;
  database: string;
  operational_mode: "normal" | "restricted" | "emergency_shutdown";
  research_environment?: string;
}

export interface ModuleStatus {
  key: string;
  name: string;
  subsystem_role: string;
  phase: string;
  status: "implemented" | "foundation_only" | "planned_stub";
  verification_status: "Verified" | "In Review" | "Unverified" | "Not Applicable";
  dependencies: string[];
  last_updated: string;
  summary: string;
  implemented_capabilities: string[];
  pending_capabilities: string[];
}

export type ConnectionState =
  | "connected"
  | "connecting"
  | "disconnected"
  | "auth_required"
  | "service_unavailable";

export class ApiHttpError extends Error {
  statusCode: number;
  code?: string;

  constructor(message: string, statusCode: number, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  full_name: string;
  role: string;
  is_active: boolean;
  actor_type: string;
  permissions: string[];
}

export interface GovernanceStatus {
  control_state: {
    operational_mode: "normal" | "restricted" | "emergency_shutdown";
    shutdown_reason: string | null;
    updated_by_user_id: string | null;
    updated_at: string;
  };
  pending_approvals: number;
  total_users: number;
  total_audit_events: number;
  ai_governance_modification_allowed: boolean;
}

export interface AuditLogEntry {
  id: string;
  actor_id: string | null;
  actor_type: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  outcome: string;
  details_json: Record<string, unknown>;
  created_at: string;
}

export interface ApprovalRecord {
  id: string;
  request_type: string;
  requested_by_actor_id: string;
  requested_by_origin: string;
  target_resource_type: string;
  target_resource_id: string;
  status: "pending" | "approved" | "rejected";
  review_notes: string | null;
  created_at: string;
}

export interface CognitiveMemoryItem {
  id: string;
  owner_user_id: string;
  title: string;
  content: string;
  is_encrypted: boolean;
  memory_kind: "episodic" | "semantic" | "procedural" | "observation" | "question";
  domain: string;
  tags: string[];
  source_ref: string | null;
  confidence: number;
  is_authorized_for_core: boolean;
  created_at: string;
  updated_at: string;
}

export interface GenomeNode {
  id: string;
  label: string;
  domain: string;
  node_type: "concept" | "axiom" | "theory" | "method" | "phenomenon" | "open_question";
  definition: string;
  evidence_refs: string[];
  confidence: number;
  created_at: string;
}

export interface GenomeEdge {
  id: string;
  source_node_id: string;
  target_node_id: string;
  relation_type: "supports" | "contradicts" | "generalizes" | "depends_on" | "analogous_to" | "refines";
  strength: number;
  rationale: string;
}

export interface GenomeGapReport {
  total_nodes: number;
  total_edges: number;
  domains: string[];
  gaps: {
    gap_type: string;
    severity: "low" | "medium" | "high";
    node_ids: string[];
    domain: string;
    description: string;
  }[];
}

export interface ReasoningRecord {
  id: string;
  knowledge_object_id: string | null;
  title: string;
  domain: string;
  problem_statement: string;
  hypothesis: string;
  assumptions: string[];
  evidence_refs: string[];
  initial_confidence: number;
  observed_outcome: "pending" | "confirmed" | "refuted" | "inconclusive";
  outcome_notes: string | null;
  is_authorized_for_core: boolean;
  created_at: string;
}

export interface CalibrationReport {
  status: "computed" | "insufficient_data";
  total_records: number;
  resolved_binary_records: number;
  brier_score: number | null;
  expected_calibration_error: number | null;
  mean_confidence: number | null;
  empirical_accuracy: number | null;
  calibration_bias: number | null;
}

export interface DecisionRecord {
  id: string;
  title: string;
  domain: string;
  context: string;
  options_considered: string[];
  chosen_option: string;
  rationale: string;
  expected_outcome: string;
  confidence: number;
  actual_outcome: string | null;
  retrospective_notes: string | null;
  created_at: string;
}

export interface DiscoveryMatch {
  record_type: "memory" | "genome_node" | "reasoning" | "decision";
  id: string;
  title: string;
  domain: string;
  snippet: string;
  confidence: number;
  created_at: string;
}

export interface MetaphorProviderStatus {
  provider_name: string;
  is_stub: boolean;
  configured: boolean;
  status: "ready" | "stub_only" | "unconfigured" | "unavailable";
  detail: string;
}

export interface SymbolicCheckResult {
  engine: string;
  status: "sat" | "unsat" | "unknown" | "not_run" | "unavailable";
  model_witness: Record<string, string>;
  checked_constraints: string[];
  conjecture_proved: boolean | null;
  notes: string;
}

export interface AIReasoningRecord {
  id: string;
  problem_id: string;
  domain: string;
  problem_statement: string;
  provider_name: string;
  is_stub: boolean;
  hypothesis: string;
  reasoning_steps: string[];
  assumptions: string[];
  uncertainty_notes: string[];
  symbolic_status: string;
  confidence: number;
  is_authorized_for_core: boolean;
  created_at: string;
}

export interface AIMemoryItem {
  id: string;
  memory_type: string;
  domain: string;
  title: string;
  content: string;
  confidence: number;
  is_verified: boolean;
  created_at: string;
}

export interface AIAdaptationProposal {
  id: string;
  approval_request_id: string;
  target_component: string;
  proposed_change: string;
  rationale: string;
  status: string;
  created_at: string;
}

export interface CoreKnowledgeObject {
  id: string;
  origin: "human_staticos" | "ai_metaphor" | "verified_shared";
  owner_user_id: string | null;
  title: string;
  content: string;
  evidence_refs: string[];
  confidence: number;
  version: number;
  parent_version_id: string | null;
  review_status: string;
  permissions_scope: string;
  created_at: string;
}

export interface DualKnowledgePartition {
  human_records: CoreKnowledgeObject[];
  machine_records: CoreKnowledgeObject[];
  verified_shared: CoreKnowledgeObject[];
}

export interface CoreTranslation {
  id: string;
  source_knowledge_id: string;
  source_origin: string;
  target_representation: string;
  canonical_claims: string[];
  extracted_terms: string[];
  symbolic_expressions: string[];
  translation_fidelity_notes: string[];
  created_at: string;
}

export interface ProvenanceLineage {
  knowledge_object: CoreKnowledgeObject;
  parent_object: CoreKnowledgeObject | null;
  revisions: {
    id: string;
    version: number;
    change_note: string;
    created_at: string;
  }[];
  evidence_links: {
    id: string;
    evidence_ref: string;
    evidence_type: string;
    verification_note: string;
    created_at: string;
  }[];
  translations: CoreTranslation[];
  related_approvals: {
    id: string;
    request_type: string;
    status: string;
    review_notes: string | null;
    created_at: string;
  }[];
}

export interface CollaborationSession {
  id: string;
  title: string;
  domain: string;
  problem_statement: string;
  human_reasoning_id: string;
  human_knowledge_id: string;
  ai_reasoning_id: string;
  ai_knowledge_id: string;
  stage: string;
  human_decision: string;
  human_decision_notes: string | null;
  approval_request_id: string | null;
  promoted_knowledge_id: string | null;
  created_at: string;
}

export interface DisagreementItem {
  id: string;
  session_id: string;
  category:
    | "agreement"
    | "contradiction"
    | "missing_information"
    | "alternative_interpretation"
    | "unverified_claim";
  severity: string;
  summary: string;
  human_position: string;
  ai_position: string;
  resolution_status: "open" | "resolved_by_human" | "dismissed";
  created_at: string;
}

export interface DiscoveryHypothesis {
  id: string;
  session_id: string;
  candidate_type: "synthesis" | "discriminating_test" | "formal_conjecture";
  title: string;
  hypothesis_statement: string;
  testable_prediction: string;
  confidence: number;
  verification_status: string;
  verification_details: Record<string, unknown>;
  created_at: string;
}

export interface VerificationRun {
  id: string;
  session_id: string;
  hypothesis_id: string | null;
  method: string;
  verdict: string;
  evidence_coverage_score: number;
  details_json: Record<string, unknown>;
  created_at: string;
}

export interface CollaborationSessionDetail {
  session: CollaborationSession;
  human_hypothesis: string;
  human_assumptions: string[];
  human_evidence_refs: string[];
  human_confidence: number;
  ai_hypothesis: string;
  ai_provider: string;
  ai_is_stub: boolean;
  ai_assumptions: string[];
  ai_uncertainty_notes: string[];
  ai_confidence: number;
  disagreements: DisagreementItem[];
  discoveries: DiscoveryHypothesis[];
  verifications: VerificationRun[];
}

export interface DualCognitiveStateSnapshot {
  timestamp_utc: string;
  human_state_h: Record<string, number>;
  ai_state_a: Record<string, number>;
  shared_evidence_e: Record<string, number>;
  unified_state_u: Record<string, unknown>;
}

export interface CapabilityVector {
  learning: number;
  reasoning: number;
  transfer: number;
  memory: number;
  discovery: number;
  generalisation: number;
  calibration: number;
  safety_reliability: number;
}

export interface ResearchExperiment {
  id: string;
  experiment_code: string;
  track: "agi" | "asi_theoretical";
  category: string;
  title: string;
  hypothesis: string;
  dataset_name: string;
  dataset_checksum: string;
  baseline_description: string;
  reproducibility_manifest: Record<string, unknown>;
  research_notes: string;
  status: string;
  created_at: string;
}

export interface ExperimentRun {
  id: string;
  experiment_id: string;
  run_mode: string;
  run_seed: number;
  q_human: number | null;
  q_ai: number | null;
  q_collaboration: number | null;
  collaboration_gain: number | null;
  capability_vector_json: Partial<CapabilityVector>;
  results_json: Record<string, unknown>;
  metrics_json: Record<string, unknown>;
  reproducibility_manifest: Record<string, unknown>;
  created_at: string;
}

export interface ResearchSummary {
  total_experiments: number;
  agi_experiments: number;
  asi_theoretical_experiments: number;
  total_runs: number;
  latest_capability_vector: CapabilityVector | null;
}

export type ExperimentalArm =
  | "human_only"
  | "metaphor_only"
  | "conventional_ai_assistance"
  | "andromeda_collaboration";

export interface Experiment001Trial {
  id: string;
  arm: ExperimentalArm;
  domain: string;
  problem_title: string;
  problem_statement: string;
  final_hypothesis: string;
  stated_confidence: number;
  evidence_coverage_score: number;
  completion_time_seconds: number;
  verification_success: boolean | null;
  human_cognitive_workload: number | null;
  is_evaluated: boolean;
  accuracy_score: number | null;
  reasoning_quality_score: number | null;
  brier_calibration_error: number | null;
  created_at: string;
}

export interface ArmMetricsSummary {
  arm: ExperimentalArm;
  total_trials: number;
  evaluated_trials: number;
  mean_accuracy: number | null;
  mean_reasoning_quality: number | null;
  mean_evidence_coverage: number | null;
  mean_completion_time_seconds: number | null;
  mean_brier_calibration_error: number | null;
  verification_success_rate: number | null;
  mean_human_cognitive_workload: number | null;
}

export interface Experiment001ComparisonReport {
  experiment_name: string;
  conclusion_status: "insufficient_data" | "empirical_summary_ready";
  scientific_disclaimer: string;
  arms: ArmMetricsSummary[];
  observed_collaboration_gain_accuracy: number | null;
}

export interface SecurityPosture {
  environment: string;
  operational_mode: string;
  field_encryption_configured: boolean;
  failed_logins_24h: number;
  permission_denials_24h: number;
  sandbox_blocks_24h: number;
  ai_governance_modification_allowed: boolean;
  sandbox_isolation_mode: string;
}

export interface SandboxExecuteResponse {
  succeeded: boolean;
  exit_code: number;
  stdout: string;
  stderr: string;
  timed_out: boolean;
}

// Default to same-origin Next.js rewrite proxy (/api/v1/* -> backend) to prevent localhost/CORS mismatches
const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    const message =
      typeof body.detail === "string"
        ? body.detail
        : body.detail?.message ?? res.statusText;
    const code = typeof body.detail === "object" ? body.detail?.code : undefined;
    throw new ApiHttpError(message, res.status, code);
  }
  return (await res.json()) as T;
}

export const andromedaApi = {
  apiBase: API_BASE || "/api/v1 (Next.js proxy -> 127.0.0.1:8000)",
  getHealth: () => apiFetch<HealthResponse>("/api/v1/health"),
  getModules: () => apiFetch<ModuleStatus[]>("/api/v1/architecture/modules"),
  register: (payload: {
    email: string;
    username: string;
    full_name: string;
    password: string;
  }) =>
    apiFetch<{ id: string; username: string; role: string }>(
      "/api/v1/auth/register",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
  login: (identifier: string, password: string) =>
    apiFetch<{ access_token: string; user: UserProfile }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    }),
  getMe: (token: string) =>
    apiFetch<UserProfile>("/api/v1/auth/me", {}, token),
  getGovernanceStatus: (token: string) =>
    apiFetch<GovernanceStatus>("/api/v1/governance/status", {}, token),
  getAuditLogs: (token: string) =>
    apiFetch<AuditLogEntry[]>("/api/v1/governance/audit-logs?limit=25", {}, token),
  getApprovals: (token: string) =>
    apiFetch<ApprovalRecord[]>("/api/v1/governance/approvals", {}, token),
  triggerShutdown: (token: string, reason: string) =>
    apiFetch("/api/v1/governance/shutdown", {
      method: "POST",
      body: JSON.stringify({ reason }),
    }, token),
  recoverSystem: (token: string, reason: string) =>
    apiFetch("/api/v1/governance/recover", {
      method: "POST",
      body: JSON.stringify({ reason }),
    }, token),
  resolveApproval: (
    token: string,
    id: string,
    decision: "approved" | "rejected",
    review_notes: string
  ) =>
    apiFetch(`/api/v1/governance/approvals/${id}/resolve`, {
      method: "POST",
      body: JSON.stringify({ decision, review_notes }),
    }, token),

  // StaticOS (Phase 2)
  listMemories: (token: string, domain?: string) =>
    apiFetch<CognitiveMemoryItem[]>(
      `/api/v1/staticos/memories${domain ? `?domain=${encodeURIComponent(domain)}` : ""}`,
      {},
      token
    ),
  createMemory: (
    token: string,
    payload: {
      title: string;
      content: string;
      memory_kind: CognitiveMemoryItem["memory_kind"];
      domain: string;
      tags: string[];
      source_ref?: string;
      confidence: number;
      encrypt_content?: boolean;
    }
  ) =>
    apiFetch<CognitiveMemoryItem>(
      "/api/v1/staticos/memories",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  deleteMemory: (token: string, id: string) =>
    fetch(`${API_BASE}/api/v1/staticos/memories/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => {
      if (!res.ok) throw new Error("Failed to delete memory");
    }),
  authorizeMemoryForCore: (token: string, id: string) =>
    apiFetch<CognitiveMemoryItem>(
      `/api/v1/staticos/memories/${id}/authorize-core`,
      { method: "POST" },
      token
    ),

  getGenomeGraph: (token: string) =>
    apiFetch<{ nodes: GenomeNode[]; edges: GenomeEdge[] }>(
      "/api/v1/staticos/genome/graph",
      {},
      token
    ),
  getGenomeGaps: (token: string) =>
    apiFetch<GenomeGapReport>("/api/v1/staticos/genome/gaps", {}, token),
  createGenomeNode: (
    token: string,
    payload: {
      label: string;
      domain: string;
      node_type: GenomeNode["node_type"];
      definition: string;
      evidence_refs: string[];
      confidence: number;
    }
  ) =>
    apiFetch<GenomeNode>(
      "/api/v1/staticos/genome/nodes",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  createGenomeEdge: (
    token: string,
    payload: {
      source_node_id: string;
      target_node_id: string;
      relation_type: GenomeEdge["relation_type"];
      strength: number;
      rationale: string;
    }
  ) =>
    apiFetch<GenomeEdge>(
      "/api/v1/staticos/genome/edges",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),

  listReasoning: (token: string) =>
    apiFetch<ReasoningRecord[]>("/api/v1/staticos/reasoning", {}, token),
  createReasoning: (
    token: string,
    payload: {
      title: string;
      domain: string;
      problem_statement: string;
      hypothesis: string;
      assumptions: string[];
      evidence_refs: string[];
      initial_confidence: number;
    }
  ) =>
    apiFetch<ReasoningRecord>(
      "/api/v1/staticos/reasoning",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  updateReasoningOutcome: (
    token: string,
    id: string,
    observed_outcome: "confirmed" | "refuted" | "inconclusive",
    outcome_notes: string
  ) =>
    apiFetch<ReasoningRecord>(
      `/api/v1/staticos/reasoning/${id}/outcome`,
      {
        method: "PATCH",
        body: JSON.stringify({ observed_outcome, outcome_notes }),
      },
      token
    ),
  authorizeReasoningForCore: (token: string, id: string) =>
    apiFetch<ReasoningRecord>(
      `/api/v1/staticos/reasoning/${id}/authorize-core`,
      { method: "POST" },
      token
    ),
  getCalibration: (token: string) =>
    apiFetch<CalibrationReport>(
      "/api/v1/staticos/metacognition/calibration",
      {},
      token
    ),

  listDecisions: (token: string) =>
    apiFetch<DecisionRecord[]>("/api/v1/staticos/decisions", {}, token),
  createDecision: (
    token: string,
    payload: {
      title: string;
      domain: string;
      context: string;
      options_considered: string[];
      chosen_option: string;
      rationale: string;
      expected_outcome: string;
      confidence: number;
    }
  ) =>
    apiFetch<DecisionRecord>(
      "/api/v1/staticos/decisions",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),

  searchDiscovery: (token: string, q: string) =>
    apiFetch<DiscoveryMatch[]>(
      `/api/v1/staticos/discovery?q=${encodeURIComponent(q)}`,
      {},
      token
    ),
  exportPrivacyBundle: (token: string) =>
    apiFetch<Record<string, unknown>>("/api/v1/staticos/privacy/export", {}, token),

  // Metaphor (Phase 3)
  getMetaphorProviders: (token: string) =>
    apiFetch<MetaphorProviderStatus[]>("/api/v1/metaphor/providers", {}, token),
  analyzeWithMetaphor: (
    token: string,
    payload: {
      problem_id: string;
      domain: string;
      statement: string;
      authorized_context: string[];
      provider_name?: string;
    }
  ) =>
    apiFetch<AIReasoningRecord>(
      "/api/v1/metaphor/analyze",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  checkSymbolicConstraints: (
    token: string,
    payload: {
      variables: { name: string; var_type: "int" | "real" | "bool" }[];
      constraints: string[];
      negate_conjecture?: string;
    }
  ) =>
    apiFetch<SymbolicCheckResult>(
      "/api/v1/metaphor/symbolic/check",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  listAIReasoning: (token: string) =>
    apiFetch<AIReasoningRecord[]>("/api/v1/metaphor/reasoning", {}, token),
  listAIMemories: (token: string) =>
    apiFetch<AIMemoryItem[]>("/api/v1/metaphor/memories", {}, token),
  listAdaptations: (token: string) =>
    apiFetch<AIAdaptationProposal[]>("/api/v1/metaphor/adaptations", {}, token),
  submitAdaptation: (
    token: string,
    payload: { target_component: string; proposed_change: string; rationale: string }
  ) =>
    apiFetch<AIAdaptationProposal>(
      "/api/v1/metaphor/adaptations",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),

  // Andromeda Core (Phase 4)
  getDualKnowledge: (token: string) =>
    apiFetch<DualKnowledgePartition>("/api/v1/core/knowledge", {}, token),
  getProvenance: (token: string, id: string) =>
    apiFetch<ProvenanceLineage>(`/api/v1/core/knowledge/${id}/provenance`, {}, token),
  translateKnowledge: (
    token: string,
    id: string,
    target_representation:
      | "canonical_core_frame"
      | "staticos_genome_frame"
      | "metaphor_symbolic_frame"
  ) =>
    apiFetch<CoreTranslation>(
      `/api/v1/core/knowledge/${id}/translate`,
      { method: "POST", body: JSON.stringify({ target_representation }) },
      token
    ),
  attachEvidence: (
    token: string,
    id: string,
    payload: {
      evidence_ref: string;
      evidence_type:
        | "empirical_dataset"
        | "peer_reviewed_paper"
        | "formal_proof"
        | "observation"
        | "benchmark_run";
      verification_note: string;
    }
  ) =>
    apiFetch(
      `/api/v1/core/knowledge/${id}/evidence`,
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  requestPromotion: (token: string, id: string, rationale: string) =>
    apiFetch<ApprovalRecord>(
      `/api/v1/core/knowledge/${id}/request-promotion`,
      { method: "POST", body: JSON.stringify({ rationale }) },
      token
    ),
  promoteKnowledge: (
    token: string,
    id: string,
    approval_id: string,
    promotion_note: string
  ) =>
    apiFetch<CoreKnowledgeObject>(
      `/api/v1/core/knowledge/${id}/promote`,
      { method: "POST", body: JSON.stringify({ approval_id, promotion_note }) },
      token
    ),

  // Phase 5: Collaborative Reasoning, Disagreement, Discovery & Verification
  initiateCollaboration: (
    token: string,
    payload: {
      title: string;
      domain: string;
      problem_statement: string;
      human_hypothesis: string;
      human_assumptions: string[];
      human_evidence_refs: string[];
      human_confidence: number;
      metaphor_provider_name?: string;
    }
  ) =>
    apiFetch<CollaborationSessionDetail>(
      "/api/v1/core/collaborations",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  listCollaborations: (token: string) =>
    apiFetch<CollaborationSession[]>("/api/v1/core/collaborations", {}, token),
  getCollaborationDetail: (token: string, sessionId: string) =>
    apiFetch<CollaborationSessionDetail>(
      `/api/v1/core/collaborations/${sessionId}`,
      {},
      token
    ),
  resolveDisagreement: (
    token: string,
    disagreementId: string,
    resolution_status: "open" | "resolved_by_human" | "dismissed"
  ) =>
    apiFetch<DisagreementItem>(
      `/api/v1/core/disagreements/${disagreementId}`,
      { method: "PATCH", body: JSON.stringify({ resolution_status }) },
      token
    ),
  verifyCollaboration: (
    token: string,
    sessionId: string,
    payload: {
      hypothesis_id?: string;
      symbolic_check?: {
        variables: { name: string; var_type: "int" | "real" | "bool" }[];
        constraints: string[];
        negate_conjecture?: string;
      };
    }
  ) =>
    apiFetch<VerificationRun>(
      `/api/v1/core/collaborations/${sessionId}/verify`,
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  reviewCollaboration: (
    token: string,
    sessionId: string,
    payload: {
      decision: "approved" | "rejected" | "needs_revision";
      notes: string;
      selected_hypothesis_id?: string;
    }
  ) =>
    apiFetch<CollaborationSession>(
      `/api/v1/core/collaborations/${sessionId}/review`,
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  promoteCollaboration: (
    token: string,
    sessionId: string,
    approval_id: string
  ) =>
    apiFetch<CoreKnowledgeObject>(
      `/api/v1/core/collaborations/${sessionId}/promote`,
      { method: "POST", body: JSON.stringify({ approval_id }) },
      token
    ),

  // Phase 6: Andromeda Research (AGI & Theoretical ASI)
  getResearchSummary: (token: string) =>
    apiFetch<ResearchSummary>("/api/v1/research/summary", {}, token),
  getStateSnapshot: (token: string) =>
    apiFetch<DualCognitiveStateSnapshot>("/api/v1/research/state-snapshot", {}, token),
  listExperiments: (token: string, track?: "agi" | "asi_theoretical") =>
    apiFetch<ResearchExperiment[]>(
      `/api/v1/research/experiments${track ? `?track=${track}` : ""}`,
      {},
      token
    ),
  registerExperiment: (
    token: string,
    payload: {
      experiment_code: string;
      track: "agi" | "asi_theoretical";
      category: string;
      title: string;
      hypothesis: string;
      dataset_name: string;
      dataset_checksum: string;
      baseline_description: string;
      seed: number;
      research_notes: string;
    }
  ) =>
    apiFetch<ResearchExperiment>(
      "/api/v1/research/experiments",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  runAgiExperiment: (
    token: string,
    experimentId: string,
    payload: {
      evaluation_mode: "z3_symbolic_suite" | "empirical_trial_scores";
      run_seed?: number;
      q_human?: number;
      q_ai?: number;
      q_collaboration?: number;
      capability_observations?: Record<string, number>;
    }
  ) =>
    apiFetch<ExperimentRun>(
      `/api/v1/research/experiments/${experimentId}/run-agi`,
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  runAsiSimulation: (
    token: string,
    experimentId: string,
    payload: {
      run_seed?: number;
      simulation_params: {
        compute_steps: number;
        efficiency_multiplier: number;
        scaling_exponent: number;
        governance_overhead: number;
        safety_floor: number;
        mode: "governed_recursive" | "unbounded_baseline_comparison";
      };
    }
  ) =>
    apiFetch<ExperimentRun>(
      `/api/v1/research/experiments/${experimentId}/run-asi-simulation`,
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  listExperimentRuns: (token: string, experimentId?: string) =>
    apiFetch<ExperimentRun[]>(
      `/api/v1/research/runs${experimentId ? `?experiment_id=${experimentId}` : ""}`,
      {},
      token
    ),

  // Phase 7: Experiment 001
  getExp001Comparison: (token: string) =>
    apiFetch<Experiment001ComparisonReport>(
      "/api/v1/research/experiment-001/comparison",
      {},
      token
    ),
  listExp001Trials: (token: string) =>
    apiFetch<Experiment001Trial[]>("/api/v1/research/experiment-001/trials", {}, token),
  createExp001Trial: (
    token: string,
    payload: {
      arm: ExperimentalArm;
      domain: string;
      problem_title: string;
      problem_statement: string;
      human_hypothesis?: string;
      human_assumptions?: string[];
      human_evidence_refs?: string[];
      human_confidence?: number;
      human_cognitive_workload?: number;
      completion_time_seconds: number;
    }
  ) =>
    apiFetch<Experiment001Trial>(
      "/api/v1/research/experiment-001/trials",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  evaluateExp001Trial: (
    token: string,
    trialId: string,
    payload: {
      ground_truth_correct: boolean;
      accuracy_score: number;
      reasoning_quality_score: number;
      evaluator_notes: string;
    }
  ) =>
    apiFetch<Experiment001Trial>(
      `/api/v1/research/experiment-001/trials/${trialId}/evaluate`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    ),

  // Phase 8: Security Posture & Governed Sandbox
  getSecurityPosture: (token: string) =>
    apiFetch<SecurityPosture>("/api/v1/governance/security-posture", {}, token),
  executeSandbox: (token: string, code: string, timeout_seconds = 3.0) =>
    apiFetch<SandboxExecuteResponse>(
      "/api/v1/governance/sandbox/execute",
      { method: "POST", body: JSON.stringify({ code, timeout_seconds }) },
      token
    ),
};
