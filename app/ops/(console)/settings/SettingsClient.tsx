'use client';

import { useState } from 'react';
import {
  ShieldCheck,
  Database,
  Save,
  Trash2,
  QrCode,
  CheckCircle2,
  Loader2,
  Server,
  Copy,
  Check,
  Sliders,
  BellRing,
  FileUp,
  Send,
  Download,
} from 'lucide-react';
import { format } from 'date-fns';
import type { PortfolioControls } from '@/lib/portfolio-config-types';
import type { WebhookConfig } from '@/lib/ops-webhook';
import {
  saveOpsSettingsAction,
  savePortfolioControlsAction,
  saveWebhookConfigAction,
  importOpsBackupAction,
  startSettingsMfaEnrollAction,
  confirmSettingsMfaEnrollAction,
  unenrollMfaFactorAction,
} from './actions';

type FactorSummary = {
  id: string;
  friendlyName: string;
  createdAt: string;
};

type Props = {
  initialConfig: Record<string, string>;
  initialControls: PortfolioControls;
  initialWebhook: WebhookConfig;
  initialResumeMeta: { sizeKb: number; updatedAt: string };
  initialFactors: FactorSummary[];
  currentAal: string;
  diagnostics: {
    dbOk: boolean;
    dbLatencyMs: number;
    storageOk: boolean;
    bucketCount: number;
    nodeVersion: string;
    nextVersion: string;
    reactVersion: string;
    environment: string;
  };
};

export default function SettingsClient({
  initialConfig,
  initialControls,
  initialWebhook,
  initialResumeMeta,
  initialFactors,
  currentAal,
  diagnostics,
}: Props) {
  const [config, setConfig] = useState(initialConfig);
  const [controls, setControls] = useState<PortfolioControls>(initialControls);
  const [webhook, setWebhook] = useState<WebhookConfig>(initialWebhook);
  const [resumeMeta, setResumeMeta] = useState(initialResumeMeta);
  const [factors, setFactors] = useState(initialFactors);

  const [saving, setSaving] = useState(false);
  const [savingControls, setSavingControls] = useState(false);
  const [savingWebhook, setSavingWebhook] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [controlsMessage, setControlsMessage] = useState<string | null>(null);
  const [webhookMessage, setWebhookMessage] = useState<string | null>(null);
  const [resumeMessage, setResumeMessage] = useState<string | null>(null);
  const [cleaning, setCleaning] = useState(false);

  const [enrolling, setEnrolling] = useState(false);
  const [pendingFactor, setPendingFactor] = useState<{
    factorId: string;
    qrCode: string;
    secret: string;
  } | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    try {
      await saveOpsSettingsAction({
        enforce_mfa: config.enforce_mfa || 'strict',
        session_timeout_mins: config.session_timeout_mins || '30',
        log_retention_days: config.log_retention_days || '90',
      });
      setSaveMessage('Security & retention settings saved.');
    } catch (err: unknown) {
      setSaveMessage(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveControls = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingControls(true);
    setControlsMessage(null);
    try {
      const res = await savePortfolioControlsAction(controls);
      setControls(res.controls);
      setControlsMessage('Live portfolio controls updated.');
    } catch (err: unknown) {
      setControlsMessage(err instanceof Error ? err.message : 'Failed to update controls.');
    } finally {
      setSavingControls(false);
    }
  };

  const handleSaveWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWebhook(true);
    setWebhookMessage(null);
    try {
      const res = await saveWebhookConfigAction(webhook);
      setWebhook(res.webhook);
      setWebhookMessage('Webhook alert settings saved.');
    } catch (err: unknown) {
      setWebhookMessage(err instanceof Error ? err.message : 'Failed to save webhook.');
    } finally {
      setSavingWebhook(false);
    }
  };

  const handleTestWebhook = async () => {
    setTestingWebhook(true);
    setWebhookMessage(null);
    try {
      const res = await fetch('/api/ops/webhook-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: webhook.url }),
      });
      const json = await res.json();
      setWebhookMessage(
        res.ok ? 'Test alert delivered successfully!' : json.error || 'Webhook test failed.'
      );
    } finally {
      setTestingWebhook(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    setResumeMessage(null);
    try {
      const fd = new FormData();
      fd.set('file', file);
      const res = await fetch('/api/ops/resume', { method: 'POST', body: fd });
      const json = await res.json();
      if (res.ok) {
        setResumeMeta({ sizeKb: json.sizeKb, updatedAt: json.updatedAt });
        setResumeMessage(`Resume updated (${json.sizeKb} KB).`);
      } else {
        setResumeMessage(json.error || 'Resume upload failed.');
      }
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  const handleStartEnroll = async () => {
    setEnrolling(true);
    setMfaError(null);
    const res = await startSettingsMfaEnrollAction();
    if (res.error || !res.factorId) {
      setMfaError(res.error || 'Could not start MFA enrollment.');
    } else {
      setPendingFactor({
        factorId: res.factorId,
        qrCode: res.qrCode || '',
        secret: res.secret || '',
      });
    }
    setEnrolling(false);
  };

  const handleConfirmEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingFactor) return;
    setEnrolling(true);
    setMfaError(null);
    const res = await confirmSettingsMfaEnrollAction(pendingFactor.factorId, totpCode);
    if (res.error) {
      setMfaError(res.error);
    } else {
      setFactors((prev) => [
        ...prev,
        {
          id: pendingFactor.factorId,
          friendlyName: 'Portfolio Admin TOTP',
          createdAt: new Date().toISOString(),
        },
      ]);
      setPendingFactor(null);
      setTotpCode('');
    }
    setEnrolling(false);
  };

  const handleRemoveFactor = async (id: string) => {
    if (
      !window.confirm(
        'Remove this authenticator? If strict MFA is enabled, you will enroll a new one on next sign-in.'
      )
    ) {
      return;
    }
    setMfaError(null);
    const res = await unenrollMfaFactorAction(id);
    if (res.error) {
      setMfaError(res.error);
    } else {
      setFactors((prev) => prev.filter((f) => f.id !== id));
    }
  };

  const handleCleanup = async (target: 'sessions' | 'audit') => {
    const days = Number(config.log_retention_days) || 30;
    const label = target === 'audit' ? 'audit logs' : 'visitor sessions';
    if (!window.confirm(`Purge ${label} older than ${days} days?`)) return;
    setCleaning(true);
    setSaveMessage(null);
    try {
      const res = await fetch('/api/ops/system/cleanup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ days, target }),
      });
      const json = await res.json();
      if (res.ok) {
        setSaveMessage(`Cleanup complete: ${json.deletedRows ?? 0} ${label} removed.`);
      } else {
        setSaveMessage(json.error || 'Cleanup failed.');
      }
    } finally {
      setCleaning(false);
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaveMessage(null);
    try {
      const text = await file.text();
      const res = await importOpsBackupAction(text);
      if (res.policyUpdates) {
        setConfig((prev) => ({ ...prev, ...res.policyUpdates }));
      }
      if (res.controlsRestored) {
        setControls(res.controlsRestored);
      }
      setSaveMessage('Backup restored successfully.');
    } catch (err: unknown) {
      setSaveMessage(err instanceof Error ? err.message : 'Failed to import backup.');
    } finally {
      e.target.value = '';
    }
  };

  const exportOpsBackupJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      securityPolicy: config,
      portfolioControls: controls,
      webhookWorkOnly: webhook.workOnly,
      webhookConfigured: Boolean(webhook.url),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ops-config-backup-${format(new Date(), 'yyyyMMdd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-surface pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#E4002B]">
            {'// OPS 5.0 · CONFIGURATION & CONTROLS'}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">
            Settings, Alerts, Resume &amp; MFA
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-surface bg-surface/15 hover:bg-surface/30 rounded-sm font-mono text-[10px] uppercase tracking-wider cursor-pointer">
            <FileUp className="w-3.5 h-3.5" /> Restore Config (.json)
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={exportOpsBackupJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-surface bg-surface/15 hover:bg-surface/30 rounded-sm font-mono text-[10px] uppercase tracking-wider"
          >
            <Download className="w-3.5 h-3.5" /> Export Config (.json)
          </button>
        </div>
      </div>

      {/* Real Diagnostics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-surface/10 border border-surface rounded-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="font-mono text-[10px] uppercase tracking-widest">Database</span>
            <Database className={`w-4 h-4 ${diagnostics.dbOk ? 'text-emerald-500' : 'text-[#E4002B]'}`} />
          </div>
          <p className="font-mono text-lg font-semibold mt-2">
            {diagnostics.dbOk ? `${diagnostics.dbLatencyMs} ms` : 'Error'}
          </p>
          <p className="font-mono text-[10px] text-muted mt-1">Supabase Postgres</p>
        </div>

        <div className="p-4 bg-surface/10 border border-surface rounded-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="font-mono text-[10px] uppercase tracking-widest">Storage</span>
            <Server className={`w-4 h-4 ${diagnostics.storageOk ? 'text-emerald-500' : 'text-[#E4002B]'}`} />
          </div>
          <p className="font-mono text-lg font-semibold mt-2">
            {diagnostics.storageOk ? `${diagnostics.bucketCount} buckets` : 'Error'}
          </p>
          <p className="font-mono text-[10px] text-muted mt-1">Supabase Storage</p>
        </div>

        <div className="p-4 bg-surface/10 border border-surface rounded-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="font-mono text-[10px] uppercase tracking-widest">Assurance</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="font-mono text-lg font-semibold mt-2 uppercase">{currentAal}</p>
          <p className="font-mono text-[10px] text-muted mt-1">
            {factors.length} verified TOTP factor{factors.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="p-4 bg-surface/10 border border-surface rounded-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="font-mono text-[10px] uppercase tracking-widest">Runtime</span>
            <Server className="w-4 h-4 text-blue-400" />
          </div>
          <p className="font-mono text-lg font-semibold mt-2">{diagnostics.nodeVersion}</p>
          <p className="font-mono text-[10px] text-muted mt-1">
            Next {diagnostics.nextVersion} · {diagnostics.environment}
          </p>
        </div>
      </div>

      {/* Live Portfolio Feature Controls */}
      <section className="border border-surface bg-surface/5 rounded-sm p-5 sm:p-6">
        <form onSubmit={handleSaveControls} className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-mono text-xs uppercase tracking-widest text-foreground flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-[#E4002B]" /> Live Public Portfolio Controls
              </h2>
              <p className="text-xs text-muted mt-1">
                Toggle sections and notices on the public site without redeploying.
              </p>
            </div>
            <button
              type="submit"
              disabled={savingControls}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-foreground text-background rounded-sm font-mono text-[10px] uppercase tracking-wider font-semibold hover:opacity-90 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {savingControls ? 'Applying...' : 'Apply Live Controls'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="flex items-center justify-between p-3.5 border border-surface bg-background/50 rounded-sm cursor-pointer">
              <div>
                <p className="font-mono text-xs text-foreground">Independent Labs</p>
                <p className="font-mono text-[10px] text-muted">Show Featured Builds 09 &amp; 10</p>
              </div>
              <input
                type="checkbox"
                checked={controls.show_independent_projects}
                onChange={(e) =>
                  setControls((p) => ({ ...p, show_independent_projects: e.target.checked }))
                }
                className="h-4 w-4 accent-[#E4002B]"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 border border-surface bg-background/50 rounded-sm cursor-pointer">
              <div>
                <p className="font-mono text-xs text-foreground">Cyber Terminal</p>
                <p className="font-mono text-[10px] text-muted">Enable interactive CLI section</p>
              </div>
              <input
                type="checkbox"
                checked={controls.show_terminal}
                onChange={(e) => setControls((p) => ({ ...p, show_terminal: e.target.checked }))}
                className="h-4 w-4 accent-[#E4002B]"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 border border-surface bg-background/50 rounded-sm cursor-pointer">
              <div>
                <p className="font-mono text-xs text-foreground">Contact Intake</p>
                <p className="font-mono text-[10px] text-muted">Accept public contact messages</p>
              </div>
              <input
                type="checkbox"
                checked={controls.contact_open}
                onChange={(e) => setControls((p) => ({ ...p, contact_open: e.target.checked }))}
                className="h-4 w-4 accent-[#E4002B]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted">
                Availability Label
              </label>
              <input
                type="text"
                value={controls.availability_text}
                onChange={(e) =>
                  setControls((p) => ({ ...p, availability_text: e.target.value }))
                }
                placeholder="SOC Analyst L1 · Open for Opportunities"
                className="w-full bg-background/70 border border-surface rounded-sm px-3 py-2 text-xs font-mono text-foreground outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted">
                Top Notice Banner (leave empty to hide)
              </label>
              <input
                type="text"
                value={controls.announcement_banner}
                onChange={(e) =>
                  setControls((p) => ({ ...p, announcement_banner: e.target.value }))
                }
                placeholder="e.g. New Linux SOC Incident Report Published"
                className="w-full bg-background/70 border border-surface rounded-sm px-3 py-2 text-xs font-mono text-foreground outline-none"
              />
            </div>
          </div>

          {controlsMessage && (
            <p className="font-mono text-xs text-emerald-400">{controlsMessage}</p>
          )}
        </form>
      </section>

      {/* Webhook Lead Alerts & Resume PDF Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="border border-surface bg-surface/5 rounded-sm p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-foreground flex items-center gap-2">
              <BellRing className="w-3.5 h-3.5 text-amber-400" /> Instant Lead Webhook Alerts
            </h2>
            <p className="text-xs text-muted mt-1">
              Receive Discord, Slack, or JSON POST alerts whenever a new lead submits Contact.
            </p>
          </div>

          <form onSubmit={handleSaveWebhook} className="space-y-4">
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted">
                Webhook URL
              </label>
              <input
                type="url"
                value={webhook.url}
                onChange={(e) => setWebhook((p) => ({ ...p, url: e.target.value }))}
                placeholder="https://discord.com/api/webhooks/..."
                className="w-full bg-background/70 border border-surface rounded-sm px-3 py-2 text-xs font-mono text-foreground outline-none"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs font-mono text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={webhook.workOnly}
                onChange={(e) => setWebhook((p) => ({ ...p, workOnly: e.target.checked }))}
                className="h-4 w-4 accent-[#E4002B]"
              />
              Only alert on Work &amp; Internship inquiries
            </label>

            {webhookMessage && (
              <p className="font-mono text-xs text-emerald-400">{webhookMessage}</p>
            )}

            <div className="flex flex-wrap gap-2 justify-end pt-2 border-t border-surface">
              <button
                type="button"
                disabled={testingWebhook || !webhook.url}
                onClick={handleTestWebhook}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-surface bg-surface/15 hover:bg-surface/30 rounded-sm font-mono text-[10px] uppercase tracking-wider disabled:opacity-50"
              >
                <Send className="w-3 h-3" /> {testingWebhook ? 'Sending...' : 'Send Test'}
              </button>
              <button
                type="submit"
                disabled={savingWebhook}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-foreground text-background rounded-sm font-mono text-[10px] uppercase tracking-wider font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" /> {savingWebhook ? 'Saving...' : 'Save Webhook'}
              </button>
            </div>
          </form>
        </section>

        <section className="border border-surface bg-surface/5 rounded-sm p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-foreground flex items-center gap-2">
              <FileUp className="w-3.5 h-3.5 text-blue-400" /> Resume PDF Manager
            </h2>
            <p className="text-xs text-muted mt-1">
              Replace `public/Jothish_Gandham_SOC_Analyst_L1_Resume.pdf` served by `/resume`.
            </p>
          </div>

          <div className="p-4 border border-surface bg-background/50 rounded-sm space-y-1.5 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-muted">Active File</span>
              <span className="text-foreground">Jothish_Gandham_SOC_Analyst_L1_Resume.pdf</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">File Size</span>
              <span className="text-foreground">
                {resumeMeta.sizeKb > 0 ? `${resumeMeta.sizeKb} KB` : 'Unknown'}
              </span>
            </div>
            {resumeMeta.updatedAt && (
              <div className="flex justify-between">
                <span className="text-muted">Last Modified</span>
                <span className="text-foreground">
                  {format(new Date(resumeMeta.updatedAt), 'MMM d, yyyy HH:mm')}
                </span>
              </div>
            )}
          </div>

          {resumeMessage && (
            <p className="font-mono text-xs text-emerald-400">{resumeMessage}</p>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-surface">
            <a
              href="/Jothish_Gandham_SOC_Analyst_L1_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[10px] uppercase tracking-wider text-blue-400 hover:underline"
            >
              Preview Active PDF →
            </a>
            <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-foreground text-background rounded-sm font-mono text-[10px] uppercase tracking-wider font-semibold cursor-pointer hover:opacity-90">
              <FileUp className="w-3.5 h-3.5" />
              {uploadingResume ? 'Uploading...' : 'Upload Replacement PDF'}
              <input
                type="file"
                accept="application/pdf,.pdf"
                disabled={uploadingResume}
                onChange={handleResumeUpload}
                className="hidden"
              />
            </label>
          </div>
        </section>
      </div>

      {/* MFA & Retention */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="border border-surface bg-surface/5 rounded-sm p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-mono text-xs uppercase tracking-widest text-foreground">
                Authenticator Apps (TOTP MFA)
              </h2>
              <p className="text-xs text-muted mt-1">
                Manage 6-digit TOTP factors used at `/ops/login/mfa`.
              </p>
            </div>
            {!pendingFactor && (
              <button
                onClick={handleStartEnroll}
                disabled={enrolling}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-foreground text-background rounded-sm font-mono text-[10px] uppercase tracking-wider font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {enrolling ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <QrCode className="w-3.5 h-3.5" />
                )}
                Add Authenticator
              </button>
            )}
          </div>

          {mfaError && (
            <div className="p-3 border border-red-500/25 bg-red-500/10 rounded-sm text-xs font-mono text-red-400">
              {mfaError}
            </div>
          )}

          {pendingFactor && (
            <form
              onSubmit={handleConfirmEnroll}
              className="border border-surface bg-background/60 p-4 rounded-sm space-y-4"
            >
              <p className="text-xs text-muted">
                Scan this QR code in Google Authenticator / Authy / 1Password, then enter the 6-digit code to activate:
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div
                  className="bg-white p-2 rounded-sm shrink-0 [&>svg]:w-32 [&>svg]:h-32"
                  dangerouslySetInnerHTML={{ __html: pendingFactor.qrCode }}
                />
                <div className="flex-1 w-full space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(pendingFactor.secret);
                      setCopiedSecret(true);
                      setTimeout(() => setCopiedSecret(false), 1800);
                    }}
                    className="w-full flex items-center justify-between px-3 py-1.5 border border-surface bg-surface/20 rounded-sm font-mono text-[11px] text-muted hover:text-foreground"
                  >
                    <span className="truncate pr-2">{pendingFactor.secret}</span>
                    {copiedSecret ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                    )}
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit code"
                    required
                    className="w-full bg-background border border-surface rounded-sm px-3 py-2 text-sm font-mono text-center tracking-[0.35em] outline-none focus:border-[#E4002B]/50"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={enrolling}
                      className="flex-1 py-2 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-sm font-mono text-[10px] uppercase tracking-wider hover:bg-emerald-500/25"
                    >
                      Confirm &amp; Activate
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingFactor(null);
                        setTotpCode('');
                      }}
                      className="px-3 py-2 border border-surface rounded-sm font-mono text-[10px] uppercase text-muted hover:text-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          <div className="divide-y divide-surface border border-surface rounded-sm bg-background/40">
            {factors.length > 0 ? (
              factors.map((f) => (
                <div key={f.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-foreground truncate">{f.friendlyName}</p>
                      <p className="font-mono text-[10px] text-muted">
                        Added {format(new Date(f.createdAt), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveFactor(f.id)}
                    className="px-2.5 py-1 border border-surface text-red-400 hover:bg-red-500/10 rounded-sm font-mono text-[10px] uppercase"
                  >
                    Remove
                  </button>
                </div>
              ))
            ) : (
              <div className="p-4 text-xs font-mono text-muted">
                No verified TOTP authenticators enrolled yet.
              </div>
            )}
          </div>
        </section>

        <section className="border border-surface bg-surface/5 rounded-sm p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-foreground">
              Security Policy &amp; Data Retention
            </h2>
            <p className="text-xs text-muted mt-1">
              Controls MFA enforcement and automated telemetry cleanup.
            </p>
          </div>

          <form onSubmit={handleSaveConfig} className="space-y-4">
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted">
                MFA Enforcement Policy
              </label>
              <select
                value={config.enforce_mfa || 'strict'}
                onChange={(e) => setConfig((prev) => ({ ...prev, enforce_mfa: e.target.value }))}
                className="w-full bg-background/70 border border-surface rounded-sm px-3 py-2 text-xs font-mono text-foreground outline-none"
              >
                <option value="strict">
                  Strict — Require TOTP enrollment &amp; AAL2 on every login
                </option>
                <option value="optional">
                  Optional — Require AAL2 only when a TOTP factor is enrolled
                </option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  Admin Idle Timeout (min)
                </label>
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={config.session_timeout_mins || '30'}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, session_timeout_mins: e.target.value }))
                  }
                  className="w-full bg-background/70 border border-surface rounded-sm px-3 py-2 text-xs font-mono text-foreground outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  Session Retention (days)
                </label>
                <input
                  type="number"
                  min={7}
                  max={365}
                  value={config.log_retention_days || '90'}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, log_retention_days: e.target.value }))
                  }
                  className="w-full bg-background/70 border border-surface rounded-sm px-3 py-2 text-xs font-mono text-foreground outline-none"
                />
              </div>
            </div>

            {saveMessage && <p className="font-mono text-xs text-emerald-400">{saveMessage}</p>}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-surface">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCleanup('sessions')}
                  disabled={cleaning}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-sm font-mono text-[10px] uppercase tracking-wider disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {cleaning ? 'Purging...' : `Purge Sessions >${config.log_retention_days || 90}d`}
                </button>
                <button
                  type="button"
                  onClick={() => handleCleanup('audit')}
                  disabled={cleaning}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-surface text-muted hover:text-red-400 hover:border-red-500/30 rounded-sm font-mono text-[10px] uppercase tracking-wider disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Purge Audit Logs
                </button>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-foreground text-background rounded-sm font-mono text-[10px] uppercase tracking-wider font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
