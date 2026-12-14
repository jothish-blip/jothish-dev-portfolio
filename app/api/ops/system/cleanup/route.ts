import { NextResponse } from 'next/server';
import { requireOpsApi } from '@/lib/ops-auth';
import { logAdminAction } from '@/lib/security-service';

export async function POST(request: Request) {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    let days = 30;
    let target: 'sessions' | 'audit' = 'sessions';
    try {
      const body = await request.json();
      if (typeof body?.days === 'number' && body.days >= 7 && body.days <= 365) {
        days = Math.floor(body.days);
      }
      if (body?.target === 'audit') {
        target = 'audit';
      }
    } catch {
      // Optional body defaults to 30 days on sessions
    }

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const table = target === 'audit' ? 'portfolio_audit_logs' : 'portfolio_sessions';
    const { error, count } = await auth.supabaseAdmin
      .from(table)
      .delete({ count: 'exact' })
      .lt('created_at', cutoff.toISOString());

    if (error) throw error;

    await logAdminAction({
      adminId: auth.user.id,
      actor: auth.user.email || 'admin',
      action: target === 'audit' ? 'CLEANUP_AUDIT_LOGS' : 'CLEANUP_TELEMETRY',
      resourceType: 'system',
      details: { target, days, deletedRows: count ?? 0 },
    });

    return NextResponse.json({
      success: true,
      target,
      deletedRows: count ?? 0,
      deletedSessions: count ?? 0,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Cleanup failed' },
      { status: 500 }
    );
  }
}
