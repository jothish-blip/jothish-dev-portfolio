"use client";

import { courseUrl, hasModel } from "@/lib/projects/courseRoutes";
import { Launcher } from "@/components/soc/Launcher";
import { useState, useCallback, useEffect } from "react";

import { motion, LayoutGroup } from "framer-motion";
import { projects } from "@/lib/projects/projectData";

import { ShieldAlert, Code2, Network, Search, Archive, ChevronLeft, ChevronRight } from "lucide-react";
import ProjectCover from "@/components/ui/ProjectCover";
import { CyberScrambleText, CountUpMetric } from "@/components/ui/CyberScrambleText";
import AnimatedGradientLine from "@/components/ui/AnimatedGradientLine";

// --- HELPER COMPONENTS ---

function ProjectSectionHeader({ count }: { count: number }) {
  return (
    <header className="relative mx-auto w-full max-w-4xl text-center space-y-5 py-8 flex flex-col items-center">
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center overflow-hidden">
        <div 
          className="w-[300px] h-[150px] md:w-[600px] md:h-[200px] blur-[80px] rounded-[100%] opacity-30 mix-blend-screen"
          style={{ backgroundColor: 'var(--accent-projects)' }}
        ></div>
        <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(circle,currentColor_1px,transparent_1px)] bg-[size:12px_12px]"></div>
      </div>

      <div className="relative z-10 space-y-4 flex flex-col items-center">
        <p className="font-mono text-[9px] tracking-[0.4em] uppercase" style={{ color: 'var(--accent-projects)' }}>
          <CyberScrambleText text="// Case Files" />
        </p>
        <h2 id="projects-heading" className="text-3xl md:text-5xl font-semibold tracking-tight leading-[1.1] text-foreground uppercase">
          Security <span className="text-muted italic font-light">case studies</span>
        </h2>
        <div className="flex items-center gap-3 pt-2">
          <p 
            className="text-[9px] font-mono font-medium px-3 py-1.5 rounded-sm inline-block uppercase tracking-[0.24em] backdrop-blur-md"
            style={{ 
              color: 'var(--accent-projects)',
              backgroundColor: 'color-mix(in srgb, var(--accent-projects) 10%, transparent)',
              border: '1px solid color-mix(in srgb, var(--accent-projects) 20%, transparent)'
            }}
          >
            <CountUpMetric target={count} /> Course projects
          </p>
        </div>
        <AnimatedGradientLine
          className="w-20 my-2"
          duration={4.6}
          glowColor="var(--accent-projects)"
          gradient="linear-gradient(90deg, transparent, var(--accent-projects), transparent)"
        />
      </div>
    </header>
  );
}

const getStatusIcon = (status: string) => {
  switch(status.toLowerCase()) {
    case 'security audit': return <ShieldAlert size={12} />;
    case 'automation': return <Code2 size={12} />;
    case 'network analysis': return <Network size={12} />;
    case 'detection lab': return <Search size={12} />;
    case 'collection': return <Archive size={12} />;
    default: return <Code2 size={12} />;
  }
};

// --- MAIN EXPORT ---

export default function Projects() {
  useEffect(() => {
    const id=new URLSearchParams(location.search).get("project");
    if(id && projects.some(p=>p.id===id))location.replace(courseUrl(id));
  },[]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [currentIndex, setCurrentIndex] = useState(0);

  const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];
  const filteredProjects =
    selectedCategory === "All"
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  // Carousel Navigation Logic
  const safeIndex = Math.min(currentIndex, Math.max(0, filteredProjects.length - 1));

  const next = useCallback(() => {
    if (safeIndex < filteredProjects.length - 1) setCurrentIndex(safeIndex + 1);
  }, [safeIndex, filteredProjects.length]);

  const prev = useCallback(() => {
    if (safeIndex > 0) setCurrentIndex(safeIndex - 1);
  }, [safeIndex]);

  // Keyboard Support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if(!(e.target instanceof Element) || !e.target.closest("#projects"))return;

      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [next, prev]);

  return (
    <LayoutGroup id="case-study-morph">
    <section id="projects" aria-labelledby="projects-heading" className="border-t border-surface pt-14 pb-32 w-full relative overflow-hidden">
      
      <style>{`
        .carousel-card:hover {
          border-color: color-mix(in srgb, var(--accent-projects) 50%, transparent) !important;
        }
      `}</style>

      <ProjectSectionHeader count={projects.length} />
      <div className="flex justify-center mb-6"><Launcher view="Projects">3D project gallery</Launcher></div>

      {filteredProjects.length === 0 ? (
        <div className="py-16 text-center font-mono text-[10px] tracking-[0.24em] uppercase text-muted border border-surface bg-surface/10 rounded-sm backdrop-blur-sm max-w-4xl mx-auto">
          <span className="opacity-50">No projects available at this time.</span>
        </div>
      ) : (
        <div className="relative w-full max-w-[100vw] mt-6">
          {/* CATEGORY FILTER CHIPS */}
          <div className="max-w-4xl mx-auto px-6 mb-8 flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  aria-pressed={isSelected}
                  type="button"
                  suppressHydrationWarning
                  onClick={() => {
                    setSelectedCategory(cat);
                    setCurrentIndex(0);
                  }}
                  style={
                    isSelected
                      ? {
                          color: "var(--accent-projects)",
                          borderColor: "var(--accent-projects)",
                          backgroundColor:
                            "color-mix(in srgb, var(--accent-projects) 12%, transparent)",
                        }
                      : undefined
                  }
                  className={`px-3 py-2 rounded-md font-mono text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                    isSelected
                      ? "font-semibold"
                      : "border-surface bg-surface/15 text-muted hover:text-foreground hover:bg-surface/35"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          
          {/* 3D CAROUSEL CONTAINER */}
          <div className="relative h-[calc(min(51.75vw,405px)+254px)] md:h-[calc(min(51.75vw,405px)+232px)] w-full flex items-center justify-center perspective-[1200px]">
            {filteredProjects.map((project, index) => {
              const diff = index - safeIndex;
              const isCenter = diff === 0;
              const isLeft = diff === -1;
              const isRight = diff === 1;
              const isHidden = Math.abs(diff) > 1;

              // Spring Physics & 3D Math
              let x = "0%";
              let rotateY = 0;
              let scale = 1;
              let opacity = 1;
              let zIndex = 10;
              let filter = "brightness(1) blur(0px)";

              if (isLeft) {
                x = "-55%";
                rotateY = 18;
                scale = 0.82;
                opacity = 0.5;
                zIndex = 5;
                filter = "brightness(0.6) blur(2px)";
              } else if (isRight) {
                x = "55%";
                rotateY = -18;
                scale = 0.82;
                opacity = 0.5;
                zIndex = 5;
                filter = "brightness(0.6) blur(2px)";
              } else if (isHidden) {
                x = diff < 0 ? "-100%" : "100%";
                scale = 0.5;
                opacity = 0;
                zIndex = 0;
              }

              const coverImage = project.images?.cover || project.image;

              return (
                <motion.div
                  key={project.id}
                  initial={false}
                  animate={{ x, rotateY, scale, opacity, zIndex, filter }}
                  transition={{ type: "spring", stiffness: 220, damping: 25 }}
                  className="absolute origin-center w-[92vw] max-w-[720px] h-[calc(min(51.75vw,405px)+250px)] md:h-[calc(min(51.75vw,405px)+228px)] flex flex-col bg-background border border-surface rounded-2xl overflow-hidden shadow-xl cursor-pointer carousel-card"
                  style={{ pointerEvents: isHidden ? "none" : "auto" }}
                  
                  // Gestures: Drag to swipe, Click to Open
                  drag={isCenter ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(e, { offset, velocity }) => {
                    const swipeConfidenceThreshold = 10000;
                    const swipePower = Math.abs(offset.x) * velocity.x;
                    if (swipePower < -swipeConfidenceThreshold) next();
                    else if (swipePower > swipeConfidenceThreshold) prev();
                  }}
                  onClick={() => {
                    if (isCenter) window.location.assign(courseUrl(project.id));
                    else if (isLeft) prev();
                    else if (isRight) next();
                  }}
                >
                  
                  {/* CARD COVER IMAGE */}
                  <motion.div
                    layoutId={isCenter && coverImage ? `project-img-${project.id}` : undefined}
                    transition={{ type: "spring", stiffness: 250, damping: 28 }}
                    className="relative aspect-video w-full bg-surface/20 shrink-0 overflow-hidden border-b border-surface"
                  >
                    {coverImage ? (
                      <motion.div
                        animate={{ scale: isCenter ? 1 : 1.05 }}
                        transition={{ duration: 0.5 }}
                        className="w-full h-full relative"
                      >
                        <ProjectCover id={project.id} poster={coverImage} active={isCenter}/>
                      </motion.div>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-muted/30">
                        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle,currentColor_1px,transparent_1px)] bg-[size:16px_16px]" />
                        <ShieldAlert size={32} className="mb-3 opacity-40" />
                        <span className="font-mono text-[9px] tracking-[0.24em] uppercase text-muted/50">Visual Pending</span>
                      </div>
                    )}
                    
                    {/* Clean bottom accent hairline (no dark overlay on cover art) */}
                    <div
                      className="absolute inset-x-0 bottom-0 h-[1px] opacity-35"
                      style={{ backgroundColor: "var(--accent-projects)" }}
                    />
                  </motion.div>

                  {/* CARD CONTENT */}
                  <div className="flex flex-col flex-1 p-4 sm:p-6 w-full bg-background relative z-10">
                    
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-[0.24em] text-muted mb-2">
                          {project.projectNumber || "Project"}
                        </p>
                        <h3 className="text-xl md:text-2xl font-semibold tracking-tight text-foreground leading-snug">
                          {project.title}
                        </h3>
                      </div>
                      <span className="shrink-0 flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-[0.18em] px-3 py-1.5 rounded-sm border border-surface bg-surface/40 text-muted">
                        {getStatusIcon(project.status)}
                        <span className="hidden sm:block">{project.status}</span>
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-muted line-clamp-3">
                      {project.description}
                    </p>

                    <div className="mt-auto pt-3 flex items-center justify-between gap-3">
                      {/* Tech Chips */}
                      <div className="hidden sm:flex flex-wrap gap-2">
                        {project.technologies.slice(0, isCenter ? 3 : 2).map((tech) => (
                          <span key={tech} className="text-[10px] font-mono px-2.5 py-1 rounded-sm border border-surface bg-surface/40 text-muted">
                            {tech}
                          </span>
                        ))}
                      </div>

                      {isCenter && (
                        <div className="flex shrink-0 items-center gap-4 text-xs font-mono uppercase tracking-wider">
                          {hasModel(project.id) && <a href={courseUrl(project.id)+"?view=2d"} onClick={e=>e.stopPropagation()} className="text-muted hover:text-foreground">Report</a>}
                          <a href={courseUrl(project.id)+(hasModel(project.id)?"?view=3d":"")} onClick={e=>e.stopPropagation()} className="flex items-center gap-2 rounded-lg border border-surface-strong px-3 py-2 font-semibold hover:bg-surface">
                            {hasModel(project.id)?"Explore 3D":project.id==="07"?"View projects":"Read project"} <ChevronRight size={14}/>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                </motion.div>
              );
            })}
          </div>

          {/* HUD NAVIGATION (Controls, Quick Dots & Indicator) */}
          <div className="max-w-[720px] mx-auto mt-4 px-4 flex items-center justify-between gap-4">
            <button suppressHydrationWarning 
              onClick={prev}
              disabled={safeIndex === 0}
              className="p-3 border border-surface rounded-full text-foreground bg-background hover:bg-surface/50 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              aria-label="Previous Project"
            >
              <ChevronLeft size={18} />
            </button>
            
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-1.5">
                {filteredProjects.map((fp, i) => (
                  <button
                    key={fp.id}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setCurrentIndex(i)}
                    aria-current={i === safeIndex ? "true" : undefined}
                    aria-label={`Jump to ${fp.title}`}
                    className={`relative before:absolute before:-inset-x-0.5 before:-inset-y-3 h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      i === safeIndex ? "w-5" : "w-1.5 bg-surface-strong hover:bg-muted"
                    }`}
                    style={
                      i === safeIndex
                        ? { backgroundColor: "var(--accent-projects)" }
                        : undefined
                    }
                  />
                ))}
              </div>
              <span aria-live="polite" className="shrink-0 whitespace-nowrap tabular-nums font-mono text-[10px] tracking-[0.24em] text-foreground font-semibold">
                {String(safeIndex + 1).padStart(2, '0')} <span className="text-muted font-normal">/ {String(filteredProjects.length).padStart(2, '0')}</span>
              </span>
            </div>

            <button suppressHydrationWarning 
              onClick={next}
              disabled={safeIndex === filteredProjects.length - 1}
              className="p-3 border border-surface rounded-full text-foreground bg-background hover:bg-surface/50 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              aria-label="Next Project"
            >
              <ChevronRight size={18} />
            </button>
          </div>

        </div>
      )}

      <details className="group mx-auto mt-8 w-[90%] max-w-[720px] rounded-2xl border border-surface-strong bg-background">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-medium">
          Browse all course projects
          <ChevronRight size={17} className="group-open:rotate-90" />
        </summary>
        <ol className="grid px-4 pb-4 sm:grid-cols-2 sm:gap-x-5">
          {projects.map(({id, title}) => (
            <li key={id}>
              <a href={courseUrl(id)} className="flex h-full items-center gap-3 border-t border-surface-strong px-1 py-3 text-sm hover:text-[var(--accent-projects)]">
                <span className="font-mono text-xs text-muted">{id}</span>
                {title}
                <ChevronRight size={14} className="ml-auto shrink-0"/>
              </a>
            </li>
          ))}
        </ol>
      </details>
    </section>
    </LayoutGroup>
  );
}
