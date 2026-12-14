'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { format, formatDistanceToNow } from 'date-fns';
import { createClient } from '@/utils/supabase/client';
import {
  ShieldAlert,
  ShieldCheck,
  Globe,
  Search,
  Trash2,
  CheckCircle2,
  Download,
  Plus,
  XCircle,
  FileText,
  ShieldBan,
  Radar,
  Loader2,
} from 'lucide-react';
import {
  blockIpAction,
  whitelistIpAction,
  removeIpRuleAction,
  revokeAdminSessionAction,
  revokeAllAdminSessionsAction,
  resolveAlertAction,
} from './actions';

export type DetectedAnomaly = {
  id: string;
  kind: 'IP' | 'VISITOR';
  indicator: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  rule: string;
  count: number;
  lastSeen: string;
};

export type PostureCheck = {
  label: string;
  passed: boolean;
  weight: number;
};

type Props = {
  initialTab: 'auth' | 'network' | 'audit';
  activeSessions: any[];
  logins: any[];
  ipRules: any[];
  alerts: any[];
  auditLogs: any[];
  anomalies: DetectedAnomaly[];
  postureScore: number;
  postureChecks: PostureCheck[];
};

export default function SecurityClient({
  initialTab,
  activeSessions: initSessions,
  logins,
  ipRules,
  alerts,
  auditLogs: initAuditLogs,
  anomalies,
  postureScore,
  postureChecks,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<'auth' | 'network' | 'audit'>(initialTab);
  const [sessions, setSessions] = useState(initSessions);
  const [alertList, setAlertList] = useState(alerts);
  const [auditLogs, setAuditLogs] = useState(initAuditLogs);
  const [ipInput, setIpInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [ruleAction, setRuleAction] = useState<'BLOCK' | 'WHITELIST'>('BLOCK');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const supabaseRef = useRef(createClient());

  useEffect(() => {
    setAlertList(alerts);
    setAuditLogs(initAuditLogs);
    setSessions(initSessions);
  }, [alerts, initAuditLogs, initSessions]);

  useEffect(() => {
    const supabase = supabaseRef.current;
    const channel = supabase
      .channel('ops-security-realtime-v5')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'portfolio_audit_logs' },
        (payload: { new: any }) => {
          setAuditLogs((prev) => [payload.new, ...prev.slice(0, 199)]);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'portfolio_security_alerts' },
        (payload: { eventType: string; new: any }) => {
          if (payload.eventType === 'INSERT') {
            setAlertList((prev) => [payload.new, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setAlertList((prev) =>
              prev.map((a) => (a.id === payload.new.id ? payload.new : a))
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredLogs = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (l) =>
        l.action?.toLowerCase().includes(q) ||
        l.actor?.toLowerCase().includes(q) ||
        l.ip_address?.toLowerCase().includes(q) ||
        l.resource_type?.toLowerCase().includes(q)
    );
  }, [auditLogs, search]);

  const unresolvedAlerts = alertList.filter((a) => !a.is_resolved);

  const handleRunScan = async (autoContain: boolean) => {
    setScanning(true);
    setScanResult(null);
    try {
      const res = await fetch('/api/ops/security/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoContain }),
      });
      const json = await res.json();
      if (res.ok) {
        setScanResult(
          `Scan complete: ${json.bruteForceIps?.length || 0} brute-force IP(s), ${
            json.scannerHits?.length || 0
          } scanner hit(s)${autoContain ? `, ${json.containedCount || 0} contained` : ''}.`
        );
        if (autoContain) router.refresh();
      } else {
        setScanResult(json.error || 'Scan failed');
      }
    } finally {
      setScanning(false);
    }
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipInput.trim()) return;
    setBusy(true);
    try {
      if (ruleAction === 'BLOCK') {
        await blockIpAction(ipInput, reasonInput);
      } else {
        await whitelistIpAction(ipInput, reasonInput);
      }
      setIpInput('');
      setReasonInput('');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleBlockAnomaly = async (a: DetectedAnomaly) => {
    if (a.kind === 'IP') {
      await blockIpAction(a.indicator, `Auto-flagged anomaly: ${a.rule}`);
    } else {
      await fetch(`/api/ops/visitors/${encodeURIComponent(a.indicator)}/block`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'block', reason: a.rule }),
      });
    }
    setScanResult(`Containment applied for ${a.indicator}.`);
    router.refresh();
  };

  const handleRevokeSession = async (token: string) => {
    await revokeAdminSessionAction(token);
    setSessions((prev) => prev.filter((s) => s.session_token !== token));
  };

  const handleRevokeAll = async () => {
    if (!window.confirm('Revoke all active admin sessions?')) return;
    await revokeAllAdminSessionsAction();
    setSessions([]);
  };

  const handleResolveAlert = async (id: string) => {
    await resolveAlertAction(id);
    setAlertList((prev) => prev.map((a) => (a.id === id ? { ...a, is_resolved: true } : a)));
  };

  const exportAuditCsv = () => {
    const rows = [
      ['Timestamp', 'Action', 'Actor', 'Resource', 'IP'],
      ...filteredLogs.map((l) => [
        l.created_at,
        l.action,
        l.actor || '',
        l.resource_type || '',
        l.ip_address || '',
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${format(new Date(), 'yyyyMMdd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportIncidentMarkdown = () => {
    const nowStr = format(new Date(), 'yyyy-MM-dd HH:mm:ss');
    const md = [
      `# SOC L1 Security Incident Snapshot`,
      `Generated: ${nowStr}`,
      `Posture Score: ${postureScore}/100`,
      ``,
      `## Executive Summary`,
      `- Active Admin Sessions: ${sessions.length}`,
      `- Unresolved Security Alerts: ${unresolvedAlerts.length}`,
      `- 24h Correlated Anomalies: ${anomalies.length}`,
      `- Configured IP Rules: ${ipRules.length}`,
      ``,
      `## 24h Correlated Anomalies`,
      anomalies.length > 0
        ? anomalies
            .map(
              (a) =>
                `- **[${a.severity}]** \`${a.kind}: ${a.indicator}\` — ${a.rule} (Last seen: ${a.lastSeen})`
            )
            .join('\n')
        : `- None detected in the past 24 hours.`,
      ``,
      `## Blocked / Rate-Limited IPs`,
      ipRules.length > 0
        ? ipRules
            .map(
              (r) =>
                `- \`${r.ip_address}\` | Blocked: ${Boolean(r.is_blocked)} | Whitelisted: ${Boolean(
                  r.is_whitelisted
                )} | Attempts: ${r.attempts || 0} | Reason: ${r.reason || '—'}`
            )
            .join('\n')
        : `- No active IP rules.`,
      ``,
      `## Recent Audit Events (Top 25)`,
      ...auditLogs
        .slice(0, 25)
        .map((l) => `- \`${l.created_at}\` | **${l.action}** | ${l.actor || 'System'} | ${l.ip_address || '—'}`),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soc-incident-report-${format(new Date(), 'yyyyMMdd-HHmm')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportIocJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      postureScore,
      anomalies,
      blockedIps: ipRules.filter((r) => r.is_blocked),
      unresolvedAlerts,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soc-iocs-${format(new Date(), 'yyyyMMdd-HHmm')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-surface pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#E4002B]">
            {'// OPS 5.0 · AUTONOMOUS SECURITY SHIELD'}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">
            Posture, Auto-Containment &amp; Audit
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {([
            { id: 'auth', label: `Auth & Sessions (${sessions.length})` },
            { id: 'network', label: `IP Rules (${ipRules.length})` },
            { id: 'audit', label: `Audit Logs (${auditLogs.length})` },
          ] as const).map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-sm font-mono text-[10px] uppercase tracking-widest border transition-colors ${
                tab === item.id
                  ? 'bg-foreground text-background border-foreground font-semibold'
                  : 'bg-surface/10 text-muted border-surface hover:text-foreground'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={exportIncidentMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#E4002B]/35 bg-[#E4002B]/10 text-[#E4002B] hover:bg-[#E4002B]/20 font-mono text-[10px] uppercase tracking-wider"
          >
            <FileText className="w-3.5 h-3.5" /> Report (.md)
          </button>
          <button
            onClick={exportIocJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-surface bg-surface/15 hover:bg-surface/30 font-mono text-[10px] uppercase tracking-wider"
          >
            <Download className="w-3.5 h-3.5" /> IOCs (.json)
          </button>
        </div>
      </div>

      {/* Ops 4.0 Security Posture Gauge + Active Scanner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-5 bg-surface/10 border border-surface rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
              Security Posture Score
            </span>
            <ShieldCheck
              className={`w-4 h-4 ${postureScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}
            />
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="text-4xl font-mono font-semibold">{postureScore}</span>
            <span className="font-mono text-xs text-muted">/ 100</span>
          </div>
          <div className="h-2 w-full bg-surface/25 rounded-sm overflow-hidden">
            <div
              className={`h-full transition-all ${
                postureScore >= 80
                  ? 'bg-emerald-500'
                  : postureScore >= 50
                  ? 'bg-amber-400'
                  : 'bg-[#E4002B]'
              }`}
              style={{ width: `${postureScore}%` }}
            />
          </div>
        </div>

        <div className="lg:col-span-2 p-5 bg-surface/10 border border-surface rounded-sm flex flex-col justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {postureChecks.map((check) => (
              <div
                key={check.label}
                className="flex items-center justify-between px-3 py-2 bg-background/50 border border-surface rounded-sm font-mono text-xs"
              >
                <span className="flex items-center gap-2 text-foreground">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      check.passed ? 'bg-emerald-400' : 'bg-[#E4002B]'
                    }`}
                  />
                  {check.label}
                </span>
                <span className="text-[10px] text-muted">+{check.weight}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-surface">
            <p className="font-mono text-[11px] text-muted">
              {scanResult || 'Run 24h brute-force + offensive user-agent containment sweep.'}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleRunScan(false)}
                disabled={scanning}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-surface bg-surface/15 hover:bg-surface/30 rounded-sm font-mono text-[10px] uppercase tracking-wider disabled:opacity-50"
              >
                {scanning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Radar className="w-3.5 h-3.5" />}
                Scan Only
              </button>
              <button
                onClick={() => handleRunScan(true)}
                disabled={scanning}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#E4002B] text-white rounded-sm font-mono text-[10px] uppercase tracking-wider font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <ShieldBan className="w-3.5 h-3.5" /> Scan &amp; Auto-Contain
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 24h Correlated Anomaly Panel */}
      {anomalies.length > 0 && (
        <div className="border border-amber-500/30 bg-amber-500/5 rounded-sm p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-widest text-amber-400 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              {anomalies.length} Correlated 24h Anomal{anomalies.length === 1 ? 'y' : 'ies'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {anomalies.slice(0, 6).map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-3 bg-background/70 border border-surface p-3 rounded-sm text-xs font-mono"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 text-[9px] rounded-sm bg-[#E4002B]/15 text-[#E4002B] uppercase">
                      {a.severity}
                    </span>
                    <span className="text-foreground truncate">{a.indicator}</span>
                  </div>
                  <p className="text-[11px] text-muted truncate mt-1">{a.rule}</p>
                </div>
                <button
                  onClick={() => handleBlockAnomaly(a)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-sm text-[10px] uppercase shrink-0"
                >
                  <ShieldBan className="w-3 h-3" /> Block
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unresolved Security Alerts Banner */}
      {unresolvedAlerts.length > 0 && (
        <div className="border border-red-500/30 bg-red-500/5 rounded-sm p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-red-400 font-mono text-xs uppercase tracking-widest">
            <ShieldAlert className="w-4 h-4" />
            {unresolvedAlerts.length} Unresolved Alert{unresolvedAlerts.length > 1 ? 's' : ''}
          </div>
          <div className="space-y-2">
            {unresolvedAlerts.slice(0, 4).map((a) => (
              <div
                key={a.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-background/60 border border-surface p-3 rounded-sm text-xs font-mono"
              >
                <div>
                  <span className="text-[#E4002B] font-semibold mr-2">[{a.severity}]</span>
                  <span className="text-foreground">{a.message}</span>
                </div>
                <button
                  onClick={() => handleResolveAlert(a.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 rounded-sm text-[10px] uppercase shrink-0"
                >
                  <CheckCircle2 className="w-3 h-3" /> Resolve
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 1: AUTH & SESSIONS */}
      {tab === 'auth' && (
        <div className="space-y-6">
          <div className="border border-surface bg-surface/5 rounded-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-xs uppercase tracking-widest text-foreground">
                Active Admin Sessions ({sessions.length})
              </h2>
              {sessions.length > 0 && (
                <button
                  onClick={handleRevokeAll}
                  className="inline-flex items-center gap-1.5 px-3 py-1 border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-sm font-mono text-[10px] uppercase tracking-wider"
                >
                  <XCircle className="w-3.5 h-3.5" /> Revoke All
                </button>
              )}
            </div>

            {sessions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs whitespace-nowrap">
                  <thead className="text-[10px] uppercase text-muted border-b border-surface">
                    <tr>
                      <th className="py-2 pr-4 font-normal">IP Address</th>
                      <th className="py-2 pr-4 font-normal">Location</th>
                      <th className="py-2 pr-4 font-normal">Client</th>
                      <th className="py-2 pr-4 font-normal">Started</th>
                      <th className="py-2 text-right font-normal">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface">
                    {sessions.map((s) => (
                      <tr key={s.id}>
                        <td className="py-2.5 pr-4 text-foreground">{s.ip_address || 'Unknown'}</td>
                        <td className="py-2.5 pr-4 text-muted">
                          {[s.city, s.country].filter(Boolean).join(', ') || 'Unknown'}
                        </td>
                        <td className="py-2.5 pr-4 text-muted">
                          {s.browser} · {s.os}
                        </td>
                        <td className="py-2.5 pr-4 text-muted">
                          {formatDistanceToNow(new Date(s.started_at), { addSuffix: true })}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            onClick={() => handleRevokeSession(s.session_token)}
                            className="px-2.5 py-1 border border-surface text-red-400 hover:bg-red-500/10 rounded-sm text-[10px] uppercase"
                          >
                            Revoke
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs font-mono text-muted">No active admin sessions recorded.</p>
            )}
          </div>

          <div className="border border-surface bg-surface/5 rounded-sm p-5 space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-widest text-foreground">
              Login History ({logins.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs whitespace-nowrap">
                <thead className="text-[10px] uppercase text-muted border-b border-surface">
                  <tr>
                    <th className="py-2 pr-4 font-normal">Status</th>
                    <th className="py-2 pr-4 font-normal">Account</th>
                    <th className="py-2 pr-4 font-normal">IP</th>
                    <th className="py-2 pr-4 font-normal">Client</th>
                    <th className="py-2 pr-4 font-normal">Reason</th>
                    <th className="py-2 text-right font-normal">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface">
                  {logins.length > 0 ? (
                    logins.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2.5 pr-4">
                          <span
                            className={`px-1.5 py-0.5 text-[9px] rounded-sm uppercase border ${
                              l.status === 'SUCCESS'
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                                : 'border-red-500/30 bg-red-500/10 text-red-400'
                            }`}
                          >
                            {l.status}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 text-foreground">{l.username || 'unknown'}</td>
                        <td className="py-2.5 pr-4 text-muted">{l.ip_address || 'unknown'}</td>
                        <td className="py-2.5 pr-4 text-muted">
                          {l.browser || '?'} / {l.os || '?'}
                        </td>
                        <td className="py-2.5 pr-4 text-muted max-w-[200px] truncate">
                          {l.failure_reason || '—'}
                        </td>
                        <td className="py-2.5 text-right text-muted">
                          {format(new Date(l.created_at), 'MMM d, HH:mm')}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-muted uppercase text-[10px]">
                        No login records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: IP RULES & RATE LIMITS */}
      {tab === 'network' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddRule}
            className="border border-surface bg-surface/5 rounded-sm p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-4 space-y-1">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted">
                IP Address
              </label>
              <input
                type="text"
                required
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                placeholder="203.0.113.42"
                className="w-full bg-background/70 border border-surface rounded-sm px-3 py-2 text-xs font-mono text-foreground outline-none"
              />
            </div>
            <div className="md:col-span-4 space-y-1">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted">
                Reason
              </label>
              <input
                type="text"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                placeholder="Brute force / trusted home IP"
                className="w-full bg-background/70 border border-surface rounded-sm px-3 py-2 text-xs font-mono text-foreground outline-none"
              />
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted">
                Action
              </label>
              <select
                value={ruleAction}
                onChange={(e) => setRuleAction(e.target.value as 'BLOCK' | 'WHITELIST')}
                className="w-full bg-background/70 border border-surface rounded-sm px-3 py-2 text-xs font-mono text-foreground outline-none"
              >
                <option value="BLOCK">Block</option>
                <option value="WHITELIST">Whitelist</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-foreground text-background rounded-sm font-mono text-[11px] uppercase tracking-wider font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" /> Apply
              </button>
            </div>
          </form>

          <div className="border border-surface bg-surface/5 rounded-sm overflow-x-auto">
            <table className="w-full text-left font-mono text-xs whitespace-nowrap">
              <thead className="bg-surface/25 text-[10px] uppercase tracking-widest text-muted border-b border-surface">
                <tr>
                  <th className="px-4 py-3 font-normal">IP Address</th>
                  <th className="px-4 py-3 font-normal">Status</th>
                  <th className="px-4 py-3 font-normal">Attempts</th>
                  <th className="px-4 py-3 font-normal">Reason</th>
                  <th className="px-4 py-3 font-normal text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface">
                {ipRules.length > 0 ? (
                  ipRules.map((r) => (
                    <tr key={r.ip_address} className="hover:bg-surface/15">
                      <td className="px-4 py-3 text-foreground">
                        <Globe className="w-3.5 h-3.5 inline mr-2 text-muted" />
                        {r.ip_address}
                      </td>
                      <td className="px-4 py-3">
                        {r.is_whitelisted ? (
                          <span className="px-1.5 py-0.5 text-[9px] rounded-sm uppercase border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                            Whitelisted
                          </span>
                        ) : r.is_blocked ? (
                          <span className="px-1.5 py-0.5 text-[9px] rounded-sm uppercase border border-red-500/30 bg-red-500/10 text-red-400">
                            Blocked
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 text-[9px] rounded-sm uppercase border border-amber-500/30 bg-amber-500/10 text-amber-400">
                            Rate Limited
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted">{r.attempts || 0}</td>
                      <td className="px-4 py-3 text-muted">{r.reason || '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => removeIpRuleAction(r.ip_address)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-surface text-red-400 hover:bg-red-500/10 rounded-sm text-[10px] uppercase"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-muted uppercase text-[10px]">
                      No IP rules configured.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: AUDIT LOGS */}
      {tab === 'audit' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="flex-1 flex items-center gap-2 px-3.5 py-2 bg-surface/5 border border-surface rounded-sm">
              <Search className="w-4 h-4 text-muted shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter action, actor, IP, resource..."
                className="w-full bg-transparent text-xs font-mono outline-none text-foreground placeholder:text-muted/60"
              />
            </div>
            <button
              onClick={exportAuditCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-surface bg-surface/10 hover:bg-surface/25 rounded-sm font-mono text-[10px] uppercase tracking-wider"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>

          <div className="border border-surface bg-surface/5 rounded-sm overflow-x-auto">
            <table className="w-full text-left font-mono text-xs whitespace-nowrap">
              <thead className="bg-surface/25 text-[10px] uppercase tracking-widest text-muted border-b border-surface">
                <tr>
                  <th className="px-4 py-3 font-normal">Timestamp</th>
                  <th className="px-4 py-3 font-normal">Action</th>
                  <th className="px-4 py-3 font-normal">Actor</th>
                  <th className="px-4 py-3 font-normal">Resource</th>
                  <th className="px-4 py-3 font-normal">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface">
                {filteredLogs.length > 0 ? (
                  filteredLogs.slice(0, 100).map((log) => (
                    <tr key={log.id} className="hover:bg-surface/15">
                      <td className="px-4 py-2.5 text-muted">
                        {format(new Date(log.created_at), 'MMM d, HH:mm:ss')}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={
                            log.action?.includes('FAILED') || log.action?.includes('BLOCK')
                              ? 'text-[#E4002B]'
                              : 'text-foreground'
                          }
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-muted">{log.actor || 'System'}</td>
                      <td className="px-4 py-2.5 text-muted">{log.resource_type}</td>
                      <td className="px-4 py-2.5 text-muted">{log.ip_address || '—'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-muted uppercase text-[10px]">
                      No matching audit logs.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
