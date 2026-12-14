'use server';

import { revalidatePath } from 'next/cache';
import { requireOpsAction } from '@/lib/ops-auth';
import { logAdminAction } from '@/lib/security-service';
import {
  normalizePortfolioControls,
  setPortfolioControlsCache,
  type PortfolioControls,
} from '@/lib/portfolio-config';
import { setWebhookConfigCache, type WebhookConfig } from '@/lib/ops-webhook';

export async function saveOpsSettingsAction(config: Record<string, string>) {
  const { user, supabaseAdmin } = await requireOpsAction();

  const entries = Object.entries(config).map(([key, value]) => ({
    key,
    value: String(value),
    category: key === 'enforce_mfa' ? 'security' : 'retention',
  }));

  for (const row of entries) {
    const { error } = await supabaseAdmin
      .from('portfolio_settings')
      .upsert(row, { onConflict: 'key' });
    if (error) throw new Error(error.message);
  }

  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'UPDATE_SETTINGS',
    resourceType: 'settings',
    details: config,
  });

  revalidatePath('/ops/settings');
  return { success: true };
}

export async function importOpsBackupAction(rawJson: string) {
  const { user, supabaseAdmin } = await requireOpsAction();

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Invalid JSON backup file');
  }

  const securityPolicy = (parsed.securityPolicy || {}) as Record<string, unknown>;
  const policyUpdates: Record<string, string> = {};
  if (securityPolicy.enforce_mfa === 'strict' || securityPolicy.enforce_mfa === 'optional') {
    policyUpdates.enforce_mfa = securityPolicy.enforce_mfa;
  }
  if (securityPolicy.session_timeout_mins) {
    policyUpdates.session_timeout_mins = String(
      Math.min(240, Math.max(5, Number(securityPolicy.session_timeout_mins) || 30))
    );
  }
  if (securityPolicy.log_retention_days) {
    policyUpdates.log_retention_days = String(
      Math.min(365, Math.max(7, Number(securityPolicy.log_retention_days) || 90))
    );
  }

  for (const [key, value] of Object.entries(policyUpdates)) {
    const { error } = await supabaseAdmin.from('portfolio_settings').upsert(
      {
        key,
        value,
        category: key === 'enforce_mfa' ? 'security' : 'retention',
      },
      { onConflict: 'key' }
    );
    if (error) throw new Error(error.message);
  }

  let controlsRestored: PortfolioControls | null = null;
  if (parsed.portfolioControls && typeof parsed.portfolioControls === 'object') {
    controlsRestored = normalizePortfolioControls(parsed.portfolioControls);
    const { error } = await supabaseAdmin.from('portfolio_settings').upsert(
      {
        key: 'portfolio_controls',
        value: JSON.stringify(controlsRestored),
        category: 'portfolio',
      },
      { onConflict: 'key' }
    );
    if (error) throw new Error(error.message);
    setPortfolioControlsCache(controlsRestored);
  }

  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'IMPORT_SETTINGS_BACKUP',
    resourceType: 'settings',
    details: { keysRestored: Object.keys(policyUpdates), hasControls: Boolean(controlsRestored) },
  });

  revalidatePath('/');
  revalidatePath('/ops/settings');
  return {
    success: true,
    policyUpdates,
    controlsRestored,
  };
}

export async function savePortfolioControlsAction(controls: PortfolioControls) {
  const { user, supabaseAdmin } = await requireOpsAction();
  const normalized = normalizePortfolioControls(controls);

  const { error } = await supabaseAdmin.from('portfolio_settings').upsert(
    {
      key: 'portfolio_controls',
      value: JSON.stringify(normalized),
      category: 'portfolio',
    },
    { onConflict: 'key' }
  );

  if (error) throw new Error(error.message);

  setPortfolioControlsCache(normalized);

  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'UPDATE_PORTFOLIO_CONTROLS',
    resourceType: 'portfolio',
    details: normalized,
  });

  revalidatePath('/');
  revalidatePath('/ops/settings');
  return { success: true, controls: normalized };
}

export async function saveWebhookConfigAction(webhook: WebhookConfig) {
  const { user, supabaseAdmin } = await requireOpsAction();
  const cleaned: WebhookConfig = {
    url: webhook.url.trim(),
    workOnly: Boolean(webhook.workOnly),
  };

  if (cleaned.url) {
    const parsed = new URL(cleaned.url);
    if (!['https:', 'http:'].includes(parsed.protocol)) {
      throw new Error('Webhook URL must use http or https');
    }
  }

  const { error } = await supabaseAdmin.from('portfolio_settings').upsert(
    {
      key: 'ops_webhook',
      value: JSON.stringify(cleaned),
      category: 'security',
    },
    { onConflict: 'key' }
  );

  if (error) throw new Error(error.message);

  setWebhookConfigCache(cleaned);

  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'UPDATE_WEBHOOK',
    resourceType: 'settings',
    details: { configured: Boolean(cleaned.url), workOnly: cleaned.workOnly },
  });

  revalidatePath('/ops/settings');
  return { success: true, webhook: cleaned };
}

export async function startSettingsMfaEnrollAction() {
  const { supabase } = await requireOpsAction();

  const { data: factors } = await supabase.auth.mfa.listFactors();
  for (const f of (factors?.all || []).filter((x) => x.status === 'unverified')) {
    await supabase.auth.mfa.unenroll({ factorId: f.id });
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: 'totp',
    issuer: 'Jothish_SOC',
    friendlyName: `Portfolio Admin (${new Date().toISOString().slice(0, 10)})`,
  });

  if (error || !data) {
    return { error: error?.message || 'Failed to enroll factor' };
  }

  return {
    factorId: data.id,
    qrCode: data.totp.qr_code,
    secret: data.totp.secret,
    uri: data.totp.uri,
  };
}

export async function confirmSettingsMfaEnrollAction(factorId: string, rawCode: string) {
  const { user, supabase } = await requireOpsAction();
  const code = rawCode.replace(/\D/g, '');
  if (code.length !== 6) {
    return { error: 'Enter a valid 6-digit verification code.' };
  }

  const challenge = await supabase.auth.mfa.challenge({ factorId });
  if (challenge.error || !challenge.data) {
    return { error: challenge.error?.message || 'Failed to start challenge' };
  }

  const verified = await supabase.auth.mfa.verify({
    factorId,
    challengeId: challenge.data.id,
    code,
  });

  if (verified.error) {
    return { error: 'Invalid or expired 6-digit code.' };
  }

  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'MFA_FACTOR_ENROLLED',
    resourceType: 'auth',
    resourceId: factorId,
  });

  revalidatePath('/ops/settings');
  return { success: true };
}

export async function unenrollMfaFactorAction(factorId: string) {
  const { user, supabase } = await requireOpsAction();
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  if (error) {
    return { error: error.message };
  }

  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'MFA_FACTOR_REMOVED',
    resourceType: 'auth',
    resourceId: factorId,
  });

  revalidatePath('/ops/settings');
  return { success: true };
}
