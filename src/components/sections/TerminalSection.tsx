"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { CyberScrambleText } from "@/components/ui/CyberScrambleText";
import MagneticButton from "@/components/ui/MagneticButton";
import AnimatedGradientLine from "@/components/ui/AnimatedGradientLine";

const Terminal = dynamic(() => import("./Terminal"), {
  ssr: false,
  loading: () => (
    <p className="py-16 font-mono text-sm" role="status">
      Loading terminal…
    </p>
  ),
});

function Launch({ onClick }: { onClick: () => void }) {
  return (
    <div className="py-16">
      <MagneticButton>
        <button
          suppressHydrationWarning
          onClick={onClick}
          className="group flex items-center gap-3 px-6 py-3.5 border text-foreground font-mono text-[9px] tracking-[0.24em] uppercase bg-surface/20 hover:bg-surface active:scale-[0.98] transition-all duration-300 rounded-sm term-accent-border hover:term-glow cursor-pointer"
        >
          <span className="font-bold term-accent-text">{`>_`}</span>
          Initialize Terminal
        </button>
      </MagneticButton>
    </div>
  );
}

export default function TerminalSection() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) return;
    const checkHash = () => {
      if (window.location.hash === "#terminal") setLoaded(true);
    };
    checkHash();
    window.addEventListener("hashchange", checkHash);
    return () => window.removeEventListener("hashchange", checkHash);
  }, [loaded]);

  return (
    <section
      id="terminal"
      className="border-t border-surface pt-14 pb-24 max-w-6xl mx-auto flex flex-col gap-12 px-6 md:px-8 relative min-h-[80vh]"
    >
      <style>{`
        .term-accent-text { color: var(--accent-terminal); }
        .term-accent-bg { background-color: var(--accent-terminal); }
        .term-accent-border { border-color: var(--accent-terminal); }
        .term-glow { box-shadow: 0 0 15px color-mix(in srgb, var(--accent-terminal) 30%, transparent); }
        @keyframes holo-sweep {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .terminal-holo-edge {
          background: linear-gradient(120deg, transparent 20%, color-mix(in srgb, var(--accent-terminal) 38%, transparent) 50%, transparent 80%);
          background-size: 220% 220%;
          animation: holo-sweep 4s ease 1;
        }
        @media (prefers-reduced-motion: reduce) {
          .terminal-holo-edge { animation: none; opacity: 0.25; }
        }

        #terminal input, #terminal textarea {
          outline: none !important;
          box-shadow: none !important;
          border: none !important;
        }
      `}</style>

      {/* Header */}
      <header className="relative mx-auto w-full max-w-4xl text-center space-y-5 py-8 flex flex-col items-center">
        <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center overflow-hidden">
          <div
            className="w-[300px] h-[150px] md:w-[600px] md:h-[200px] blur-[80px] rounded-[100%] opacity-30 mix-blend-screen"
            style={{ backgroundColor: "var(--accent-terminal)" }}
          />
          <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(circle,currentColor_1px,transparent_1px)] bg-[size:12px_12px]" />
        </div>

        <div className="relative z-10 space-y-4 flex flex-col items-center">
          <p
            className="font-mono text-[9px] tracking-[0.4em] uppercase"
            style={{ color: "var(--accent-terminal)" }}
          >
            <CyberScrambleText text="// Workstation" />
          </p>

          <h2 className="text-3xl md:text-5xl font-medium tracking-tight leading-[1.1] text-foreground">
            Portfolio{" "}
            <span className="text-muted italic font-light">terminal</span>
          </h2>

          <div className="flex items-center gap-3 pt-2">
            <p
              className="text-[9px] font-mono font-medium px-3 py-1.5 rounded-sm inline-block uppercase tracking-[0.24em] backdrop-blur-md"
              style={{
                color: "var(--accent-terminal)",
                backgroundColor:
                  "color-mix(in srgb, var(--accent-terminal) 10%, transparent)",
                border:
                  "1px solid color-mix(in srgb, var(--accent-terminal) 20%, transparent)",
              }}
            >
              Interactive portfolio shell
            </p>
          </div>

          <AnimatedGradientLine
            className="w-20 my-2"
            duration={4.3}
            glowColor="var(--accent-terminal)"
            gradient="linear-gradient(90deg, transparent, var(--accent-terminal), transparent)"
          />

          <p className="mx-auto max-w-2xl text-[13px] md:text-[14px] leading-relaxed text-muted">
            Browse project files or search over 100 commands. Type “guide” for
            SOC topics. Use Ctrl + K for commands and Ctrl + R for history.
          </p>
        </div>
      </header>

      {/* TERMINAL UI */}
      <div className="relative z-10 w-full flex flex-col items-center">
        {loaded ? (
          <Terminal Launch={Launch} />
        ) : (
          <Launch onClick={() => setLoaded(true)} />
        )}
      </div>
    </section>
  );
}
