import { NextResponse } from 'next/server';
import { getActiveVisitors, getActiveAdmins, getCount } from '@/lib/session-service';
import { requireOpsApi } from '@/lib/ops-auth';

export async function GET() {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    const supabase = auth.supabaseAdmin;
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const [
      activeVisitors,
      activeAdminSessionsRes,
      sessionsToday,
      visitorsThisWeek,
      totalVisitors,
      terminalUsage,
      failedLogins,
      unreadCount,
      contactsCount,
      resumeDownloads,
      resumeViews,
    ] = await Promise.all([
      getActiveVisitors(),
      getActiveAdmins(),
      getCount('portfolio_sessions', {}, { created_at: startOfDay }),
      getCount('portfolio_visitors', {}, { first_visit: weekStart }),
      getCount('portfolio_visitors'),
      getCount('portfolio_events', { event_type: 'TERMINAL_COMMAND' }),
      getCount('portfolio_audit_logs', { action: 'FAILED_LOGIN' }, { created_at: startOfDay }),
      getCount('portfolio_contacts', { deleted_at: null, status: 'unread' }),
      getCount('portfolio_contacts', { deleted_at: null }),
      getCount('portfolio_events', { event_type: 'RESUME_DOWNLOAD' }),
      getCount('portfolio_events', { event_type: 'RESUME_VIEW' }),
    ]);

    const [
      allSessionsRes,
      recentLogsRes,
      liveEventsRes,
      allEventsRes,
      visitorsRes,
    ] = await Promise.all([
      supabase
        .from('portfolio_sessions')
        .select('bounced, total_duration, duration, utm_campaign, utm_source, referrer')
        .order('created_at', { ascending: false })
        .limit(500),
      supabase
        .from('portfolio_audit_logs')
        .select('id, action, actor, resource_type, ip_address, created_at')
        .order('created_at', { ascending: false })
        .limit(12),
      supabase
        .from('portfolio_events')
        .select('id, event_type, event_name, event_data, metadata, visitor_id, created_at')
        .order('created_at', { ascending: false })
        .limit(25),
      supabase
        .from('portfolio_events')
        .select('visitor_id, event_type, event_data, metadata')
        .order('created_at', { ascending: false })
        .limit(2000),
      supabase
        .from('portfolio_visitors')
        .select('visitor_id, browser, device_type, country, total_time_spent, utm_source, utm_campaign, referrer')
        .limit(1000),
    ]);

    const allSessions = allSessionsRes.data || [];
    let bounceRate = 0;
    let avgSessionTime = 0;
    if (allSessions.length > 0) {
      const bounces = allSessions.filter((s) => s.bounced).length;
      bounceRate = Math.round((bounces / allSessions.length) * 100);
      const totalDuration = allSessions.reduce(
        (acc, s) => acc + (s.total_duration || s.duration || 0),
        0
      );
      avgSessionTime = Math.round(totalDuration / allSessions.length);
    }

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
        const c = payload.certificate || payload.title || 'Unknown';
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

    const browserCounts: Record<string, number> = {};
    const deviceCounts: Record<string, number> = {};
    const countryCounts: Record<string, number> = {};
    const campaignCounts: Record<string, number> = {};
    const campaignStats: Record<string, { visits: number; resumeDownloads: number; contacts: number }> =
      {};
    let highIntentVisitors = 0;

    (visitorsRes.data || []).forEach((v) => {
      browserCounts[v.browser || 'Unknown'] = (browserCounts[v.browser || 'Unknown'] || 0) + 1;
      deviceCounts[v.device_type || 'Desktop'] = (deviceCounts[v.device_type || 'Desktop'] || 0) + 1;
      countryCounts[v.country || 'Local / Unknown'] = (countryCounts[v.country || 'Local / Unknown'] || 0) + 1;

      if (v.utm_campaign) {
        campaignStats[v.utm_campaign] ||= { visits: 0, resumeDownloads: 0, contacts: 0 };
        campaignStats[v.utm_campaign].visits += 1;
        if (resumeVisitors.has(v.visitor_id)) campaignStats[v.utm_campaign].resumeDownloads += 1;
        if (contactVisitors.has(v.visitor_id)) campaignStats[v.utm_campaign].contacts += 1;
      }

      const label =
        v.utm_campaign ||
        v.utm_source ||
        (v.referrer && !v.referrer.includes('localhost') ? v.referrer : null);
      if (label) {
        const clean = String(label).replace(/^https?:\/\/(www\.)?/, '').split('/')[0].slice(0, 40);
        if (clean) campaignCounts[clean] = (campaignCounts[clean] || 0) + 1;
      }

      const score = (visitorEventScore[v.visitor_id] || 0) + ((v.total_time_spent || 0) >= 120 ? 2 : 0);
      if (score >= 3) highIntentVisitors += 1;
    });

    return NextResponse.json({
      activeAdminSessions: activeAdminSessionsRes.count,
      activeVisitors: activeVisitors.count,
      sessionsToday,
      visitorsThisWeek,
      totalVisitors,
      highIntentVisitors,
      terminalUsage,
      bounceRate,
      avgSessionTime,
      failedLogins,
      unreadCount,
      contactsCount,
      resumeDownloads,
      resumeViews,
      funnel: {
        visitors: totalVisitors,
        engaged: engagedVisitors.size,
        resume: resumeVisitors.size,
        contacts: Math.max(contactsCount, contactVisitors.size),
      },
      recentLogs: recentLogsRes.data || [],
      liveEvents: liveEventsRes.data || [],
      projectCounts,
      certCounts,
      terminalCommandCounts,
      sectionAvgSeconds,
      campaignCounts,
      campaignStats,
      browserCounts,
      deviceCounts,
      countryCounts,
    });
  } catch (error) {
    console.error('[Metrics API] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
