"use client";

import dynamic from "next/dynamic";
import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Box, X } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";

export type View = "City" | "Simulator" | "Intel" | "Assistant" | "Recruiter" | "Desk" | "Network" | "Replay" | "Projects" | "Badges" | "Analyst ID";
const Open = createContext<(view: View) => void>(() => {});
const CommandCenter = dynamic(() => import("./CommandCenter"), {
  ssr: false,
  loading: () => <p className="p-12 text-center font-mono">Loading workstation…</p>,
});

export function Workstation({ children, labs }: { children: ReactNode; labs: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<View | null>(null);
  useScrollLock(!!view);

  return (
    <Open.Provider value={initial => {
      setView(initial);
      dialog.current?.showModal();
    }}>
      {children}
      <dialog ref={dialog} onClose={() => setView(null)} aria-label="3D SOC command center"
        onKeyDown={event => event.stopPropagation()}
        className="m-auto w-[min(1160px,97vw)] max-w-none max-h-[95dvh] rounded-xl border border-indigo-300/30 bg-[#070b19] text-slate-100 shadow-2xl backdrop:bg-slate-950/85">
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 px-4 py-2 bg-[#090e20]">
          <h2 className="flex items-center gap-3 font-mono uppercase tracking-[.16em] text-[11px]">
            <Box size={18} className="text-indigo-300" /> SOC Command Center
          </h2>
          <button type="button" aria-label="Close command center" className="p-2 hover:text-cyan-300" onClick={() => dialog.current?.close()}><X size={20} /></button>
        </div>
        {view && <CommandCenter initial={view} labs={labs} />}
      </dialog>
    </Open.Provider>
  );
}

export function Launcher({ view, children, subtle }: { view: View; children: ReactNode; subtle?: boolean }) {
  const open = useContext(Open);
  return (
    <button type="button" aria-haspopup="dialog" onClick={() => open(view)}
      className={subtle ? "inline-flex items-center gap-1.5 py-2 text-[10px] uppercase tracking-widest font-mono text-muted hover:text-foreground" : "group inline-flex items-center justify-center gap-2 rounded-sm border border-indigo-400/40 bg-indigo-500/10 px-3 py-2 text-[10px] font-mono font-semibold tracking-[.12em] uppercase text-indigo-700 dark:text-indigo-300 transition-colors hover:bg-indigo-500/20"}>
      {!subtle && <Box size={15} className="motion-safe:transition-transform motion-safe:group-hover:rotate-12" />}
      {children}<ArrowUpRight size={13} />
    </button>
  );
}
