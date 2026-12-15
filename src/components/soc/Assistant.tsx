import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Send } from "lucide-react";
import { chooseAnswer, portfolioIndex, type Answer } from "./portfolioAnswers";
import type { View } from "./Launcher";
import s from "./Center.module.css";

type Reply = { question: string; answer?: Answer; ai: boolean };
export default function Assistant({ labs, open }: { labs: boolean; open: (view: View) => void }) {
  const search = useMemo(() => portfolioIndex(labs), [labs]);
  const [input, setInput] = useState("");
  const [replies, setReplies] = useState<Reply[]>([]);
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  async function ask(raw: string) {
    const question = raw.trim();
    if (!question || busy) return;
    setInput("");
    setBusy(true);
    const controller = new AbortController();
    pending.current = controller;
    const matches = search(question);
    const timer = setTimeout(() => controller.abort(), 4500);
    const chosen = await chooseAnswer(question, matches, controller.signal).catch(() => undefined);
    clearTimeout(timer);
    setReplies(previous => [{ question, answer: chosen ?? matches[0], ai: !!chosen }, ...previous].slice(0,5));
    setBusy(false);
  }
  return (
    <div className="mx-auto max-w-2xl px-5 py-8 space-y-5">
      <p className={s.label}>Portfolio assistant</p>
      <h3 className="text-2xl font-semibold">What would you like to know about Jothish?</h3>
      <p className="text-sm text-slate-300">Questions stay in this browser. The assistant searches public portfolio entries and uses on-device AI to rank matches when available.</p>
      <form className="flex gap-2" onSubmit={event => { event.preventDefault(); ask(input); }}>
        <input className="min-w-0 flex-1 rounded-md border border-white/25 bg-slate-950 p-3 text-base" aria-label="Ask about Jothish" placeholder="Ask about a tool, lab or credential" maxLength={250} value={input} onChange={event => setInput(event.target.value)} />
        <button className={s.action} disabled={busy || !input.trim()} aria-label="Ask"><Send /></button>
      </form>
      <div className="flex gap-2 flex-wrap">
        {[labs ? "Which SOC lab shows incident response?" : "Show Python projects", "What certifications has he earned?", "Is he available?"].map(q =>
          <button key={q} disabled={busy} className="text-left text-xs text-cyan-200 rounded-md bg-cyan-300/5 border border-cyan-200/20 p-2 hover:bg-cyan-300/15" onClick={() => ask(q)}>{q}</button>)}
      </div>
      <div aria-live="polite" className="space-y-4">
        {busy && <p>Matching portfolio evidence…</p>}
        {replies.map(({question,answer,ai}, i) => <article key={i} className="space-y-3 border-t border-white/15 pt-4">
          <p className="text-xs text-indigo-200 break-words">{question}</p>
          {answer ? <>
            <h4 className="font-semibold">{answer.title}</h4>
            <p className="text-sm leading-6 text-slate-300">{answer.text}</p>
            <div className="flex flex-wrap gap-2 items-center">
              <button className={s.action} onClick={() => open(answer.view)}>Open {answer.view}</button>
              {answer.href && <a className={s.action} href={answer.href} target="_blank" rel="noopener noreferrer">{answer.href === "/resume" ? "Résumé" : "Source"} <ArrowUpRight /></a>}
              <span className="text-xs text-slate-400">{ai ? "On-device AI match" : "Local search"}</span>
            </div>
          </> : <p className="text-sm">I couldn’t find that in this portfolio. Try a project name or a skill like Wireshark.</p>}
        </article>)}
      </div>
    </div>
  );
}
