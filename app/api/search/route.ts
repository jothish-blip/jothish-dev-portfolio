import { NextResponse } from 'next/server';
import { requireOpsApi } from '@/lib/ops-auth';

export async function GET(request: Request) {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.trim();

    if (!query || query.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const supabaseAdmin = auth.supabaseAdmin;
    const ilikeQuery = `%${query}%`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const results: any[] = [];

    const [{ data: contacts }, { data: visitors }, { data: events }, { data: logs }, { data: rateLimits }] =
      await Promise.all([
        supabaseAdmin
          .from('portfolio_contacts')
          .select('id, name, email, message, created_at')
          .is('deleted_at', null)
          .or(`name.ilike.${ilikeQuery},email.ilike.${ilikeQuery},message.ilike.${ilikeQuery}`)
          .limit(5),
        supabaseAdmin
          .from('portfolio_visitors')
          .select('visitor_id, city, country, browser, os, public_ip, last_visit')
          .or(
            `visitor_id.ilike.${ilikeQuery},city.ilike.${ilikeQuery},country.ilike.${ilikeQuery},browser.ilike.${ilikeQuery},public_ip.ilike.${ilikeQuery}`
          )
          .limit(5),
        supabaseAdmin
          .from('portfolio_events')
          .select('id, event_type, event_name, created_at')
          .or(`event_name.ilike.${ilikeQuery},event_type.ilike.${ilikeQuery}`)
          .limit(5),
        supabaseAdmin
          .from('portfolio_audit_logs')
          .select('id, action, actor, resource_type, created_at')
          .or(`actor.ilike.${ilikeQuery},action.ilike.${ilikeQuery},resource_type.ilike.${ilikeQuery}`)
          .limit(5),
        supabaseAdmin
          .from('portfolio_rate_limits')
          .select('ip_address, reason, updated_at')
          .or(`ip_address.ilike.${ilikeQuery},reason.ilike.${ilikeQuery}`)
          .limit(5),
      ]);

    if (contacts) {
      contacts.forEach((c) => {
        results.push({
          id: c.id,
          type: 'contact',
          title: c.name,
          subtitle: c.email,
          metadata: c.message?.slice(0, 60) || 'Message',
          href: `/ops/inbox?id=${encodeURIComponent(c.id)}`,
          timestamp: c.created_at,
        });
      });
    }

    if (visitors) {
      visitors.forEach((v) => {
        results.push({
          id: v.visitor_id,
          type: 'visitor',
          title: v.public_ip || v.visitor_id.substring(0, 8),
          subtitle: [v.city, v.country].filter(Boolean).join(', ') || 'Unknown location',
          metadata: `${v.browser || 'Unknown'} · ${v.os || 'Unknown'}`,
          href: `/ops/visitors?visitor=${encodeURIComponent(v.visitor_id)}`,
          timestamp: v.last_visit,
        });
      });
    }

    if (events) {
      events.forEach((e) => {
        results.push({
          id: e.id,
          type: 'event',
          title: e.event_name || e.event_type,
          subtitle: e.event_type,
          metadata: 'Portfolio Event',
          href: '/ops/security?tab=audit',
          timestamp: e.created_at,
        });
      });
    }

    if (logs) {
      logs.forEach((l) => {
        results.push({
          id: l.id,
          type: 'audit',
          title: l.action,
          subtitle: l.actor || 'System',
          metadata: l.resource_type,
          href: '/ops/security?tab=audit',
          timestamp: l.created_at,
        });
      });
    }

    if (rateLimits) {
      rateLimits.forEach((r) => {
        results.push({
          id: r.ip_address,
          type: 'audit',
          title: r.ip_address,
          subtitle: r.reason || 'IP Rule',
          metadata: 'Rate Limit',
          href: '/ops/security?tab=network',
          timestamp: r.updated_at,
        });
      });
    }

    results.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return NextResponse.json({ results });
  } catch (error: unknown) {
    console.error('[Search API Error]', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
