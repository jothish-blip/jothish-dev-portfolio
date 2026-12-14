'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  ShieldCheck,
  Settings,
  Search,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Lock,
  Radio,
} from 'lucide-react';
import GlobalSearch from '@/components/ops/GlobalSearch';
import { createClient } from '@/utils/supabase/client';
import { logout } from '../../../app/ops/login/actions';

type OpsShellProps = {
  children: React.ReactNode;
  userEmail: string;
  mfaLevel: string;
  unreadCount: number;
};

const NAV_ITEMS = [
  { href: '/ops', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/ops/inbox', label: 'Inbox', icon: MessageSquare, badgeKey: 'unread' as const },
  { href: '/ops/visitors', label: 'Visitors', icon: Users },
  { href: '/ops/security', label: 'Security', icon: ShieldCheck },
  { href: '/ops/settings', label: 'Settings', icon: Settings },
];

export default function OpsShell({
  children,
  userEmail,
  mfaLevel,
  unreadCount: initialUnread,
}: OpsShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(initialUnread);
  const [realtimeOk, setRealtimeOk] = useState(false);
  const supabaseRef = useRef(createClient());

  useEffect(() => {
    setUnreadCount(initialUnread);
  }, [initialUnread]);

  useEffect(() => {
    const supabase = supabaseRef.current;
    const channel = supabase
      .channel('ops-shell-unread')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'portfolio_contacts' },
        async () => {
          const { count } = await supabase
            .from('portfolio_contacts')
            .select('*', { count: 'exact', head: true })
            .is('deleted_at', null)
            .eq('status', 'unread');
          if (typeof count === 'number') setUnreadCount(count);
        }
      )
      .subscribe((status: string) => {
        setRealtimeOk(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/ops/heartbeat', { method: 'POST' });
        if (res.status === 401) router.push('/ops/login');
        else if (res.status === 403) router.push('/ops/login/mfa');
      } catch {
        // Ignore transient network hiccups
      }
    }, 60_000);
    return () => clearInterval(interval);
  }, [router]);

  const currentNav =
    NAV_ITEMS.find((item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href))) ||
    NAV_ITEMS[0];

  const renderLinks = () => (
    <nav className="flex-1 px-3 py-4 space-y-1">
      {NAV_ITEMS.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        const showUnread = item.badgeKey === 'unread' && unreadCount > 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex items-center justify-between px-3 py-2.5 rounded-sm font-mono text-xs uppercase tracking-wider transition-all border ${
              active
                ? 'bg-[#E4002B]/10 text-foreground border-[#E4002B]/35 shadow-[0_0_20px_-10px_rgba(228,0,43,0.45)]'
                : 'text-muted hover:text-foreground hover:bg-surface/20 border-transparent'
            }`}
          >
            {active && (
              <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-[#E4002B] rounded-r-sm" />
            )}
            <span className="flex items-center gap-3">
              <item.icon className={`w-4 h-4 ${active ? 'text-[#E4002B]' : ''}`} />
              <span>{item.label}</span>
            </span>
            {showUnread && (
              <span className="px-1.5 py-0.5 text-[10px] rounded-sm bg-[#E4002B] text-white font-semibold">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex font-sans relative">
      {/* Subtle tactical HUD background grid */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.025] z-0"
        style={{
          backgroundImage:
            'radial-gradient(circle, currentColor 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-surface bg-background/95 backdrop-blur-md sticky top-0 h-screen z-20">
        <div className="h-[2px] w-full bg-gradient-to-r from-[#E4002B] via-[#E4002B]/40 to-transparent" />
        <div className="h-14 px-4 border-b border-surface flex items-center justify-between">
          <Link href="/ops" className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E4002B] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E4002B]" />
            </span>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em]">
              JOTHISH OPS
            </span>
          </Link>
          <span className="font-mono text-[9px] uppercase tracking-widest text-[#E4002B] px-1.5 py-0.5 border border-[#E4002B]/30 bg-[#E4002B]/10 rounded-sm">
            5.0
          </span>
        </div>

        {renderLinks()}

        <div className="p-3 border-t border-surface space-y-2">
          <div className="px-3 py-2.5 bg-surface/10 border border-surface rounded-sm">
            <p className="font-mono text-[10px] text-foreground truncate">{userEmail}</p>
            <div className="flex items-center gap-1.5 mt-1">
              <Lock className={`w-3 h-3 ${mfaLevel === 'aal2' ? 'text-emerald-500' : 'text-amber-500'}`} />
              <span className="font-mono text-[9px] uppercase tracking-widest text-muted">
                {mfaLevel === 'aal2' ? 'MFA Verified (AAL2)' : 'Session AAL1'}
              </span>
            </div>
          </div>

          <Link
            href="/"
            className="w-full flex items-center justify-between px-3 py-2 text-muted hover:text-foreground hover:bg-surface/20 rounded-sm font-mono text-[11px] uppercase tracking-wider transition-colors"
          >
            <span>Public Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <form action={logout}>
            <button
              type="submit"
              className="w-full flex items-center gap-2.5 px-3 py-2 text-muted hover:text-[#E4002B] hover:bg-[#E4002B]/10 rounded-sm font-mono text-[11px] uppercase tracking-wider transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-background border-r border-surface flex flex-col h-full">
            <div className="h-[2px] w-full bg-[#E4002B]" />
            <div className="h-14 px-4 border-b border-surface flex items-center justify-between">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em]">
                JOTHISH OPS 5.0
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 text-muted hover:text-foreground"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderLinks()}
            <div className="p-3 border-t border-surface space-y-2">
              <form action={logout}>
                <button
                  type="submit"
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-muted hover:text-[#E4002B] rounded-sm font-mono text-[11px] uppercase tracking-wider"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <header className="h-14 border-b border-surface bg-background/85 backdrop-blur-md sticky top-0 z-30 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 border border-surface rounded-sm text-muted hover:text-foreground"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="text-muted hidden sm:inline">SOC</span>
              <span className="text-[#E4002B] hidden sm:inline">//</span>
              <span className="uppercase tracking-widest font-medium text-foreground">
                {currentNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border font-mono text-[10px] uppercase tracking-wider ${
                realtimeOk
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border-surface bg-surface/10 text-muted'
              }`}
            >
              <Radio className={`w-3 h-3 ${realtimeOk ? 'animate-pulse' : ''}`} />
              <span>{realtimeOk ? 'Realtime Live' : 'Sync Ready'}</span>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              suppressHydrationWarning
              className="flex items-center gap-2.5 px-3 py-1.5 bg-surface/15 hover:bg-surface/30 border border-surface rounded-sm text-xs font-mono text-muted hover:text-foreground transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] border border-surface rounded-sm bg-background">
                ⌘K
              </kbd>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      <GlobalSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
