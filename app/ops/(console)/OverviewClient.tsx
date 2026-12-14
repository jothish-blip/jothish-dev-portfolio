'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { formatDistanceToNow, format } from 'date-fns';
import {
  Users,
  MessageSquare,
  FileDown,
  ShieldAlert,
  Terminal,
  RefreshCcw,
  Download,
  Activity,
  Box,
  Award,
  ArrowUpRight,
  Globe,
  Monitor,
  Eye,
  Flame,
  Clock,
  Tag,
  Link2,
  Copy,
  Check,
  Trash2,
  Plus,
  Send,
} from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import type { TrackedCampaign } from '@/lib/ops-campaigns';
import { createCampaignAction, deleteCampaignAction } from './actions';

type Props = {
  stats: {
    activeVisitors: number;
    unreadContacts: number;
    sessions7d: number;
    visitors7d: number;
    highIntentVisitors: number;
    resumeDownloads: number;
    resumeViews: number;
    terminalCommands: number;
    failedLogins24h: number;
    avgDurationSec: number;
    bounceRate: number;
  };
  funnel: {
    visitors: number;
    engaged: number;
    resume: number;
    contacts: number;
  };
  dailyChart: { date: string; sessions: number; uniqueVisitors: number }[];
  projectCounts: Record<string, number>;
  certCounts: Record<string, number>;
  terminalCommandCounts: Record<string, number>;
  sectionAvgSeconds: Record<string, number>;
  campaignCounts: Record<string, number>;
  trackedCampaigns: TrackedCampaign[];
  campaignStats: Record<string, { visits: number; resumeDownloads: number; contacts: number }>;
  deviceCounts: Record<string, number>;
  countryCounts: Record<string, number>;
  liveEvents: {
    id: string;
    event_type: string;
    event_name?: string;
    visitor_id?: string;
    created_at: string;
  }[];
  recentLogs: {
    id: string;
    action: string;
    actor: string;
    resource_type: string;
    ip_address?: string;
    created_at: string;
  }[];
};

function formatDuration(secs: number) {
  if (!secs) return '0s';
  if (secs >= 60) return `${Math.floor(secs / 60)}m ${secs % 60}s`;
  return `${secs}s`;
}

function RankedBars({
  items,
  colorClass = 'bg-[#E4002B]',
  suffix = '',
  emptyText,
}: {
  items: [string, number][];
  colorClass?: string;
  suffix?: string;
  emptyText: string;
}) {
  if (items.length === 0) {
    return <p className="text-xs font-mono text-muted">{emptyText}</p>;
  }
  const max = Math.max(1, ...items.map(([, c]) => c));
  return (
    <div className="space-y-2.5">
      {items.map(([label, count]) => (
        <div key={label} className="space-y-1">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="truncate text-foreground pr-3 capitalize">{label}</span>
            <span className="text-muted shrink-0">
              {count}
              {suffix}
            </span>
          </div>
          <div className="h-1.5 w-full bg-surface/25 rounded-sm overflow-hidden">
            <div
              className={`h-full ${colorClass} rounded-sm transition-all`}
              style={{ width: `${Math.max(6, Math.round((count / max) * 100))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function OverviewClient({
  stats: initialStats,
  funnel: initialFunnel,
  dailyChart,
  projectCounts: initialProjectCounts,
  certCounts: initialCertCounts,
  terminalCommandCounts: initialCmdCounts,
  sectionAvgSeconds: initialSectionAvg,
  campaignCounts: initialCampaigns,
  trackedCampaigns: initTrackedCampaigns,
  campaignStats: initialCampaignStats,
  deviceCounts: initialDevices,
  countryCounts: initialCountries,
  liveEvents: initialLiveEvents,
  recentLogs: initialRecentLogs,
}: Props) {
  const [stats, setStats] = useState(initialStats);
  const [funnel, setFunnel] = useState(initialFunnel);
  const [projectCounts, setProjectCounts] = useState(initialProjectCounts);
  const [certCounts, setCertCounts] = useState(initialCertCounts);
  const [cmdCounts, setCmdCounts] = useState(initialCmdCounts);
  const [sectionAvg, setSectionAvg] = useState(initialSectionAvg);
  const [campaignCounts, setCampaignCounts] = useState(initialCampaigns);
  const [campaignStats, setCampaignStats] = useState(initialCampaignStats);
  const [trackedCampaigns, setTrackedCampaigns] = useState(initTrackedCampaigns);
  const [sendingDigest, setSendingDigest] = useState(false);
  const [digestStatus, setDigestStatus] = useState<string | null>(null);
  const [deviceCounts, setDeviceCounts] = useState(initialDevices);
  const [countryCounts, setCountryCounts] = useState(initialCountries);
  const [liveEvents, setLiveEvents] = useState(initialLiveEvents);
  const [recentLogs, setRecentLogs] = useState(initialRecentLogs);
  const [refreshing, setRefreshing] = useState(false);
  const [realtimeActive, setRealtimeActive] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const [companyInput, setCompanyInput] = useState('');
  const [roleInput, setRoleInput] = useState('');
  const [creatingCampaign, setCreatingCampaign] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const supabaseRef = useRef(createClient());

  const refreshMetrics = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/ops/metrics', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setStats((prev) => ({
        ...prev,
        activeVisitors: data.activeVisitors ?? prev.activeVisitors,
        unreadContacts: data.unreadCount ?? prev.unreadContacts,
        visitors7d: data.visitorsThisWeek ?? prev.visitors7d,
        highIntentVisitors: data.highIntentVisitors ?? prev.highIntentVisitors,
        resumeDownloads: data.resumeDownloads ?? prev.resumeDownloads,
        resumeViews: data.resumeViews ?? prev.resumeViews,
        terminalCommands: data.terminalUsage ?? prev.terminalCommands,
        failedLogins24h: data.failedLogins ?? prev.failedLogins24h,
        avgDurationSec: data.avgSessionTime ?? prev.avgDurationSec,
        bounceRate: data.bounceRate ?? prev.bounceRate,
      }));
      if (data.funnel) setFunnel(data.funnel);
      if (data.projectCounts) setProjectCounts(data.projectCounts);
      if (data.certCounts) setCertCounts(data.certCounts);
      if (data.terminalCommandCounts) setCmdCounts(data.terminalCommandCounts);
      if (data.sectionAvgSeconds) setSectionAvg(data.sectionAvgSeconds);
      if (data.campaignCounts) setCampaignCounts(data.campaignCounts);
      if (data.campaignStats) setCampaignStats(data.campaignStats);
      if (data.deviceCounts) setDeviceCounts(data.deviceCounts);
      if (data.countryCounts) setCountryCounts(data.countryCounts);
      if (data.liveEvents) setLiveEvents(data.liveEvents);
      if (data.recentLogs) setRecentLogs(data.recentLogs);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const supabase = supabaseRef.current;
    const channel = supabase
      .channel('ops-overview-realtime-v4')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'portfolio_events' },
        (payload: { new: Record<string, unknown> }) => {
          const ev = payload.new as {
            id: string;
            event_type: string;
            event_name?: string;
            visitor_id?: string;
            created_at: string;
          };
          setLiveEvents((prev) => [ev, ...prev.slice(0, 24)]);
          if (ev.event_type === 'RESUME_DOWNLOAD') {
            setStats((s) => ({ ...s, resumeDownloads: s.resumeDownloads + 1 }));
          } else if (ev.event_type === 'RESUME_VIEW') {
            setStats((s) => ({ ...s, resumeViews: s.resumeViews + 1 }));
          } else if (ev.event_type === 'TERMINAL_COMMAND') {
            setStats((s) => ({ ...s, terminalCommands: s.terminalCommands + 1 }));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'portfolio_audit_logs' },
        (payload: { new: Record<string, unknown> }) => {
          const log = payload.new as {
            id: string;
            action: string;
            actor: string;
            resource_type: string;
            ip_address?: string;
            created_at: string;
          };
          setRecentLogs((prev) => [log, ...prev.slice(0, 11)]);
          if (log.action === 'FAILED_LOGIN') {
            setStats((s) => ({ ...s, failedLogins24h: s.failedLogins24h + 1 }));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'portfolio_contacts' },
        () => refreshMetrics()
      )
      .subscribe((status: string) => {
        setRealtimeActive(status === 'SUBSCRIBED');
      });

    const poll = setInterval(refreshMetrics, 30_000);
    return () => {
      supabase.removeChannel(channel);
      clearInterval(poll);
    };
  }, [refreshMetrics]);

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyInput.trim()) return;
    setCreatingCampaign(true);
    try {
      const res = await createCampaignAction(companyInput, roleInput);
      setTrackedCampaigns(res.campaigns);
      setCompanyInput('');
      setRoleInput('');
    } finally {
      setCreatingCampaign(false);
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    const res = await deleteCampaignAction(id);
    setTrackedCampaigns(res.campaigns);
  };

  const handleCopyCampaignUrl = (c: TrackedCampaign) => {
    const origin =
      typeof window !== 'undefined' && window.location.hostname === 'localhost'
        ? 'https://www.webjothishanalyst.site'
        : typeof window !== 'undefined'
        ? window.location.origin
        : 'https://www.webjothishanalyst.site';
    const url = `${origin}/?utm_source=application&utm_campaign=${encodeURIComponent(c.slug)}`;
    navigator.clipboard.writeText(url);
    setCopiedId(c.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSendDigest = async () => {
    setSendingDigest(true);
    setDigestStatus(null);
    try {
      const res = await fetch('/api/ops/digest', { method: 'POST' });
      const json = await res.json();
      setDigestStatus(res.ok ? 'Digest pushed to webhook.' : json.error || 'Digest failed.');
    } finally {
      setSendingDigest(false);
    }
  };

  const exportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Active Visitors', stats.activeVisitors],
      ['High-Intent Visitors', stats.highIntentVisitors],
      ['Unread Contacts', stats.unreadContacts],
      ['7d Sessions', stats.sessions7d],
      ['7d New Visitors', stats.visitors7d],
      ['Funnel Visitors', funnel.visitors],
      ['Funnel Lab/Project Engaged', funnel.engaged],
      ['Funnel Resume Reached', funnel.resume],
      ['Funnel Contact Submitted', funnel.contacts],
      ['Resume Views', stats.resumeViews],
      ['Resume Downloads', stats.resumeDownloads],
      ['Terminal Commands', stats.terminalCommands],
      ['Failed Logins (24h)', stats.failedLogins24h],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ops-4.0-metrics-${format(new Date(), 'yyyyMMdd-HHmm')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const maxChart = Math.max(1, ...dailyChart.map((d) => d.sessions));
  const topProjects = Object.entries(projectCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topCerts = Object.entries(certCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topCmds = Object.entries(cmdCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const topSections = Object.entries(sectionAvg).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topCampaigns = Object.entries(campaignCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topDevices = Object.entries(deviceCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const topCountries = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);

  const resumeConversion =
    stats.resumeViews > 0
      ? Math.min(100, Math.round((stats.resumeDownloads / stats.resumeViews) * 100))
      : stats.resumeDownloads > 0
      ? 100
      : 0;

  const funnelBase = Math.max(1, funnel.visitors);
  const funnelSteps = [
    { label: 'Unique Visitors', count: funnel.visitors, pct: 100, color: 'bg-blue-400' },
    {
      label: 'Projects / Labs / Shell',
      count: funnel.engaged,
      pct: Math.round((funnel.engaged / funnelBase) * 100),
      color: 'bg-emerald-500',
    },
    {
      label: 'Resume View / DL',
      count: funnel.resume,
      pct: Math.round((funnel.resume / funnelBase) * 100),
      color: 'bg-amber-400',
    },
    {
      label: 'Contact Submitted',
      count: funnel.contacts,
      pct: Math.round((funnel.contacts / funnelBase) * 100),
      color: 'bg-[#E4002B]',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-surface pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#E4002B]">
            {'// OPS 5.0 · COMMAND INTELLIGENCE'}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">Portfolio Overview</h1>
          {digestStatus && (
            <p className="font-mono text-[11px] text-emerald-400 mt-1">{digestStatus}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border font-mono text-[10px] uppercase tracking-wider ${
              realtimeActive
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : 'border-surface bg-surface/10 text-muted'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                realtimeActive ? 'bg-emerald-400 animate-pulse' : 'bg-muted'
              }`}
            />
            {realtimeActive ? 'Stream Connected' : 'Sync Ready'}
          </span>
          <button
            onClick={handleSendDigest}
            disabled={sendingDigest}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-surface/15 hover:bg-surface/30 border border-surface rounded-sm font-mono text-[11px] uppercase tracking-wider text-muted hover:text-foreground transition-colors disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5 text-amber-400" />
            {sendingDigest ? 'Sending...' : 'Digest'}
          </button>
          <button
            onClick={refreshMetrics}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-surface/15 hover:bg-surface/30 border border-surface rounded-sm font-mono text-[11px] uppercase tracking-wider text-muted hover:text-foreground transition-colors"
          >
            <RefreshCcw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-foreground text-background rounded-sm font-mono text-[11px] uppercase tracking-wider font-medium hover:opacity-90 transition-opacity"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Link
          href="/ops/visitors"
          className="p-4 bg-surface/10 border border-surface hover:border-emerald-500/40 rounded-sm transition-colors"
        >
          <div className="flex items-center justify-between text-muted">
            <span className="font-mono text-[10px] uppercase tracking-widest">Active Now</span>
            <Users className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-3xl font-semibold font-mono mt-2">{stats.activeVisitors}</p>
          <p className="text-xs text-muted mt-1 font-mono">{stats.visitors7d} new in 7d</p>
        </Link>

        <Link
          href="/ops/visitors?filter=high-intent"
          className="p-4 bg-surface/10 border border-surface hover:border-amber-400/40 rounded-sm transition-colors"
        >
          <div className="flex items-center justify-between text-muted">
            <span className="font-mono text-[10px] uppercase tracking-widest">High-Intent</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-semibold font-mono mt-2">{stats.highIntentVisitors}</p>
          <p className="text-xs text-muted mt-1 font-mono inline-flex items-center gap-1">
            Inspect candidates <ArrowUpRight className="w-3 h-3" />
          </p>
        </Link>

        <Link
          href="/ops/inbox"
          className="p-4 bg-surface/10 border border-surface hover:border-[#E4002B]/40 rounded-sm transition-colors"
        >
          <div className="flex items-center justify-between text-muted">
            <span className="font-mono text-[10px] uppercase tracking-widest">Unread Leads</span>
            <MessageSquare
              className={`w-4 h-4 ${stats.unreadContacts > 0 ? 'text-[#E4002B]' : 'text-muted'}`}
            />
          </div>
          <p className="text-3xl font-semibold font-mono mt-2">{stats.unreadContacts}</p>
          <p className="text-xs text-muted mt-1 font-mono inline-flex items-center gap-1">
            Open pipeline <ArrowUpRight className="w-3 h-3" />
          </p>
        </Link>

        <div className="p-4 bg-surface/10 border border-surface rounded-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="font-mono text-[10px] uppercase tracking-widest">Resume Funnel</span>
            <FileDown className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-3xl font-semibold font-mono mt-2">{stats.resumeDownloads}</p>
          <p className="text-xs text-muted mt-1 font-mono inline-flex items-center gap-1.5">
            <Eye className="w-3 h-3" /> {stats.resumeViews} views · {resumeConversion}% conv
          </p>
        </div>

        <Link
          href="/ops/security"
          className="col-span-2 lg:col-span-1 p-4 bg-surface/10 border border-surface hover:border-[#E4002B]/40 rounded-sm transition-colors"
        >
          <div className="flex items-center justify-between text-muted">
            <span className="font-mono text-[10px] uppercase tracking-widest">Auth Alerts</span>
            <ShieldAlert
              className={`w-4 h-4 ${stats.failedLogins24h > 0 ? 'text-[#E4002B]' : 'text-emerald-500'}`}
            />
          </div>
          <p className="text-3xl font-semibold font-mono mt-2">{stats.failedLogins24h}</p>
          <p className="text-xs text-muted mt-1 font-mono">
            Avg {formatDuration(stats.avgDurationSec)} · {stats.bounceRate}% bounce
          </p>
        </Link>
      </div>

      {/* Ops 4.0 Tracked Application Links & Company ROI */}
      <section className="border border-surface bg-surface/5 rounded-sm p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-mono uppercase tracking-widest text-foreground flex items-center gap-2">
              <Link2 className="w-3.5 h-3.5 text-emerald-400" /> Tracked Application Links &amp; Company ROI
            </h2>
            <p className="text-xs text-muted font-mono mt-0.5">
              Create company-specific UTM links to monitor when hiring teams visit, download your resume, or contact you.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateCampaign} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            required
            value={companyInput}
            onChange={(e) => setCompanyInput(e.target.value)}
            placeholder="Company (e.g. CrowdStrike)"
            className="sm:col-span-5 bg-background/70 border border-surface rounded-sm px-3 py-2 text-xs font-mono text-foreground outline-none"
          />
          <input
            type="text"
            value={roleInput}
            onChange={(e) => setRoleInput(e.target.value)}
            placeholder="Role (e.g. SOC L1)"
            className="sm:col-span-5 bg-background/70 border border-surface rounded-sm px-3 py-2 text-xs font-mono text-foreground outline-none"
          />
          <button
            type="submit"
            disabled={creatingCampaign}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-foreground text-background rounded-sm font-mono text-[10px] uppercase tracking-wider font-semibold hover:opacity-90 disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" /> Generate
          </button>
        </form>

        {trackedCampaigns.length > 0 && (
          <div className="overflow-x-auto border border-surface rounded-sm bg-background/40">
            <table className="w-full text-left font-mono text-xs whitespace-nowrap">
              <thead className="bg-surface/20 text-[10px] uppercase text-muted border-b border-surface">
                <tr>
                  <th className="px-3.5 py-2 font-normal">Company / Role</th>
                  <th className="px-3.5 py-2 font-normal">UTM Tag</th>
                  <th className="px-3.5 py-2 font-normal text-right">Visits</th>
                  <th className="px-3.5 py-2 font-normal text-right">Resume DLs</th>
                  <th className="px-3.5 py-2 font-normal text-right">Contacts</th>
                  <th className="px-3.5 py-2 font-normal text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface">
                {trackedCampaigns.map((c) => {
                  const s = campaignStats[c.slug] || { visits: 0, resumeDownloads: 0, contacts: 0 };
                  return (
                    <tr key={c.id} className="hover:bg-surface/15">
                      <td className="px-3.5 py-2.5 text-foreground">
                        {c.company} <span className="text-muted">· {c.role}</span>
                      </td>
                      <td className="px-3.5 py-2.5 text-emerald-400">{c.slug}</td>
                      <td className="px-3.5 py-2.5 text-right">{s.visits}</td>
                      <td className="px-3.5 py-2.5 text-right">{s.resumeDownloads}</td>
                      <td className="px-3.5 py-2.5 text-right">{s.contacts}</td>
                      <td className="px-3.5 py-2.5 text-right space-x-2">
                        <button
                          onClick={() => handleCopyCampaignUrl(c)}
                          className="inline-flex items-center gap-1 px-2 py-1 border border-surface hover:bg-surface/30 rounded-sm text-[10px] uppercase"
                        >
                          {copiedId === c.id ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          {copiedId === c.id ? 'Copied' : 'Copy Link'}
                        </button>
                        <button
                          onClick={() => handleDeleteCampaign(c.id)}
                          className="inline-flex items-center px-2 py-1 border border-surface text-red-400 hover:bg-red-500/10 rounded-sm text-[10px]"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Conversion Funnel + 7-Day Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-5 bg-surface/10 border border-surface rounded-sm space-y-4">
          <div>
            <h2 className="text-xs font-mono uppercase tracking-widest text-foreground">
              Recruiter Conversion Funnel
            </h2>
            <p className="text-xs text-muted font-mono mt-0.5">
              Visitor progression from landing to lead
            </p>
          </div>
          <div className="space-y-3 pt-1">
            {funnelSteps.map((step) => (
              <div key={step.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-foreground">{step.label}</span>
                  <span className="text-muted">
                    {step.count} ({step.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-surface/25 rounded-sm overflow-hidden">
                  <div
                    className={`h-full ${step.color} rounded-sm transition-all`}
                    style={{ width: `${Math.max(step.count > 0 ? 6 : 0, step.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 p-5 bg-surface/10 border border-surface rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xs font-mono uppercase tracking-widest text-foreground">
                7-Day Session &amp; Visitor Activity
              </h2>
              <p className="text-xs text-muted font-mono mt-0.5">
                {stats.sessions7d} sessions · {stats.terminalCommands} terminal executions total
              </p>
            </div>
            {hoveredDay && (
              <span className="font-mono text-[10px] px-2 py-1 border border-surface bg-background/80 rounded-sm text-foreground">
                {hoveredDay}
              </span>
            )}
          </div>

          <div className="grid grid-cols-7 gap-3 h-40 items-end pt-2">
            {dailyChart.map((d) => {
              const sessPct = Math.max(8, Math.round((d.sessions / maxChart) * 100));
              const visPct = Math.max(6, Math.round((d.uniqueVisitors / maxChart) * 100));
              const dayLabel = format(new Date(d.date + 'T00:00:00'), 'MMM d');
              return (
                <div
                  key={d.date}
                  onMouseEnter={() =>
                    setHoveredDay(`${dayLabel}: ${d.sessions} sessions / ${d.uniqueVisitors} unique`)
                  }
                  onMouseLeave={() => setHoveredDay(null)}
                  className="flex flex-col items-center gap-2 h-full justify-end cursor-default group"
                >
                  <span className="text-[10px] font-mono text-muted group-hover:text-foreground transition-colors">
                    {d.sessions}
                  </span>
                  <div className="w-full bg-surface/20 border border-surface/50 rounded-sm h-24 flex items-end justify-center gap-1 px-1 pb-0.5 overflow-hidden">
                    <div
                      className="w-1/2 bg-[#E4002B]/80 group-hover:bg-[#E4002B] transition-all rounded-t-sm"
                      style={{ height: `${sessPct}%` }}
                    />
                    <div
                      className="w-1/2 bg-emerald-500/70 group-hover:bg-emerald-400 transition-all rounded-t-sm"
                      style={{ height: `${visPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-muted">
                    {format(new Date(d.date + 'T00:00:00'), 'EEE')}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-surface flex items-center gap-5 text-[10px] font-mono text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#E4002B]" /> Sessions
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Unique Visitors
            </span>
          </div>
        </div>
      </div>

      {/* Attribution, Section Time & Geo/Devices */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-surface/10 border border-surface rounded-sm">
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted mb-4 flex items-center gap-2">
            <Tag className="w-3.5 h-3.5 text-[#E4002B]" /> Campaigns &amp; Referrers
          </h2>
          <RankedBars
            items={topCampaigns}
            colorClass="bg-[#E4002B]"
            emptyText="Use tracked links above to capture attribution."
          />
        </div>

        <div className="p-5 bg-surface/10 border border-surface rounded-sm">
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted mb-4 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-blue-400" /> Avg Section Dwell Time
          </h2>
          <RankedBars
            items={topSections}
            colorClass="bg-blue-400"
            suffix="s"
            emptyText="Section exit dwell times will appear here."
          />
        </div>

        <div className="p-5 bg-surface/10 border border-surface rounded-sm space-y-4">
          <div>
            <h2 className="text-xs font-mono uppercase tracking-widest text-muted mb-2.5 flex items-center gap-2">
              <Monitor className="w-3.5 h-3.5" /> Devices
            </h2>
            <RankedBars items={topDevices} colorClass="bg-emerald-500" emptyText="No device data." />
          </div>
          <div className="border-t border-surface pt-3">
            <h2 className="text-xs font-mono uppercase tracking-widest text-muted mb-2.5 flex items-center gap-2">
              <Globe className="w-3.5 h-3.5" /> Locations
            </h2>
            <RankedBars items={topCountries} colorClass="bg-amber-400" emptyText="No geo data." />
          </div>
        </div>
      </div>

      {/* Projects, Certifications, Terminal Commands */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-surface/10 border border-surface rounded-sm">
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted mb-4 flex items-center gap-2">
            <Box className="w-3.5 h-3.5 text-[#E4002B]" /> Top Projects Opened
          </h2>
          <RankedBars items={topProjects} colorClass="bg-[#E4002B]" emptyText="No project events yet." />
        </div>

        <div className="p-5 bg-surface/10 border border-surface rounded-sm">
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted mb-4 flex items-center gap-2">
            <Award className="w-3.5 h-3.5 text-amber-400" /> Credentials Viewed / Verified
          </h2>
          <RankedBars items={topCerts} colorClass="bg-amber-400" emptyText="No certificate clicks yet." />
        </div>

        <div className="p-5 bg-surface/10 border border-surface rounded-sm">
          <h2 className="text-xs font-mono uppercase tracking-widest text-muted mb-4 flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" /> Terminal Commands
          </h2>
          <RankedBars items={topCmds} colorClass="bg-emerald-500" emptyText="No terminal commands logged yet." />
        </div>
      </div>

      {/* Live Streams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 bg-surface/10 border border-surface rounded-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-mono uppercase tracking-widest text-foreground flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-emerald-500" /> Live Event Stream
            </h2>
            <Link href="/ops/visitors" className="text-[10px] font-mono uppercase text-muted hover:text-foreground">
              Visitors →
            </Link>
          </div>
          <div className="divide-y divide-surface max-h-80 overflow-y-auto pr-1">
            {liveEvents.length > 0 ? (
              liveEvents.map((ev) => (
                <div key={ev.id} className="py-2.5 flex items-center justify-between gap-3 text-xs font-mono">
                  <div className="min-w-0">
                    <p className="text-foreground truncate">{ev.event_name || ev.event_type}</p>
                    <p className="text-[10px] text-muted truncate">
                      {ev.event_type} · {ev.visitor_id?.slice(0, 8) || 'anon'}
                    </p>
                  </div>
                  <span className="text-[10px] text-muted shrink-0">
                    {formatDistanceToNow(new Date(ev.created_at), { addSuffix: true })}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-xs font-mono text-muted">Waiting for visitor telemetry...</p>
            )}
          </div>
        </div>

        <div className="p-5 bg-surface/10 border border-surface rounded-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-mono uppercase tracking-widest text-foreground flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-[#E4002B]" /> Admin &amp; Auth Audit Stream
            </h2>
            <Link href="/ops/security" className="text-[10px] font-mono uppercase text-muted hover:text-foreground">
              Security Log →
            </Link>
          </div>
          <div className="divide-y divide-surface max-h-80 overflow-y-auto pr-1">
            {recentLogs.length > 0 ? (
              recentLogs.map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs font-mono">
                  <div className="min-w-0">
                    <p
                      className={`truncate font-medium ${
                        log.action.includes('FAILED') || log.action.includes('BLOCK')
                          ? 'text-[#E4002B]'
                          : 'text-foreground'
                      }`}
                    >
                      {log.action}
                    </p>
                    <p className="text-[10px] text-muted truncate">
                      {log.actor} · {log.ip_address || log.resource_type}
                    </p>
                  </div>
                  <span className="text-[10px] text-muted shrink-0">
                    {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-xs font-mono text-muted">No audit logs yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
