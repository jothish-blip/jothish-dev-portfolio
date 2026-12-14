'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { format, formatDistanceToNow } from 'date-fns';
import {
  Search,
  Globe,
  Monitor,
  Clock,
  ShieldBan,
  Unlock,
  Trash2,
  XCircle,
  ArrowLeft,
  Terminal,
  Eye,
  X,
  Flame,
  Tag,
  Download,
} from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

type Props = {
  initialVisitors: any[];
  initialSessions: any[];
  initialBlocked: any[];
  initialVisitorId?: string | null;
  initialTab?: 'visitors' | 'sessions' | 'blocked';
  initialVisitorFilter?: 'all' | 'high-intent' | 'campaign';
};

function formatDuration(secs: number) {
  if (!secs || secs <= 0) return '0s';
  if (secs >= 3600) return `${Math.floor(secs / 3600)}h ${Math.floor((secs % 3600) / 60)}m`;
  if (secs >= 60) return `${Math.floor(secs / 60)}m ${secs % 60}s`;
  return `${secs}s`;
}

export default function VisitorsClient({
  initialVisitors,
  initialSessions,
  initialBlocked,
  initialVisitorId = null,
  initialTab = 'visitors',
  initialVisitorFilter = 'all',
}: Props) {
  const [tab, setTab] = useState<'visitors' | 'sessions' | 'blocked'>(initialTab);
  const [visitorFilter, setVisitorFilter] = useState<'all' | 'high-intent' | 'campaign'>(
    initialVisitorFilter
  );
  const [visitors, setVisitors] = useState(initialVisitors);
  const [sessions, setSessions] = useState(initialSessions);
  const [blocked, setBlocked] = useState(initialBlocked);
  const [search, setSearch] = useState('');

  const [inspectVisitorId, setInspectVisitorId] = useState<string | null>(initialVisitorId);
  const [dossier, setDossier] = useState<{
    visitor: any;
    sessions: any[];
    pageViews: any[];
    events: any[];
    isBlocked: boolean;
  } | null>(null);
  const [dossierLoading, setDossierLoading] = useState(false);
  const supabaseRef = useRef(createClient());

  useEffect(() => {
    const supabase = supabaseRef.current;
    const channel = supabase
      .channel('ops-visitors-realtime-v4')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'portfolio_visitors' },
        (payload: { eventType: string; new: any }) => {
          if (payload.eventType === 'INSERT') {
            setVisitors((prev) => [payload.new, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setVisitors((prev) =>
              prev.map((v) =>
                v.visitor_id === payload.new.visitor_id ? { ...v, ...payload.new } : v
              )
            );
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'portfolio_sessions' },
        (payload: { eventType: string; new: any }) => {
          if (payload.eventType === 'INSERT') {
            setSessions((prev) => [payload.new, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setSessions((prev) =>
              prev.map((s) =>
                s.session_id === payload.new.session_id ? { ...s, ...payload.new } : s
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!inspectVisitorId) {
      setDossier(null);
      return;
    }
    let active = true;
    setDossierLoading(true);
    fetch(`/api/ops/visitors/${inspectVisitorId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json) setDossier(json);
      })
      .finally(() => {
        if (active) setDossierLoading(false);
      });
    return () => {
      active = false;
    };
  }, [inspectVisitorId]);

  const replayTimeline = useMemo(() => {
    if (!dossier) return [];
    const items = [
      ...dossier.pageViews.map((pv) => ({
        id: `pv-${pv.id}`,
        kind: 'PAGE_VIEW' as const,
        label: pv.path || '/',
        detail: pv.time_spent ? `${pv.time_spent}s · ${pv.scroll_depth ?? 0}% scroll` : pv.title || 'View',
        createdAt: pv.created_at,
      })),
      ...dossier.events.map((ev) => {
        const data = ev.event_data || ev.metadata || {};
        const detail =
          data.command ||
          data.project ||
          data.title ||
          data.certificate ||
          (typeof data.duration_seconds === 'number' ? `${data.duration_seconds}s dwell` : '') ||
          ev.event_type;
        return {
          id: `ev-${ev.id}`,
          kind: 'EVENT' as const,
          label: ev.event_name || ev.event_type,
          detail: String(detail),
          createdAt: ev.created_at,
        };
      }),
    ];
    return items.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }, [dossier]);

  const exportDossierJson = () => {
    if (!dossier) return;
    const blob = new Blob([JSON.stringify({ ...dossier, replayTimeline }, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `visitor-dossier-${dossier.visitor.visitor_id.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const q = search.toLowerCase().trim();

  const filteredVisitors = visitors.filter((v) => {
    if (visitorFilter === 'high-intent' && !v._highIntent) return false;
    if (visitorFilter === 'campaign' && !v.utm_campaign && !v.utm_source) return false;
    if (!q) return true;
    return (
      v.visitor_id?.toLowerCase().includes(q) ||
      v.public_ip?.toLowerCase().includes(q) ||
      v.city?.toLowerCase().includes(q) ||
      v.country?.toLowerCase().includes(q) ||
      v.browser?.toLowerCase().includes(q) ||
      v.utm_campaign?.toLowerCase().includes(q) ||
      v.utm_source?.toLowerCase().includes(q)
    );
  });

  const filteredSessions = sessions.filter((s) => {
    if (!q) return true;
    return (
      s.session_id?.toLowerCase().includes(q) ||
      s.visitor_id?.toLowerCase().includes(q) ||
      s.exit_page?.toLowerCase().includes(q) ||
      s.portfolio_visitors?.public_ip?.toLowerCase().includes(q) ||
      s.portfolio_visitors?.city?.toLowerCase().includes(q)
    );
  });

  const handleToggleBlock = async (visitorId: string, currentlyBlocked: boolean) => {
    const action = currentlyBlocked ? 'unblock' : 'block';
    const res = await fetch(`/api/ops/visitors/${visitorId}/block`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) return;

    if (dossier && dossier.visitor?.visitor_id === visitorId) {
      setDossier({ ...dossier, isBlocked: !currentlyBlocked });
    }
    if (action === 'unblock') {
      setBlocked((prev) => prev.filter((b) => b.visitor_id !== visitorId));
    } else {
      const target = visitors.find((v) => v.visitor_id === visitorId);
      setBlocked((prev) => [
        {
          id: crypto.randomUUID(),
          visitor_id: visitorId,
          ip_address: target?.public_ip || target?.ip_address || 'Unknown',
          reason: 'Blocked via ops console',
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  };

  const handleDeleteVisitor = async (visitorId: string) => {
    if (!window.confirm('Delete this visitor and all their telemetry logs?')) return;
    const res = await fetch(`/api/ops/visitors/${visitorId}/delete-logs`, { method: 'DELETE' });
    if (res.ok) {
      setVisitors((prev) => prev.filter((v) => v.visitor_id !== visitorId));
      setSessions((prev) => prev.filter((s) => s.visitor_id !== visitorId));
      if (inspectVisitorId === visitorId) setInspectVisitorId(null);
    }
  };

  const handleEndSession = async (sessionId: string) => {
    const res = await fetch(`/api/ops/sessions/${sessionId}/end`, { method: 'POST' });
    if (res.ok) {
      setSessions((prev) =>
        prev.map((s) => (s.session_id === sessionId ? { ...s, status: 'EXPIRED' } : s))
      );
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (!window.confirm('Permanently delete this session record?')) return;
    const res = await fetch(`/api/ops/sessions/${sessionId}/delete`, { method: 'DELETE' });
    if (res.ok) {
      setSessions((prev) => prev.filter((s) => s.session_id !== sessionId));
    }
  };

  const blockedSet = new Set(blocked.map((b) => b.visitor_id));
  const highIntentCount = visitors.filter((v) => v._highIntent).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-surface pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#E4002B]">
            {'// OPS 4.0 · JOURNEY REPLAY & INTENT'}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">Visitors &amp; Sessions</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {([
            { id: 'visitors', label: `Visitors (${visitors.length})` },
            { id: 'sessions', label: `Sessions (${sessions.length})` },
            { id: 'blocked', label: `Blocked (${blocked.length})` },
          ] as const).map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setTab(item.id);
                setInspectVisitorId(null);
              }}
              className={`px-3 py-1.5 rounded-sm font-mono text-[10px] uppercase tracking-widest border transition-colors ${
                tab === item.id
                  ? 'bg-foreground text-background border-foreground font-semibold'
                  : 'bg-surface/10 text-muted border-surface hover:text-foreground'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {inspectVisitorId ? (
        <div className="border border-surface bg-surface/5 rounded-sm p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface pb-4">
            <button
              onClick={() => setInspectVisitorId(null)}
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4" /> Back to List
            </button>

            {dossier && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={exportDossierJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-mono text-[10px] uppercase tracking-wider border border-surface bg-surface/15 hover:bg-surface/30"
                >
                  <Download className="w-3.5 h-3.5" /> Export Dossier (.json)
                </button>
                <button
                  onClick={() => handleToggleBlock(dossier.visitor.visitor_id, dossier.isBlocked)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-mono text-[10px] uppercase tracking-wider border ${
                    dossier.isBlocked
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                      : 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                  }`}
                >
                  {dossier.isBlocked ? (
                    <Unlock className="w-3.5 h-3.5" />
                  ) : (
                    <ShieldBan className="w-3.5 h-3.5" />
                  )}
                  {dossier.isBlocked ? 'Unblock Visitor' : 'Block Visitor'}
                </button>
                <button
                  onClick={() => handleDeleteVisitor(dossier.visitor.visitor_id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-mono text-[10px] uppercase tracking-wider border border-red-500/30 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Purge Logs
                </button>
              </div>
            )}
          </div>

          {dossierLoading ? (
            <p className="py-12 text-center font-mono text-xs text-muted uppercase tracking-widest">
              Reconstructing visitor replay...
            </p>
          ) : dossier ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-background/60 border border-surface rounded-sm">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-muted">Visitor ID</p>
                  <p className="font-mono text-xs mt-1 truncate">{dossier.visitor.visitor_id}</p>
                </div>
                <div className="p-3 bg-background/60 border border-surface rounded-sm">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-muted">Network &amp; Geo</p>
                  <p className="font-mono text-xs mt-1 truncate">
                    {dossier.visitor.public_ip || 'Hidden'} · {dossier.visitor.city || '?'},{' '}
                    {dossier.visitor.country || '?'}
                  </p>
                </div>
                <div className="p-3 bg-background/60 border border-surface rounded-sm">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-muted">Attribution</p>
                  <p className="font-mono text-xs mt-1 truncate">
                    {dossier.visitor.utm_campaign ||
                      dossier.visitor.utm_source ||
                      dossier.visitor.referrer ||
                      'Direct'}
                  </p>
                </div>
                <div className="p-3 bg-background/60 border border-surface rounded-sm">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-muted">Activity</p>
                  <p className="font-mono text-xs mt-1">
                    {dossier.sessions.length} sessions · {replayTimeline.length} steps
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="border border-surface bg-background/40 p-4 rounded-sm">
                  <h3 className="font-mono text-[10px] uppercase tracking-widest text-muted mb-3 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Sessions ({dossier.sessions.length})
                  </h3>
                  <div className="divide-y divide-surface max-h-80 overflow-y-auto">
                    {dossier.sessions.map((s) => (
                      <div key={s.id} className="py-2 flex items-center justify-between text-xs font-mono">
                        <div className="min-w-0">
                          <p className="text-foreground truncate">
                            {s.entry_page || '/'} → {s.exit_page || '/'}
                          </p>
                          <p className="text-[10px] text-muted">
                            {format(new Date(s.created_at), 'MMM d, HH:mm')} ·{' '}
                            {formatDuration(s.total_duration || s.duration || 0)}
                          </p>
                        </div>
                        <span className="text-[10px] text-muted uppercase">{s.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Unified Chronological Journey Replay */}
                <div className="border border-surface bg-background/40 p-4 rounded-sm">
                  <h3 className="font-mono text-[10px] uppercase tracking-widest text-muted mb-3 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-emerald-400" /> Chronological Journey Replay ({replayTimeline.length})
                  </h3>
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {replayTimeline.length > 0 ? (
                      replayTimeline.map((step) => (
                        <div
                          key={step.id}
                          className="flex items-start justify-between gap-2 border-l-2 border-surface pl-3 py-1 text-xs font-mono"
                        >
                          <div className="min-w-0">
                            <span
                              className={`text-[9px] uppercase px-1.5 py-0.5 rounded-sm mr-2 ${
                                step.kind === 'PAGE_VIEW'
                                  ? 'bg-blue-500/15 text-blue-400'
                                  : 'bg-emerald-500/15 text-emerald-400'
                              }`}
                            >
                              {step.kind === 'PAGE_VIEW' ? 'PAGE' : 'EVENT'}
                            </span>
                            <span className="text-foreground">{step.label}</span>
                            <p className="text-[10px] text-muted truncate mt-0.5">{step.detail}</p>
                          </div>
                          <span className="text-[10px] text-muted shrink-0">
                            {format(new Date(step.createdAt), 'HH:mm:ss')}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs font-mono text-muted">No recorded steps yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="py-12 text-center font-mono text-xs text-red-400">
              Visitor record could not be loaded.
            </p>
          )}
        </div>
      ) : (
        <>
          {tab !== 'blocked' && (
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 flex items-center gap-2 px-3.5 py-2.5 bg-surface/5 border border-surface rounded-sm">
                <Search className="w-4 h-4 text-muted shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    tab === 'visitors'
                      ? 'Search visitor ID, IP, city, browser, UTM campaign...'
                      : 'Search session ID, visitor ID, exit page, IP...'
                  }
                  className="w-full bg-transparent text-xs font-mono outline-none text-foreground placeholder:text-muted/60"
                />
                {search && (
                  <button onClick={() => setSearch('')} className="text-muted hover:text-foreground">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {tab === 'visitors' && (
                <div className="flex items-center gap-2">
                  {([
                    { id: 'all', label: 'All' },
                    { id: 'high-intent', label: `High Intent (${highIntentCount})` },
                    { id: 'campaign', label: 'UTM Tagged' },
                  ] as const).map((chip) => (
                    <button
                      key={chip.id}
                      onClick={() => setVisitorFilter(chip.id)}
                      className={`px-3 py-2 rounded-sm font-mono text-[10px] uppercase tracking-wider border transition-colors ${
                        visitorFilter === chip.id
                          ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                          : 'border-surface bg-surface/5 text-muted hover:text-foreground'
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'visitors' && (
            <div className="border border-surface bg-surface/5 rounded-sm overflow-x-auto">
              <table className="w-full text-left font-mono text-xs whitespace-nowrap">
                <thead className="bg-surface/25 text-[10px] uppercase tracking-widest text-muted border-b border-surface">
                  <tr>
                    <th className="px-4 py-3 font-normal">Visitor / Signals</th>
                    <th className="px-4 py-3 font-normal">Location</th>
                    <th className="px-4 py-3 font-normal">Source / UTM</th>
                    <th className="px-4 py-3 font-normal">Client</th>
                    <th className="px-4 py-3 font-normal">Last Seen</th>
                    <th className="px-4 py-3 font-normal text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface">
                  {filteredVisitors.length > 0 ? (
                    filteredVisitors.map((v) => {
                      const isBlocked = blockedSet.has(v.visitor_id);
                      const utmLabel = v.utm_campaign || v.utm_source;
                      return (
                        <tr key={v.visitor_id} className="hover:bg-surface/15 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className="text-foreground">
                                {v.public_ip || v.visitor_id.slice(0, 10)}
                              </span>
                              {v._highIntent && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] bg-amber-500/15 text-amber-400 border border-amber-500/30 rounded-sm uppercase">
                                  <Flame className="w-2.5 h-2.5" /> High Intent
                                </span>
                              )}
                              {isBlocked && (
                                <span className="px-1.5 py-0.5 text-[9px] bg-red-500/15 text-red-400 border border-red-500/25 rounded-sm uppercase">
                                  Blocked
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="text-[10px] text-muted">{v.visitor_id.slice(0, 12)}</span>
                              {v._signals?.slice(0, 3).map((s: string) => (
                                <span
                                  key={s}
                                  className="px-1 py-0.2 bg-surface/30 text-[9px] text-muted rounded-sm"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-muted">
                            <Globe className="w-3 h-3 inline mr-1.5" />
                            {[v.city, v.country].filter(Boolean).join(', ') || 'Unknown'}
                          </td>
                          <td className="px-4 py-3 text-muted">
                            {utmLabel ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400">
                                <Tag className="w-3 h-3" /> {utmLabel}
                              </span>
                            ) : (
                              <span>Direct</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-muted">
                            <Monitor className="w-3 h-3 inline mr-1.5" />
                            {v.browser || '?'} · {v.os || '?'}
                          </td>
                          <td className="px-4 py-3 text-muted">
                            {v.last_visit
                              ? formatDistanceToNow(new Date(v.last_visit), { addSuffix: true })
                              : 'Unknown'}
                          </td>
                          <td className="px-4 py-3 text-right space-x-2">
                            <button
                              onClick={() => setInspectVisitorId(v.visitor_id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 border border-surface hover:bg-surface/30 rounded-sm text-[10px] uppercase tracking-wider"
                            >
                              <Eye className="w-3 h-3" /> Replay
                            </button>
                            <button
                              onClick={() => handleToggleBlock(v.visitor_id, isBlocked)}
                              className="inline-flex items-center gap-1 px-2 py-1 border border-surface hover:border-amber-500/40 text-muted hover:text-amber-400 rounded-sm text-[10px] uppercase"
                            >
                              {isBlocked ? 'Unblock' : 'Block'}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-muted uppercase text-[10px] tracking-widest">
                        No matching visitors found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'sessions' && (
            <div className="border border-surface bg-surface/5 rounded-sm overflow-x-auto">
              <table className="w-full text-left font-mono text-xs whitespace-nowrap">
                <thead className="bg-surface/25 text-[10px] uppercase tracking-widest text-muted border-b border-surface">
                  <tr>
                    <th className="px-4 py-3 font-normal">Session</th>
                    <th className="px-4 py-3 font-normal">Visitor / IP</th>
                    <th className="px-4 py-3 font-normal">Status</th>
                    <th className="px-4 py-3 font-normal">Duration</th>
                    <th className="px-4 py-3 font-normal">Current / Exit</th>
                    <th className="px-4 py-3 font-normal">Started</th>
                    <th className="px-4 py-3 font-normal text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface">
                  {filteredSessions.length > 0 ? (
                    filteredSessions.map((s) => (
                      <tr key={s.session_id} className="hover:bg-surface/15 transition-colors">
                        <td className="px-4 py-3 text-foreground">{s.session_id.slice(0, 10)}...</td>
                        <td className="px-4 py-3 text-muted">
                          <button
                            onClick={() => setInspectVisitorId(s.visitor_id)}
                            className="hover:text-foreground underline decoration-surface"
                          >
                            {s.portfolio_visitors?.public_ip || s.visitor_id.slice(0, 10)}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-1.5 py-0.5 text-[9px] rounded-sm uppercase border ${
                              s.status === 'ACTIVE'
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                                : 'border-surface text-muted'
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {formatDuration(s.total_duration || s.duration || 0)}
                        </td>
                        <td className="px-4 py-3 text-muted max-w-[160px] truncate">{s.exit_page || '/'}</td>
                        <td className="px-4 py-3 text-muted">
                          {formatDistanceToNow(new Date(s.created_at), { addSuffix: true })}
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          {s.status === 'ACTIVE' && (
                            <button
                              onClick={() => handleEndSession(s.session_id)}
                              className="inline-flex items-center gap-1 px-2 py-1 border border-surface text-amber-400 hover:bg-amber-500/10 rounded-sm text-[10px] uppercase"
                            >
                              <XCircle className="w-3 h-3" /> End
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteSession(s.session_id)}
                            className="inline-flex items-center gap-1 px-2 py-1 border border-surface text-red-400 hover:bg-red-500/10 rounded-sm text-[10px] uppercase"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-muted uppercase text-[10px] tracking-widest">
                        No sessions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'blocked' && (
            <div className="border border-surface bg-surface/5 rounded-sm overflow-x-auto">
              <table className="w-full text-left font-mono text-xs whitespace-nowrap">
                <thead className="bg-surface/25 text-[10px] uppercase tracking-widest text-muted border-b border-surface">
                  <tr>
                    <th className="px-4 py-3 font-normal">Visitor ID</th>
                    <th className="px-4 py-3 font-normal">IP Address</th>
                    <th className="px-4 py-3 font-normal">Reason</th>
                    <th className="px-4 py-3 font-normal">Blocked At</th>
                    <th className="px-4 py-3 font-normal text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface">
                  {blocked.length > 0 ? (
                    blocked.map((b) => (
                      <tr key={b.id} className="hover:bg-surface/15 transition-colors">
                        <td className="px-4 py-3 text-foreground">{b.visitor_id}</td>
                        <td className="px-4 py-3 text-[#E4002B]">{b.ip_address || 'Unknown'}</td>
                        <td className="px-4 py-3 text-muted">{b.reason || 'Manual block'}</td>
                        <td className="px-4 py-3 text-muted">
                          {format(new Date(b.created_at), 'MMM d, yyyy HH:mm')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleToggleBlock(b.visitor_id, true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-sm text-[10px] uppercase tracking-wider"
                          >
                            <Unlock className="w-3 h-3" /> Unblock
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-muted uppercase text-[10px] tracking-widest">
                        No blocked visitors.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
