import { NextResponse } from 'next/server';
import { requireOpsApi } from '@/lib/ops-auth';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ visitorId: string }> }
) {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    const { visitorId } = await params;
    const supabase = auth.supabaseAdmin;

    const { data: visitor, error: visitorError } = await supabase
      .from('portfolio_visitors')
      .select('*')
      .eq('visitor_id', visitorId)
      .single();

    if (visitorError || !visitor) {
      return NextResponse.json({ error: 'Visitor not found' }, { status: 404 });
    }

    const [{ data: sessions }, { data: pageViews }, { data: events }, { data: blockedRecord }] =
      await Promise.all([
        supabase
          .from('portfolio_sessions')
          .select('*')
          .eq('visitor_id', visitorId)
          .order('created_at', { ascending: false }),
        supabase
          .from('portfolio_page_views')
          .select('*')
          .eq('visitor_id', visitorId)
          .order('created_at', { ascending: false }),
        supabase
          .from('portfolio_events')
          .select('*')
          .eq('visitor_id', visitorId)
          .order('created_at', { ascending: false }),
        supabase
          .from('portfolio_blocked_visitors')
          .select('id')
          .eq('visitor_id', visitorId)
          .limit(1),
      ]);

    return NextResponse.json({
      visitor,
      sessions: sessions || [],
      pageViews: pageViews || [],
      events: events || [],
      isBlocked: Boolean(blockedRecord && blockedRecord.length > 0),
    });
  } catch (error) {
    console.error('Visitor API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
