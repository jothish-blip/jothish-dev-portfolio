"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, LayoutGroup, useScroll, useSpring } from "framer-motion";
import ProjectCover from "@/components/ui/ProjectCover";
import {
  ShieldCheck,
  Terminal as TerminalIcon,
  ArrowRight,
  ExternalLink,
  Code2,
  X,
  Check,
  Server,
  Layers,
  Clock,
  Briefcase,
  User,
} from "lucide-react";
import {
  independentProjects,
  IndependentProject,
} from "@/lib/projects/independentProjects";
import { useScrollLock } from "@/hooks/useScrollLock";
import TiltCard3D from "@/components/ui/TiltCard3D";
import { CyberScrambleText, CountUpMetric } from "@/components/ui/CyberScrambleText";
import AnimatedGradientLine from "@/components/ui/AnimatedGradientLine";

const customScrollbar =
  "[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-sm [&::-webkit-scrollbar-thumb]:bg-surface-strong [&::-webkit-scrollbar-track]:bg-transparent hover:[&::-webkit-scrollbar-thumb]:bg-muted/50";

function IndependentSectionHeader({ count }: { count: number }) {
  return (
    <header className="relative mx-auto w-full max-w-4xl text-center space-y-5 py-8 flex flex-col items-center">
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center overflow-hidden">
        <div
          className="w-[300px] h-[150px] md:w-[620px] md:h-[200px] blur-[80px] rounded-[100%] opacity-30 mix-blend-screen"
          style={{ backgroundColor: "var(--accent-projects)" }}
        />
        <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(circle,currentColor_1px,transparent_1px)] bg-[size:12px_12px]" />
      </div>

      <div className="relative z-10 space-y-4 flex flex-col items-center">
        <p
          className="font-mono text-[9px] tracking-[0.4em] uppercase"
          style={{ color: "var(--accent-projects)" }}
        >
          <CyberScrambleText text="// Systems & SOC Builds" />
        </p>
        <h2
          id="independent-projects-heading"
          className="text-3xl md:text-5xl font-semibold tracking-tight leading-[1.1] text-foreground uppercase"
        >
          Flagship
          <span className="text-muted italic font-light">
            Linux projects
          </span>
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <p
            className="text-[9px] font-mono font-medium px-3 py-1.5 rounded-sm inline-block uppercase tracking-[0.24em] backdrop-blur-md"
            style={{
              color: "var(--accent-projects)",
              backgroundColor:
                "color-mix(in srgb, var(--accent-projects) 10%, transparent)",
              border:
                "1px solid color-mix(in srgb, var(--accent-projects) 20%, transparent)",
            }}
          >
            <CountUpMetric target={count} /> Independent builds
          </p>
          <span className="text-[9px] font-mono uppercase tracking-[0.22em] px-3 py-1.5 rounded-sm border border-surface bg-surface/20 text-muted">
            Ubuntu 26.04.1 LTS &amp; Kali Linux
          </span>
        </div>
        <AnimatedGradientLine
          className="w-20 my-2"
          duration={4.4}
          glowColor="var(--accent-projects)"
          gradient="linear-gradient(90deg, transparent, var(--accent-projects), transparent)"
        />
      </div>
    </header>
  );
}

function IndependentProjectModal({
  project,
  onClose,
}: {
  project: IndependentProject;
  onClose: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isHeaderSticky, setIsHeaderSticky] = useState(false);

  const { scrollYProgress } = useScroll({ container: scrollRef });
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useScrollLock(true);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => setIsHeaderSticky(el.scrollTop > 280);
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-[99999] flex items-center justify-center p-0 sm:p-6 bg-background/90 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col w-full max-w-5xl h-[100dvh] sm:h-[90vh] bg-background border-0 sm:border border-surface sm:rounded-md shadow-2xl overflow-hidden"
      >
        <motion.div
          className="absolute top-0 left-0 right-0 h-1 z-50 origin-left pointer-events-none"
          style={{ backgroundColor: "var(--accent-projects)", scaleX }}
        />

        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface bg-background shrink-0 z-50 relative">
          <span
            className="font-mono text-[9px] tracking-[0.24em] uppercase"
            style={{ color: "var(--accent-projects)" }}
          >
            {project.badge}
          </span>
          <button
            type="button"
            suppressHydrationWarning
            onClick={onClose}
            className="p-1.5 text-muted hover:text-foreground transition-colors rounded-sm hover:bg-surface border border-transparent hover:border-surface-strong cursor-pointer"
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        {/* Sticky Scroll Bar */}
        <div
          className={`absolute top-[53px] left-0 right-0 bg-background/95 backdrop-blur-md border-b border-surface px-6 py-3 z-30 flex items-center justify-between transition-all duration-300 ${
            isHeaderSticky
              ? "translate-y-0 opacity-100"
              : "-translate-y-full opacity-0 pointer-events-none"
          }`}
        >
          <h3 className="text-sm font-semibold uppercase tracking-tight text-foreground truncate max-w-[55%]">
            {project.title}
          </h3>
          <div className="flex items-center gap-3">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex text-[9px] font-mono uppercase tracking-widest text-muted hover:text-foreground transition-colors"
            >
              GitHub
            </a>
            <a
              href={project.readmeUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-1.5 rounded-sm text-[9px] font-mono uppercase tracking-[0.2em] text-white transition-all"
              style={{ backgroundColor: "var(--accent-projects)" }}
            >
              Read Documentation
            </a>
          </div>
        </div>

        {/* Modal Body */}
        <div
          ref={scrollRef}
          className={`flex-1 overflow-y-auto overflow-x-hidden ${customScrollbar} relative`}
        >
          {/* Hero Banner */}
          <motion.div
            layoutId={`flagship-img-${project.id}`}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="relative w-full aspect-[16/9] sm:aspect-[21/9] lg:aspect-[2.4/1] bg-surface/20 border-b border-surface overflow-hidden"
          >
            <ProjectCover id={project.id} poster={project.coverImage}/>
          </motion.div>

          <div className="p-6 sm:p-10 lg:p-12 max-w-5xl mx-auto">
            {/* Title & Metadata (Below Cover Image) */}
            <div className="mb-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="px-3 py-1 bg-surface/30 border border-surface rounded-sm font-mono text-[9px] tracking-widest uppercase text-muted">
                  {project.labs.length} Labs Completed
                </span>
                <span
                  className="px-3 py-1 bg-surface/30 border border-surface rounded-sm font-mono text-[9px] tracking-widest uppercase flex items-center gap-1.5 font-semibold"
                  style={{ color: "var(--accent-projects)" }}
                >
                  <span className="w-1 h-1 rounded-full bg-current" />
                  {project.status}
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground leading-[1.1]">
                {project.title}
              </h2>
            </div>

            {/* Summary & CTAs */}
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start justify-between">
              <div className="space-y-4 max-w-2xl flex-1">
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-muted flex items-center gap-2">
                  <Server size={12} style={{ color: "var(--accent-projects)" }} />
                  {project.environment}
                </p>
                <p className="text-[14px] sm:text-[15px] text-muted leading-relaxed">
                  {project.description}
                </p>
              </div>
              <div className="flex flex-col gap-3 shrink-0 w-full sm:w-auto">
                <a
                  href={project.readmeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm text-[10px] font-mono uppercase tracking-[0.24em] text-white transition-all hover:opacity-90"
                  style={{ backgroundColor: "var(--accent-projects)" }}
                >
                  Read Case Study <ExternalLink size={12} />
                </a>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-surface bg-surface/10 hover:bg-surface text-foreground rounded-sm text-[10px] font-mono uppercase tracking-[0.24em] transition-all"
                >
                  <Code2 size={12} /> View Repository Folder
                </a>
              </div>
            </div>

            {/* Quick Facts Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 mt-10 border-y border-surface">
              <div className="space-y-1">
                <p className="font-mono text-[9px] uppercase tracking-widest text-muted flex items-center gap-1.5">
                  <Clock size={10} /> Status
                </p>
                <p className="text-[13px] font-medium text-foreground">
                  {project.status}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-[9px] uppercase tracking-widest text-muted flex items-center gap-1.5">
                  <Briefcase size={10} /> Role
                </p>
                <p className="text-[13px] font-medium text-foreground">
                  Systems &amp; SOC Engineer
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-[9px] uppercase tracking-widest text-muted flex items-center gap-1.5">
                  <User size={10} /> Type
                </p>
                <p className="text-[13px] font-medium text-foreground">
                  Flagship Security Build
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-[9px] uppercase tracking-widest text-muted flex items-center gap-1.5">
                  <Code2 size={10} /> Labs
                </p>
                <p className="text-[13px] font-medium text-foreground">
                  {project.labs.length} Executed &amp; Documented
                </p>
              </div>
            </div>

            {/* Editorial Content + Sidebar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-12">
              <div className="lg:col-span-8 space-y-12">
                <div className="relative pl-6">
                  <div
                    className="absolute left-0 top-0 bottom-0 w-[2px]"
                    style={{ backgroundColor: "var(--accent-projects)" }}
                  />
                  <h4 className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.24em] text-muted mb-4">
                    <span className="font-bold text-foreground">01</span> Why I
                    Built It
                  </h4>
                  <p className="text-[14px] leading-[1.8] text-foreground/80">
                    {project.whyBuilt}
                  </p>
                </div>

                <div className="relative pl-6">
                  <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-surface-strong" />
                  <h4 className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.24em] text-muted mb-4">
                    <span className="font-bold text-foreground">02</span>{" "}
                    Technical Implementation
                  </h4>
                  <p className="text-[14px] leading-[1.8] text-foreground/80">
                    {project.whatWorkedOn}
                  </p>
                </div>

                <div className="border border-surface bg-surface/10 p-6 md:p-8 rounded-sm text-center relative overflow-hidden">
                  <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle,currentColor_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <h4 className="text-[9px] font-mono uppercase tracking-[0.24em] text-muted mb-3">
                    Verified Outcome
                  </h4>
                  <p className="text-[15px] md:text-[17px] font-semibold text-foreground leading-relaxed max-w-2xl mx-auto">
                    &ldquo;{project.outcome}&rdquo;
                  </p>
                </div>

                {/* Lab Breakdown */}
                <div className="space-y-5">
                  <h4 className="text-[11px] font-mono uppercase tracking-[0.24em] text-foreground flex items-center gap-2">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: "var(--accent-projects)" }}
                    />
                    Lab Execution Index ({project.labs.length} Labs)
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {project.labs.map((lab) => (
                      <a
                        key={lab.code}
                        href={lab.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-start justify-between gap-4 p-4 border border-surface rounded-sm bg-background hover:bg-surface/20 transition-all"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="font-mono text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 rounded-sm border border-surface bg-surface/30"
                              style={{ color: "var(--accent-projects)" }}
                            >
                              {lab.code}
                            </span>
                            <span className="text-[13px] font-semibold uppercase tracking-tight text-foreground">
                              {lab.title}
                            </span>
                          </div>
                          <p className="text-[12px] text-muted leading-relaxed">
                            {lab.focus}
                          </p>
                        </div>
                        <ExternalLink
                          size={13}
                          className="shrink-0 mt-1 text-muted group-hover:text-foreground transition-colors"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Sidebar */}
              <div className="lg:col-span-4 space-y-10">
                <div className="bg-background border border-surface p-6 rounded-sm">
                  <h4 className="text-[10px] font-mono uppercase tracking-[0.24em] text-foreground mb-5 flex items-center gap-2">
                    <Layers size={12} /> Stack &amp; Tooling
                  </h4>
                  <div className="flex flex-col gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="text-[11px] font-mono px-3 py-2 rounded-sm border border-surface bg-surface/20 text-muted"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-[10px] font-mono uppercase tracking-[0.24em] text-muted mb-5 border-b border-surface pb-3">
                    Demonstrated Capabilities
                  </h4>
                  <ul className="space-y-3.5">
                    {project.skills.map((skill) => (
                      <li
                        key={skill}
                        className="flex items-start gap-3 text-[13px] text-foreground/80 font-medium"
                      >
                        <Check
                          size={14}
                          style={{ color: "var(--accent-projects)" }}
                          className="shrink-0 mt-0.5"
                        />
                        <span className="leading-relaxed">{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function IndependentProjects() {
  const [selected, setSelected] = useState<IndependentProject | null>(null);

  return (
    <LayoutGroup id="flagship-morph">
    <section
      id="independent-projects"
      aria-labelledby="independent-projects-heading"
      className="border-t border-surface pt-14 pb-20 w-full relative overflow-hidden"
    >
      <style>{`
        .independent-card:hover {
          border-color: color-mix(in srgb, var(--accent-projects) 50%, transparent) !important;
        }
      `}</style>

      <IndependentSectionHeader count={independentProjects.length} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {independentProjects.map((project, index) => (
            <TiltCard3D key={project.id} maxTilt={3.5} scale={1.01} glareColor="#f59e0b" className="h-full">
            <motion.article
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.1 }}
              onClick={project.caseStudy ? undefined : () => setSelected(project)}
              className="independent-card group relative flex flex-col h-full bg-background border border-surface rounded-xl overflow-hidden shadow-2xl cursor-pointer transition-colors"
            >
              {/* Cover Image (Clean — No Overlay Text) */}
              <motion.div
                layoutId={`flagship-img-${project.id}`}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
                className="relative aspect-[2/1] w-full bg-surface/20 overflow-hidden border-b border-surface"
              >
                <ProjectCover id={project.id} poster={project.coverImage}/>
              </motion.div>

              {/* Card Body */}
              <div className="flex flex-col flex-1 p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
                    {project.badge}
                  </span>
                  <span
                    className="font-mono text-[9px] uppercase tracking-[0.18em] flex items-center gap-1.5 font-semibold px-2 py-1 rounded-sm border border-surface-strong bg-surface/30"
                    style={{ color: "var(--accent-projects)" }}
                  >
                    {index === 0 ? (
                      <ShieldCheck size={11} />
                    ) : (
                      <TerminalIcon size={11} />
                    )}
                    {project.status}
                  </span>
                </div>

                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted mb-2 flex items-center gap-1.5">
                  <Server
                    size={11}
                    style={{ color: "var(--accent-projects)" }}
                  />
                  {project.environment}
                </p>

                <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground leading-snug">
                  {project.title}
                </h3>

                <p className="mt-3 text-[13px] sm:text-[14px] leading-relaxed text-muted line-clamp-3">
                  {project.description}
                </p>

                {/* 2x2 Architecture / Verification Highlights */}
                <div className="grid grid-cols-2 gap-2.5 mt-5">
                  {project.highlights.map((item) => (
                    <div
                      key={item.label}
                      className="min-w-0 px-3 py-2 rounded-sm border border-surface bg-surface/15"
                    >
                      <p className="text-[8px] font-mono uppercase tracking-[0.2em] text-muted">
                        {item.label}
                      </p>
                      <p className="text-[11px] font-mono text-foreground truncate mt-0.5">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Footer Controls */}
                <div className="mt-6 pt-5 border-t border-surface flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="text-[9px] font-mono px-2 py-1 rounded-sm border border-surface bg-surface/30 text-muted"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {project.caseStudy ? (
                      <a href={project.caseStudy+"?view=2d"} aria-label="Open report" className="relative z-20 px-3 py-2 border border-surface-strong rounded-md text-sm font-mono hover:bg-surface">Report</a>
                    ) : <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Open ${project.title} on GitHub`}
                      className="relative z-20 p-2 border border-surface rounded-sm text-muted hover:text-foreground hover:bg-surface/30 transition-colors"
                    >
                      <ExternalLink size={13} />
                    </a>}
                    {project.caseStudy ? (
                      <a href={project.caseStudy}
                        className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest after:absolute after:inset-0 after:z-10"
                        style={{ color: "var(--accent-projects)" }}>
                        Explore labs <ArrowRight size={14} />
                      </a>
                    ) : (
                      <span
                        className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] font-semibold"
                        style={{ color: "var(--accent-projects)" }}
                      >
                        Inspect ({project.labs.length} Labs)
                        <ArrowRight
                          size={13}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
            </TiltCard3D>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <IndependentProjectModal
            project={selected}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </section>
    </LayoutGroup>
  );
}
