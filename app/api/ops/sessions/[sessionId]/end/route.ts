import { NextResponse } from 'next/server';
import { requireOpsApi } from '@/lib/ops-auth';
import { logAdminAction } from '@/lib/security-service';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    const { sessionId } = await params;

    const { error } = await auth.supabaseAdmin
      .from('portfolio_sessions')
      .update({ status: 'EXPIRED', session_end_time: new Date().toISOString() })
      .eq('session_id', sessionId);

    if (error) throw error;

    await logAdminAction({
      adminId: auth.user.id,
      actor: auth.user.email || 'admin',
      action: 'END_VISITOR_SESSION',
      resourceType: 'session',
      resourceId: sessionId,
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
