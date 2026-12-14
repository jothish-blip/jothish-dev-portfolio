import { createAdminClient, createClient } from '@/utils/supabase/server';
import { evaluateMfaRequirement } from '@/lib/ops-auth';
import { getPortfolioControls } from '@/lib/portfolio-config';
import { getWebhookConfig } from '@/lib/ops-webhook';
import SettingsClient from './SettingsClient';
import pkg from '../../../../package.json';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function OpsSettingsPage() {
  const supabaseUser = await createClient();
  const supabaseAdmin = await createAdminClient();

  const start = Date.now();
  const [{ data: settingsRows }, mfaState, dbPing, storageRes, controls, webhook] =
    await Promise.all([
      supabaseAdmin.from('portfolio_settings').select('key, value'),
      evaluateMfaRequirement(supabaseUser),
      supabaseAdmin.from('portfolio_visitors').select('id', { count: 'exact', head: true }),
      supabaseAdmin.storage.listBuckets(),
      getPortfolioControls(supabaseAdmin),
      getWebhookConfig(supabaseAdmin),
    ]);
  const dbLatency = Date.now() - start;

  const config: Record<string, string> = {
    enforce_mfa: 'strict',
    session_timeout_mins: '30',
    log_retention_days: '90',
  };

  (settingsRows || []).forEach((row) => {
    if (row.key === 'portfolio_controls' || row.key === 'ops_webhook') return;
    const val = typeof row.value === 'string' ? row.value.replace(/"/g, '') : String(row.value ?? '');
    if (row.key) config[row.key] = val;
  });

  let resumeMeta = { sizeKb: 0, updatedAt: '' };
  try {
    const stat = await fs.stat(
      path.join(process.cwd(), 'public', 'Jothish_Gandham_SOC_Analyst_L1_Resume.pdf')
    );
    resumeMeta = {
      sizeKb: Math.round(stat.size / 1024),
      updatedAt: stat.mtime.toISOString(),
    };
  } catch {
    // ignore missing file
  }

  const factors = mfaState.allFactors
    .filter((f) => f.status === 'verified')
    .map((f) => ({
      id: f.id,
      friendlyName: f.friendly_name || 'TOTP Authenticator',
      createdAt: f.created_at,
    }));

  const diagnostics = {
    dbOk: !dbPing.error,
    dbLatencyMs: dbLatency,
    storageOk: !storageRes.error,
    bucketCount: storageRes.data?.length ?? 0,
    nodeVersion: process.version,
    nextVersion: pkg.dependencies.next,
    reactVersion: pkg.dependencies.react,
    environment: process.env.NODE_ENV || 'production',
  };

  return (
    <SettingsClient
      initialConfig={config}
      initialControls={controls}
      initialWebhook={webhook}
      initialResumeMeta={resumeMeta}
      initialFactors={factors}
      currentAal={mfaState.currentLevel}
      diagnostics={diagnostics}
    />
  );
}
