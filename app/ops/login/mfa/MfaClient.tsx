'use client';

import { useState, useEffect } from 'react';
import { ScanLine, Loader2, ShieldCheck, QrCode, RefreshCw, LogOut, Copy, Check } from 'lucide-react';
import { verifyMfa, resetAndEnrollMfa } from './actions';
import { logout } from '../actions';

type Props = {
  mode: 'enroll' | 'verify';
  email: string;
  initialFactorId: string;
  factorLabel?: string;
  initialQrCode?: string | null;
  initialSecret?: string | null;
  initialUri?: string | null;
  initialError?: string | null;
};

export default function MfaClient({
  mode,
  email,
  initialFactorId,
  factorLabel,
  initialQrCode = null,
  initialSecret = null,
  initialUri = null,
  initialError = null,
}: Props) {
  const [factorId, setFactorId] = useState(initialFactorId);
  const [qrCode, setQrCode] = useState<string | null>(initialQrCode);
  const [secret, setSecret] = useState<string | null>(initialSecret);
  const [totpUri, setTotpUri] = useState<string | null>(initialUri);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshingQr, setRefreshingQr] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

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

    const formData = new FormData();
    formData.set('code', code);
    formData.set('factorId', factorId);
    formData.set('mode', mode);

    const result = await verifyMfa(formData);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    window.location.assign('/ops');
  }

  async function handleRefreshQr() {
    setRefreshingQr(true);
    setError(null);
    const res = await resetAndEnrollMfa();
    if (res.error) {
      setError(res.error);
    } else {
      setFactorId(res.factorId || '');
      setQrCode(res.qrCode || null);
      setSecret(res.secret || null);
      setTotpUri(res.uri || null);
      setCode('');
    }
    setRefreshingQr(false);
  }

  function handleCopySecret() {
    if (!secret) return;
    navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const isEnroll = mode === 'enroll';

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center">
        <div
          className="w-[320px] h-[320px] blur-[140px] rounded-full opacity-15"
          style={{ backgroundColor: '#E4002B' }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-7 flex flex-col items-center gap-3 text-center">
          <div className="rounded-sm border border-surface bg-surface/20 p-3">
            {isEnroll ? (
              <QrCode className="h-7 w-7 text-[#E4002B]" />
            ) : (
              <ScanLine className="h-7 w-7 text-[#E4002B]" />
            )}
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-[#E4002B]">
              {'// '}
              {isEnroll ? 'TOTP SETUP' : 'TWO-FACTOR AUTHENTICATION'}
            </p>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground">
              {isEnroll ? 'Configure Authenticator' : 'Verify Identity'}
            </h1>
            {email && <p className="mt-1 font-mono text-xs text-muted">{email}</p>}
          </div>
        </div>

        <div className="rounded-sm border border-surface bg-surface/10 p-6 shadow-2xl backdrop-blur-xl">
          <div className="mb-5 flex items-center justify-between rounded-sm border border-surface bg-background/50 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted">
                {isEnroll ? 'Enroll 6-Digit TOTP' : factorLabel || 'AAL2 Challenge'}
              </span>
            </div>
            {isEnroll && (
              <button
                type="button"
                onClick={handleRefreshQr}
                disabled={refreshingQr}
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-muted hover:text-foreground disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${refreshingQr ? 'animate-spin' : ''}`} />
                New QR
              </button>
            )}
          </div>

          {isEnroll && qrCode && (
            <div className="mb-6 flex flex-col items-center border border-surface bg-background/40 p-4 rounded-sm">
              <p className="text-xs text-muted text-center mb-3.5 leading-relaxed">
                Scan with Google Authenticator, 1Password, or Authy, then enter the 6-digit code below.
              </p>
              <div
                className="bg-white p-2.5 rounded-sm mb-3 [&>svg]:w-40 [&>svg]:h-40"
                dangerouslySetInnerHTML={{ __html: qrCode }}
              />
              {totpUri && (
                <a
                  href={totpUri}
                  className="mb-3 w-full flex items-center justify-center gap-2 px-3 py-2 bg-surface/30 text-foreground border border-surface rounded-sm font-mono text-[10px] uppercase tracking-widest hover:bg-surface/50 transition-colors"
                >
                  <ScanLine size={14} /> Open in Authenticator App
                </a>
              )}
              {secret && (
                <button
                  type="button"
                  onClick={handleCopySecret}
                  className="flex items-center gap-2 text-[11px] font-mono text-muted hover:text-foreground bg-surface/20 border border-surface px-3 py-1.5 rounded-sm transition-colors"
                >
                  <span className="truncate max-w-[230px]">{secret}</span>
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" />
                  )}
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="code"
                className="text-[11px] font-mono uppercase tracking-widest text-muted"
              >
                6-Digit Verification Code
              </label>
              <input
                id="code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={7}
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^\d\s]/g, ''))}
                placeholder="000000"
                suppressHydrationWarning
                className="w-full bg-background/70 border border-surface rounded-sm px-4 py-3 text-lg focus:outline-none focus:border-[#E4002B]/50 transition-colors text-foreground font-mono text-center tracking-[0.45em]"
                required
              />
            </div>

            {error && (
              <div className="rounded-sm border border-red-500/25 bg-red-500/10 p-3">
                <p className="text-xs font-mono text-red-400">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !factorId}
              suppressHydrationWarning
              className="w-full rounded-sm bg-foreground px-4 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-background font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Verifying
                </span>
              ) : isEnroll ? (
                'Verify & Enable MFA'
              ) : (
                'Unlock Console'
              )}
            </button>
          </form>

          <form action={logout} className="mt-4 pt-4 border-t border-surface flex justify-center">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted hover:text-foreground transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out &amp; switch account
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
