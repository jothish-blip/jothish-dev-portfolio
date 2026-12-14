import { NextResponse } from 'next/server';
import { updateAdminHeartbeat, expireAdmin, verifyAdminSession } from '@/lib/session-service';
import { requireOpsApi } from '@/lib/ops-auth';

export async function POST() {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    const cookieStore = await import('next/headers').then((m) => m.cookies());
    const adminSid = cookieStore.get('admin_sid')?.value;

    if (adminSid) {
      const sessionData = await verifyAdminSession(adminSid, auth.user.id);

      if (
        sessionData &&
        (sessionData.is_revoked ||
          sessionData.status !== 'ACTIVE' ||
          new Date(sessionData.expires_at) < new Date())
      ) {
        if (sessionData.status === 'ACTIVE') {
          await expireAdmin(sessionData.session_token, auth.user.id);
        }
        return NextResponse.json({ error: 'Session expired' }, { status: 401 });
      }

      if (sessionData) {
        await updateAdminHeartbeat(adminSid, auth.user.id);
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
