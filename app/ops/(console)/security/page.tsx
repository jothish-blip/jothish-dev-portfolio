import { createAdminClient, createClient } from '@/utils/supabase/server';
import { sweepExpiredSessions } from '@/lib/session-service';
import { evaluateMfaRequirement } from '@/lib/ops-auth';
import SecurityClient, { type DetectedAnomaly, type PostureCheck } from './SecurityClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const SCANNER_PATTERNS = [
  'sqlmap',
  'nikto',
  'nmap',
  'masscan',
  'nuclei',
  'gobuster',
  'dirbuster',
  'hydra',
];

export default async function OpsSecurityPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const supabaseUser = await createClient();
  const supabase = await createAdminClient();
  await sweepExpiredSessions();

  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [
    mfaState,
    { data: activeSessions },
    { data: logins },
    { data: ipRules },
    { data: alerts },
    { data: auditLogs },
    { data: recentEvents },
    { data: recentSessions },
  ] = await Promise.all([
    evaluateMfaRequirement(supabaseUser),
    supabase
      .from('portfolio_admin_sessions')
      .select('*')
      .eq('status', 'ACTIVE')
      .order('started_at', { ascending: false }),
    supabase
      .from('portfolio_admin_logins')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100),
    supabase
      .from('portfolio_rate_limits')
      .select('*')
      .order('updated_at', { ascending: false }),
    supabase
      .from('portfolio_security_alerts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('portfolio_audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200),
    supabase
      .from('portfolio_events')
      .select('visitor_id, event_type, created_at')
      .gte('created_at', twentyFourHoursAgo)
      .limit(2000),
    supabase
      .from('portfolio_sessions')
      .select('visitor_id, ip_address, user_agent, created_at')
      .gte('created_at', twentyFourHoursAgo)
      .limit(400),
  ]);

  const blockedIpSet = new Set(
    (ipRules || []).filter((r) => r.is_blocked).map((r) => r.ip_address)
  );
  const anomalies: DetectedAnomaly[] = [];

  // 1. Auth brute-force correlation (last 24h)
  const failedByIp: Record<string, { count: number; lastSeen: string }> = {};
  (auditLogs || [])
    .filter((l) => l.action === 'FAILED_LOGIN' && l.created_at >= twentyFourHoursAgo)
    .forEach((l) => {
      const ip = l.ip_address || l.details?.ip || 'unknown';
      failedByIp[ip] ||= { count: 0, lastSeen: l.created_at };
      failedByIp[ip].count += 1;
      if (l.created_at > failedByIp[ip].lastSeen) failedByIp[ip].lastSeen = l.created_at;
    });

  let unblockedBruteIps = 0;
  Object.entries(failedByIp).forEach(([ip, info]) => {
    if (info.count >= 2 && ip !== 'unknown') {
      if (info.count >= 5 && !blockedIpSet.has(ip)) unblockedBruteIps += 1;
      anomalies.push({
        id: `auth-${ip}`,
        kind: 'IP',
        indicator: ip,
        severity: info.count >= 5 ? 'HIGH' : 'MEDIUM',
        rule: `${info.count} failed /ops login attempts in 24h`,
        count: info.count,
        lastSeen: info.lastSeen,
      });
    }
  });

  // 2. Offensive scanner user-agent detection
  const seenScanners = new Set<string>();
  (recentSessions || []).forEach((s) => {
    const ua = String(s.user_agent || '').toLowerCase();
    if (s.visitor_id && !seenScanners.has(s.visitor_id) && SCANNER_PATTERNS.some((p) => ua.includes(p))) {
      seenScanners.add(s.visitor_id);
      anomalies.push({
        id: `scan-${s.visitor_id}`,
        kind: 'VISITOR',
        indicator: s.visitor_id,
        severity: 'CRITICAL',
        rule: `Offensive tool UA: ${String(s.user_agent || '').slice(0, 60)}`,
        count: 1,
        lastSeen: s.created_at,
      });
    }
  });

  // 3. Visitor behavior anomaly correlation
  const eventsByVisitor: Record<
    string,
    { total: number; terminal: number; contacts: number; lastSeen: string }
  > = {};
  (recentEvents || []).forEach((ev) => {
    if (!ev.visitor_id) return;
    eventsByVisitor[ev.visitor_id] ||= {
      total: 0,
      terminal: 0,
      contacts: 0,
      lastSeen: ev.created_at,
    };
    const row = eventsByVisitor[ev.visitor_id];
    row.total += 1;
    if (ev.event_type === 'TERMINAL_COMMAND') row.terminal += 1;
    if (ev.event_type === 'CONTACT_SUBMIT') row.contacts += 1;
    if (ev.created_at > row.lastSeen) row.lastSeen = ev.created_at;
  });

  Object.entries(eventsByVisitor).forEach(([vid, info]) => {
    const reasons: string[] = [];
    let sev: DetectedAnomaly['severity'] = 'LOW';
    if (info.contacts > 2) {
      reasons.push(`${info.contacts} contact submits`);
      sev = 'HIGH';
    }
    if (info.terminal > 50) {
      reasons.push(`${info.terminal} terminal cmds`);
      if (sev === 'LOW') sev = 'MEDIUM';
    }
    if (info.total > 150) {
      reasons.push(`${info.total} events/24h`);
      if (sev === 'LOW') sev = 'MEDIUM';
    }
    if (reasons.length > 0) {
      anomalies.push({
        id: `vis-${vid}`,
        kind: 'VISITOR',
        indicator: vid,
        severity: sev,
        rule: reasons.join(' · '),
        count: info.total,
        lastSeen: info.lastSeen,
      });
    }
  });

  anomalies.sort((a, b) => b.count - a.count);

  const unresolvedHigh = (alerts || []).filter(
    (a) => !a.is_resolved && (a.severity === 'HIGH' || a.severity === 'CRITICAL')
  ).length;

  const postureChecks: PostureCheck[] = [
    { label: 'Verified TOTP MFA Enrolled', passed: mfaState.hasVerifiedFactor, weight: 30 },
    { label: 'Strict MFA Policy Enforced', passed: mfaState.enforceMfa === 'strict', weight: 20 },
    { label: 'Zero Unresolved High/Critical Alerts', passed: unresolvedHigh === 0, weight: 25 },
    { label: 'Zero Unblocked Brute-Force IPs', passed: unblockedBruteIps === 0, weight: 25 },
  ];
  const postureScore = postureChecks.reduce((acc, c) => acc + (c.passed ? c.weight : 0), 0);

  const initialTab = tab === 'network' ? 'network' : tab === 'audit' ? 'audit' : 'auth';

  return (
    <SecurityClient
      initialTab={initialTab}
      activeSessions={activeSessions || []}
      logins={logins || []}
      ipRules={ipRules || []}
      alerts={alerts || []}
      auditLogs={auditLogs || []}
      anomalies={anomalies}
      postureScore={postureScore}
      postureChecks={postureChecks}
    />
  );
}
