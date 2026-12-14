'use client';

import { useState, useEffect } from 'react';
import { login } from './actions';
import { ShieldCheck, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function OpsAuthPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let devId = localStorage.getItem('ops_device_id');
    if (!devId) {
      devId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem('ops_device_id', devId);
    }
    const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `ops_device_id=${devId}; path=/; max-age=${365 * 24 * 60 * 60}; SameSite=Lax${secureFlag}`;
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const result = await login(formData);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    if (result?.requiresMfa) {
      window.location.assign('/ops/login/mfa');
      return;
    }

    window.location.assign('/ops');
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center">
        <div
          className="w-[320px] h-[320px] blur-[140px] rounded-full opacity-15"
          style={{ backgroundColor: '#E4002B' }}
        />
      </div>

      <div className="relative z-10 w-full max-w-sm">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="p-3 bg-surface/20 border border-surface rounded-sm mb-4">
            <ShieldCheck className="w-7 h-7 text-[#E4002B]" />
          </div>
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-[#E4002B] mb-2">
            {'// OPS CONSOLE'}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Admin Sign In
          </h1>
        </div>

        <div className="bg-surface/10 backdrop-blur-xl border border-surface p-6 sm:p-7 rounded-sm shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="text-[11px] font-mono uppercase tracking-widest text-muted"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                name="email"
                required
                autoComplete="email"
                suppressHydrationWarning
                className="w-full bg-background/70 border border-surface rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#E4002B]/50 transition-colors text-foreground font-mono"
                placeholder="admin@domain.com"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="text-[11px] font-mono uppercase tracking-widest text-muted"
              >
                Passphrase
              </label>
              <input
                id="password"
                type="password"
                name="password"
                required
                autoComplete="current-password"
                suppressHydrationWarning
                className="w-full bg-background/70 border border-surface rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#E4002B]/50 transition-colors text-foreground font-mono"
                placeholder="••••••••••••"
              />
            </div>

            {error && (
              <div className="p-3 border border-red-500/25 bg-red-500/10 rounded-sm">
                <p className="text-red-400 text-xs font-mono">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              suppressHydrationWarning
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-foreground text-background font-mono text-[11px] uppercase tracking-widest font-semibold rounded-sm hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Continue'}
            </button>
          </form>
        </div>

        <div className="mt-6 flex items-center justify-between text-[11px] font-mono text-muted">
          <Link href="/" className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Portfolio
          </Link>
          <span className="uppercase tracking-widest text-[10px]">MFA Protected</span>
        </div>
      </div>
    </div>
  );
}
