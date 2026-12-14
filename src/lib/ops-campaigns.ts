import { createAdminClient, isSupabaseConfigured } from '@/utils/supabase/server';
import type { SupabaseClient } from '@supabase/supabase-js';

export type TrackedCampaign = {
  id: string;
  company: string;
  role: string;
  slug: string;
  createdAt: string;
};

const globalStore = globalThis as typeof globalThis & {
  __opsCampaignsCache?: TrackedCampaign[];
};

export function setCampaignsCache(items: TrackedCampaign[]) {
  globalStore.__opsCampaignsCache = [...items];
}

export function slugifyCampaign(company: string, role?: string): string {
  const raw = [company, role].filter(Boolean).join('-');
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export async function getTrackedCampaigns(
  clientOverride?: SupabaseClient
): Promise<TrackedCampaign[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = clientOverride || (await createAdminClient());
      const { data, error } = await supabase
        .from('portfolio_settings')
        .select('value')
        .eq('key', 'ops_campaigns')
        .maybeSingle();

      if (!error && data?.value) {
        const parsed = typeof data.value === 'string' ? JSON.parse(data.value) : data.value;
        if (Array.isArray(parsed)) {
          globalStore.__opsCampaignsCache = parsed;
          return parsed;
        }
      }
    } catch {
      // fallback cleanly
    }
  }

  return globalStore.__opsCampaignsCache || [];
}
