import { NextResponse } from 'next/server';
import { requireOpsApi } from '@/lib/ops-auth';
import { logAdminAction } from '@/lib/security-service';

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ visitorId: string }> }
) {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    const { visitorId } = await params;

    const { error } = await auth.supabaseAdmin
      .from('portfolio_visitors')
      .delete()
      .eq('visitor_id', visitorId);

    if (error) throw error;

    await logAdminAction({
      adminId: auth.user.id,
      actor: auth.user.email || 'admin',
      action: 'DELETE_VISITOR_LOGS',
      resourceType: 'visitor',
      resourceId: visitorId,
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
