"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import policy from "../policy.module.css";
import PolicyReader, { SectionLink } from "../PolicyReader";
import { 
  ShieldCheck, Database, Globe, CheckCircle2,
  Clock, Activity, Link as LinkIcon, AlertTriangle,
  Shield, Copy, Settings, Fingerprint, Box, ExternalLink,
  LayoutGrid, Server,
  Info
} from 'lucide-react';

const sections = [
  { id: 'purpose', title: '1. Why Cookies Are Used' },
  { id: 'inventory', title: '2. Cookie Inventory' },
  { id: 'categories', title: '3. Cookie Categories' },
  { id: 'local-storage', title: '4. Local Storage' },
  { id: 'third-parties', title: '5. Third-Party Services' },
  { id: 'management', title: '6. Managing Cookies' },
  { id: 'storage-types', title: '7. Browser Storage' },
  { id: 'retention', title: '8. Cookie Retention' },
  { id: 'related', title: '9. Related Policies' },
];

export default function CookiePolicy() {
  const [copiedCookie, setCopiedCookie] = useState<string | null>(null);
  const handleCopyCookie = (cookieName: string) => {
    navigator.clipboard.writeText(cookieName);
    setCopiedCookie(cookieName);
    setTimeout(() => setCopiedCookie(null), 2000);
  };

  return (
    <PolicyReader slug="cookie-policy" sections={sections} overview={<>
          {/* Cookies at a Glance Summary Card */}
          <div className="border border-surface bg-background rounded-xl p-8 shadow-sm">
            <h2 className="text-[13px] font-mono text-foreground uppercase tracking-[0.24em] font-bold mb-6 flex items-center gap-2 border-b border-surface pb-4">
              <Shield size={16} style={{ color: 'var(--accent-cookie)' }} /> Cookies at a Glance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-5 gap-x-8 text-[14px] text-foreground/80 font-medium">
              <div className="flex items-center gap-3"><CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> First-Party Cookies</div>
              <div className="flex items-center gap-3"><CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> Minimal Browser Storage</div>
              <div className="flex items-center gap-3"><CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> Security Focused</div>
              <div className="flex items-center gap-3"><CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> Optional analytics</div>
              <div className="flex items-center gap-3"><CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> No Advertising Cookies</div>
              <div className="flex items-center gap-3"><CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> No Third-Party Trackers</div>
            </div>
          </div>

          <div className="h-px w-full bg-surface my-12" />

          {/* MAIN SECTIONS */}
        </>}>
            <section id="purpose" className="scroll-mt-32 relative group outline-none" tabIndex={-1}>
              <h2 className={policy.heading}>
                <Info size={18} className="text-blue-500" /> 1. Why Cookies Are Used
                <SectionLink id="purpose" />
              </h2>
              <div className="p-6 md:p-8 bg-surface/5 border border-surface rounded-md">
                <p className="mb-4">Cookies help maintain secure sessions, remember user preferences, protect interactive features, and support basic operational analytics.</p>
                <p className="text-foreground/90 font-medium">The website does not use cookies for advertising or behavioral profiling.</p>
              </div>
            </section>

            {/* 2. Cookie Inventory */}
            <section id="inventory" className="scroll-mt-32 relative group outline-none" tabIndex={-1}>
              <h2 className={policy.heading}>
                <Database size={18} className="text-purple-500" /> 2. Cookie Inventory
                <SectionLink id="inventory" />
              </h2>
              
              <div className="hidden md:block overflow-x-auto border border-surface rounded-md">
                <table className="w-full text-left text-[14px] border-collapse bg-background">
                  <thead className="bg-surface/30">
                    <tr className="border-b border-surface text-foreground font-mono text-[10px] uppercase tracking-[0.2em]">
                      <th className="py-4 px-6 font-semibold">Cookie</th>
                      <th className="py-4 px-4 font-semibold">Type</th>
                      <th className="py-4 px-4 font-semibold w-2/5">Purpose</th>
                      <th className="py-4 px-6 font-semibold">Retention</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface">
                    <tr className="hover:bg-surface/10 transition-colors">
                      <td className="py-5 px-6 font-mono text-[13px] text-foreground font-medium">
                        <div className="flex items-center gap-2">
                          pf_vid
                          <button onClick={() => handleCopyCookie('pf_vid')} className="p-1 hover:bg-surface rounded-sm text-muted hover:text-foreground transition-colors" title="Copy Cookie Name">
                            {copiedCookie === 'pf_vid' ? <CheckCircle2 size={12} className="text-emerald-500" /> : <Copy size={12} />}
                          </button>
                        </div>
                      </td>
                      <td className="py-5 px-4"><span className="text-amber-500 bg-amber-500/10 px-2 py-1 rounded-sm text-[11px] font-mono uppercase tracking-widest border border-amber-500/20">Analytics</span></td>
                      <td className="py-5 px-4 text-muted text-[13px]">Anonymous visitor identifier to group operational events. Contains a randomly generated identifier and is not intended to directly identify an individual.</td>
                      <td className="py-5 px-6 font-mono text-[11px] text-foreground">12 Months</td>
                    </tr>
                    <tr className="hover:bg-surface/10 transition-colors">
                      <td className="py-5 px-6 font-mono text-[13px] text-foreground font-medium">
                        <div className="flex items-center gap-2">
                          pf_sid
                          <button onClick={() => handleCopyCookie('pf_sid')} className="p-1 hover:bg-surface rounded-sm text-muted hover:text-foreground transition-colors" title="Copy Cookie Name">
                            {copiedCookie === 'pf_sid' ? <CheckCircle2 size={12} className="text-emerald-500" /> : <Copy size={12} />}
                          </button>
                        </div>
                      </td>
                      <td className="py-5 px-4"><span className="text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-sm text-[11px] font-mono uppercase tracking-widest border border-emerald-500/20">Essential</span></td>
                      <td className="py-5 px-4 text-muted text-[13px]">Session continuity identifier used to track active engagement during the current browsing session.</td>
                      <td className="py-5 px-6 font-mono text-[11px] text-foreground">30 minutes</td>
                    </tr>
                    <tr className="hover:bg-surface/10 transition-colors">
                      <td className="py-5 px-6 font-mono text-[13px] text-foreground font-medium">
                        <div className="flex items-center gap-2">
                          sb-*
                          <button onClick={() => handleCopyCookie('sb-*')} className="p-1 hover:bg-surface rounded-sm text-muted hover:text-foreground transition-colors" title="Copy Cookie Name">
                            {copiedCookie === 'sb-*' ? <CheckCircle2 size={12} className="text-emerald-500" /> : <Copy size={12} />}
                          </button>
                        </div>
                      </td>
                      <td className="py-5 px-4"><span className="text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-sm text-[11px] font-mono uppercase tracking-widest border border-emerald-500/20">Essential</span></td>
                      <td className="py-5 px-4 text-muted text-[13px]">Administrator login session and authentication tokens via Supabase. Only active for administrative endpoints.</td>
                      <td className="py-5 px-6 font-mono text-[11px] text-foreground">Session</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards for Inventory */}
              <div className="md:hidden space-y-4">
                {[
                  { name: "pf_vid", type: "Analytics", typeColor: "text-amber-500 bg-amber-500/10 border-amber-500/20", desc: "Anonymous visitor identifier to group operational events. Contains a randomly generated identifier and is not intended to directly identify an individual.", duration: "12 Months" },
                  { name: "pf_sid", type: "Essential", typeColor: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20", desc: "Session continuity identifier used to track active engagement during the current browsing session.", duration: "30 minutes" },
                  { name: "sb-*", type: "Essential", typeColor: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20", desc: "Administrator login session and authentication tokens via Supabase. Only active for administrative endpoints.", duration: "Session" },
                ].map(cookie => (
                  <div key={cookie.name} className="bg-surface/5 border border-surface p-5 rounded-md">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[13px] text-foreground font-semibold">{cookie.name}</span>
                        <button onClick={() => handleCopyCookie(cookie.name)} className="p-1 hover:bg-surface rounded-sm text-muted hover:text-foreground transition-colors">
                          {copiedCookie === cookie.name ? <CheckCircle2 size={12} className="text-emerald-500" /> : <Copy size={12} />}
                        </button>
                      </div>
                      <span className={`px-2 py-1 rounded-sm text-[9px] font-mono uppercase tracking-widest border ${cookie.typeColor}`}>{cookie.type}</span>
                    </div>
                    <p className="text-[13px] text-muted mb-4">{cookie.desc}</p>
                    <div className="flex items-center gap-2">
                      <Clock size={12} className="text-muted" />
                      <span className="font-mono text-[10px] uppercase tracking-widest text-foreground">{cookie.duration}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Cookie Categories */}
            <section id="categories" className="scroll-mt-32 relative group outline-none" tabIndex={-1}>
              <h2 className={policy.heading}>
                <LayoutGrid size={18} className="text-emerald-500" /> 3. Cookie Categories
                <SectionLink id="categories" />
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-6 border border-surface bg-surface/5 rounded-md">
                  <div className="flex items-center gap-2 mb-3 text-emerald-500 font-mono text-[11px] uppercase tracking-widest font-bold"><ShieldCheck size={16}/> Essential Cookies</div>
                  <div className="font-mono text-[9px] uppercase tracking-widest bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-1 rounded-sm w-fit mb-4">Required</div>
                  <p className="text-[13px] text-muted leading-relaxed mb-4">Cannot be disabled without affecting website functionality.</p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-[12px] text-foreground/80"><span className="w-1 h-1 rounded-full bg-emerald-500" /> Session management</li>
                    <li className="flex items-center gap-2 text-[12px] text-foreground/80"><span className="w-1 h-1 rounded-full bg-emerald-500" /> Security enforcement</li>
                    <li className="flex items-center gap-2 text-[12px] text-foreground/80"><span className="w-1 h-1 rounded-full bg-emerald-500" /> Authentication workflows</li>
                  </ul>
                </div>

                <div className="p-6 border border-surface bg-surface/5 rounded-md">
                  <div className="flex items-center gap-2 mb-3 text-blue-500 font-mono text-[11px] uppercase tracking-widest font-bold"><Settings size={16}/> Functional Cookies</div>
                  <div className="font-mono text-[9px] uppercase tracking-widest bg-blue-500/10 text-blue-500 border border-blue-500/20 px-2 py-1 rounded-sm w-fit mb-4">Optional</div>
                  <p className="text-[13px] text-muted leading-relaxed mb-4">Used to remember specific user preferences across sessions.</p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-[12px] text-foreground/80"><span className="w-1 h-1 rounded-full bg-blue-500" /> Theme selection</li>
                    <li className="flex items-center gap-2 text-[12px] text-foreground/80"><span className="w-1 h-1 rounded-full bg-blue-500" /> UI State preservation</li>
                    <li className="flex items-center gap-2 text-[12px] text-foreground/80"><span className="w-1 h-1 rounded-full bg-blue-500" /> Accessibility settings</li>
                  </ul>
                </div>

                <div className="p-6 border border-surface bg-surface/5 rounded-md">
                  <div className="flex items-center gap-2 mb-3 text-amber-500 font-mono text-[11px] uppercase tracking-widest font-bold"><Activity size={16}/> Analytics Cookies</div>
                  <div className="font-mono text-[9px] uppercase tracking-widest bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-1 rounded-sm w-fit mb-4">Optional</div>
                  <p className="text-[13px] text-muted leading-relaxed">This website currently does not use analytics cookies beyond those necessary for operational functionality and performance monitoring.</p>
                  <ul className="space-y-2 mt-4">
                    <li className="flex items-center gap-2 text-[12px] text-foreground/80"><span className="w-1 h-1 rounded-full bg-amber-500" /> Anonymous identifiers</li>
                    <li className="flex items-center gap-2 text-[12px] text-foreground/80"><span className="w-1 h-1 rounded-full bg-amber-500" /> First-Party only</li>
                    <li className="flex items-center gap-2 text-[12px] text-foreground/80"><span className="w-1 h-1 rounded-full bg-amber-500" /> No Cross-Site Tracking</li>
                  </ul>
                </div>

                <div className="p-6 border border-surface bg-surface/5 rounded-md flex flex-col items-center justify-center text-center">
                  <div className="flex items-center gap-2 mb-3 text-surface-strong font-mono text-[11px] uppercase tracking-widest font-bold"><Globe size={16}/> Marketing Cookies</div>
                  <div className="font-mono text-[10px] uppercase tracking-widest bg-surface-strong/20 text-muted border border-surface-strong/30 px-3 py-1.5 rounded-sm w-fit mb-2 font-bold">None</div>
                  <p className="text-[12px] text-muted">We do not serve ads or track you across the web.</p>
                </div>
              </div>
            </section>

            {/* 4. Local Storage */}
            <section id="local-storage" className="scroll-mt-32 relative group outline-none" tabIndex={-1}>
              <h2 className={policy.heading}>
                <Box size={18} className="text-blue-500" /> 4. Local Storage
                <SectionLink id="local-storage" />
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-6 border border-surface bg-background rounded-md">
                  <h3 className="text-[15px] font-semibold text-foreground mb-4">Theme Preference</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-[13px]">
                      <span className="text-muted">Stores</span>
                      <span className="text-foreground font-medium">Dark / Light Mode</span>
                    </div>
                    <div className="flex justify-between items-center text-[13px]">
                      <span className="text-muted">Expires</span>
                      <span className="text-foreground font-medium font-mono text-[11px] uppercase tracking-widest">Until Cleared</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 border border-surface bg-background rounded-md">
                  <h3 className="text-[15px] font-semibold text-foreground mb-4">Terminal History</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-[13px]">
                      <span className="text-muted">Stores</span>
                      <span className="text-foreground font-medium">Command History</span>
                    </div>
                    <div className="flex justify-between items-center text-[13px]">
                      <span className="text-muted">Location</span>
                      <span className="text-foreground font-medium font-mono text-[11px] uppercase tracking-widest">Browser Only</span>
                    </div>
                    <div className="mt-3 pt-3 border-t border-surface text-[11px] text-emerald-500 flex items-center gap-2">
                      <ShieldCheck size={14} /> Never Sent to Server
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 5. Third-Party Services */}
            <section id="third-parties" className="scroll-mt-32 relative group outline-none" tabIndex={-1}>
              <h2 className={policy.heading}>
                <Server size={18} className="text-purple-500" /> 5. Third-Party Services
                <SectionLink id="third-parties" />
              </h2>
              <div className="overflow-x-auto border border-surface rounded-md">
                <table className="w-full text-left text-[14px] border-collapse bg-background min-w-[500px]">
                  <thead className="bg-surface/30">
                    <tr className="border-b border-surface text-foreground font-mono text-[10px] uppercase tracking-[0.2em]">
                      <th className="py-4 px-6 font-semibold">Service</th>
                      <th className="py-4 px-4 font-semibold">Uses Cookies</th>
                      <th className="py-4 px-6 font-semibold">Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface">
                    <tr className="hover:bg-surface/10 transition-colors">
                      <td className="py-4 px-6 font-medium text-foreground">Vercel</td>
                      <td className="py-4 px-4 text-muted">Platform-managed</td>
                      <td className="py-4 px-6 text-muted">Hosting & Edge Network</td>
                    </tr>
                    <tr className="hover:bg-surface/10 transition-colors">
                      <td className="py-4 px-6 font-medium text-foreground">Supabase</td>
                      <td className="py-4 px-4 text-muted">Authentication</td>
                      <td className="py-4 px-6 text-muted">Admin Login Sessions</td>
                    </tr>
                    <tr className="hover:bg-surface/10 transition-colors">
                      <td className="py-4 px-6 font-medium text-foreground">Resend</td>
                      <td className="py-4 px-4 text-muted">No</td>
                      <td className="py-4 px-6 text-muted">Email Delivery</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* 6. Managing Cookies */}
            <section id="management" className="scroll-mt-32 relative group outline-none" tabIndex={-1}>
              <h2 className={policy.heading}>
                <Settings size={18} className="text-emerald-500" /> 6. Managing Cookies
                <SectionLink id="management" />
              </h2>
              <div className="bg-surface/5 border border-surface p-6 md:p-8 rounded-md space-y-4">
                <p>Where required by applicable law, consent mechanisms may be presented before optional cookies are used. Essential cookies remain active because they are necessary for core website functionality and security.</p>
                <p className="text-foreground/90 font-medium">You can manage, view, or delete cookies through your browser settings at any time. Refer to your browser&apos;s privacy documentation for instructions.</p>
                <div className="mt-6 pt-4 border-t border-surface flex items-start gap-3">
                  <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[13px] text-muted">Blocking essential session cookies may reduce functionality, prevent authentication, or cause interactive features to fail.</p>
                </div>
              </div>
            </section>

            {/* 7. Browser Storage */}
            <section id="storage-types" className="scroll-mt-32 relative group outline-none" tabIndex={-1}>
              <h2 className={policy.heading}>
                <Fingerprint size={18} className="text-blue-500" /> 7. Browser Storage Technologies
                <SectionLink id="storage-types" />
              </h2>
              <div className="overflow-x-auto border border-surface rounded-md">
                <table className="w-full text-left text-[14px] border-collapse bg-background">
                  <thead className="bg-surface/30">
                    <tr className="border-b border-surface text-muted font-mono text-[10px] uppercase tracking-[0.2em]">
                      <th className="py-3 px-6 font-semibold">Technology</th>
                      <th className="py-3 px-6 font-semibold">Used For</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface">
                    <tr className="hover:bg-surface/10 transition-colors">
                      <td className="py-4 px-6 font-medium text-foreground">Cookies</td>
                      <td className="py-4 px-6 text-muted">Server-side sessions, authentication, and cross-page state routing.</td>
                    </tr>
                    <tr className="hover:bg-surface/10 transition-colors">
                      <td className="py-4 px-6 font-medium text-foreground">Local Storage</td>
                      <td className="py-4 px-6 text-muted">Persistent user preferences (Theme, Layout) entirely within the browser.</td>
                    </tr>
                    <tr className="hover:bg-surface/10 transition-colors">
                      <td className="py-4 px-6 font-medium text-foreground">Session Storage</td>
                      <td className="py-4 px-6 text-muted">Temporary UI state elements cleared when the tab is closed.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* 8. Cookie Retention */}
            <section id="retention" className="scroll-mt-32 relative group outline-none" tabIndex={-1}>
              <h2 className={policy.heading}>
                <Clock size={18} className="text-amber-500" /> 8. Cookie Retention Lifecycle
                <SectionLink id="retention" />
              </h2>
              
              <div className="py-12 px-6 border border-surface rounded-xl bg-surface/5 overflow-hidden relative">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0 relative z-10 max-w-4xl mx-auto">
                  <div className="hidden md:block absolute top-1/2 left-[5%] right-[5%] h-[2px] bg-surface -translate-y-1/2 z-0" />
                  
                  {[
                    { time: "Session", desc: "Closes with tab" },
                    { time: "30 minutes", desc: "Session continuity" },
                    { time: "1 Month", desc: "Saved preferences" },
                    { time: "1 Year", desc: "Analytics identifier" },
                    { time: "Deleted", desc: "Automatically cleared" }
                  ].map((item, idx) => (
                    <div key={idx} className="relative z-10 flex flex-col items-center text-center bg-transparent px-2">
                      <div className="w-3 h-3 rounded-full bg-amber-500 border-2 border-background flex items-center justify-center mb-3 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
                      <div className="text-[13px] font-semibold text-foreground whitespace-nowrap">{item.time}</div>
                      <div className="text-[9px] font-mono text-muted uppercase tracking-widest mt-1">{item.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 9. Related Policies */}
            <section id="related" className="scroll-mt-32 relative group outline-none" tabIndex={-1}>
              <h2 className={policy.heading}>
                <LinkIcon size={18} className="text-purple-500" /> 9. Related Policies
                <SectionLink id="related" />
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <Link href="/privacy-policy" className="group p-6 border border-surface bg-surface/5 rounded-md hover:border-surface-strong transition-colors">
                  <h3 className="font-bold text-[15px] text-foreground mb-3 group-hover:text-blue-500 transition-colors flex items-center justify-between">
                    Privacy Policy <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                  </h3>
                  <p className="text-[12px] text-muted">Learn how personal information is processed and protected.</p>
                </Link>
                <Link href="/security-policy" className="group p-6 border border-surface bg-surface/5 rounded-md hover:border-surface-strong transition-colors">
                  <h3 className="font-bold text-[15px] text-foreground mb-3 group-hover:text-emerald-500 transition-colors flex items-center justify-between">
                    Security Policy <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                  </h3>
                  <p className="text-[12px] text-muted">Explore the operational security controls and architecture.</p>
                </Link>
                <Link href="/terms-and-conditions" className="group p-6 border border-surface bg-surface/5 rounded-md hover:border-surface-strong transition-colors">
                  <h3 className="font-bold text-[15px] text-foreground mb-3 group-hover:text-indigo-500 transition-colors flex items-center justify-between">
                    Terms of Use <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                  </h3>
                  <p className="text-[12px] text-muted">Review the acceptable use policies and website rules.</p>
                </Link>
              </div>
            </section>
    </PolicyReader>
  );
}
