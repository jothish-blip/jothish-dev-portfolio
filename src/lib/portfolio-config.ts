import { createAdminClient, isSupabaseConfigured } from '@/utils/supabase/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  DEFAULT_PORTFOLIO_CONTROLS,
  type PortfolioControls,
} from '@/lib/portfolio-config-types';

export type { PortfolioControls };
export { DEFAULT_PORTFOLIO_CONTROLS };

const globalStore = globalThis as typeof globalThis & {
  __portfolioControlsCache?: PortfolioControls;
};

export function setPortfolioControlsCache(next: PortfolioControls) {
  globalStore.__portfolioControlsCache = { ...next };
}

export function normalizePortfolioControls(raw: unknown): PortfolioControls {
  let obj: Record<string, unknown> = {};
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') obj = parsed as Record<string, unknown>;
    } catch {
      // ignore invalid JSON
    }
  } else if (raw && typeof raw === 'object') {
    obj = raw as Record<string, unknown>;
  }

  return {
    show_independent_projects:
      typeof obj.show_independent_projects === 'boolean'
        ? obj.show_independent_projects
        : DEFAULT_PORTFOLIO_CONTROLS.show_independent_projects,
    show_terminal:
      typeof obj.show_terminal === 'boolean'
        ? obj.show_terminal
        : DEFAULT_PORTFOLIO_CONTROLS.show_terminal,
    contact_open:
      typeof obj.contact_open === 'boolean'
        ? obj.contact_open
        : DEFAULT_PORTFOLIO_CONTROLS.contact_open,
    availability_text:
      typeof obj.availability_text === 'string' && obj.availability_text.trim().length > 0
        ? obj.availability_text.trim()
        : DEFAULT_PORTFOLIO_CONTROLS.availability_text,
    announcement_banner:
      typeof obj.announcement_banner === 'string' ? obj.announcement_banner.trim() : '',
  };
}

export async function getPortfolioControls(
  clientOverride?: SupabaseClient
): Promise<PortfolioControls> {
  if (!isSupabaseConfigured()) {
    return globalStore.__portfolioControlsCache || DEFAULT_PORTFOLIO_CONTROLS;
  }

  try {
    const supabase = clientOverride || (await createAdminClient());
    const { data, error } = await supabase
      .from('portfolio_settings')
      .select('value')
      .eq('key', 'portfolio_controls')
      .maybeSingle();

    if (!error && data?.value) {
      const normalized = normalizePortfolioControls(data.value);
      globalStore.__portfolioControlsCache = normalized;
      return normalized;
    }
  } catch {
    // Fallback cleanly
  }

  return globalStore.__portfolioControlsCache || DEFAULT_PORTFOLIO_CONTROLS;
}
