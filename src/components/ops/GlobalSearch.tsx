'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  X,
  Users,
  MessageSquare,
  Activity,
  ShieldAlert,
  FileText,
  Loader2,
  Command,
  LayoutDashboard,
  Settings,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

type SearchResult = {
  id: string;
  type: 'contact' | 'visitor' | 'event' | 'audit' | 'nav';
  title: string;
  subtitle: string;
  metadata: string;
  href: string;
  timestamp?: string;
};

const QUICK_COMMANDS: SearchResult[] = [
  {
    id: 'nav-overview',
    type: 'nav',
    title: 'Go to Overview',
    subtitle: 'Command Center & Recruiter Funnel',
    metadata: 'Shortcut · /ops',
    href: '/ops',
  },
  {
    id: 'nav-inbox',
    type: 'nav',
    title: 'Open Lead Inbox',
    subtitle: 'Triage contacts, stages & reply templates',
    metadata: 'Shortcut · /ops/inbox',
    href: '/ops/inbox',
  },
  {
    id: 'nav-high-intent',
    type: 'nav',
    title: 'Filter High-Intent Visitors',
    subtitle: 'Candidates with resume downloads or deep engagement',
    metadata: 'Shortcut · /ops/visitors?filter=high-intent',
    href: '/ops/visitors?filter=high-intent',
  },
  {
    id: 'nav-security',
    type: 'nav',
    title: 'Open Security Shield',
    subtitle: 'Posture score, anomalies & incident report',
    metadata: 'Shortcut · /ops/security',
    href: '/ops/security',
  },
  {
    id: 'nav-settings',
    type: 'nav',
    title: 'Open Settings & Controls',
    subtitle: 'MFA, webhooks, resume PDF & public toggles',
    metadata: 'Shortcut · /ops/settings',
    href: '/ops/settings',
  },
];

export default function GlobalSearch({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  useEffect(() => {
    const fetchResults = async () => {
      if (query.trim().length < 2) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.results || []);
        }
      } catch {
        // ignore search errors
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchResults, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const displayItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) {
      return q
        ? QUICK_COMMANDS.filter(
            (c) =>
              c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q)
          )
        : QUICK_COMMANDS;
    }
    const matchedNav = QUICK_COMMANDS.filter(
      (c) => c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q)
    );
    return [...matchedNav, ...results];
  }, [query, results]);

  useEffect(() => {
    setActiveIndex(0);
  }, [displayItems.length]);

  const handleSelect = (href: string) => {
    router.push(href);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (displayItems.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % displayItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + displayItems.length) % displayItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = displayItems[activeIndex];
      if (target) handleSelect(target.href);
    }
  };

  const getIcon = (item: SearchResult) => {
    if (item.id === 'nav-overview') return <LayoutDashboard size={14} className="text-[#E4002B]" />;
    if (item.id === 'nav-high-intent') return <Flame size={14} className="text-amber-400" />;
    if (item.id === 'nav-settings') return <Settings size={14} className="text-blue-400" />;
    if (item.type === 'nav') return <ArrowRight size={14} className="text-emerald-400" />;
    switch (item.type) {
      case 'contact':
        return <MessageSquare size={14} className="text-amber-500" />;
      case 'visitor':
        return <Users size={14} className="text-emerald-500" />;
      case 'event':
        return <Activity size={14} className="text-blue-500" />;
      case 'audit':
        return <ShieldAlert size={14} className="text-[#E4002B]" />;
      default:
        return <FileText size={14} className="text-muted" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -16 }}
            transition={{ duration: 0.14 }}
            className="fixed top-[14%] left-1/2 -translate-x-1/2 w-[92%] max-w-2xl bg-background/95 backdrop-blur-xl border border-surface-strong shadow-2xl rounded-sm z-50 overflow-hidden flex flex-col max-h-[72vh]"
          >
            <div className="flex items-center px-4 py-3.5 border-b border-surface bg-surface/10">
              <Search size={16} className="text-muted mr-3 shrink-0" />
              <input
                suppressHydrationWarning
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Jump to a section or search IPs, contacts, visitors, audit logs..."
                className="flex-1 bg-transparent border-none outline-none text-foreground font-mono text-xs sm:text-sm placeholder:text-muted/60"
              />
              {loading && <Loader2 size={15} className="text-muted animate-spin mr-3" />}
              <button
                suppressHydrationWarning
                onClick={onClose}
                className="p-1 hover:bg-surface rounded-sm text-muted hover:text-foreground transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {displayItems.length === 0 && !loading ? (
                <div className="py-12 text-center flex flex-col items-center justify-center text-muted">
                  <Command size={28} className="opacity-20 mb-3" />
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em]">No results found</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {displayItems.map((item, idx) => (
                    <button
                      suppressHydrationWarning
                      key={`${item.type}-${item.id}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item.href)}
                      className={`w-full flex items-start gap-3.5 p-3 rounded-sm transition-colors text-left ${
                        idx === activeIndex ? 'bg-surface/45 border border-surface-strong' : 'border border-transparent hover:bg-surface/25'
                      }`}
                    >
                      <div className="mt-0.5 p-2 bg-background border border-surface rounded-sm">
                        {getIcon(item)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center gap-2">
                          <p className="text-xs sm:text-sm font-medium text-foreground truncate">
                            {item.title}
                          </p>
                          <span className="text-[9px] font-mono text-muted uppercase tracking-widest shrink-0">
                            {item.type}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted font-mono truncate mt-0.5">
                          {item.subtitle}
                        </p>
                        <p className="text-[10px] text-muted/70 mt-0.5 truncate">{item.metadata}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-surface/10 border-t border-surface px-4 py-2 flex justify-between items-center text-[9px] font-mono text-muted uppercase tracking-widest">
              <div className="flex items-center gap-4">
                <span>
                  <kbd className="border border-surface px-1.5 py-0.5 rounded-sm bg-background text-foreground mr-1">
                    ↑↓
                  </kbd>
                  Navigate
                </span>
                <span>
                  <kbd className="border border-surface px-1.5 py-0.5 rounded-sm bg-background text-foreground mr-1">
                    ↵
                  </kbd>
                  Open
                </span>
                <span>
                  <kbd className="border border-surface px-1.5 py-0.5 rounded-sm bg-background text-foreground mr-1">
                    ESC
                  </kbd>
                  Close
                </span>
              </div>
              <span>Ops 5.0 Palette</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
