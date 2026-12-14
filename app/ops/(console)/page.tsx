import { createAdminClient } from '@/utils/supabase/server';
import { getActiveVisitors, getCount } from '@/lib/session-service';
import { getTrackedCampaigns } from '@/lib/ops-campaigns';
import OverviewClient from './OverviewClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function OpsOverviewPage() {
  const supabase = await createAdminClient();
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [
    activeVisitorsRes,
    unreadContacts,
    totalContacts,
    sessions7d,
    visitors7d,
    totalVisitors,
    resumeDownloads,
    resumeViews,
    terminalCommands,
    failedLogins24h,
    recentEventsRes,
    recentLogsRes,
    allEventsRes,
    dailySessionsRes,
    visitorsListRes,
    trackedCampaigns,
  ] = await Promise.all([
    getActiveVisitors(),
    getCount('portfolio_contacts', { deleted_at: null, status: 'unread' }),
    getCount('portfolio_contacts', { deleted_at: null }),
    getCount('portfolio_sessions', {}, { created_at: sevenDaysAgo }),
    getCount('portfolio_visitors', {}, { first_visit: sevenDaysAgo }),
    getCount('portfolio_visitors'),
    getCount('portfolio_events', { event_type: 'RESUME_DOWNLOAD' }),
    getCount('portfolio_events', { event_type: 'RESUME_VIEW' }),
    getCount('portfolio_events', { event_type: 'TERMINAL_COMMAND' }),
    getCount('portfolio_audit_logs', { action: 'FAILED_LOGIN' }, { created_at: startOfDay }),
    supabase
      .from('portfolio_events')
      .select('id, event_type, event_name, event_data, metadata, visitor_id, created_at')
      .order('created_at', { ascending: false })
      .limit(25),
    supabase
      .from('portfolio_audit_logs')
      .select('id, action, actor, resource_type, ip_address, created_at')
      .order('created_at', { ascending: false })
      .limit(12),
    supabase
      .from('portfolio_events')
      .select('visitor_id, event_type, event_data, metadata')
      .order('created_at', { ascending: false })
      .limit(2000),
    supabase
      .from('portfolio_sessions')
      .select('created_at, visitor_id, bounced, total_duration, duration')
      .gte('created_at', sevenDaysAgo)
      .order('created_at', { ascending: true }),
    supabase
      .from('portfolio_visitors')
      .select('visitor_id, browser, device_type, country, total_time_spent, utm_source, utm_campaign, referrer')
      .limit(1000),
    getTrackedCampaigns(supabase),
  ]);

  const projectCounts: Record<string, number> = {};
  const certCounts: Record<string, number> = {};
  const terminalCommandCounts: Record<string, number> = {};
  const sectionStats: Record<string, { total: number; count: number }> = {};

  const engagedVisitors = new Set<string>();
  const resumeVisitors = new Set<string>();
  const contactVisitors = new Set<string>();
  const visitorEventScore: Record<string, number> = {};

  (allEventsRes.data || []).forEach((e) => {
    const vid = e.visitor_id;
    const type = e.event_type || '';
    const payload = e.event_data || e.metadata || {};

    if (type === 'PROJECT_OPEN') {
      const p = payload.project || payload.title || 'Unknown';
      projectCounts[p] = (projectCounts[p] || 0) + 1;
      if (vid) {
        engagedVisitors.add(vid);
        visitorEventScore[vid] = (visitorEventScore[vid] || 0) + 1;
      }
    } else if (
      [
        'CERTIFICATE_OPEN',
        'CERTIFICATE_VERIFY',
        'GOOGLE_SPECIALIZATION_OPEN',
        'GOOGLE_COURSE_OPEN',
        'GOOGLE_VERIFY_CLICK',
        'COMPTIA_CERTIFICATE_OPEN',
        'COMPTIA_VERIFY_CLICK',
      ].includes(type)
    ) {
      const c = payload.title || payload.certificate || 'Unknown';
      certCounts[c] = (certCounts[c] || 0) + 1;
      if (vid) {
        engagedVisitors.add(vid);
        visitorEventScore[vid] = (visitorEventScore[vid] || 0) + 1;
      }
    } else if (type === 'TERMINAL_COMMAND') {
      const raw = String(payload.command || '').trim().split(/\s+/)[0];
      if (raw) terminalCommandCounts[raw] = (terminalCommandCounts[raw] || 0) + 1;
      if (vid) {
        engagedVisitors.add(vid);
        visitorEventScore[vid] = (visitorEventScore[vid] || 0) + 1;
      }
    } else if (type === 'RESUME_VIEW' || type === 'RESUME_DOWNLOAD') {
      if (vid) {
        resumeVisitors.add(vid);
        visitorEventScore[vid] = (visitorEventScore[vid] || 0) + (type === 'RESUME_DOWNLOAD' ? 4 : 2);
      }
    } else if (type === 'CONTACT_SUBMIT') {
      if (vid) {
        contactVisitors.add(vid);
        visitorEventScore[vid] = (visitorEventScore[vid] || 0) + 5;
      }
    } else if (type.endsWith('_EXIT') && typeof payload.duration_seconds === 'number') {
      const secName =
        payload.section ||
        (type === 'GOOGLE_SECTION_EXIT'
          ? 'google-certs'
          : type === 'COMPTIA_SECTION_EXIT'
          ? 'comptia'
          : type.replace('_EXIT', '').toLowerCase());
      sectionStats[secName] ||= { total: 0, count: 0 };
      sectionStats[secName].total += Math.min(600, Math.max(0, payload.duration_seconds));
      sectionStats[secName].count += 1;
    }
  });

  const sectionAvgSeconds: Record<string, number> = {};
  Object.entries(sectionStats).forEach(([k, v]) => {
    if (v.count > 0) sectionAvgSeconds[k] = Math.round(v.total / v.count);
  });

  const deviceCounts: Record<string, number> = {};
  const countryCounts: Record<string, number> = {};
  const campaignCounts: Record<string, number> = {};
  const campaignStats: Record<string, { visits: number; resumeDownloads: number; contacts: number }> =
    {};
  let highIntentVisitors = 0;

  (visitorsListRes.data || []).forEach((v) => {
    deviceCounts[v.device_type || 'Desktop'] = (deviceCounts[v.device_type || 'Desktop'] || 0) + 1;
    countryCounts[v.country || 'Local / Unknown'] = (countryCounts[v.country || 'Local / Unknown'] || 0) + 1;

    if (v.utm_campaign) {
      campaignStats[v.utm_campaign] ||= { visits: 0, resumeDownloads: 0, contacts: 0 };
      campaignStats[v.utm_campaign].visits += 1;
      if (resumeVisitors.has(v.visitor_id)) campaignStats[v.utm_campaign].resumeDownloads += 1;
      if (contactVisitors.has(v.visitor_id)) campaignStats[v.utm_campaign].contacts += 1;
    }

    const rawSource =
      v.utm_campaign ||
      v.utm_source ||
      (v.referrer && !String(v.referrer).includes('localhost') ? v.referrer : null);
    if (rawSource) {
      const clean = String(rawSource).replace(/^https?:\/\/(www\.)?/, '').split('/')[0].slice(0, 40);
      if (clean) campaignCounts[clean] = (campaignCounts[clean] || 0) + 1;
    }

    const score = (visitorEventScore[v.visitor_id] || 0) + ((v.total_time_spent || 0) >= 120 ? 2 : 0);
    if (score >= 3) highIntentVisitors += 1;
  });

  const dayBuckets: Record<string, { sessions: number; uniqueVisitors: Set<string> }> = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    dayBuckets[key] = { sessions: 0, uniqueVisitors: new Set() };
  }

  const sessionsList = dailySessionsRes.data || [];
  let totalDuration = 0;
  let bounced = 0;
  sessionsList.forEach((s) => {
    const dayKey = new Date(s.created_at).toISOString().slice(0, 10);
    if (dayKey in dayBuckets) {
      dayBuckets[dayKey].sessions += 1;
      if (s.visitor_id) dayBuckets[dayKey].uniqueVisitors.add(s.visitor_id);
    }
    totalDuration += s.total_duration || s.duration || 0;
    if (s.bounced) bounced += 1;
  });

  const avgDurationSec = sessionsList.length > 0 ? Math.round(totalDuration / sessionsList.length) : 0;
  const bounceRate = sessionsList.length > 0 ? Math.round((bounced / sessionsList.length) * 100) : 0;

  return (
    <OverviewClient
      stats={{
        activeVisitors: activeVisitorsRes.count,
        unreadContacts,
        sessions7d,
        visitors7d,
        highIntentVisitors,
        resumeDownloads,
        resumeViews,
        terminalCommands,
        failedLogins24h,
        avgDurationSec,
        bounceRate,
      }}
      funnel={{
        visitors: totalVisitors,
        engaged: engagedVisitors.size,
        resume: resumeVisitors.size,
        contacts: Math.max(totalContacts, contactVisitors.size),
      }}
      dailyChart={Object.entries(dayBuckets).map(([date, v]) => ({
        date,
        sessions: v.sessions,
        uniqueVisitors: v.uniqueVisitors.size,
      }))}
      projectCounts={projectCounts}
      certCounts={certCounts}
      terminalCommandCounts={terminalCommandCounts}
      sectionAvgSeconds={sectionAvgSeconds}
      campaignCounts={campaignCounts}
      trackedCampaigns={trackedCampaigns}
      campaignStats={campaignStats}
      deviceCounts={deviceCounts}
      countryCounts={countryCounts}
      liveEvents={recentEventsRes.data || []}
      recentLogs={recentLogsRes.data || []}
    />
  );
}
