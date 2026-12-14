'use server';

import { createClient, createAdminClient, isSupabaseConfigured } from '@/utils/supabase/server';
import { cookies, headers } from 'next/headers';
import { getClientContext } from '@/utils/server-context';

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

export async function resetAndEnrollMfa() {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase is not configured.' };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Session expired. Please sign in again.' };

  const { data: factors } = await supabase.auth.mfa.listFactors();
  const unverifiedFactors = (factors?.all || []).filter((f) => f.status === 'unverified');

  for (const f of unverifiedFactors) {
    await supabase.auth.mfa.unenroll({ factorId: f.id });
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: 'totp',
    issuer: 'Jothish_SOC',
    friendlyName: `Portfolio Admin (${new Date().toISOString().slice(0, 10)})`,
  });

  if (error || !data) {
    return { error: error?.message || 'Unable to create authenticator enrollment.' };
  }

  return {
    factorId: data.id,
    qrCode: data.totp.qr_code,
    secret: data.totp.secret,
    uri: data.totp.uri,
  };
}

export async function verifyMfa(formData: FormData) {
  if (!isSupabaseConfigured()) {
    return { error: 'Supabase is not configured.' };
  }

  const supabase = await createClient();
  const hasServiceKey = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY && !process.env.SUPABASE_SERVICE_ROLE_KEY.includes('placeholder')
  );
  const supabaseAdmin = hasServiceKey ? await createAdminClient() : supabase;
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Session expired. Please sign in again.' };
  }

  const rawCode = String(formData.get('code') ?? '');
  const code = rawCode.replace(/\D/g, '');
  if (code.length !== 6) {
    return { error: 'Enter the 6-digit code from your authenticator app.' };
  }

  const requestedFactorId = String(formData.get('factorId') ?? '').trim();
  const mode = String(formData.get('mode') ?? 'verify');

  const { data: factorsData } = await supabase.auth.mfa.listFactors();
  const allFactors = factorsData?.all ?? [];

  let targetFactorId = requestedFactorId;
  if (!targetFactorId || !allFactors.some((f) => f.id === targetFactorId)) {
    const verifiedFactor = allFactors.find((f) => f.status === 'verified');
    const unverifiedFactor = allFactors.find((f) => f.status === 'unverified');
    targetFactorId =
      mode === 'enroll'
        ? unverifiedFactor?.id || verifiedFactor?.id || ''
        : verifiedFactor?.id || unverifiedFactor?.id || '';
  }

  if (!targetFactorId) {
    return { error: 'No active MFA factor found. Generate a new QR code or sign in again.' };
  }

  const challenge = await supabase.auth.mfa.challenge({ factorId: targetFactorId });
  if (challenge.error || !challenge.data) {
    return { error: challenge.error?.message || 'Failed to initiate MFA challenge.' };
  }

  const verification = await supabase.auth.mfa.verify({
    factorId: targetFactorId,
    challengeId: challenge.data.id,
    code,
  });

  const context = await getClientContext();
  const cookieStore = await cookies();
  const secure = await isHttpsEnv();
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

  if (verification.error) {
    const { recordLoginAttempt } = await import('@/lib/security-service');
    await recordLoginAttempt({
      email: user.email || 'unknown',
      adminId: user.id,
      status: 'FAILED',
      failureReason: verification.error.message,
      context,
      deviceId,
    });

    await safeAuditInsert(supabaseAdmin, {
      admin_id: user.id,
      actor: user.email || 'unknown',
      action: 'FAILED_LOGIN',
      resource_type: 'auth',
      ip_address: context.ip,
      location: context.location,
      browser: context.browser,
      os: context.os,
      details: { ...context, email: user.email, error: verification.error.message, reason: 'Incorrect MFA code' },
    });

    return { error: 'Invalid or expired authenticator code. Check your device clock and try again.' };
  }

  const sessionToken = crypto.randomUUID();
  const { createAdminSession } = await import('@/lib/session-service');
  await createAdminSession({
    admin_id: user.id,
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

  const { recordLoginAttempt } = await import('@/lib/security-service');
  await recordLoginAttempt({
    email: user.email || 'unknown',
    adminId: user.id,
    status: 'SUCCESS',
    context,
    deviceId,
  });

  await safeAuditInsert(supabaseAdmin, {
    admin_id: user.id,
    actor: user.email || 'unknown',
    action: 'SUCCESSFUL_LOGIN',
    resource_type: 'auth',
    ip_address: context.ip,
    location: context.location,
    browser: context.browser,
    os: context.os,
    details: { ...context, email: user.email, userId: user.id, mfaVerified: true },
  });

  cookieStore.set('admin_sid', sessionToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
  });

  return { success: true };
}
