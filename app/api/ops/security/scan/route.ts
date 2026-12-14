import { NextResponse } from 'next/server';
import { requireOpsApi } from '@/lib/ops-auth';
import { manageIpRule, logAdminAction } from '@/lib/security-service';
import { blockVisitor } from '@/lib/session-service';

const SCANNER_PATTERNS = [
  'sqlmap',
  'nikto',
  'nmap',
  'masscan',
  'nuclei',
  'gobuster',
  'dirbuster',
  'hydra',
  'wfuzz',
  'zgrab',
];

export async function POST(request: Request) {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    let autoContain = false;
    try {
      const body = await request.json();
      autoContain = Boolean(body?.autoContain);
    } catch {
      // default scan-only
    }

    const supabase = auth.supabaseAdmin;
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const [{ data: logs }, { data: rateLimits }, { data: recentSessions }, { data: blockedRows }] =
      await Promise.all([
        supabase
          .from('portfolio_audit_logs')
          .select('ip_address, action, created_at')
          .eq('action', 'FAILED_LOGIN')
          .gte('created_at', since),
        supabase.from('portfolio_rate_limits').select('ip_address, is_blocked, is_whitelisted'),
        supabase
          .from('portfolio_sessions')
          .select('visitor_id, ip_address, user_agent, created_at')
          .gte('created_at', since)
          .limit(500),
        supabase.from('portfolio_blocked_visitors').select('visitor_id'),
      ]);

    const blockedIpSet = new Set(
      (rateLimits || []).filter((r) => r.is_blocked).map((r) => r.ip_address)
    );
    const whitelistedIpSet = new Set(
      (rateLimits || []).filter((r) => r.is_whitelisted).map((r) => r.ip_address)
    );
    const blockedVisitorSet = new Set((blockedRows || []).map((b) => b.visitor_id));

    const failCounts: Record<string, number> = {};
    (logs || []).forEach((l) => {
      const ip = l.ip_address;
      if (ip && ip !== 'unknown' && ip !== '127.0.0.1' && ip !== 'Local Development') {
        failCounts[ip] = (failCounts[ip] || 0) + 1;
      }
    });

    const bruteForceIps = Object.entries(failCounts)
      .filter(([ip, count]) => count >= 5 && !whitelistedIpSet.has(ip))
      .map(([ip, count]) => ({ ip, count, alreadyBlocked: blockedIpSet.has(ip) }));

    const scannerHits: { visitorId: string; ip: string; ua: string; alreadyBlocked: boolean }[] = [];
    const seenVisitors = new Set<string>();
    (recentSessions || []).forEach((s) => {
      const ua = String(s.user_agent || '').toLowerCase();
      if (!s.visitor_id || seenVisitors.has(s.visitor_id)) return;
      if (SCANNER_PATTERNS.some((sig) => ua.includes(sig))) {
        seenVisitors.add(s.visitor_id);
        scannerHits.push({
          visitorId: s.visitor_id,
          ip: s.ip_address || 'unknown',
          ua: String(s.user_agent || '').slice(0, 80),
          alreadyBlocked: blockedVisitorSet.has(s.visitor_id),
        });
      }
    });

    let containedCount = 0;

    if (autoContain) {
      for (const item of bruteForceIps) {
        if (!item.alreadyBlocked) {
          await manageIpRule(
            item.ip,
            'BLOCK',
            `Auto-contained: ${item.count} failed logins in 24h`
          );
          containedCount += 1;
        }
      }
      for (const hit of scannerHits) {
        if (!hit.alreadyBlocked) {
          await blockVisitor(
            hit.visitorId,
            hit.ip,
            `Auto-contained offensive UA: ${hit.ua}`,
            auth.user.id
          );
          containedCount += 1;
        }
      }
    }

    await logAdminAction({
      adminId: auth.user.id,
      actor: auth.user.email || 'admin',
      action: autoContain ? 'SECURITY_SCAN_CONTAIN' : 'SECURITY_SCAN',
      resourceType: 'security',
      details: {
        bruteForceFound: bruteForceIps.length,
        scannersFound: scannerHits.length,
        containedCount,
      },
    });

    return NextResponse.json({
      scannedAt: new Date().toISOString(),
      bruteForceIps,
      scannerHits,
      containedCount,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Scan failed' },
      { status: 500 }
    );
  }
}
