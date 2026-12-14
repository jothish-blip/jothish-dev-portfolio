'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { format, formatDistanceToNow } from 'date-fns';
import {
  Search,
  CheckCircle2,
  Archive,
  Trash2,
  Mail,
  MapPin,
  Monitor,
  Clock,
  Globe,
  Save,
  ExternalLink,
  Download,
  Send,
  Flag,
  Briefcase,
} from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

export type InboxContact = {
  id: string;
  intent: string;
  name: string;
  email: string;
  context_info?: string;
  message: string;
  status: string;
  priority?: string;
  tags?: string[];
  notes?: string;
  created_at: string;
  visitor?: {
    visitor_id: string;
    country: string;
    city: string;
    browser: string;
    os: string;
    device_type: string;
    public_ip?: string;
    referrer?: string;
    time_on_site?: number;
    projects_viewed?: string[];
    certs_viewed?: string[];
  };
};

const PIPELINE_STAGES = [
  { value: 'new', label: 'New Lead' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'interviewing', label: 'Interviewing' },
  { value: 'closed', label: 'Closed' },
] as const;

function extractStage(tags?: string[]): string {
  const found = (tags || []).find((t) => t.startsWith('stage:'));
  return found ? found.slice(6) : 'new';
}

const REPLY_TEMPLATES = [
  {
    label: 'SOC Interview Reply',
    build: (c: InboxContact) => ({
      subject: `Re: ${c.intent || 'SOC Opportunity'} — Jothish Gandham`,
      body: `Hi ${c.name},\n\nThank you for reaching out regarding ${c.context_info || c.intent || 'the opportunity'}. I would be glad to connect and discuss how my SOC L1 monitoring, log triage, and Linux hardening labs align with your team.\n\nPlease let me know a convenient time for a call.\n\nBest regards,\nJothish Gandham`,
    }),
  },
  {
    label: 'Technical / Project Follow-Up',
    build: (c: InboxContact) => ({
      subject: `Following up on your message — Jothish Gandham`,
      body: `Hi ${c.name},\n\nThanks for getting in touch. Happy to share more details on the walkthroughs and detection workflows you asked about.\n\nBest regards,\nJothish Gandham`,
    }),
  },
];

export default function InboxClient({
  initialContacts,
  initialSelectedId,
}: {
  initialContacts: InboxContact[];
  initialSelectedId?: string;
}) {
  const [contacts, setContacts] = useState<InboxContact[]>(initialContacts);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'replied' | 'archived' | 'interviewing'>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId || initialContacts[0]?.id || null
  );
  const [notesDraft, setNotesDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const supabaseRef = useRef(createClient());

  useEffect(() => {
    const supabase = supabaseRef.current;
    const channel = supabase
      .channel('ops-inbox-realtime-v3')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'portfolio_contacts' },
        (payload: { eventType: string; new: any; old: any }) => {
          if (payload.eventType === 'INSERT') {
            setContacts((prev) => [{ ...payload.new }, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setContacts((prev) =>
              prev.map((c) => (c.id === payload.new.id ? { ...c, ...payload.new } : c))
            );
          } else if (payload.eventType === 'DELETE') {
            setContacts((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const selected = contacts.find((c) => c.id === selectedId) || null;

  useEffect(() => {
    setNotesDraft(selected?.notes || '');
  }, [selected?.id, selected?.notes]);

  const filtered = contacts.filter((c) => {
    const q = search.toLowerCase();
    const matchesQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.message.toLowerCase().includes(q);
    if (filter === 'interviewing') {
      return matchesQuery && extractStage(c.tags) === 'interviewing';
    }
    const matchesStatus = filter === 'all' || c.status === filter;
    return matchesQuery && matchesStatus;
  });

  const patchContact = async (id: string, updates: Partial<InboxContact>) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/contact/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleStageChange = async (contact: InboxContact, nextStage: string) => {
    const nonStageTags = (contact.tags || []).filter((t) => !t.startsWith('stage:'));
    await patchContact(contact.id, { tags: [...nonStageTags, `stage:${nextStage}`] });
  };

  const deleteContact = async (id: string) => {
    if (!window.confirm('Permanently delete this message?')) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/contact/${id}`, { method: 'DELETE' });
      if (res.ok) {
        const remaining = contacts.filter((c) => c.id !== id);
        setContacts(remaining);
        if (selectedId === id) setSelectedId(remaining[0]?.id || null);
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleTemplateReply = async (c: InboxContact, tplIndex: number) => {
    const { subject, body } = REPLY_TEMPLATES[tplIndex].build(c);
    window.location.href = `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (c.status !== 'replied') {
      await patchContact(c.id, { status: 'replied' });
    }
  };

  const exportLeadsCsv = () => {
    const rows = [
      ['Date', 'Name', 'Email', 'Intent', 'Priority', 'Status', 'Stage', 'Message'],
      ...filtered.map((c) => [
        c.created_at,
        c.name,
        c.email,
        c.intent || '',
        c.priority || 'normal',
        c.status || 'unread',
        extractStage(c.tags),
        c.message || '',
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-${format(new Date(), 'yyyyMMdd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const unreadTotal = contacts.filter((c) => c.status === 'unread').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-surface pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#E4002B]">
            {'// OPS 3.0 · LEAD PIPELINE'}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">
            Inbox{' '}
            {unreadTotal > 0 && (
              <span className="text-sm font-mono text-[#E4002B]">({unreadTotal} unread)</span>
            )}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'unread', 'read', 'replied', 'interviewing', 'archived'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-sm font-mono text-[10px] uppercase tracking-widest border transition-colors ${
                filter === tab
                  ? 'bg-foreground text-background border-foreground font-semibold'
                  : 'bg-surface/10 text-muted border-surface hover:text-foreground'
              }`}
            >
              {tab}
            </button>
          ))}
          <button
            onClick={exportLeadsCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-mono text-[10px] uppercase tracking-wider border border-surface bg-surface/15 hover:bg-surface/30 text-foreground"
          >
            <Download className="w-3 h-3" /> CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[620px]">
        <div className="lg:col-span-5 flex flex-col border border-surface bg-surface/5 rounded-sm overflow-hidden">
          <div className="p-3 border-b border-surface flex items-center gap-2 bg-background/40">
            <Search className="w-4 h-4 text-muted shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter name, email, message..."
              className="w-full bg-transparent text-xs font-mono outline-none text-foreground placeholder:text-muted/60"
            />
          </div>

          <div className="flex-1 divide-y divide-surface overflow-y-auto max-h-[660px]">
            {filtered.length > 0 ? (
              filtered.map((item) => {
                const isSelected = item.id === selectedId;
                const isUnread = item.status === 'unread';
                const stage = extractStage(item.tags);
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left p-4 transition-colors ${
                      isSelected ? 'bg-surface/35' : 'hover:bg-surface/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {isUnread && <span className="w-2 h-2 rounded-full bg-[#E4002B] shrink-0" />}
                        <span className="text-sm font-medium truncate text-foreground">
                          {item.name}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-muted shrink-0">
                        {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-muted truncate mt-0.5">{item.email}</p>
                    <p className="text-xs text-muted/80 line-clamp-2 mt-2">{item.message}</p>
                    <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded-sm bg-surface/30 border border-surface font-mono text-[9px] uppercase tracking-wider text-muted">
                        {item.intent || 'inquiry'}
                      </span>
                      <span className="font-mono text-[9px] uppercase tracking-wider text-muted">
                        {item.status}
                      </span>
                      {stage !== 'new' && (
                        <span className="px-1.5 py-0.5 rounded-sm bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-[9px] uppercase">
                          {stage}
                        </span>
                      )}
                      {item.priority === 'high' && (
                        <span className="px-1.5 py-0.5 rounded-sm bg-[#E4002B]/15 border border-[#E4002B]/30 text-[#E4002B] font-mono text-[9px] uppercase">
                          high
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-10 text-center font-mono text-xs text-muted uppercase tracking-widest">
                No matching leads
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 border border-surface bg-surface/5 rounded-sm p-5 sm:p-6 flex flex-col justify-between">
          {selected ? (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-surface pb-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-xl font-semibold text-foreground">{selected.name}</h2>
                    <span className="px-2 py-0.5 rounded-sm border border-surface bg-surface/20 font-mono text-[10px] uppercase tracking-widest text-muted">
                      {selected.status}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-muted mt-1">{selected.email}</p>
                  <p className="font-mono text-[10px] text-muted mt-1">
                    {format(new Date(selected.created_at), 'MMM d, yyyy · HH:mm')} · Intent:{' '}
                    <span className="text-foreground uppercase">{selected.intent}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1 border border-surface rounded-sm px-2 py-1 bg-background/50">
                    <Briefcase className="w-3 h-3 text-emerald-400" />
                    <select
                      value={extractStage(selected.tags)}
                      onChange={(e) => handleStageChange(selected, e.target.value)}
                      className="bg-transparent font-mono text-[10px] uppercase text-foreground outline-none"
                    >
                      {PIPELINE_STAGES.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="inline-flex items-center gap-1 border border-surface rounded-sm px-2 py-1 bg-background/50">
                    <Flag className="w-3 h-3 text-muted" />
                    <select
                      value={selected.priority || 'normal'}
                      onChange={(e) => patchContact(selected.id, { priority: e.target.value })}
                      className="bg-transparent font-mono text-[10px] uppercase text-foreground outline-none"
                    >
                      <option value="low">Low</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  {selected.status !== 'read' && (
                    <button
                      disabled={busyId === selected.id}
                      onClick={() => patchContact(selected.id, { status: 'read' })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-surface hover:bg-surface/25 rounded-sm font-mono text-[10px] uppercase tracking-wider text-foreground disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Read
                    </button>
                  )}
                  {selected.status !== 'archived' && (
                    <button
                      disabled={busyId === selected.id}
                      onClick={() => patchContact(selected.id, { status: 'archived' })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-surface hover:bg-surface/25 rounded-sm font-mono text-[10px] uppercase tracking-wider text-muted hover:text-foreground disabled:opacity-50"
                    >
                      <Archive className="w-3.5 h-3.5" /> Archive
                    </button>
                  )}
                  <button
                    disabled={busyId === selected.id}
                    onClick={() => deleteContact(selected.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-red-500/25 text-red-400 hover:bg-red-500/10 rounded-sm font-mono text-[10px] uppercase tracking-wider disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="bg-background/60 border border-surface p-4 rounded-sm">
                <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                  {selected.message}
                </p>
                {selected.context_info && (
                  <p className="mt-3 pt-3 border-t border-surface font-mono text-[11px] text-muted">
                    Context: {selected.context_info}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.intent || 'Portfolio Inquiry'}`)}`}
                  onClick={() => {
                    if (selected.status !== 'replied') patchContact(selected.id, { status: 'replied' });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-foreground text-background rounded-sm font-mono text-[10px] uppercase tracking-wider font-semibold hover:opacity-90"
                >
                  <Mail className="w-3.5 h-3.5" /> Blank Reply
                </a>
                {REPLY_TEMPLATES.map((tpl, idx) => (
                  <button
                    key={tpl.label}
                    onClick={() => handleTemplateReply(selected, idx)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-surface bg-surface/15 hover:bg-surface/30 rounded-sm font-mono text-[10px] uppercase tracking-wider text-foreground"
                  >
                    <Send className="w-3 h-3 text-emerald-400" /> {tpl.label}
                  </button>
                ))}
              </div>

              {selected.visitor && (
                <div className="border border-surface bg-background/40 p-4 rounded-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                      Correlated Visitor Context
                    </span>
                    <Link
                      href={`/ops/visitors?visitor=${encodeURIComponent(selected.visitor.visitor_id)}`}
                      className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-emerald-500 hover:underline"
                    >
                      Inspect Dossier <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                    <div className="flex items-center gap-1.5 text-muted">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate text-foreground">
                        {selected.visitor.city}, {selected.visitor.country}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-muted">
                      <Monitor className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate text-foreground">
                        {selected.visitor.browser} / {selected.visitor.os}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-muted">
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate text-foreground">
                        {selected.visitor.public_ip || 'Hidden'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-muted">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate text-foreground">
                        {selected.visitor.time_on_site || 0}s on site
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-mono text-[10px] uppercase tracking-widest text-muted">
                    Internal Notes
                  </label>
                  <button
                    disabled={busyId === selected.id}
                    onClick={() => patchContact(selected.id, { notes: notesDraft })}
                    className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-emerald-500 hover:underline disabled:opacity-50"
                  >
                    <Save className="w-3 h-3" /> Save Notes
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Private follow-up notes..."
                  className="w-full bg-background/60 border border-surface rounded-sm p-3 text-xs font-mono text-foreground outline-none focus:border-surface-strong"
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center font-mono text-xs uppercase tracking-widest text-muted">
              Select a lead to triage
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
