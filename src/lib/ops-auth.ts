import { createClient, createAdminClient, isSupabaseConfigured } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import type { SupabaseClient, User } from '@supabase/supabase-js';

export type MfaPolicy = 'strict' | 'optional';

export function parseMfaSetting(raw: unknown): MfaPolicy {
  if (raw === false || raw === 'false' || raw === '"false"' || raw === 'optional' || raw === '"optional"') {
    return 'optional';
  }
  if (typeof raw === 'string') {
    const cleaned = raw.replace(/"/g, '').trim().toLowerCase();
    if (cleaned === 'optional' || cleaned === 'false') return 'optional';
  }
  return 'strict';
}

export async function getMfaPolicy(supabase: SupabaseClient): Promise<MfaPolicy> {
  try {
    const { data } = await supabase
      .from('portfolio_settings')
      .select('value')
      .eq('key', 'enforce_mfa')
      .maybeSingle();
    return parseMfaSetting(data?.value);
  } catch {
    return 'strict';
  }
}

export async function evaluateMfaRequirement(supabase: SupabaseClient) {
  const enforceMfa = await getMfaPolicy(supabase);

  const [{ data: aalData, error: aalError }, { data: factorsData, error: factorsError }] = await Promise.all([
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    supabase.auth.mfa.listFactors(),
  ]);

  const allFactors = factorsData?.all ?? [];
  const verifiedFactors = allFactors.filter((f) => f.status === 'verified');
  const currentLevel = aalData?.currentLevel ?? 'aal1';
  const nextLevel = aalData?.nextLevel ?? (verifiedFactors.length > 0 ? 'aal2' : 'aal1');

  let requiresMfa = false;
  if (!aalError && !factorsError) {
    if (verifiedFactors.length > 0) {
      // Enrolled TOTP factor exists -> must always verify to AAL2
      requiresMfa = currentLevel !== 'aal2';
    } else if (enforceMfa === 'strict') {
      // Strict MFA policy -> must enroll and verify first factor
      requiresMfa = true;
    }
  } else if (enforceMfa === 'strict') {
    requiresMfa = currentLevel !== 'aal2';
  }

  return {
    requiresMfa,
    enforceMfa,
    currentLevel,
    nextLevel,
    hasVerifiedFactor: verifiedFactors.length > 0,
    verifiedFactors,
    allFactors,
  };
}

export async function requireOpsPage(): Promise<{
  user: User;
  supabase: SupabaseClient;
  supabaseAdmin: SupabaseClient;
  aal: Awaited<ReturnType<typeof evaluateMfaRequirement>>;
}> {
  if (!isSupabaseConfigured()) {
    redirect('/ops/login');
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/ops/login');
  }

  const aal = await evaluateMfaRequirement(supabase);
  if (aal.requiresMfa) {
    redirect('/ops/login/mfa');
  }

  const supabaseAdmin = await createAdminClient();
  return { user, supabase, supabaseAdmin, aal };
}

type OpsApiAuthResult =
  | { ok: true; user: User; supabase: SupabaseClient; supabaseAdmin: SupabaseClient }
  | { ok: false; response: NextResponse };

export async function requireOpsApi(): Promise<OpsApiAuthResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json({ success: false, error: 'Supabase not configured' }, { status: 503 }),
    };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const aal = await evaluateMfaRequirement(supabase);
  if (aal.requiresMfa) {
    return {
      ok: false,
      response: NextResponse.json({ success: false, error: 'MFA verification required' }, { status: 403 }),
    };
  }

  const supabaseAdmin = await createAdminClient();
  return { ok: true, user, supabase, supabaseAdmin };
}

export async function requireOpsAction() {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured');
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  const aal = await evaluateMfaRequirement(supabase);
  if (aal.requiresMfa) {
    throw new Error('MFA verification required');
  }

  const supabaseAdmin = await createAdminClient();
  return { user, supabase, supabaseAdmin };
}
