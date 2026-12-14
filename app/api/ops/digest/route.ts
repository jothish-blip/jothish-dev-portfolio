import { NextResponse } from 'next/server';
import { requireOpsApi } from '@/lib/ops-auth';
import { getWebhookConfig } from '@/lib/ops-webhook';
import { getActiveVisitors, getCount } from '@/lib/session-service';
import { logAdminAction } from '@/lib/security-service';

export async function POST() {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    const webhook = await getWebhookConfig(auth.supabaseAdmin);
    if (!webhook.url) {
      return NextResponse.json(
        { error: 'Configure a webhook URL in /ops/settings before sending a digest.' },
        { status: 400 }
      );
    }

    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const [
      activeVisitors,
      sessions24h,
      unreadLeads,
      resumeDownloads,
      failedLogins24h,
      unresolvedAlerts,
    ] = await Promise.all([
      getActiveVisitors(),
      getCount('portfolio_sessions', {}, { created_at: since24h }),
      getCount('portfolio_contacts', { deleted_at: null, status: 'unread' }),
      getCount('portfolio_events', { event_type: 'RESUME_DOWNLOAD' }),
      getCount('portfolio_audit_logs', { action: 'FAILED_LOGIN' }, { created_at: since24h }),
      getCount('portfolio_security_alerts', { is_resolved: false }),
    ]);

    const parsed = new URL(webhook.url);
    const isDiscord =
      parsed.hostname.includes('discord.com') || parsed.hostname.includes('discordapp.com');

    const digestText = [
      `Active Visitors: ${activeVisitors.count}`,
      `24h Sessions: ${sessions24h}`,
      `Unread Leads: ${unreadLeads}`,
      `Resume Downloads: ${resumeDownloads}`,
      `24h Failed Logins: ${failedLogins24h}`,
      `Unresolved Alerts: ${unresolvedAlerts}`,
    ].join(' | ');

    const payload = isDiscord
      ? {
          content: '📊 **Jothish Ops 5.0 — Daily SOC & Portfolio Digest**',
          embeds: [
            {
              title: 'Ops 5.0 Telemetry & Security Snapshot',
              color: failedLogins24h > 0 || unresolvedAlerts > 0 ? 0xe4002b : 0x10b981,
              fields: [
                { name: 'Active Visitors', value: String(activeVisitors.count), inline: true },
                { name: '24h Sessions', value: String(sessions24h), inline: true },
                { name: 'Unread Leads', value: String(unreadLeads), inline: true },
                { name: 'Resume DLs', value: String(resumeDownloads), inline: true },
                { name: '24h Failed Logins', value: String(failedLogins24h), inline: true },
                { name: 'Open Alerts', value: String(unresolvedAlerts), inline: true },
              ],
              timestamp: new Date().toISOString(),
            },
          ],
        }
      : {
          text: `Jothish Ops 5.0 Digest — ${digestText}`,
          event: 'OPS_DIGEST',
          metrics: {
            activeVisitors: activeVisitors.count,
            sessions24h,
            unreadLeads,
            resumeDownloads,
            failedLogins24h,
            unresolvedAlerts,
          },
        };

    const res = await fetch(webhook.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Webhook returned HTTP ${res.status}` },
        { status: 502 }
      );
    }

    await logAdminAction({
      adminId: auth.user.id,
      actor: auth.user.email || 'admin',
      action: 'OPS_DIGEST_SENT',
      resourceType: 'system',
      details: { sessions24h, unreadLeads, failedLogins24h, unresolvedAlerts },
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Digest failed' },
      { status: 500 }
    );
  }
}
