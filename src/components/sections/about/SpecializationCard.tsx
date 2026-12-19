/* eslint-disable @next/next/no-img-element */
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { GoogleSpecialization } from "./types";
import TiltCard3D from "@/components/ui/TiltCard3D";

import GoogleGIcon from "./GoogleGIcon";

interface Props {
  specialization: GoogleSpecialization;
  onClick: () => void;
}

export default function SpecializationCard({
  specialization,
  onClick,
}: Props) {
  return (
    <>
      <style>{`
        .spec-card-${specialization.id}:hover {
          border-color: color-mix(in srgb, var(--accent-about) 40%, transparent) !important;
          background-color: var(--surface) !important;
        }
        .spec-card-${specialization.id}:hover .spec-action-text {
          color: var(--accent-about) !important;
        }
      `}</style>

      <TiltCard3D maxTilt={4} scale={1.012} glareColor="#38bdf8" className="w-full h-full min-w-0">
      <motion.button
        whileTap={{ scale: 0.99 }}
        onClick={onClick}
        className={`spec-card-${specialization.id} group relative flex w-full h-full flex-col text-left overflow-hidden border border-surface bg-background rounded-2xl px-5 py-6 shadow-sm hover:shadow-lg transition-all duration-300`}
      >
        {/* Ultra-subtle background image preview */}
        <div className="absolute right-0 top-0 h-48 w-64 opacity-0 transition-opacity duration-500 group-hover:opacity-[0.03] pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-background/50 to-background z-10" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background z-10" />
          <img 
            loading="lazy" decoding="async"
            src={specialization.professionalCertificate.image} 
            alt=""
            className="h-full w-full object-cover mix-blend-luminosity grayscale"
          />
        </div>

        <div className="relative z-20 flex flex-col h-full w-full">
          
          {/* Top Section */}
          <div className="flex flex-col items-start gap-3">
            <div>
              <div className="mb-4">
                <GoogleGIcon />
              </div>
              <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-muted mb-2">
                Professional Certificate
              </p>
              <h4 className="min-h-[2.75em] text-lg font-semibold tracking-tight text-foreground leading-snug pr-2">
                {specialization.title}
              </h4>
            </div>

            <span 
              className="shrink-0 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.18em] px-2 py-1 rounded-sm border"
              style={{
                color: 'var(--accent-about)',
                backgroundColor: 'color-mix(in srgb, var(--accent-about) 10%, transparent)',
                borderColor: 'color-mix(in srgb, var(--accent-about) 20%, transparent)'
              }}
            >
              <ShieldCheck size={10} />
              Verified
            </span>
          </div>

          {/* Divider */}
          <div className="mt-5 h-px w-full bg-surface" />

          {/* Skills / Tech Chips */}
          <div className="mt-5 mb-2 flex-1">
            <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-muted mb-3">
              Core Technologies
            </p>
            <div className="flex flex-wrap gap-2">
              {specialization.highlights.slice(0, 3).map((skill) => (
                <span
                  key={skill}
                  className="text-[10px] font-mono px-2 py-1 rounded-sm border border-surface bg-surface/40 text-muted transition-colors group-hover:bg-background"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6 flex items-center justify-between mb-3">
            <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-muted">
              {specialization.courseCount} Courses
            </p>
            <span className="text-[10px] font-mono text-foreground">
              {specialization.professionalCertificate.issuedDate}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="h-[2px] w-full rounded-full bg-surface overflow-hidden">
            <div 
              className="h-full w-full opacity-80" 
              style={{ backgroundColor: 'var(--accent-about)' }}
            />
          </div>

          {/* Bottom CTA */}
          <div className="mt-6 pt-4 border-t border-surface flex flex-wrap gap-2 items-center justify-between">
            <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-muted">
              Learning Journey
            </p>

            <div className="spec-action-text flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.12em] text-muted transition-colors duration-300">
              <span>view details</span>
              <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
            </div>
          </div>
          
        </div>
      </motion.button>
      </TiltCard3D>
    </>
  );
}
