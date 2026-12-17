"use client";

import React, { FormEvent, useCallback, useEffect, useState } from "react";
import {
  andromedaApi,
  ApprovalRecord,
  AuditLogEntry,
  GovernanceStatus,
  SandboxExecuteResponse,
  SecurityPosture,
} from "@/lib/api";
import { usePlatformAuth } from "./AuthContext";

export function GovernanceConsolePanel() {
  const {
    token,
    user,
    login,
    registerAndLogin,
    refreshTelemetry,
  } = usePlatformAuth();

  const [govStatus, setGovStatus] = useState<GovernanceStatus | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRecord[]>([]);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regFullName, setRegFullName] = useState("");
  const [shutdownReason, setShutdownReason] = useState("");
  const [securityPosture, setSecurityPosture] = useState<SecurityPosture | null>(null);
  const [sandboxCode, setSandboxCode] = useState("import math\nprint(round(math.sqrt(144), 2))");
  const [sandboxOut, setSandboxOut] = useState<SandboxExecuteResponse | null>(null);

  const loadGovernance = useCallback(async () => {
    if (!token) return;
    try {
      const [statusData, approvalList] = await Promise.all([
        andromedaApi.getGovernanceStatus(token),
        andromedaApi.getApprovals(token),
      ]);
      setGovStatus(statusData);
      setApprovals(approvalList);
      if (user?.permissions.includes("governance:audit:read")) {
        const [logs, posture] = await Promise.all([
          andromedaApi.getAuditLogs(token),
          andromedaApi.getSecurityPosture(token),
        ]);
        setAuditLogs(logs);
        setSecurityPosture(posture);
      } else {
        setAuditLogs([]);
        setSecurityPosture(null);
      }
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load governance state."
      );
    }
  }, [token, user?.permissions]);

  useEffect(() => {
    loadGovernance();
  }, [loadGovernance]);

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const loggedIn =
        authMode === "register"
          ? await registerAndLogin({
              email: regEmail,
              username: identifier,
              full_name: regFullName,
              password,
            })
          : await login(identifier, password);
      setPassword("");
      setMessage(`Authenticated as ${loggedIn.username} (${loggedIn.role}).`);
      await refreshTelemetry();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    }
  }

  async function handleShutdownAction(recover: boolean) {
    if (!token || shutdownReason.trim().length < 5) {
      setError("Provide a governance justification (minimum 5 characters).");
      return;
    }
    setError(null);
    try {
      if (recover) {
        await andromedaApi.recoverSystem(token, shutdownReason.trim());
        setMessage("System operational mode restored to NORMAL.");
      } else {
        await andromedaApi.triggerShutdown(token, shutdownReason.trim());
        setMessage("EMERGENCY SHUTDOWN activated across operational subsystems.");
      }
      setShutdownReason("");
      await Promise.all([refreshTelemetry(), loadGovernance()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Governance action failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-research-blue">
          ANDROMEDA GOVERNANCE · PHASE 1 VERIFIED
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          Governance &amp; Security
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Manage researcher authentication, role-based permissions, human
          approval gates, emergency shutdown controls, and append-only audit
          logs.
        </p>
      </div>

      {message && (
        <div className="border border-research-blue/40 bg-research-blue/10 p-3 text-xs text-ink">
          {message}
        </div>
      )}
      {error && (
        <div className="border border-red-600/40 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          {/* Authentication / Principal Profile */}
          <div className="border border-hairline bg-surface p-5">
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <h2 className="text-sm font-semibold text-ink">
                {user ? "Authenticated Principal" : "Researcher Sign-In"}
              </h2>
              {!user && (
                <button
                  type="button"
                  onClick={() =>
                    setAuthMode(authMode === "login" ? "register" : "login")
                  }
                  className="font-mono text-xs text-research-blue hover:underline"
                >
                  {authMode === "login" ? "Register account" : "Back to sign-in"}
                </button>
              )}
            </div>

            {!user ? (
              <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3 text-xs">
                {authMode === "register" && (
                  <>
                    <input
                      type="email"
                      required
                      placeholder="Institutional / research email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full border border-hairline bg-canvas px-3 py-2 text-ink"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Full name"
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      className="w-full border border-hairline bg-canvas px-3 py-2 text-ink"
                    />
                  </>
                )}
                <input
                  type="text"
                  required
                  placeholder={
                    authMode === "login" ? "Username or email" : "Username"
                  }
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full border border-hairline bg-canvas px-3 py-2 text-ink"
                />
                <input
                  type="password"
                  required
                  minLength={authMode === "register" ? 10 : 1}
                  placeholder="Password (min 10 chars on register)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-hairline bg-canvas px-3 py-2 text-ink"
                />
                <button
                  type="submit"
                  className="w-full bg-research-blue px-3 py-2 font-medium text-white hover:opacity-90"
                >
                  {authMode === "login" ? "Authenticate" : "Create Account"}
                </button>
              </form>
            ) : (
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-ink-muted">Principal</span>
                  <span className="font-mono text-ink">
                    {user.full_name} ({user.username})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Assigned Role</span>
                  <span className="font-mono text-research-blue">{user.role}</span>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    Effective Permissions ({user.permissions.length})
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {user.permissions.map((perm) => (
                      <span
                        key={perm}
                        className="border border-hairline bg-elevated px-2 py-0.5 font-mono text-[10px] text-ink-secondary"
                      >
                        {perm}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Emergency Shutdown Control */}
          {user && (
            <div className="border border-hairline bg-surface p-5 text-xs">
              <h2 className="text-sm font-semibold text-ink">
                Human Emergency Shutdown Control
              </h2>
              <p className="mt-1 text-ink-secondary">
                Fail-closed safety switch blocking StaticOS, Metaphor, Core,
                and Research endpoints until an authorized administrator
                restores normal operation.
              </p>
              <input
                type="text"
                placeholder="Governance justification (required)"
                value={shutdownReason}
                onChange={(e) => setShutdownReason(e.target.value)}
                className="mt-3 w-full border border-hairline bg-canvas px-3 py-2 text-ink"
              />
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleShutdownAction(false)}
                  className="flex-1 border border-red-600/50 bg-red-500/10 px-3 py-2 font-medium text-red-600 hover:bg-red-500/20 dark:text-red-300"
                >
                  Activate Shutdown
                </button>
                <button
                  type="button"
                  onClick={() => handleShutdownAction(true)}
                  className="flex-1 border border-emerald-600/40 bg-emerald-500/10 px-3 py-2 font-medium text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  Restore Normal
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Approvals & Audit Logs */}
        <div className="space-y-5 lg:col-span-7">
          <div className="border border-hairline bg-surface p-5">
            <h2 className="text-sm font-semibold text-ink">
              Approval Gates &amp; Counters
            </h2>
            {govStatus ? (
              <div className="mt-3 grid grid-cols-3 gap-px border border-hairline bg-hairline text-xs">
                <div className="bg-canvas p-3">
                  <div className="font-mono text-[10px] text-ink-muted">
                    PENDING APPROVALS
                  </div>
                  <div className="tabular-nums mt-1 font-mono text-lg font-semibold text-ink">
                    {govStatus.pending_approvals}
                  </div>
                </div>
                <div className="bg-canvas p-3">
                  <div className="font-mono text-[10px] text-ink-muted">
                    REGISTERED USERS
                  </div>
                  <div className="tabular-nums mt-1 font-mono text-lg font-semibold text-ink">
                    {govStatus.total_users}
                  </div>
                </div>
                <div className="bg-canvas p-3">
                  <div className="font-mono text-[10px] text-ink-muted">
                    AUDIT EVENTS
                  </div>
                  <div className="tabular-nums mt-1 font-mono text-lg font-semibold text-ink">
                    {govStatus.total_audit_events}
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-ink-secondary">
                Sign in to inspect governance metrics and pending approvals.
              </p>
            )}

            {approvals.length > 0 && (
              <div className="mt-4 divide-y divide-hairline border border-hairline">
                {approvals.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-wrap items-center justify-between gap-2 bg-canvas p-3 text-xs"
                  >
                    <div>
                      <div className="font-mono text-ink">
                        {app.request_type} · {app.target_resource_type}:
                        {app.target_resource_id.slice(0, 16)}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-ink-muted">
                        Origin: {app.requested_by_origin} · Status: {app.status}
                      </div>
                    </div>
                    {app.status === "pending" &&
                      user?.permissions.includes("governance:approve") && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              if (!token) return;
                              await andromedaApi.resolveApproval(
                                token,
                                app.id,
                                "approved",
                                "Approved via Governance Console"
                              );
                              await loadGovernance();
                            }}
                            className="border border-emerald-600/40 px-2.5 py-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-300"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!token) return;
                              await andromedaApi.resolveApproval(
                                token,
                                app.id,
                                "rejected",
                                "Rejected via Governance Console"
                              );
                              await loadGovernance();
                            }}
                            className="border border-red-600/40 px-2.5 py-1 font-mono text-[11px] text-red-600 dark:text-red-300"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-hairline bg-surface p-5">
            <h2 className="text-sm font-semibold text-ink">
              Append-Only Audit Trail
            </h2>
            {auditLogs.length === 0 ? (
              <p className="mt-2 text-xs text-ink-secondary">
                Sign in with an `auditor` or `governance_admin` account to
                inspect security events.
              </p>
            ) : (
              <div className="mt-3 max-h-80 overflow-y-auto border border-hairline bg-canvas">
                <table className="w-full text-left font-mono text-[11px]">
                  <thead className="border-b border-hairline bg-elevated text-ink-muted">
                    <tr>
                      <th className="px-3 py-2">Action</th>
                      <th className="px-3 py-2">Actor</th>
                      <th className="px-3 py-2">Outcome</th>
                      <th className="px-3 py-2">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="text-ink-secondary">
                        <td className="px-3 py-2 text-ink">{log.action}</td>
                        <td className="px-3 py-2">{log.actor_type}</td>
                        <td className="px-3 py-2">{log.outcome}</td>
                        <td className="tabular-nums px-3 py-2 text-ink-muted">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Phase 8: Security Posture & Governed Sandbox */}
      {user && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="border border-hairline bg-surface p-5 text-xs lg:col-span-5">
            <h2 className="text-sm font-semibold text-ink">
              Security Monitoring Posture
            </h2>
            {securityPosture ? (
              <dl className="mt-3 divide-y divide-hairline font-mono text-[11px]">
                <div className="flex justify-between py-2">
                  <dt className="text-ink-muted">Field Encryption</dt>
                  <dd className="text-ink">
                    {securityPosture.field_encryption_configured
                      ? "Configured"
                      : "Unconfigured"}
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-ink-muted">Failed Logins (24h)</dt>
                  <dd className="tabular-nums text-ink">
                    {securityPosture.failed_logins_24h}
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-ink-muted">Permission Denials (24h)</dt>
                  <dd className="tabular-nums text-ink">
                    {securityPosture.permission_denials_24h}
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-ink-muted">Sandbox Blocks (24h)</dt>
                  <dd className="tabular-nums text-ink">
                    {securityPosture.sandbox_blocks_24h}
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-ink-muted">Sandbox Isolation</dt>
                  <dd className="text-ink">{securityPosture.sandbox_isolation_mode}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-ink-secondary">
                Requires `governance:audit:read` permission.
              </p>
            )}
          </div>

          <div className="border border-hairline bg-surface p-5 text-xs lg:col-span-7">
            <h2 className="text-sm font-semibold text-ink">
              Governed Isolated Sandbox (`python -I -S`)
            </h2>
            <p className="mt-1 text-ink-secondary">
              AST-whitelisted math execution with stripped environment secrets and
              3s timeout. Requires `governance:approve`.
            </p>
            <textarea
              rows={3}
              value={sandboxCode}
              onChange={(e) => setSandboxCode(e.target.value)}
              className="mt-3 w-full border border-hairline bg-canvas p-2.5 font-mono text-ink"
            />
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={async () => {
                  if (!token) return;
                  setError(null);
                  try {
                    const res = await andromedaApi.executeSandbox(token, sandboxCode);
                    setSandboxOut(res);
                    await loadGovernance();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Sandbox rejected code.");
                    await loadGovernance();
                  }
                }}
                className="bg-research-blue px-3 py-1.5 font-medium text-white hover:opacity-90"
              >
                Execute in Sandbox
              </button>
              {sandboxOut && (
                <span className="font-mono text-[11px] text-ink-secondary">
                  exit={sandboxOut.exit_code} · stdout:{" "}
                  <strong className="text-ink">{sandboxOut.stdout.trim() || "(empty)"}</strong>
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
