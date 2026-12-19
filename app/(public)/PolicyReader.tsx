"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  Link as LinkIcon,
  BookOpen,
  Type,
} from "lucide-react";
import Horizon from "@/components/Horizon";
import s from "./policy.module.css";

const documents = {
  "terms-and-conditions": {
    title: "Terms & Conditions",
    summary:
      "These terms cover the use of my portfolio and its interactive features. By using this site, you agree to these terms and the acceptable use guidelines below.",
    meta: "Version 2.0 · August 2026",
    shortcut: "acceptable-use",
  },
  "privacy-policy": {
    title: "Privacy Policy",
    summary:
      "See what information I collect, how I use it and how you can request access or deletion.",
    meta: "Version 2.2 · Published and reviewed 20 August 2026",
    shortcut: "rights",
  },
  "cookie-policy": {
    title: "Cookie Policy",
    summary:
      "Learn what this portfolio stores in your browser, how long it stays there and how to change your preferences. I don’t use advertising or cross-site tracking cookies.",
    meta: "August 2026",
    shortcut: "inventory",
  },
  "security-policy": {
    title: "Security Policy",
    summary:
      "Explore how I protect the portfolio, from access controls and security headers to incident response.",
    meta: "August 2026",
    shortcut: "incident-response",
  },
  "responsible-disclosure": {
    title: "Responsible Disclosure",
    summary:
      "Found a security issue? Check the scope, review the reporting guidelines and contact me privately. This program offers no monetary rewards.",
    meta: "August 2026 · Average response 48 hours",
    shortcut: "contact",
  },
};

type Section = { id: string; title: string };
export function SectionLink({ id }: { id: string }) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 2400);
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    const url = new URL(location.href);
    url.hash = id;
    try {
      await navigator.clipboard.writeText(url.href);
      setStatus("Link copied");
    } catch {
      setStatus("Copy the address above");
      history.replaceState(history.state, "", url);
    }
  }
  return (
    <button
      type="button"
      aria-label={"Copy link to " + id.replaceAll("-", " ")}
      className={s.copy}
      onClick={copy}
    >
      {status === "Link copied" ? <Check size={16} /> : <LinkIcon size={16} />}
      <span role="status">{status}</span>
    </button>
  );
}

export default function PolicyReader({
  slug,
  sections,
  children,
  overview,
}: {
  slug: keyof typeof documents;
  sections: Section[];
  children: ReactNode;
  overview: ReactNode;
}) {
  const doc = documents[slug];
  const router = useRouter();
  const [large, setLarge] = useState(false);
  const [active, setActive] = useState("");
  const bar = useRef<HTMLDivElement>(null);
  const current = sections.find((section) => section.id === doc.shortcut);
  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;
    const measure = () => {
      frame = 0;
      const range = Math.max(
        1,
        document.documentElement.scrollHeight - innerHeight,
      );
      const fraction = Math.min(1, Math.max(0, scrollY / range));
      if (bar.current) bar.current.style.transform = "scaleX(" + fraction + ")";
      let id = "";
      for (const item of targets)
        if (item && item.getBoundingClientRect().top <= 155) id = item.id;
      setActive(fraction > 0.999 ? sections[sections.length - 1].id : id);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [sections]);

  return (
    <div id="policy-top" className={s.page} data-large={large}>
      <div className={s.toolbar}>
        <div className={s.row}>
          <Link href="/">
            <ArrowLeft size={16} /> Portfolio
          </Link>
          <label className={s.picker}>
            {doc.title}
            <ChevronDown size={14} />
            <select
              aria-label="Choose policy"
              value={slug}
              onChange={(e) => router.push("/" + e.target.value)}
            >
              {Object.entries(documents).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            aria-label="Larger text"
            title="Larger text"
            aria-pressed={large}
            onClick={() => setLarge(!large)}
          >
            <Type size={18} />
            <span> Larger text</span>
          </button>
        </div>
        <label className={s.mobile}>
          <BookOpen size={15} />
          <span>
            {sections.find((item) => item.id === active)?.title ||
              "Jump to section"}
          </span>
          <ChevronDown size={14} />
          <select
            value={active}
            aria-label="Jump to section"
            onChange={(e) => {
              location.hash = e.target.value || "policy-top";
            }}
          >
            <option value="">Overview</option>
            {sections.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <div ref={bar} className={s.progress} />
      </div>
      <main className={s.wrap}>
        <header className={s.banner}>
          <Horizon className={s.art} />
          <div>
            <span>Jothish Gandham &nbsp; / &nbsp; Policies</span>
            <h1>{doc.title}</h1>
            <p>{doc.summary}</p>
            <small>{doc.meta}</small>
          </div>
        </header>
        <div className={s.columns}>
          <aside>
            <nav aria-label="On this page">
              <h2>On this page</h2>
              {sections.map(({ id, title }, index) => (
                <a
                  href={"#" + id}
                  key={id}
                  aria-current={active === id ? "location" : undefined}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {title.replace(/^\d+\.\s*/, "")}
                </a>
              ))}
            </nav>
          </aside>
          <div className={s.document}>
            <div className={s.actions}>
              {current && (
                <a href={"#" + doc.shortcut}>
                  {slug === "responsible-disclosure"
                    ? "Report a security issue"
                    : current.title.replace(/^\d+\.\s*/, "")}
                  <ArrowRight size={16} />
                </a>
              )}
              {(slug === "cookie-policy" || slug === "privacy-policy") && (
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new Event("portfolio-privacy"))
                  }
                >
                  Privacy preferences
                </button>
              )}
              {slug === "security-policy" && (
                <Link href="/responsible-disclosure">Report an issue</Link>
              )}
            </div>
            <details className={s.overview}>
              <summary>
                At a glance <ChevronDown size={17} />
              </summary>
              {overview}
            </details>
            {children}
            <a className={s.top} href="#policy-top">
              <ArrowUp size={16} /> Back to overview
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
