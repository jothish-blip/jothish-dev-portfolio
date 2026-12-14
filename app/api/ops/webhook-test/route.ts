import { NextResponse } from 'next/server';
import { requireOpsApi } from '@/lib/ops-auth';
import { dispatchContactWebhook } from '@/lib/ops-webhook';

export async function POST(request: Request) {
  const auth = await requireOpsApi();
  if (!auth.ok) return auth.response;

  let customUrl: string | undefined;
  try {
    const body = await request.json();
    if (typeof body?.url === 'string' && body.url.trim()) {
      customUrl = body.url.trim();
    }
  } catch {
    // Use saved webhook URL
  }

  const res = await dispatchContactWebhook({
    name: auth.user.email || 'Admin Test',
    email: auth.user.email || 'admin@jothish.com',
    intent: 'work',
    context_info: 'Ops Console 3.0 Test Alert',
    message: 'Test notification from Jothish Ops 3.0 webhook configuration.',
    webhookUrl: customUrl,
  });

  if (!res.sent) {
    return NextResponse.json(
      { success: false, error: res.error || 'Webhook test failed' },
      { status: 400 }
    );
  }

  return NextResponse.json({ success: true, status: res.status });
}
