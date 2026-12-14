import { createAdminClient } from '@/utils/supabase/server';
import InboxClient, { type InboxContact } from './InboxClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function OpsInboxPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id: initialId } = await searchParams;
  const supabase = await createAdminClient();

  const { data: contacts, error } = await supabase
    .from('portfolio_contacts')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error || !contacts) {
    return (
      <div className="p-4 border border-red-500/25 bg-red-500/10 text-red-400 text-xs font-mono rounded-sm">
        Failed to fetch inbox messages: {error?.message || 'Unknown error'}
      </div>
    );
  }

  const { data: submitEvents } = await supabase
    .from('portfolio_events')
    .select('created_at, visitor_id, session_id')
    .eq('event_type', 'CONTACT_SUBMIT');

  const visitorIds = new Set<string>();
  const sessionIds = new Set<string>();
  const contactMap: Record<string, { visitor_id: string; session_id: string }> = {};

  if (submitEvents) {
    contacts.forEach((c) => {
      const contactTime = new Date(c.created_at).getTime();
      const match = submitEvents.find(
        (ev) => Math.abs(new Date(ev.created_at).getTime() - contactTime) <= 15_000
      );
      if (match?.visitor_id && match?.session_id) {
        visitorIds.add(match.visitor_id);
        sessionIds.add(match.session_id);
        contactMap[c.id] = { visitor_id: match.visitor_id, session_id: match.session_id };
      }
    });
  }

  const [{ data: visitors }, { data: sessions }, { data: events }] = await Promise.all([
    visitorIds.size > 0
      ? supabase.from('portfolio_visitors').select('*').in('visitor_id', Array.from(visitorIds))
      : Promise.resolve({ data: [] }),
    sessionIds.size > 0
      ? supabase.from('portfolio_sessions').select('*').in('session_id', Array.from(sessionIds))
      : Promise.resolve({ data: [] }),
    sessionIds.size > 0
      ? supabase
          .from('portfolio_events')
          .select('session_id, event_type, metadata, event_data')
          .in('session_id', Array.from(sessionIds))
      : Promise.resolve({ data: [] }),
  ]);

  const visitorById = Object.fromEntries((visitors || []).map((v) => [v.visitor_id, v]));
  const sessionById = Object.fromEntries((sessions || []).map((s) => [s.session_id, s]));

  const projectsBySession: Record<string, Set<string>> = {};
  const certsBySession: Record<string, Set<string>> = {};
  (events || []).forEach((e) => {
    if (e.event_type === 'PROJECT_OPEN') {
      const name = e.metadata?.project || e.event_data?.project || e.metadata?.name;
      if (name) {
        projectsBySession[e.session_id] ||= new Set();
        projectsBySession[e.session_id].add(name);
      }
    }
    if (e.event_type === 'CERTIFICATE_OPEN' || e.event_type.includes('VERIFY')) {
      const name = e.metadata?.certificate || e.event_data?.certificate || e.metadata?.title;
      if (name) {
        certsBySession[e.session_id] ||= new Set();
        certsBySession[e.session_id].add(name);
      }
    }
  });

  const enriched: InboxContact[] = contacts.map((c) => {
    const link = contactMap[c.id];
    const v = link ? visitorById[link.visitor_id] : null;
    const s = link ? sessionById[link.session_id] : null;

    return {
      ...c,
      visitor: v
        ? {
            visitor_id: v.visitor_id,
            country: v.country || 'Unknown',
            city: v.city || 'Unknown',
            browser: v.browser || 'Unknown',
            os: v.os || 'Unknown',
            device_type: v.device_type || 'Unknown',
            public_ip: v.public_ip || v.ip_address,
            referrer: s?.referrer || v.referrer || 'Direct',
            time_on_site: s?.total_duration || 0,
            projects_viewed: link ? Array.from(projectsBySession[link.session_id] || []) : [],
            certs_viewed: link ? Array.from(certsBySession[link.session_id] || []) : [],
          }
        : undefined,
    };
  });

  return <InboxClient initialContacts={enriched} initialSelectedId={initialId} />;
}
