import { NextResponse } from 'next/server';
import { createAdminClient, isSupabaseConfigured } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { findActiveVisitorSession, incrementSessionEventCount } from '@/lib/session-service';

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ success: true, mocked: true });
    }

    const body = await request.json();
    const { type } = body;

    const cookieStore = await cookies();
    const visitorId = body.visitor_id || cookieStore.get('pf_vid')?.value;
    const cookieSessionId = body.session_id || cookieStore.get('pf_sid')?.value;

    if (!visitorId) {
      return NextResponse.json({ success: false, ignored: true, reason: 'No visitor ID' });
    }

    const activeSession = await findActiveVisitorSession(visitorId);
    const sessionId = (activeSession as { session_id?: string } | null)?.session_id || cookieSessionId;

    if (!sessionId) {
      return NextResponse.json({ success: false, ignored: true, reason: 'No session ID yet' });
    }

    const supabase = await createAdminClient();

    if (type === 'page_exit') {
      const { time_spent, scroll_depth, path } = body;

      const { data: pageView } = await supabase
        .from('portfolio_page_views')
        .select('id')
        .eq('session_id', sessionId)
        .eq('path', path)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (pageView?.id) {
        await supabase
          .from('portfolio_page_views')
          .update({ time_spent, scroll_depth })
          .eq('id', pageView.id);
      }

      const { data: allSessions } = await supabase
        .from('portfolio_sessions')
        .select('total_duration')
        .eq('visitor_id', visitorId);

      if (allSessions) {
        const totalDuration = allSessions.reduce((sum, s) => sum + (s.total_duration || 0), 0);
        await supabase
          .from('portfolio_visitors')
          .update({
            total_time_spent: totalDuration,
            last_visit: new Date().toISOString(),
          })
          .eq('visitor_id', visitorId);
      }
    } else if (type === 'custom_event') {
      const { event_type, event_name, event_data } = body;

      await supabase.from('portfolio_events').insert({
        session_id: sessionId,
        visitor_id: visitorId,
        event_type,
        event_name,
        event_data: event_data || {},
      });

      await incrementSessionEventCount(sessionId);
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('[Telemetry Event Error]', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
