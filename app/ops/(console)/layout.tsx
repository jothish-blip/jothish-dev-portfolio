import { requireOpsPage } from '@/lib/ops-auth';
import OpsShell from '@/components/ops/OpsShell';

export const dynamic = 'force-dynamic';

export default async function OpsConsoleLayout({ children }: { children: React.ReactNode }) {
  const { user, supabaseAdmin, aal } = await requireOpsPage();

  const { count: unreadCount } = await supabaseAdmin
    .from('portfolio_contacts')
    .select('*', { count: 'exact', head: true })
    .is('deleted_at', null)
    .eq('status', 'unread');

  return (
    <OpsShell
      userEmail={user.email || 'Admin'}
      mfaLevel={aal.currentLevel}
      unreadCount={unreadCount || 0}
    >
      {children}
    </OpsShell>
  );
}
