import { NextResponse } from 'next/server';
import { createAdminClient, isSupabaseConfigured } from '@/utils/supabase/server';
import { v4 as uuidv4 } from 'uuid';
import { cookies, headers } from 'next/headers';
import { findActiveVisitorSession, processVisitorPing } from '@/lib/session-service';
import crypto from 'crypto';

function parseUserAgentDetailed(ua: string) {
  let browser = 'Unknown';
  let browser_version = 'Unknown';
  let os = 'Unknown';
  let os_version = 'Unknown';

  if (ua.includes('Firefox')) {
    browser = 'Firefox';
    browser_version = ua.match(/Firefox\/([\d.]+)/)?.[1] || 'Unknown';
  } else if (ua.includes('Edg')) {
    browser = 'Edge';
    browser_version = ua.match(/Edg\/([\d.]+)/)?.[1] || 'Unknown';
  } else if (ua.includes('Chrome')) {
    browser = 'Chrome';
    browser_version = ua.match(/Chrome\/([\d.]+)/)?.[1] || 'Unknown';
  } else if (ua.includes('Safari') && !ua.includes('Chrome')) {
    browser = 'Safari';
    browser_version = ua.match(/Version\/([\d.]+)/)?.[1] || 'Unknown';
  }

  if (ua.includes('Windows NT 10.0')) {
    os = 'Windows';
    os_version = '10/11';
  } else if (ua.includes('Windows NT 6.3')) {
    os = 'Windows';
    os_version = '8.1';
  } else if (ua.includes('Windows NT 6.2')) {
    os = 'Windows';
    os_version = '8';
  } else if (ua.includes('Windows NT 6.1')) {
    os = 'Windows';
    os_version = '7';
  } else if (ua.includes('Mac OS X')) {
    os = 'macOS';
    os_version = ua.match(/Mac OS X ([\d_]+)/)?.[1]?.replace(/_/g, '.') || 'Unknown';
  } else if (ua.includes('Android')) {
    os = 'Android';
    os_version = ua.match(/Android ([\d.]+)/)?.[1] || 'Unknown';
  } else if (ua.includes('iPhone OS') || ua.includes('iPad; CPU OS')) {
    os = 'iOS';
    os_version = ua.match(/OS ([\d_]+)/)?.[1]?.replace(/_/g, '.') || 'Unknown';
  } else if (ua.includes('Linux')) {
    os = 'Linux';
  }

  return { browser, browser_version, os, os_version };
}

function resolveCookieSecure(hdrs: Headers): boolean {
  const proto = hdrs.get('x-forwarded-proto');
  if (proto) return proto === 'https';
  const host = hdrs.get('host') || '';
  if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) return false;
  return process.env.NODE_ENV === 'production';
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      path,
      title,
      referrer,
      userAgent,
      type,
      eventName,
      eventData,
      screen_width,
      screen_height,
      dpr,
      orientation,
      language,
      timezone,
      theme,
      color_scheme,
      utm_source,
      utm_medium,
      utm_campaign,
    } = body;

    const headersList = await headers();
    const secure = resolveCookieSecure(headersList);
    const ip =
      headersList.get('cf-connecting-ip') ||
      headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      headersList.get('x-real-ip') ||
      '127.0.0.1';
    const isLocal =
      ip === '127.0.0.1' ||
      ip === '::1' ||
      ip.includes('localhost') ||
      process.env.NODE_ENV === 'development';
    const environment = isLocal ? 'Local Development' : 'Production';

    const country = isLocal
      ? null
      : headersList.get('cf-ipcountry') || headersList.get('x-vercel-ip-country');
    const region = isLocal
      ? null
      : headersList.get('cf-ipregion') || headersList.get('x-vercel-ip-country-region');
    const city = isLocal
      ? null
      : headersList.get('cf-ipcity') || headersList.get('x-vercel-ip-city');
    const latitude = isLocal
      ? null
      : headersList.get('cf-iplatitude') || headersList.get('x-vercel-ip-latitude');
    const longitude = isLocal
      ? null
      : headersList.get('cf-iplongitude') || headersList.get('x-vercel-ip-longitude');

    const isp = isLocal ? null : headersList.get('x-vercel-ip-city') ? 'Vercel Edge' : null;
    const asn = isLocal ? null : headersList.get('x-vercel-ip-asn');

    const { browser, browser_version, os, os_version } = parseUserAgentDetailed(userAgent || '');

    const cookieStore = await cookies();
    let visitorId = cookieStore.get('pf_vid')?.value;
    let sessionId = cookieStore.get('pf_sid')?.value;

    const newCookies: { name: string; value: string; options: Record<string, unknown> }[] = [];

    if (!visitorId) {
      visitorId = uuidv4();
      newCookies.push({
        name: 'pf_vid',
        value: visitorId,
        options: {
          maxAge: 60 * 60 * 24 * 365,
          path: '/',
          secure,
          sameSite: 'lax' as const,
          httpOnly: false,
        },
      });
    }

    if (!sessionId) {
      sessionId = uuidv4();
      newCookies.push({
        name: 'pf_sid',
        value: sessionId,
        options: {
          maxAge: 60 * 30,
          path: '/',
          secure,
          sameSite: 'lax' as const,
          httpOnly: false,
        },
      });
    }

    if (!isSupabaseConfigured()) {
      const response = NextResponse.json({
        success: true,
        vid: visitorId,
        sid: sessionId,
        mocked: true,
      });
      newCookies.forEach((c) => response.cookies.set(c.name, c.value, c.options));
      return response;
    }

    const supabase = await createAdminClient();

    const { data: blockedRows } = await supabase
      .from('portfolio_blocked_visitors')
      .select('id')
      .or(`ip_address.eq.${ip},visitor_id.eq.${visitorId}`)
      .limit(1);

    if (blockedRows && blockedRows.length > 0) {
      return NextResponse.json({ success: false, error: 'Access Denied' }, { status: 403 });
    }

    let device_type = 'Desktop';
    if (screen_width) {
      if (screen_width < 768) device_type = 'Mobile';
      else if (screen_width < 1024) device_type = 'Tablet';
    } else if (os === 'iOS' || os === 'Android') {
      device_type = 'Mobile';
    }

    const publicIp = isLocal ? '127.0.0.1' : ip;
    const screen_res = screen_width ? `${screen_width}x${screen_height}` : 'unknown';
    const fingerprintString = `${publicIp}-${browser}-${os}-${screen_res}-${timezone}-${language}`;
    const deviceFingerprint = crypto.createHash('sha256').update(fingerprintString).digest('hex');

    const visitorPayload = {
      browser: browser || 'unknown',
      browser_version,
      device_type,
      os: os || 'unknown',
      os_version,
      public_ip: publicIp,
      ip_address: publicIp,
      environment,
      referrer,
      screen_width,
      screen_height,
      screen_dpr: dpr,
      screen_orientation: orientation,
      timezone,
      language,
      theme,
      color_scheme,
      country,
      region,
      city,
      isp,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      utm_source: utm_source || null,
      utm_medium: utm_medium || null,
      utm_campaign: utm_campaign || null,
      last_visit: new Date().toISOString(),
      cookie_id: visitorId,
      screen_resolution: screen_res,
      device_fingerprint: deviceFingerprint,
      platform: body.platform || null,
      color_depth: body.color_depth || null,
      asn: asn || null,
      manufacturer:
        browser === 'Safari' || os === 'iOS' || os === 'macOS'
          ? 'Apple'
          : browser === 'Chrome' && os === 'Android'
          ? 'Google/Android'
          : os === 'Windows'
          ? 'PC'
          : null,
    };

    const { data: existingVisitor } = await supabase
      .from('portfolio_visitors')
      .select('id, total_visits, total_time_spent')
      .eq('visitor_id', visitorId)
      .maybeSingle();

    if (existingVisitor) {
      const updates: Record<string, unknown> = { ...visitorPayload };
      if (newCookies.some((c) => c.name === 'pf_sid')) {
        updates.total_visits = (existingVisitor.total_visits || 0) + 1;
        updates.returning_visitor = true;
      }

      if (type === 'ping') {
        const { data: sessionRow } = await supabase
          .from('portfolio_sessions')
          .select('last_ping_at')
          .eq('session_id', sessionId)
          .maybeSingle();
        if (sessionRow?.last_ping_at) {
          const dt = Math.floor((Date.now() - new Date(sessionRow.last_ping_at).getTime()) / 1000);
          if (dt > 0 && dt <= 30 * 60) {
            updates.total_time_spent = (existingVisitor.total_time_spent || 0) + dt;
          }
        }
      }

      await supabase.from('portfolio_visitors').update(updates).eq('visitor_id', visitorId);
    } else {
      const generatedName = `VIS-${visitorId.substring(0, 6).toUpperCase()}`;
      const { error: insertError } = await supabase.from('portfolio_visitors').insert({
        visitor_id: visitorId,
        visitor_name: generatedName,
        ...visitorPayload,
        total_visits: 1,
        returning_visitor: false,
      });

      if (insertError?.code === '23505') {
        const { error: updateErr } = await supabase
          .from('portfolio_visitors')
          .update(visitorPayload)
          .eq('visitor_id', visitorId);
        if (updateErr) {
          console.error('[Telemetry] Visitor Conflict Update Error:', updateErr);
        }
      } else if (insertError) {
        console.error('[Telemetry] Visitor Insert Error:', insertError);
      }
    }

    const activeSession = await findActiveVisitorSession(visitorId);

    if (activeSession) {
      const sessionData = activeSession as { session_id: string };
      await processVisitorPing(sessionData.session_id, path || '/', type);
      sessionId = sessionData.session_id;
    } else if (type === 'page_view') {
      const nowIso = new Date().toISOString();
      const sessionRow = {
        session_id: sessionId,
        visitor_id: visitorId,
        cookie_id: visitorId,
        browser,
        browser_version,
        os,
        device_type,
        screen_resolution: screen_res,
        timezone,
        language,
        ip_address: publicIp,
        country,
        region,
        city,
        isp,
        user_agent: userAgent,
        entry_page: path || '/',
        exit_page: path || '/',
        landing_page: path || '/',
        referrer,
        page_view_count: 1,
        utm_source,
        utm_medium,
        utm_campaign,
        status: 'ACTIVE',
        session_start_time: nowIso,
        last_ping_at: nowIso,
      };
      const { error: sessErr } = await supabase.from('portfolio_sessions').insert(sessionRow);
      if (sessErr?.code === '23505') {
        await supabase
          .from('portfolio_sessions')
          .update({
            exit_page: path || '/',
            last_ping_at: nowIso,
            status: 'ACTIVE',
            updated_at: nowIso,
          })
          .eq('session_id', sessionId);
      } else if (sessErr) {
        console.error('[Telemetry] Session Insert Error:', sessErr);
      }
    } else {
      await supabase
        .from('portfolio_sessions')
        .update({
          exit_page: path || '/',
          last_ping_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('session_id', sessionId);
    }

    if (type === 'event' && eventName) {
      await supabase.from('portfolio_events').insert({
        session_id: sessionId,
        visitor_id: visitorId,
        event_type: eventName,
        event_name: eventName,
        event_data: eventData || {},
      });
    } else if (type === 'page_view') {
      await supabase.from('portfolio_page_views').insert({
        session_id: sessionId,
        visitor_id: visitorId,
        path,
        title,
      });
    }

    const response = NextResponse.json({ success: true, vid: visitorId, sid: sessionId });
    newCookies.forEach((c) => response.cookies.set(c.name, c.value, c.options));
    return response;
  } catch (error: unknown) {
    console.error('[Telemetry Error]', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
