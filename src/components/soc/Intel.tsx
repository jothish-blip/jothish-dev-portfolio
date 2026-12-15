import { useEffect, useState } from "react";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import s from "./Center.module.css";

interface Catalog {
  released: string;
  total: number;
  ransomware: number;
  daily: Record<string,number>;
  recent: { id: string; added: string; vendor: string; product: string }[];
}

export default function Intel() {
  const [catalog, setCatalog] = useState<Catalog>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/threat-intel", { signal: controller.signal });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) {
          setCatalog(data);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    load();
    const timer = setInterval(load, 900_000);
    document.addEventListener("visibilitychange", load);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
      controller.abort();
    };
  }, [attempt]);

  const days = catalog ? Array.from({length: 14}, (_, i) => {
    const date = new Date(Date.parse(catalog.released) - (13 - i) * 86400000).toISOString().slice(0,10);
    return { date, value: catalog.daily[date] ?? 0 };
  }) : [];
  const max = Math.max(1,...days.map(d => d.value));
  return (
    <div className="px-[6%] py-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className={s.label}>Threat intelligence / CISA</p>
          <h3 className="text-2xl font-semibold mt-1">Known exploited vulnerabilities</h3>
        </div>
        <a className={s.action} href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog" target="_blank" rel="noopener noreferrer">CISA catalog <ArrowUpRight /></a>
      </div>
      {error ? <div role="status" className="flex items-center flex-wrap gap-3 text-amber-200 text-sm">
        {catalog ? "Refresh failed. Showing the last available catalog." : "The catalog is unavailable."}
        <button className={s.action} onClick={() => { setError(false); setAttempt(attempt+1); }}><RefreshCw />Retry</button>
      </div> : !catalog && <p role="status">Checking CISA’s catalog…</p>}
      {catalog && <>
        <p className="text-sm text-slate-300">Published {catalog.released.slice(0,10)} UTC · Checks every 15 minutes while open. Counts represent catalog entries, not attacks.</p>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <div className="flex gap-8 mb-8">
              <div><p className={s.label}>Total entries</p><p className="text-4xl mt-1">{catalog.total.toLocaleString("en-US")}</p></div>
              <div><p className={s.label}>Used in ransomware</p><p className="text-4xl mt-1">{catalog.ransomware}</p></div>
            </div>
            <h4 className="text-sm text-slate-300">Daily additions · 14 days ending on release</h4>
            <div className="flex gap-1 h-32 mt-3 border-b border-slate-600">
              {days.map(({date,value}) => <div key={date} title={date + " · " + value} className="flex-1 flex flex-col justify-end text-center text-[10px] font-mono text-cyan-100">
                <span className="sr-only">{date} </span>{value}
                <div className="bg-gradient-to-t from-indigo-600 to-cyan-300 rounded-t-sm" style={{height: (value / max * 80) + "%"}} />
              </div>)}
            </div>
            <div className="flex justify-between text-xs mt-2 text-slate-400"><span>{days[0].date}</span><span>{days.at(-1)?.date}</span></div>
          </div>
          <div>
            <p className={s.label}>Latest additions</p>
            {catalog.recent.map(entry => <div className="py-2 border-b border-white/10" key={entry.id}>
              <p className="text-sm">{entry.vendor} · {entry.product}</p>
              <p className="flex justify-between text-xs font-mono text-slate-400"><span>{entry.id}</span>{entry.added}</p>
            </div>)}
          </div>
        </div>
      </>}
    </div>
  );
}
