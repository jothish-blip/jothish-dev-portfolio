"use client";

import Link from "next/link";
import { Launcher } from "@/components/soc/Launcher";
import { useState, useEffect, useRef } from "react";
import { ExternalLink, ChevronDown, Copy, Check, ArrowUpRight, MapPin, Clock3, Radar } from "lucide-react";
import s from "./Operations.module.css";
import {Journey,Portrait} from "./Journey";
import { CyberScrambleText } from "@/components/ui/CyberScrambleText";

export default function IdentitySection() {
  const [showResumeOptions, setShowResumeOptions] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const scrollMaxRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowResumeOptions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    let isVisible = false;
    
    const handleScroll = () => {
      if (!isVisible || !sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      let visiblePercent = 0;
      if (rect.top >= viewportHeight) {
        visiblePercent = 0;
      } else if (rect.bottom <= 0) {
        visiblePercent = 100;
      } else {
        const visibleHeight = Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0);
        visiblePercent = Math.round((visibleHeight / rect.height) * 100);
      }
      if (visiblePercent > scrollMaxRef.current) {
        scrollMaxRef.current = Math.min(visiblePercent, 100);
      }
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          isVisible = true;
          startTimeRef.current = Date.now();
          import('@/lib/telemetry/events').then(({ trackEvent, TELEMETRY_EVENTS }) => {
            trackEvent({ type: TELEMETRY_EVENTS.IDENTITY_ENTER, metadata: { section: 'identity' } });
          });
          window.addEventListener('scroll', handleScroll, { passive: true });
          handleScroll(); // Initial check
        } else if (isVisible) {
          isVisible = false;
          window.removeEventListener('scroll', handleScroll);
          const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
          import('@/lib/telemetry/events').then(({ trackEvent, TELEMETRY_EVENTS }) => {
            trackEvent({ 
              type: TELEMETRY_EVENTS.IDENTITY_EXIT, 
              metadata: { section: 'identity', duration_seconds: duration, scroll_depth: scrollMaxRef.current } 
            });
          });
          scrollMaxRef.current = 0;
        }
      });
    }, { threshold: 0.1 });

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div ref={sectionRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 items-start max-w-6xl mx-auto px-4 md:px-0">
      
      {/* Local Styles for dynamic accent hovers */}
      <style>{`
        .identity-btn:hover {
          color: var(--accent-about) !important;
          border-color: color-mix(in srgb, var(--accent-about) 40%, transparent) !important;
          background-color: color-mix(in srgb, var(--accent-about) 10%, transparent) !important;
        }
        .identity-link:hover {
          color: var(--accent-about) !important;
          background-color: color-mix(in srgb, var(--accent-about) 10%, transparent) !important;
        }
      `}</style>

      {/* LEFT: TEXT DATA */}
      <div className="lg:col-span-5 space-y-6 order-2 lg:order-1">
        <div className="space-y-4">
          <div 
            className="font-mono text-[11px] tracking-[0.08em] uppercase"
            style={{ color: 'var(--accent-about)' }}
          >
            <CyberScrambleText text="// About me" />
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tighter leading-[1.06] text-foreground">
            How I <span className="text-muted italic font-light">investigate</span>
          </h2>
          <div className="font-mono text-[10px] text-muted tracking-wide border-y border-surface py-3 flex items-center justify-between">
            <span>
              Jothish Gandham · <span className="font-medium" style={{ color: 'var(--accent-about)' }}>Blue Team • Linux • SIEM</span>
            </span>
          </div>
        </div>
        
        <div className="space-y-5">
          <p className="text-base leading-7">
            I’m a computer science student from Guntur. My favorite part of security work is figuring out why two pieces of evidence seem to disagree.
          </p>
          <blockquote className="rounded-r-2xl border-l-2 border-indigo-400 bg-indigo-500/5 px-5 py-4">
            <p className="text-lg tracking-tight font-medium">The firewall blocked the connection. Why was the process still running?</p>
            <p className="mt-3 text-[15px] text-muted leading-7">The firewall log told me what happened to the traffic. On the server, I matched the socket to its process. Now I check both sides before closing an alert.</p>
            <Link className="mt-3 inline-flex text-sm font-medium underline underline-offset-4" href="/projects/linux-soc-investigation#lab-05">Follow the investigation ↗</Link>
          </blockquote>

          <div className="flex flex-wrap items-center gap-3 pt-6">
            <a 
              href="https://github.com/jothish-blip" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="identity-btn px-4 py-2.5 border border-surface rounded-sm font-mono text-[11px] text-muted hover:border-surface-strong transition-all uppercase tracking-[0.08em] flex items-center gap-1.5"
            >
              GitHub <ExternalLink size={10} />
            </a>
            <a 
              href="https://www.linkedin.com/in/jothish-gandham-5b90b334a/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="identity-btn px-4 py-2.5 border border-surface rounded-sm font-mono text-[11px] text-muted hover:border-surface-strong transition-all uppercase tracking-[0.08em] flex items-center gap-1.5"
            >
              LinkedIn <ExternalLink size={10} />
            </a>
            
            {/* FLOATING DROPDOWN MENU */}
            <div ref={dropdownRef} className="relative">
              <button suppressHydrationWarning
                onClick={() => setShowResumeOptions((prev) => !prev)}
                className="px-4 py-2.5 border border-surface rounded-sm font-mono text-[11px] hover:opacity-80 transition-all uppercase tracking-[0.08em] flex items-center gap-1.5"
                style={{ color: 'var(--accent-about)' }}
              >
                Resume <ChevronDown size={12} className={`transition-transform duration-300 ${showResumeOptions ? "rotate-180" : ""}`} />
              </button>

              {showResumeOptions && (
                <div className="absolute top-full mt-2 left-0 w-[180px] border border-surface bg-background/95 backdrop-blur-sm shadow-xl z-50 rounded-sm overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  <a
                    href="/resume"
                    className="identity-link block px-4 py-3 text-[11px] font-mono uppercase tracking-[0.08em] text-muted transition-colors"
                    onClick={() => setShowResumeOptions(false)}
                  >
                    View Resume
                  </a>
                  <a
                    href="/Jothish_Gandham_SOC_Analyst_L1_Resume.pdf"
                    download
                    className="identity-link block px-4 py-3 text-[11px] font-mono uppercase tracking-[0.08em] text-muted transition-colors border-t border-surface"
                    onClick={() => setShowResumeOptions(false)}
                  >
                    Download PDF
                  </a>
                </div>
              )}
            </div>

            <button
              type="button"
              suppressHydrationWarning
              onClick={() => {
                navigator.clipboard?.writeText("jothishgandham2@gmail.com");
                setCopiedEmail(true);
                setTimeout(() => setCopiedEmail(false), 1800);
              }}
              className="identity-btn px-3.5 py-2.5 border border-surface rounded-sm font-mono text-[11px] text-muted hover:border-surface-strong transition-all uppercase tracking-[0.22em] flex items-center gap-1.5 cursor-pointer"
            >
              {copiedEmail ? <Check size={10} /> : <Copy size={10} />}
              {copiedEmail ? "Copied" : "Copy Email"}
            </button>
            
          </div>
        </div>
      </div>

      {/* CENTER: ANALYST DOSSIER PHOTO CARD */}
      <div className="lg:col-span-3 order-1 lg:order-2 flex flex-col items-center lg:items-start pt-2">
        <div className="relative group w-full max-w-[260px] mx-auto lg:mx-0">
          <Portrait />
          <div className="mt-4 flex justify-center"><Launcher view="Analyst ID">Flip analyst ID</Launcher></div>
          <div className={s.focus}>
            <h4><Radar size={17} aria-hidden/> Current focus</h4>
            <p>Alert triage with Splunk, Linux logs and packet captures.</p>
            <a href="#skills">Explore my skills <ArrowUpRight size={15}/></a>
          </div>
        </div>
      </div>

      {/* RIGHT: EDUCATION, FOCUS & STATUS */}
      <div className="space-y-10 order-3 md:col-span-2 lg:col-span-4 lg:border-l border-surface pt-8 lg:pt-0 lg:pl-6">
        
        <Journey />

        <div className={s.status}>
          <h4><span/> Current status</h4>
          <strong>Open to SOC Analyst L1 opportunities</strong>
          <p><MapPin size={15} aria-hidden/>Guntur, India</p>
          <p><Clock3 size={15} aria-hidden/>Available immediately</p>
          <a href="/contact">Get in touch <ArrowUpRight size={16}/></a>
        </div>
      </div>
    </div>
  );
}
