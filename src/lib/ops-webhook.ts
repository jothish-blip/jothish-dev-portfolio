import { createAdminClient, isSupabaseConfigured } from '@/utils/supabase/server';
import type { SupabaseClient } from '@supabase/supabase-js';

export type WebhookConfig = {
  url: string;
  workOnly: boolean;
};

const globalStore = globalThis as typeof globalThis & {
  __opsWebhookCache?: WebhookConfig;
};

export function setWebhookConfigCache(cfg: WebhookConfig) {
  globalStore.__opsWebhookCache = { ...cfg };
}

export async function getWebhookConfig(clientOverride?: SupabaseClient): Promise<WebhookConfig> {
  if (globalStore.__opsWebhookCache?.url) {
    return globalStore.__opsWebhookCache;
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = clientOverride || (await createAdminClient());
      const { data } = await supabase
        .from('portfolio_settings')
        .select('value')
        .eq('key', 'ops_webhook')
        .maybeSingle();

      if (data?.value) {
        const parsed = typeof data.value === 'string' ? JSON.parse(data.value) : data.value;
        if (parsed && typeof parsed === 'object') {
          const cfg: WebhookConfig = {
            url: typeof parsed.url === 'string' ? parsed.url.trim() : '',
            workOnly: Boolean(parsed.workOnly),
          };
          globalStore.__opsWebhookCache = cfg;
          return cfg;
        }
      }
    } catch {
      // Fallback cleanly
    }
  }

  return {
    url: process.env.OPS_WEBHOOK_URL?.trim() || '',
    workOnly: false,
  };
}

export async function dispatchContactWebhook(params: {
  name: string;
  email: string;
  intent: string;
  context_info?: string | null;
  message: string;
  webhookUrl?: string;
}): Promise<{ sent: boolean; status?: number; error?: string }> {
  const cfg = await getWebhookConfig();
  const targetUrl = (params.webhookUrl ?? cfg.url).trim();
  if (!targetUrl) return { sent: false, error: 'No webhook URL configured' };

  if (
    cfg.workOnly &&
    !params.webhookUrl &&
    !['work', 'opportunities'].includes((params.intent || '').toLowerCase())
  ) {
    return { sent: false };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(targetUrl);
    if (!['https:', 'http:'].includes(parsedUrl.protocol)) {
      return { sent: false, error: 'Webhook URL must use http or https' };
    }
  } catch {
    return { sent: false, error: 'Invalid webhook URL' };
  }

  const summary = `New ${params.intent.toUpperCase()} lead from ${params.name} (${params.email})`;
  const preview = params.message.slice(0, 500);

  const isDiscord = parsedUrl.hostname.includes('discord.com') || parsedUrl.hostname.includes('discordapp.com');
  const payload = isDiscord
    ? {
        content: `🚨 **${summary}**`,
        embeds: [
          {
            title: `Portfolio Lead · ${params.intent}`,
            color: 0xe4002b,
            fields: [
              { name: 'From', value: `${params.name} (${params.email})`, inline: true },
              { name: 'Context', value: params.context_info || '—', inline: true },
              { name: 'Message', value: preview },
            ],
            timestamp: new Date().toISOString(),
          },
        ],
      }
    : {
        text: `${summary}\nContext: ${params.context_info || '—'}\n\n${preview}`,
        event: 'PORTFOLIO_CONTACT',
        lead: {
          name: params.name,
          email: params.email,
          intent: params.intent,
          context: params.context_info || null,
          message: preview,
        },
      };

  try {
    const res = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) {
      return { sent: false, status: res.status, error: `Webhook responded HTTP ${res.status}` };
    }
    return { sent: true, status: res.status };
  } catch (err: unknown) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'Webhook request failed',
    };
  }
}
