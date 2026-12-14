import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { evaluateMfaRequirement } from '@/lib/ops-auth';

type RateLimitStore = {
  count: number;
  resetTime: number;
};

const rateLimitCache = new Map<string, RateLimitStore>();

function checkRateLimit(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const record = rateLimitCache.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitCache.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count += 1;
  return true;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/Resume') {
    const url = request.nextUrl.clone();
    url.pathname = '/resume';
    return NextResponse.redirect(url, 308);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const requestIp = (request as any).ip;
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    requestIp ||
    '127.0.0.1';

  // Rate limit public submission endpoints
  if (pathname.startsWith('/api/contact') && request.method === 'POST') {
    if (!checkRateLimit(`contact_${ip}`, 5, 60 * 1000)) {
      return NextResponse.json({ error: 'Too Many Requests' }, { status: 429 });
    }
  }

  if (pathname.startsWith('/api/events') || pathname.startsWith('/api/telemetry')) {
    if (!checkRateLimit(`events_${ip}`, 120, 60 * 1000)) {
      return NextResponse.json({ error: 'Too Many Requests' }, { status: 429 });
    }
  }

  const isOpsPage = pathname.startsWith('/ops');
  const isOpsApi = pathname.startsWith('/api/ops') || pathname === '/api/search';

  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder') &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes('placeholder')
  );

  if (!isSupabaseConfigured) {
    return NextResponse.next();
  }

  const proto = request.headers.get('x-forwarded-proto');
  const host = request.headers.get('host') || '';
  const isSecure = proto
    ? proto === 'https'
    : request.nextUrl.protocol === 'https:' ||
      (process.env.NODE_ENV === 'production' && !host.startsWith('localhost') && !host.startsWith('127.0.0.1'));

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          const cookieOptions = {
            ...options,
            secure: isSecure,
            sameSite: 'lax' as const,
            path: '/',
          };
          request.cookies.set({ name, value, ...cookieOptions });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value, ...cookieOptions });
        },
        remove(name: string, options: CookieOptions) {
          const cookieOptions = {
            ...options,
            secure: isSecure,
            sameSite: 'lax' as const,
            path: '/',
          };
          request.cookies.set({ name, value: '', ...cookieOptions });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value: '', ...cookieOptions });
        },
      },
    }
  );

  const forwardCookiesRedirect = (targetPath: string) => {
    const redirectResponse = NextResponse.redirect(new URL(targetPath, request.url));
    response.cookies.getAll().forEach((c) => {
      redirectResponse.cookies.set(c.name, c.value, {
        secure: isSecure,
        sameSite: 'lax' as const,
        path: '/',
      });
    });
    return redirectResponse;
  };

  // IP Block check for ops & API traffic
  if (isOpsPage || isOpsApi || pathname.startsWith('/api/contact') || pathname.startsWith('/api/telemetry')) {
    const { data: ipLimit } = await supabase
      .from('portfolio_rate_limits')
      .select('is_blocked, is_whitelisted, blocked_until')
      .eq('ip_address', ip)
      .maybeSingle();

    if (
      ipLimit &&
      !ipLimit.is_whitelisted &&
      (ipLimit.is_blocked || (ipLimit.blocked_until && new Date(ipLimit.blocked_until) > new Date()))
    ) {
      return new NextResponse('Access Denied: Your IP address has been blocked.', { status: 403 });
    }
  }

  if (!isOpsPage) {
    return response;
  }

  const { data: { user } } = await supabase.auth.getUser();
  const isLoginRoute = pathname === '/ops/login';
  const isMfaRoute = pathname === '/ops/login/mfa';

  if (!user) {
    if (!isLoginRoute) {
      return forwardCookiesRedirect('/ops/login');
    }
    return response;
  }

  const aal = await evaluateMfaRequirement(supabase);

  if (aal.requiresMfa) {
    if (!isMfaRoute) {
      return forwardCookiesRedirect('/ops/login/mfa');
    }
    return response;
  }

  // Fully authenticated (AAL2 or optional MFA without factor)
  if (isLoginRoute || isMfaRoute) {
    return forwardCookiesRedirect('/ops');
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|pdf)$).*)',
  ],
};
