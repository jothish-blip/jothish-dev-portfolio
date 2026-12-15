import { useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, CircleAlert } from "lucide-react";
import type { View } from "./Launcher";
import s from "./Center.module.css";

const alerts = [
  {
    title: "Sign-in alert", time: "09:12", source: "Identity",
    evidence: ["Account   · finance-test", "Location  · new region", "Result    · sign-in succeeded", "Context   · user traveling, unconfirmed"],
    prompt: "What would you check first?",
    choices: ["Close it because the login succeeded", "Verify the travel and device through a trusted channel", "Declare a confirmed breach"],
    answer: 1, explanation: "A new location calls for verification. Check the device and confirm the activity independently before classifying the sign-in.",
  },
  {
    title: "Endpoint alert", time: "09:24", source: "Workstation",
    evidence: ["Host      · design-04", "Activity  · rapid file changes", "EDR       · high-confidence alert", "Playbook  · isolation authorized"],
    prompt: "Which action best limits further impact?",
    choices: ["Isolate the device per policy and escalate", "Reinstall the OS immediately", "Leave it connected until the end of the shift"],
    answer: 0, explanation: "The exercise authorizes isolation. Limit the impact, notify the incident lead and preserve evidence for the investigation.",
  },
  {
    title: "Service change", time: "09:38", source: "Server",
    evidence: ["Host      · ubuntu-lab", "Change    · service restarted", "Ticket    · approved maintenance", "Evidence  · time, service and owner match"],
    prompt: "How should the alert be recorded?",
    choices: ["Suppress all future alerts for this host", "Escalate as a confirmed incident", "Link the change ticket and document expected activity"],
    answer: 2, explanation: "A matching approved change explains the alert. Record the evidence and keep monitoring for activity outside the change window.",
  },
];

export default function Simulator({ open, labs }: { open: (view: View) => void; labs: boolean }) {
  const [answers, setAnswers] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const score = answers.filter((answer,i) => alerts[i].answer === answer).length;
  const item = alerts[index];
  const answered = index < answers.length;
  if (!item) return (
    <div className="mx-auto max-w-xl space-y-5 px-6 py-10">
      <p className={s.label}>Training complete</p>
      <h3 className="text-3xl font-semibold">{score} of {alerts.length} decisions correct</h3>
      {alerts.map((alert,i) => <div key={alert.title} className="border-t border-white/10 pt-3">
        <p className="text-sm text-indigo-200">{alert.title} · {alert.answer === answers[i] ? "Correct" : "Review"}</p>
        <p className="mt-1 text-sm text-slate-300">{alert.choices[alert.answer]}</p>
      </div>)}
      <div className="flex flex-wrap gap-2">
        <button className={s.action} onClick={() => { setIndex(0); setAnswers([]); }}><RotateCcw /> Try again</button>
        {labs && <button className={s.action} onClick={() => open("Replay")}>Watch lab replay <ArrowRight /></button>}
      </div>
    </div>
  );
  return (
    <div className={s.investigation}>
      <div className="rounded-lg border border-indigo-300/20 bg-slate-950/70 p-6">
        <p className={s.label}>Simulated shift · {item.time} UTC</p>
        <h3 className="text-2xl mt-4 mb-6 font-semibold">{item.title}</h3>
        <p className="text-xs font-mono text-indigo-300">{item.source} / 0{index+1} of 03</p>
        <div className="mt-3 space-y-2 border-l-2 border-cyan-300/50 pl-4 font-mono text-xs text-slate-300">
          {item.evidence.map(line => <p className="whitespace-pre-wrap" key={line}>{line}</p>)}
        </div>
      </div>
      <div className="space-y-3">
        <p className={s.label}>Triage · {score} correct</p>
        <h4 className="text-lg font-medium">{item.prompt}</h4>
        {item.choices.map((choice,i) => <button key={choice} disabled={answered} onClick={() => setAnswers([...answers,i])}
          className={`block w-full rounded-md border p-3 text-left text-sm enabled:hover:bg-indigo-400/15 ${answered && item.answer === i ? "border-emerald-300 text-emerald-200" : answers[index] === i ? "border-amber-300 text-amber-200" : "border-white/15 text-slate-300"}`}>
          {choice}
        </button>)}
        {answered && <div aria-live="polite" className="space-y-3">
          <p className="flex items-center gap-2 text-sm">{answers[index] === item.answer ? <><CheckCircle2 size={16}/>Correct</> : <><CircleAlert size={16}/>Review this decision</>}</p>
          <p className="text-sm text-slate-300">{item.explanation}</p>
          <button className={s.action} onClick={() => setIndex(index+1)}>{index === alerts.length-1 ? "View results" : "Next alert"}<ArrowRight /></button>
        </div>}
      </div>
    </div>
  );
}
