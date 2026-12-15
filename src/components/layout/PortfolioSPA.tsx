"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Workstation } from "@/components/soc/Launcher";
import Hero from "@/components/sections/Hero";
import DefenseStack from "@/components/sections/DefenseStack";
import About from "@/components/sections/About";
import IndependentProjects from "@/components/sections/IndependentProjects";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import Terminal from "@/components/sections/Terminal";
import Contact from "@/components/sections/Contact";
import HomePageJsonLd from "@/components/SEO/HomePageJsonLd";
import { jumpToSection } from "@/components/ui/portfolioNavigation";
import SectionDividerSpark from "@/components/ui/SectionDividerSpark";
import { DEFAULT_PORTFOLIO_CONTROLS, type PortfolioControls } from "@/lib/portfolio-config-types";

export default function PortfolioSPA() {
  const pathname = usePathname();
  const scrolledRef = useRef(false);
  const [controls, setControls] = useState<PortfolioControls>(DEFAULT_PORTFOLIO_CONTROLS);

  useEffect(() => {
    fetch("/api/portfolio-config", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data === "object") setControls(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    // Only scroll on initial mount for direct access
    if (scrolledRef.current) return;
    scrolledRef.current = true; // Set synchronously to prevent race conditions
    
    const section = window.location.hash.slice(1) || pathname.split("/").filter(Boolean)[0];
    if (section) jumpToSection(section, true);
  }, [pathname]);

  return (
    <Workstation labs={controls.show_independent_projects}>
    <main id="portfolio" className="relative bg-background text-foreground overflow-x-hidden scroll-smooth selection:bg-[var(--accent-soft)] selection:text-[var(--accent)]">
      <HomePageJsonLd />
      
      {/* GLOBAL BACKGROUND GRID */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, var(--accent-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--accent-grid) 1px, transparent 1px)`,
          backgroundSize: "70px 70px",
        }}
      />

      <section id="hero" className="relative min-h-[100dvh] w-full">
        {controls.announcement_banner && (
          <div className="relative z-30 border-b border-[#E4002B]/30 bg-[#E4002B]/10 px-4 py-2 text-center font-mono text-xs tracking-wider text-foreground">
            {controls.announcement_banner}
          </div>
        )}
        <Hero />
      </section>

      {controls.show_independent_projects && <DefenseStack />}

      <SectionDividerSpark accentVar="var(--accent-about)" />

      <div className="relative py-3 sm:py-1">
        <About />
      </div>

      {controls.show_independent_projects && (
        <>
          <SectionDividerSpark accentVar="var(--accent-projects)" />

          <div className="relative pt-16 sm:pt-24">
            <IndependentProjects />
          </div>
        </>
      )}

      <SectionDividerSpark accentVar="var(--accent-projects)" />

      <div className="relative py-16 sm:py-24">
        <Projects />
      </div>

      <SectionDividerSpark accentVar="var(--accent-skills)" />

      <div className="relative py-16 sm:py-24">
        <Skills />
      </div>

      {controls.show_terminal && (
        <>
          <SectionDividerSpark accentVar="var(--accent-terminal)" />

          <div className="relative py-16 sm:py-24">
            <Terminal />
          </div>
        </>
      )}

      <SectionDividerSpark accentVar="var(--accent-contact)" />

      <div className="relative py-16 sm:py-24">
        {!controls.contact_open ? (
          <div id="contact" className="max-w-3xl mx-auto px-6 py-16 text-center border border-surface bg-surface/5 rounded-sm">
            <p className="font-mono text-xs uppercase tracking-widest text-[#E4002B] mb-2">
              Intake Temporarily Paused
            </p>
            <p className="text-sm text-muted font-mono">
              {controls.availability_text || "Direct messages are currently paused. Please reach out via LinkedIn or GitHub."}
            </p>
          </div>
        ) : (
          <Contact />
        )}
      </div>
    </main>
    </Workstation>
  );
}
