import { NextResponse } from 'next/server';
import { requireOpsApi } from '@/lib/ops-auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    const { id } = await params;
    const raw = await request.json();

    const allowedStatus = new Set(['unread', 'read', 'replied', 'archived']);
    const allowedPriority = new Set(['low', 'normal', 'high']);
    const updates: Record<string, unknown> = {};

    if (typeof raw?.status === 'string' && allowedStatus.has(raw.status)) {
      updates.status = raw.status;
    }
    if (typeof raw?.priority === 'string' && allowedPriority.has(raw.priority)) {
      updates.priority = raw.priority;
    }
    if (typeof raw?.notes === 'string') {
      updates.notes = raw.notes;
    }
    if (Array.isArray(raw?.tags)) {
      updates.tags = raw.tags.filter((t: unknown): t is string => typeof t === 'string');
    }

    try {
      await auth.supabaseAdmin.from('portfolio_audit_logs').insert({
        actor: auth.user.email ?? 'unknown',
        action: 'UPDATE_CONTACT',
        resource_type: 'contact',
        resource_id: id,
        details: updates,
        ip_address:
          request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
          request.headers.get('x-real-ip') ??
          'unknown',
      });
    } catch {
      // Best-effort audit logging
    }

    const { data, error } = await auth.supabaseAdmin
      .from('portfolio_contacts')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    console.error('[Contact Update Error]', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    const { id } = await params;

    try {
      await auth.supabaseAdmin.from('portfolio_audit_logs').insert({
        actor: auth.user.email ?? 'unknown',
        action: 'DELETE_CONTACT',
        resource_type: 'contact',
        resource_id: id,
        details: { status: 'deleted' },
        ip_address:
          request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
          request.headers.get('x-real-ip') ??
          'unknown',
      });
    } catch {
      // Best-effort audit logging
    }

    const { error } = await auth.supabaseAdmin
      .from('portfolio_contacts')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('[Contact Delete Error]', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
