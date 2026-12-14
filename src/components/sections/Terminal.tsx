"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { handleCommand, state, availableCommands, analytics } from "@/lib/terminal/commandHandler";
import { Copy, X, Minus, Maximize2 } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { useRouter } from "next/navigation";
import { trackEvent, TELEMETRY_EVENTS } from "@/lib/telemetry/events";
import { CyberScrambleText } from "@/components/ui/CyberScrambleText";
import MagneticButton from "@/components/ui/MagneticButton";
import AnimatedGradientLine from "@/components/ui/AnimatedGradientLine";

type HistoryItem = { command: string; output: string; isRoot: boolean };
type TabData = { id: number; history: HistoryItem[]; isRoot: boolean };

const customScrollbar =
  "[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-sm [&::-webkit-scrollbar-thumb]:bg-surface-strong [&::-webkit-scrollbar-track]:bg-transparent hover:[&::-webkit-scrollbar-thumb]:bg-muted/50";

const QUICK_COMMANDS = [
  "projects",
  "project 09",
  "project 10",
  "labs",
  "joke",
  "nmap",
  "help",
];

function renderOutputWithLinks(text: string) {
  const urlRegex = /(https?:\/\/[^\s)]+)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, idx) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="term-accent-text underline underline-offset-4 hover:opacity-80 break-all"
        >
          {part}
        </a>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export default function Terminal() {
  const [tabs, setTabs] = useState<TabData[]>([{ id: 1, history: [], isRoot: false }]);
  const [activeTab, setActiveTab] = useState(0);
  const router = useRouter();

  const [input, setInput] = useState("");
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isClosed, setIsClosed] = useState(true);
  const [copied, setCopied] = useState(false);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const [isBooting, setIsBooting] = useState(false);
  const [terminalFx, setTerminalFx] = useState<"matrix" | "alert" | "celebrate" | null>(null);

  const terminalRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const fxTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextTabIdRef = useRef(2);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const triggerTerminalFx = (rawCommand: string) => {
    const lower = rawCommand.trim().toLowerCase();
    let nextFx: "matrix" | "alert" | "celebrate" | null = null;
    if (lower === "hack" || lower === "matrix") {
      nextFx = "matrix";
    } else if (
      lower === "sudo hire jothish" ||
      lower === "sudo su"
    ) {
      nextFx = "celebrate";
    } else if (
      lower.includes("ticket-a2703") ||
      lower === "rm" ||
      lower.startsWith("rm ") ||
      lower === "ssh" ||
      lower === "nmap" ||
      lower.startsWith("sudo ")
    ) {
      nextFx = "alert";
    }
    if (!nextFx) return;
    setTerminalFx(nextFx);
    if (fxTimeoutRef.current) clearTimeout(fxTimeoutRef.current);
    fxTimeoutRef.current = setTimeout(() => setTerminalFx(null), 2200);
  };

  const playKeystrokeSound = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520 + Math.random() * 140, ctx.currentTime);
      gain.gain.setValueAtTime(0.015, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.025);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.026);
    } catch {
      // Audio playback skipped cleanly if blocked by browser policy
    }
  };

  useEffect(() => {
    const timeouts = timeoutsRef.current;
    return () => {
      timeouts.forEach(clearTimeout);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const currentTabIndex = Math.min(activeTab, tabs.length - 1);
  const currentTabId = tabs[currentTabIndex].id;

  const setHistory = (
    updater: HistoryItem[] | ((prev: HistoryItem[]) => HistoryItem[]),
    targetTabId: number = currentTabId
  ) => {
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id === targetTabId) {
          return {
            ...t,
            history: typeof updater === "function" ? updater(t.history) : updater,
          };
        }
        return t;
      })
    );
  };

  const setIsRoot = (isRootVal: boolean, targetTabId: number = currentTabId) => {
    setTabs((prev) =>
      prev.map((t) => (t.id === targetTabId ? { ...t, isRoot: isRootVal } : t))
    );
  };

  const activeHistory = tabs[currentTabIndex].history;
  const isRoot = tabs[currentTabIndex].isRoot;

  useEffect(() => {
    if (!isClosed && !isMinimized) {
      terminalRef.current?.scrollTo({
        top: terminalRef.current.scrollHeight,
        behavior: "auto",
      });
    }
  }, [activeHistory, isClosed, isMinimized, isMaximized, activeTab]);

  useEffect(() => {
    if (!isClosed && !isMinimized && !isBooting) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [isClosed, isMinimized, isBooting, activeTab]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFull = !!document.fullscreenElement;
      setIsMaximized(isFull);
      document.documentElement.style.overflow = isFull ? "hidden" : "";
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.documentElement.style.overflow = "";
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      wrapperRef.current?.requestFullscreen().catch((err) => console.error(err));
    } else {
      document.exitFullscreen();
    }
  };

  const initTerminal = () => {
    setIsClosed(false);
    setIsMinimized(false);

    if (tabs[0].history.length > 0) return;

    setIsBooting(true);
    const bootTimeout = setTimeout(() => {
      const bootLines = [
        "Booting Jothish Workstation Bash...",
        "[ OK ] Mounting Projects 01–10 (Case Studies + Flagship Ubuntu/Kali Builds)",
        "[ OK ] Verifying UFW firewall & Ed25519 SSH policies",
        "[ OK ] Loading SOC Humor & Ticket A-2703 Modules",
        "Welcome to Jothish Terminal",
      ];

      let output = "";
      bootLines.forEach((line, i) => {
        const lineTimeout = setTimeout(() => {
          output += line + "\n";
          setHistory([{ command: "", output, isRoot: false }]);

          if (i === bootLines.length - 1) {
            const finalTimeout = setTimeout(() => {
              setHistory([
                {
                  command: "banner",
                  output:
                    "JOTHISH WORKSTATION BASH — v2.1.0\nAll 10 Projects Indexed (01–08 Case Studies + 09–10 Flagships · 13 Labs)\nStatus: Armed & Caffeinated · Humor Module: Online\n\nType 'projects' to inspect all builds, 'joke' for a laugh, or 'help' for all commands.",
                  isRoot: false,
                },
              ]);
              setIsBooting(false);
            }, 450);
            timeoutsRef.current.push(finalTimeout);
          }
        }, i * 320);
        timeoutsRef.current.push(lineTimeout);
      });
    }, 200);
    timeoutsRef.current.push(bootTimeout);
  };

  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === "#terminal") {
        initTerminal();
        setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50);
      }
    };

    checkHash();
    window.addEventListener("hashchange", checkHash);
    return () => window.removeEventListener("hashchange", checkHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const executeCommand = async (rawCommand: string) => {
    const currentInput = rawCommand.trim();
    if (!currentInput) return;

    const targetTabId = currentTabId;
    setHistoryIndex(-1);
    setInput("");

    setHistory(
      (prev) => [...prev, { command: currentInput, output: "processing...", isRoot }],
      targetTabId
    );

    const startTime = performance.now();
    triggerTerminalFx(currentInput);
    const result = handleCommand(currentInput);
    const duration = Math.round(performance.now() - startTime);

    let success = true;
    let outputPreview = "";
    if (result === "__CLEAR__") outputPreview = "clear";
    else if (result === "__EXIT__") outputPreview = "exit";
    else if (typeof result === "string") {
      outputPreview = result.substring(0, 50);
      if (
        result.includes("command not found") ||
        result.includes("not found") ||
        result.includes("Unknown skill") ||
        result.includes("usage:") ||
        result.includes("Permission denied")
      ) {
        success = false;
      }
    } else {
      outputPreview = "multiline output";
    }

    trackEvent({
      type: TELEMETRY_EVENTS.TERMINAL_COMMAND,
      metadata: {
        command: currentInput.split(" ")[0],
        raw: currentInput,
        success,
        duration_ms: duration,
        result: outputPreview,
      },
    });

    setIsRoot(state.isRoot, targetTabId);

    if (result === "__CLEAR__") {
      setHistory([], targetTabId);
      return;
    }
    if (result === "__EXIT__") {
      setIsClosed(true);
      return;
    }

    if (result === "__OPEN_RESUME__") {
      setHistory((prev) => {
        const newArr = [...prev];
        if (newArr.length > 0) newArr[newArr.length - 1].output = "Opening /resume...";
        return newArr;
      }, targetTabId);
      router.push("/resume?from=terminal");
      return;
    }

    if (result === "__OPEN_OPS__") {
      setHistory((prev) => {
        const newArr = [...prev];
        if (newArr.length > 0) newArr[newArr.length - 1].output = "Initializing Secure Connection...";
        return newArr;
      }, targetTabId);
      router.push("/ops");
      return;
    }

    if (typeof result === "string") {
      setTimeout(() => {
        setHistory((prev) => {
          const updated = [...prev];
          if (updated.length > 0) updated[updated.length - 1].output = result;
          return updated;
        }, targetTabId);
      }, 70);
    } else {
      let currentOutput = "";
      const delay = result.delay || 45;

      for (let i = 0; i < result.lines.length; i++) {
        if (i % 3 === 0) await new Promise((res) => setTimeout(res, delay));
        currentOutput += result.lines[i] + "\n";
        setHistory((prev) => {
          const updated = [...prev];
          if (updated.length > 0) updated[updated.length - 1].output = currentOutput;
          return updated;
        }, targetTabId);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      executeCommand(input);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (historyIndex < state.cmdHistory.length - 1) {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(state.cmdHistory[state.cmdHistory.length - 1 - nextIdx]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(state.cmdHistory[state.cmdHistory.length - 1 - nextIdx]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput("");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const match = availableCommands.find((c) => c.startsWith(input.toLowerCase()));
      if (match) setInput(match);
    }
  };

  const handleCloseTab = (e: React.MouseEvent, tabIndex: number) => {
    e.stopPropagation();
    if (tabs.length <= 1) return;
    const nextTabs = tabs.filter((_, idx) => idx !== tabIndex);
    setTabs(nextTabs);
    if (currentTabIndex >= nextTabs.length) {
      setActiveTab(nextTabs.length - 1);
    } else if (tabIndex < currentTabIndex) {
      setActiveTab(currentTabIndex - 1);
    }
  };

  const suggestions = input
    ? availableCommands
        .filter((c) => c.startsWith(input.toLowerCase()) && c !== input.toLowerCase())
        .slice(0, 4)
    : [];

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
          animation: holo-sweep 8s ease infinite;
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

          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight leading-[1.1] text-foreground uppercase">
            Command Line <span className="text-muted italic font-light">Interface</span>
          </h2>

          <div className="flex items-center gap-3 pt-2">
            <p
              className="text-[9px] font-mono font-medium px-3 py-1.5 rounded-sm inline-block uppercase tracking-[0.24em] backdrop-blur-md"
              style={{
                color: "var(--accent-terminal)",
                backgroundColor: "color-mix(in srgb, var(--accent-terminal) 10%, transparent)",
                border: "1px solid color-mix(in srgb, var(--accent-terminal) 20%, transparent)",
              }}
            >
              All 10 Projects · Interactive Bash
            </p>
          </div>

          <AnimatedGradientLine
            className="w-20 my-2"
            duration={4.3}
            glowColor="var(--accent-terminal)"
            gradient="linear-gradient(90deg, transparent, var(--accent-terminal), transparent)"
          />

          <p className="mx-auto max-w-2xl text-[13px] md:text-[14px] leading-relaxed text-muted">
            Inspect all 10 cybersecurity builds (Case Studies 01–08 and Flagship Ubuntu/Kali labs 09–10), drill into individual labs, run jokes and easter eggs, or message me straight from bash.
          </p>
        </div>
      </header>

      {/* TERMINAL UI */}
      <div className="relative z-10 w-full flex flex-col items-center">
        {isClosed ? (
          <div className="py-16">
            <MagneticButton>
              <button
                suppressHydrationWarning
                onClick={initTerminal}
                className="group flex items-center gap-3 px-6 py-3.5 border text-foreground font-mono text-[9px] tracking-[0.24em] uppercase bg-surface/20 hover:bg-surface active:scale-[0.98] transition-all duration-300 rounded-sm term-accent-border hover:term-glow cursor-pointer"
              >
                <span className="font-bold term-accent-text">{`>_`}</span>
                Initialize Terminal
              </button>
            </MagneticButton>
          </div>
        ) : (
          <div
            ref={wrapperRef}
            onClick={() => {
              if (!isBooting && !isMinimized) inputRef.current?.focus({ preventScroll: true });
            }}
            className={`group/term border border-surface flex flex-col relative overflow-x-hidden bg-background/95 backdrop-blur-md shadow-2xl rounded-md transition-all duration-300
            ${
              isMaximized
                ? "fixed inset-0 z-[200] w-full h-[100dvh] rounded-none border-none"
                : "w-full max-w-4xl h-[calc(100dvh-120px)] sm:h-[580px]"
            }
            ${isMinimized ? "h-12 opacity-80 overflow-hidden hover:opacity-100 cursor-pointer" : ""}`}
            style={{
              boxShadow: "0 20px 60px rgba(0,0,0,0.28), 0 0 28px color-mix(in srgb, var(--accent-terminal) 12%, transparent)",
            }}
          >
            {/* Holographic Perimeter Shimmer */}
            <div
              aria-hidden="true"
              className="terminal-holo-edge pointer-events-none absolute inset-x-0 top-0 h-[1.5px] z-40 opacity-75"
            />
            <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-3 h-3 border-t border-l term-accent-border opacity-50 z-40" />
            <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-3 h-3 border-t border-r term-accent-border opacity-50 z-40" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-3 h-3 border-b border-l term-accent-border opacity-50 z-40" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b border-r term-accent-border opacity-50 z-40" />

            {/* Command-Triggered Ambient FX Overlays */}
            <AnimatePresence>
              {terminalFx === "matrix" && (
                <motion.div
                  key="fx-matrix"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 border border-emerald-500/60 shadow-[inset_0_0_50px_rgba(16,185,129,0.2)]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(0deg, rgba(16,185,129,0.06) 0px, rgba(16,185,129,0.06) 1px, transparent 1px, transparent 4px)",
                  }}
                />
              )}
              {terminalFx === "alert" && (
                <motion.div
                  key="fx-alert"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.9, 0.35, 0.85, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.6 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 border-2 border-amber-500/70 shadow-[inset_0_0_55px_rgba(245,158,11,0.22)]"
                />
              )}
              {terminalFx === "celebrate" && (
                <motion.div
                  key="fx-celebrate"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 overflow-hidden border border-emerald-400/70 shadow-[inset_0_0_60px_rgba(52,211,153,0.22)]"
                >
                  {[12, 26, 42, 58, 74, 88].map((leftPct, idx) => (
                    <motion.span
                      key={leftPct}
                      initial={{ y: -12, opacity: 1, scale: 0.6 }}
                      animate={{ y: 420, opacity: 0, scale: 1.15 }}
                      transition={{ duration: 1.4 + idx * 0.12, ease: "easeOut" }}
                      className="absolute top-0 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
                      style={{ left: `${leftPct}%` }}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            {/* TERMINAL WINDOW HEADER */}
            <div className="relative flex flex-col bg-surface/30 border-b border-surface z-30 shrink-0">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2 z-20">
                  <button
                    suppressHydrationWarning
                    aria-label="Close terminal"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsClosed(true);
                      state.contactSession.active = false;
                      state.contactSession.step = "name";
                      state.contactSession.data = { name: "", email: "", message: "" };
                    }}
                    className="w-3 h-3 rounded-full bg-red-500/80 flex items-center justify-center hover:bg-red-500 transition-colors cursor-pointer"
                  >
                    <X size={8} className="text-white opacity-0 hover:opacity-100 transition-opacity" />
                  </button>
                  <button
                    suppressHydrationWarning
                    aria-label="Minimize terminal"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMinimized(!isMinimized);
                    }}
                    className="w-3 h-3 rounded-full bg-amber-500/80 flex items-center justify-center hover:bg-amber-500 transition-colors cursor-pointer"
                  >
                    <Minus size={8} className="text-white opacity-0 hover:opacity-100 transition-opacity" />
                  </button>
                  <button
                    suppressHydrationWarning
                    aria-label="Toggle fullscreen terminal"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFullscreen();
                    }}
                    className="w-3 h-3 rounded-full bg-emerald-500/80 flex items-center justify-center hover:bg-emerald-500 transition-colors cursor-pointer"
                  >
                    <Maximize2 size={8} className="text-white opacity-0 hover:opacity-100 transition-opacity" />
                  </button>
                </div>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-mono text-muted uppercase tracking-[0.24em]">
                    Terminal — bash (01–10)
                  </span>
                </div>
              </div>

              {/* TABS */}
              <div className={`flex items-center gap-1 px-2 pt-1 bg-background/50 border-t border-surface overflow-x-auto ${customScrollbar}`}>
                {tabs.map((t, i) => (
                  <div
                    key={t.id}
                    className={`flex items-center rounded-t-sm border border-transparent ${
                      currentTabIndex === i
                        ? "bg-surface/50 border-surface border-b-transparent text-foreground"
                        : "text-muted hover:bg-surface/30 hover:text-foreground"
                    }`}
                  >
                    <button
                      suppressHydrationWarning
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTab(i);
                        setHistoryIndex(-1);
                        setInput("");
                      }}
                      className="px-3.5 py-1.5 text-[9px] font-mono uppercase tracking-widest whitespace-nowrap transition-colors cursor-pointer"
                    >
                      Tab {t.id}
                    </button>
                    {tabs.length > 1 && (
                      <button
                        suppressHydrationWarning
                        aria-label={`Close Tab ${t.id}`}
                        onClick={(e) => handleCloseTab(e, i)}
                        className="pr-2 text-[10px] font-mono text-muted hover:text-red-400 cursor-pointer"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                <button
                  suppressHydrationWarning
                  onClick={(e) => {
                    e.stopPropagation();
                    const newId = nextTabIdRef.current++;
                    setTabs([...tabs, { id: newId, history: [], isRoot: false }]);
                    setActiveTab(tabs.length);
                  }}
                  className="text-muted hover:text-foreground px-3 py-1.5 font-mono text-[12px] transition-colors cursor-pointer"
                  aria-label="New Tab"
                >
                  +
                </button>
              </div>

              {/* QUICK INSPECTION BAR */}
              {!isMinimized && !isBooting && (
                <div className={`flex items-center gap-1.5 px-3 py-2 bg-background/70 border-t border-surface overflow-x-auto ${customScrollbar}`}>
                  <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted shrink-0 mr-1">
                    Quick Run:
                  </span>
                  {QUICK_COMMANDS.map((cmd) => (
                    <button
                      key={cmd}
                      suppressHydrationWarning
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        executeCommand(cmd);
                        inputRef.current?.focus({ preventScroll: true });
                      }}
                      className="px-2 py-0.5 text-[9px] font-mono rounded-sm border border-surface bg-surface/20 hover:bg-surface text-muted hover:text-foreground transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* INTELLIGENCE PANEL (Desktop only) */}
            {!isMinimized && !isBooting && (
              <div className="absolute top-32 right-6 text-[9px] font-mono text-muted/50 uppercase tracking-[0.2em] space-y-1 z-30 text-right pointer-events-none hidden sm:block">
                <div>cmds_run: {analytics.totalCommands}</div>
                <div>last_cmd: {analytics.lastCommand || "none"}</div>
              </div>
            )}

            {/* TERMINAL BODY */}
            {!isMinimized && (
              <div
                ref={terminalRef}
                className={`flex-1 overflow-y-auto p-5 sm:p-6 font-mono text-[13px] sm:text-[14px] z-20 bg-background/40 ${customScrollbar}`}
              >
                {activeHistory.map((item, i) => {
                  const isError =
                    item.output.includes("command not found") ||
                    item.output.includes("not found.") ||
                    item.output.includes("Unknown skill") ||
                    item.output.includes("usage:");

                  const outputColor =
                    item.output === "processing..."
                      ? "text-muted animate-pulse"
                      : isError
                      ? "text-red-500"
                      : "text-foreground/85";

                  return (
                    <div key={i} className="mb-6">
                      {item.command && (
                        <div className="text-[13px] font-mono leading-tight mb-2">
                          <div className="flex gap-2">
                            <span
                              className={
                                item.isRoot
                                  ? "bg-red-500/20 text-red-500 font-bold px-1 rounded-sm"
                                  : "term-accent-text font-bold"
                              }
                            >
                              {item.isRoot ? "root@jothish" : "guest@jothish"}
                            </span>
                            <span className="text-muted">~{item.isRoot ? "#" : "$"}</span>
                            <span className="text-foreground ml-1">{item.command}</span>
                          </div>
                        </div>
                      )}

                      <pre
                        className={`mt-1 font-mono whitespace-pre-wrap leading-relaxed ${outputColor}`}
                      >
                        {renderOutputWithLinks(item.output)}
                      </pre>
                    </div>
                  );
                })}

                {/* STICKY INPUT LINE */}
                {!isBooting && (
                  <div className="sticky bottom-0 bg-background/90 backdrop-blur-md pt-2 pb-4 flex flex-col z-30">
                    <div className="text-[13px] font-mono leading-tight">
                      <div className="flex gap-2 items-center relative">
                        <span
                          className={
                            isRoot
                              ? "bg-red-500/20 text-red-500 font-bold px-1 rounded-sm"
                              : "term-accent-text font-bold"
                          }
                        >
                          {isRoot ? "root@jothish" : "guest@jothish"}
                        </span>
                        <span className="text-muted">~{isRoot ? "#" : "$"}</span>

                        <div className="flex items-center flex-1 bg-transparent relative ml-1">
                          <input
                            suppressHydrationWarning
                            ref={inputRef}
                            value={input}
                            onChange={(e) => {
                              setInput(e.target.value);
                              playKeystrokeSound();
                            }}
                            onKeyDown={handleKeyDown}
                            placeholder="projects, project 09, joke, help..."
                            className="bg-transparent flex-1 text-foreground placeholder:text-muted/35 font-mono text-[13px] sm:text-[14px] py-1 px-1 border-none outline-none focus:outline-none focus:ring-0 focus:border-none appearance-none z-10"
                            style={{ caretColor: "transparent" }}
                            autoComplete="off"
                            spellCheck={false}
                          />

                          {/* Blinking Cursor */}
                          <span
                            className="absolute inline-block w-[8px] h-[15px] term-accent-bg animate-pulse z-0 pointer-events-none"
                            style={{ left: `calc(${input.length}ch + 4px)` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* LIVE CLICKABLE COMMAND SUGGESTIONS */}
                    {suggestions.length > 0 && (
                      <div className="mt-3 ml-4 flex flex-wrap gap-2">
                        {suggestions.map((s, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setInput(s);
                              inputRef.current?.focus({ preventScroll: true });
                            }}
                            className="text-[10px] font-mono text-muted hover:text-foreground tracking-[0.2em] uppercase px-2 py-0.5 rounded-sm border border-surface bg-surface/20 cursor-pointer"
                          >
                            → <span className="term-accent-text opacity-90">{s}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TERMINAL FOOTER */}
            <div className="px-5 py-3 bg-surface/30 border-t border-surface flex justify-between items-center z-30 shrink-0">
              <div className="flex gap-5 items-center">
                <button
                  suppressHydrationWarning
                  onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText("jothishgandham2@gmail.com");
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="text-[9px] font-mono text-muted hover:text-foreground transition-colors uppercase tracking-[0.24em] flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy size={10} /> {copied ? "Copied" : "Copy Email"}
                </button>
                <a
                  href="https://github.com/jothish-blip"
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-[9px] font-mono text-muted hover:text-foreground transition-colors uppercase tracking-[0.24em] flex items-center gap-1.5 cursor-pointer"
                >
                  <SiGithub size={10} /> GitHub
                </a>
              </div>
              <span className="text-[9px] text-muted/50 font-mono tracking-[0.24em] uppercase hidden sm:block">
                Tab to autocomplete · &apos;joke&apos; for fun
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
