'use server';

import { revalidatePath } from 'next/cache';
import { requireOpsAction } from '@/lib/ops-auth';
import { logAdminAction } from '@/lib/security-service';
import {
  getTrackedCampaigns,
  setCampaignsCache,
  slugifyCampaign,
  type TrackedCampaign,
} from '@/lib/ops-campaigns';

export async function createCampaignAction(company: string, role: string) {
  const { user, supabaseAdmin } = await requireOpsAction();
  const cleanCompany = company.trim();
  const cleanRole = role.trim();
  if (!cleanCompany) throw new Error('Company name is required');

  const existing = await getTrackedCampaigns(supabaseAdmin);
  const baseSlug = slugifyCampaign(cleanCompany, cleanRole) || `camp-${Date.now()}`;
  const slug = existing.some((c) => c.slug === baseSlug)
    ? `${baseSlug}-${Math.random().toString(36).slice(2, 5)}`
    : baseSlug;

  const nextItem: TrackedCampaign = {
    id: crypto.randomUUID(),
    company: cleanCompany,
    role: cleanRole || 'SOC Role',
    slug,
    createdAt: new Date().toISOString(),
  };

  const updated = [nextItem, ...existing];
  const { error } = await supabaseAdmin.from('portfolio_settings').upsert(
    {
      key: 'ops_campaigns',
      value: JSON.stringify(updated),
      category: 'campaigns',
    },
    { onConflict: 'key' }
  );

  if (error) throw new Error(error.message);

  setCampaignsCache(updated);
  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'CAMPAIGN_LINK_CREATED',
    resourceType: 'campaign',
    resourceId: slug,
    details: { company: cleanCompany, role: cleanRole },
  });

  revalidatePath('/ops');
  return { success: true, campaigns: updated };
}

export async function deleteCampaignAction(id: string) {
  const { user, supabaseAdmin } = await requireOpsAction();
  const existing = await getTrackedCampaigns(supabaseAdmin);
  const updated = existing.filter((c) => c.id !== id);

  const { error } = await supabaseAdmin.from('portfolio_settings').upsert(
    {
      key: 'ops_campaigns',
      value: JSON.stringify(updated),
      category: 'campaigns',
    },
    { onConflict: 'key' }
  );

  if (error) throw new Error(error.message);

  setCampaignsCache(updated);
  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'CAMPAIGN_LINK_DELETED',
    resourceType: 'campaign',
    resourceId: id,
  });

  revalidatePath('/ops');
  return { success: true, campaigns: updated };
}
