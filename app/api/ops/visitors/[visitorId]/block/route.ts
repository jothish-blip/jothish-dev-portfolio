import { NextResponse } from 'next/server';
import { blockVisitor, unblockVisitor } from '@/lib/session-service';
import { requireOpsApi } from '@/lib/ops-auth';
import { logAdminAction } from '@/lib/security-service';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ visitorId: string }> }
) {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    const { visitorId } = await params;
    const body = await request.json();
    const action = body?.action === 'unblock' ? 'unblock' : 'block';

    if (action === 'unblock') {
      await unblockVisitor(visitorId);
      await logAdminAction({
        adminId: auth.user.id,
        actor: auth.user.email || 'admin',
        action: 'UNBLOCK_VISITOR',
        resourceType: 'visitor',
        resourceId: visitorId,
      });
      return NextResponse.json({ success: true, action: 'unblocked' });
    }

    const { data: visitor } = await auth.supabaseAdmin
      .from('portfolio_visitors')
      .select('ip_address, public_ip, cookie_id, device_fingerprint')
      .eq('visitor_id', visitorId)
      .single();

    if (visitor) {
      await blockVisitor(
        visitorId,
        visitor.ip_address || visitor.public_ip || '',
        body?.reason || 'Blocked via ops console',
        auth.user.id,
        visitor.cookie_id,
        visitor.device_fingerprint
      );
      await logAdminAction({
        adminId: auth.user.id,
        actor: auth.user.email || 'admin',
        action: 'BLOCK_VISITOR',
        resourceType: 'visitor',
        resourceId: visitorId,
      });
    }

    return NextResponse.json({ success: true, action: 'blocked' });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
