import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies, headers } from 'next/headers';

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(url && !url.includes('placeholder') && key && !key.includes('placeholder'));
}

async function resolveCookieSecure(): Promise<boolean> {
  try {
    const hdrs = await headers();
    const proto = hdrs.get('x-forwarded-proto');
    if (proto) return proto === 'https';
    const host = hdrs.get('host') || '';
    if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) return false;
  } catch {
    // Fallback outside request context
  }
  return process.env.NODE_ENV === 'production';
}

export async function createClient() {
  const cookieStore = await cookies();
  const secure = await resolveCookieSecure();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

  return createServerClient(
    url,
    key,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({
              name,
              value,
              ...options,
              secure,
              sameSite: 'lax' as const,
              path: '/',
            });
          } catch {
            // Ignored inside pure Server Component render when cookies are read-only
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({
              name,
              value: '',
              ...options,
              secure,
              sameSite: 'lax' as const,
              path: '/',
              maxAge: 0,
            });
          } catch {
            // Ignored inside pure Server Component render
          }
        },
      },
    }
  );
}

export async function createAdminClient() {
  const cookieStore = await cookies();
  const secure = await resolveCookieSecure();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-service-key';

  return createServerClient(
    url,
    key,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({
              name,
              value,
              ...options,
              secure,
              sameSite: 'lax' as const,
              path: '/',
            });
          } catch {
            // Ignored inside pure Server Component render
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({
              name,
              value: '',
              ...options,
              secure,
              sameSite: 'lax' as const,
              path: '/',
              maxAge: 0,
            });
          } catch {
            // Ignored inside pure Server Component render
          }
        },
      },
    }
  );
}
