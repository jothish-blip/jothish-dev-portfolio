import { createAdminClient } from '@/utils/supabase/server';
import VisitorsClient from './VisitorsClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function OpsVisitorsPage({
  searchParams,
}: {
  searchParams: Promise<{ visitor?: string; tab?: string; filter?: string }>;
}) {
  const { visitor: initialVisitorId, tab, filter } = await searchParams;
  const supabase = await createAdminClient();

  const [{ data: visitors }, { data: sessions }, { data: blocked }, { data: recentEvents }] =
    await Promise.all([
      supabase
        .from('portfolio_visitors')
        .select('*')
        .order('last_visit', { ascending: false })
        .limit(150),
      supabase
        .from('portfolio_sessions')
        .select('*, portfolio_visitors(visitor_name, public_ip, browser, os, city, country)')
        .order('created_at', { ascending: false })
        .limit(100),
      supabase
        .from('portfolio_blocked_visitors')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('portfolio_events')
        .select('visitor_id, event_type')
        .in('event_type', [
          'RESUME_DOWNLOAD',
          'RESUME_VIEW',
          'CONTACT_SUBMIT',
          'PROJECT_OPEN',
          'CERTIFICATE_OPEN',
          'CERTIFICATE_VERIFY',
          'TERMINAL_COMMAND',
        ])
        .limit(2000),
    ]);

  const signalsByVisitor: Record<string, { score: number; signals: Set<string> }> = {};
  (recentEvents || []).forEach((ev) => {
    if (!ev.visitor_id) return;
    signalsByVisitor[ev.visitor_id] ||= { score: 0, signals: new Set() };
    const entry = signalsByVisitor[ev.visitor_id];
    if (ev.event_type === 'RESUME_DOWNLOAD') {
      entry.score += 4;
      entry.signals.add('Resume DL');
    } else if (ev.event_type === 'CONTACT_SUBMIT') {
      entry.score += 5;
      entry.signals.add('Contacted');
    } else if (ev.event_type === 'PROJECT_OPEN') {
      entry.score += 1;
      entry.signals.add('Projects');
    } else if (ev.event_type === 'TERMINAL_COMMAND') {
      entry.score += 1;
      entry.signals.add('Terminal');
    } else if (ev.event_type === 'RESUME_VIEW') {
      entry.score += 2;
      entry.signals.add('Resume');
    } else if (ev.event_type.startsWith('CERTIFICATE_')) {
      entry.score += 1;
      entry.signals.add('Certs');
    }
  });

  const enrichedVisitors = (visitors || []).map((v) => {
    const sig = signalsByVisitor[v.visitor_id];
    const timeBonus = (v.total_time_spent || 0) >= 120 ? 2 : 0;
    const score = (sig?.score || 0) + timeBonus;
    const signals = Array.from(sig?.signals || []);
    if (timeBonus > 0) signals.push('2m+ Dwell');
    return {
      ...v,
      _intentScore: score,
      _highIntent: score >= 3,
      _signals: signals,
    };
  });

  const initialTab =
    tab === 'sessions' ? 'sessions' : tab === 'blocked' ? 'blocked' : 'visitors';
  const initialFilter =
    filter === 'high-intent' ? 'high-intent' : filter === 'campaign' ? 'campaign' : 'all';

  return (
    <VisitorsClient
      initialVisitors={enrichedVisitors}
      initialSessions={sessions || []}
      initialBlocked={blocked || []}
      initialVisitorId={initialVisitorId || null}
      initialTab={initialTab}
      initialVisitorFilter={initialFilter}
    />
  );
}
