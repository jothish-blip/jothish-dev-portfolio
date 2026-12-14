'use server';

import { createClient, createAdminClient, isSupabaseConfigured } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import { headers, cookies } from 'next/headers';
import { getClientContext } from '@/utils/server-context';
import { evaluateMfaRequirement } from '@/lib/ops-auth';

async function isHttpsEnv(): Promise<boolean> {
  try {
    const h = await headers();
    const proto = h.get('x-forwarded-proto');
    if (proto) return proto === 'https';
    const host = h.get('host') || '';
    if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) return false;
  } catch {
    // ignore
  }
  return process.env.NODE_ENV === 'production';
}

const safeAuditInsert = async (
  supabaseAdmin: Awaited<ReturnType<typeof createAdminClient>>,
  payload: Record<string, unknown>
) => {
  try {
    const { error } = await supabaseAdmin.from('portfolio_audit_logs').insert(payload);
    if (error) console.warn('[Audit] insert failed:', error.message);
  } catch (error) {
    console.warn('[Audit] insert exception:', error instanceof Error ? error.message : 'unknown');
  }
};

export async function login(formData: FormData) {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase environment variables are not configured.' };
  }

  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Enter both email and passphrase.' };
  }

  const supabase = await createClient();
  const hasServiceKey = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY && !process.env.SUPABASE_SERVICE_ROLE_KEY.includes('placeholder')
  );
  const supabaseAdmin = hasServiceKey ? await createAdminClient() : supabase;
  const context = await getClientContext();
  const secure = await isHttpsEnv();

  const { checkIpAllowed, checkAdminLocked, recordLoginAttempt } = await import('@/lib/security-service');
  const ipCheck = await checkIpAllowed(context.ip);
  if (!ipCheck.allowed) {
    return { error: ipCheck.reason || 'Access denied from this IP address.' };
  }

  const cookieStore = await cookies();
  let deviceId = cookieStore.get('ops_device_id')?.value;
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    cookieStore.set('ops_device_id', deviceId, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      path: '/',
      maxAge: 365 * 24 * 60 * 60,
    });
  }

  const { error, data } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    await recordLoginAttempt({
      email,
      adminId: null,
      status: 'FAILED',
      failureReason: error.message,
      context,
      deviceId,
    });

    await safeAuditInsert(supabaseAdmin, {
      admin_id: null,
      actor: email || 'unknown',
      action: 'FAILED_LOGIN',
      resource_type: 'auth',
      ip_address: context.ip,
      location: context.location,
      browser: context.browser,
      os: context.os,
      details: { ...context, email, error: error.message },
    });

    return { error: 'Invalid credentials.' };
  }

  const adminId = data?.user?.id ?? null;

  if (adminId) {
    const lockCheck = await checkAdminLocked(adminId);
    if (lockCheck.locked) {
      await supabase.auth.signOut();
      return { error: lockCheck.reason || 'This account is locked.' };
    }
  }

  const aal = await evaluateMfaRequirement(supabase);

  if (aal.requiresMfa) {
    await safeAuditInsert(supabaseAdmin, {
      admin_id: adminId,
      actor: email || 'unknown',
      action: 'MFA_REQUIRED',
      resource_type: 'auth',
      ip_address: context.ip,
      location: context.location,
      browser: context.browser,
      os: context.os,
      details: {
        ...context,
        email,
        mode: aal.hasVerifiedFactor ? 'verify' : 'enroll',
      },
    });
    return { requiresMfa: true, email };
  }

  await recordLoginAttempt({
    email,
    adminId,
    status: 'SUCCESS',
    context,
    deviceId,
  });

  await safeAuditInsert(supabaseAdmin, {
    admin_id: adminId,
    actor: email || 'unknown',
    action: 'SUCCESSFUL_LOGIN',
    resource_type: 'auth',
    ip_address: context.ip,
    location: context.location,
    browser: context.browser,
    os: context.os,
    details: { ...context, email, userId: adminId, mfaVerified: false },
  });

  if (adminId) {
    const sessionToken = crypto.randomUUID();
    const { createAdminSession } = await import('@/lib/session-service');
    await createAdminSession({
      admin_id: adminId,
      session_token: sessionToken,
      device_id: deviceId,
      ip_address: context.ip,
      country: context.country,
      city: context.city,
      region: context.region,
      isp: context.isp || 'Unknown ISP',
      browser: context.browser,
      device: context.device,
      os: context.os,
      user_agent: context.userAgent,
      current_page: '/ops',
      expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    });

    cookieStore.set('admin_sid', sessionToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      path: '/',
    });
  }

  return { success: true };
}

export async function logout() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const supabaseAdmin = await createAdminClient();
    const context = await getClientContext();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      await safeAuditInsert(supabaseAdmin, {
        admin_id: user.id,
        actor: user.email || 'unknown',
        action: 'LOGOUT',
        resource_type: 'auth',
        ip_address: context.ip,
        location: context.location,
        browser: context.browser,
        os: context.os,
        details: { ...context, email: user.email, userId: user.id },
      });

      const cookieStore = await cookies();
      const adminSid = cookieStore.get('admin_sid')?.value;
      if (adminSid) {
        const { expireAdmin } = await import('@/lib/session-service');
        await expireAdmin(adminSid, user.id);
      }
    }

    await supabase.auth.signOut();
  }

  const cookieStore = await cookies();
  cookieStore.delete('pf_vid');
  cookieStore.delete('pf_sid');
  cookieStore.delete('admin_sid');

  redirect('/ops/login');
}
