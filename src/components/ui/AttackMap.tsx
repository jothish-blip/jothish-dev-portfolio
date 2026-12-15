"use client";

import { useId, useRef, useState } from "react";
import { ArrowUpRight, Radar, X } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";

export default function AttackMap() {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [theme, setTheme] = useState<"dark" | "light" | null>(null);
  useScrollLock(theme !== null);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
          dialog.current?.showModal();
        }}
        className="group flex items-center gap-2 rounded-sm border border-indigo-500/40 bg-indigo-500/5 px-4 py-3.5 text-[var(--accent-hero)] font-mono text-[9px] font-semibold uppercase tracking-[0.18em] transition-colors hover:bg-indigo-500/15"
      >
        <Radar size={15} className="motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:rotate-180" />
        Live attack map
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setTheme(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="m-auto w-[min(94vw,680px)] max-h-[94dvh] rounded-md border border-indigo-400/40 bg-background text-foreground shadow-2xl backdrop:bg-black/70"
      >
        <div>
          <header className="flex items-center gap-3 border-b border-surface p-4">
            <Radar size={22} className="text-[var(--accent-hero)]" />
            <h2 id={titleId} className="flex-1 font-mono text-xs font-semibold uppercase tracking-[0.18em]">
              Live attack map
            </h2>
            <button type="button" aria-label="Close map" onClick={() => dialog.current?.close()} className="rounded-sm p-2 hover:bg-surface">
              <X size={18} />
            </button>
          </header>
          {theme && (
            <iframe
              title="Kaspersky global cyberthreat detections"
              src={`https://cybermap.kaspersky.com/en/widget/dynamic/${theme}`}
              referrerPolicy="no-referrer"
              className="block w-full h-[min(94vw,66dvh,640px)] border-0"
            />
          )}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-surface p-4 font-mono text-[10px] uppercase tracking-widest">
            <span className="text-muted">Global detections · Kaspersky</span>
            <a className="flex items-center gap-1 text-[var(--accent-hero)] hover:underline" href="https://cybermap.kaspersky.com/" target="_blank" rel="noopener noreferrer">
              Open full map <ArrowUpRight size={14} />
            </a>
          </footer>
        </div>
      </dialog>
    </>
  );
}
