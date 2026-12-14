import { redirect } from 'next/navigation';
import { createClient, isSupabaseConfigured } from '@/utils/supabase/server';
import { evaluateMfaRequirement } from '@/lib/ops-auth';
import MfaClient from './MfaClient';

export const dynamic = 'force-dynamic';

export default async function OpsMfaPage() {
  if (!isSupabaseConfigured()) {
    redirect('/ops/login');
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/ops/login');
  }

  const aal = await evaluateMfaRequirement(supabase);

  if (!aal.requiresMfa) {
    redirect('/ops');
  }

  if (aal.hasVerifiedFactor) {
    const verifiedFactor = aal.verifiedFactors[0];
    return (
      <MfaClient
        mode="verify"
        email={user.email || ''}
        initialFactorId={verifiedFactor.id}
        factorLabel={verifiedFactor.friendly_name || 'Authenticator App'}
      />
    );
  }

  // Initial setup: clean stale unverified factors once on the server and generate QR
  const unverifiedFactors = aal.allFactors.filter((f) => f.status === 'unverified');
  for (const f of unverifiedFactors) {
    await supabase.auth.mfa.unenroll({ factorId: f.id });
  }

  const { data: enrolled, error } = await supabase.auth.mfa.enroll({
    factorType: 'totp',
    issuer: 'Jothish_SOC',
    friendlyName: `Portfolio Admin (${new Date().toISOString().slice(0, 10)})`,
  });

  return (
    <MfaClient
      mode="enroll"
      email={user.email || ''}
      initialFactorId={enrolled?.id || ''}
      initialQrCode={enrolled?.totp?.qr_code || null}
      initialSecret={enrolled?.totp?.secret || null}
      initialUri={enrolled?.totp?.uri || null}
      initialError={error?.message || null}
    />
  );
}
