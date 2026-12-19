"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Cookie,
  FileText,
  Lock,
  Shield,
  Terminal,
  ArrowUpRight,
  ArrowRight,
  Check,
  Play,
} from "lucide-react";
import {
  analyticsAllowed,
  changed,
  version,
  cookieVersion,
  prepareCookies,
  hasVisitorCookie,
} from "@/lib/telemetry/preferences";
import Horizon from "./Horizon";
import SignalWaves from "./SignalWaves";
import s from "./ConsentSystem.module.css";

const POLICIES = [
  { name: "Privacy Policy", path: "/privacy-policy", icon: Lock },
  { name: "Cookie Policy", path: "/cookie-policy", icon: Cookie },
  { name: "Security Policy", path: "/security-policy", icon: Shield },
  { name: "Terms & Conditions", path: "/terms-and-conditions", icon: FileText },
  {
    name: "Responsible Disclosure",
    path: "/responsible-disclosure",
    icon: Terminal,
  },
];

const CONSENT_EXEMPT_PREFIXES = [
  "/privacy-policy",
  "/cookie-policy",
  "/security-policy",
  "/terms-and-conditions",
  "/responsible-disclosure",
  "/ops",
];

function showOnArrival() {
  try {
    if (analyticsAllowed()) return false;
    return (
      localStorage.getItem("pf_consent_status") !== "declined" ||
      new Date(
        localStorage.getItem("pf_last_prompt_date") ?? "",
      ).toDateString() !== new Date().toDateString()
    );
  } catch {
    return true;
  }
}

export default function ConsentSystem() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [policies, setPolicies] = useState(false);
  const [cookies, setCookies] = useState(false);
  const [updated, setUpdated] = useState(false);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const [visible, setVisible] = useState(false);
  const [intro, setIntro] = useState(false);
  const skip = useRef<HTMLButtonElement>(null);
  const preview = useRef<HTMLButtonElement>(null);
  const finishIntro = useCallback(() => {
    if (!editing) dialog.current?.close();
    setIntro(false);
    if (editing) requestAnimationFrame(() => preview.current?.focus());
  }, [editing]);
  useEffect(() => {
    if (!intro) return;
    skip.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(
      finishIntro,
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 1800 : 3300,
    );
    return () => window.clearTimeout(timer);
  }, [intro, finishIntro]);
  const exempt = CONSENT_EXEMPT_PREFIXES.some((prefix) =>
    path.startsWith(prefix),
  );
  useEffect(() => {
    const el = dialog.current;
    if (!el || path.startsWith("/ops")) return;
    const open = (manual: boolean) => {
      if (el.open) return;
      const accepted = analyticsAllowed();
      setIntro(false);
      setEditing(manual);
      setPolicies(accepted);
      setCookies(accepted);
      setName("");
      try {
        setUpdated(
          !accepted && localStorage.getItem("pf_consent_status") === "accepted",
        );
        const saved = localStorage.getItem("pf_visitor_name");
        if (accepted && saved && saved !== "Anonymous") setName(saved);
      } catch {
        /* browsing without storage */
      }
      setVisible(true);
    };
    const preferences = () => open(true);
    window.addEventListener("portfolio-privacy", preferences);
    const timer =
      !exempt && showOnArrival()
        ? window.setTimeout(() => open(false), 350)
        : undefined;
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("portfolio-privacy", preferences);
      el.close();
    };
  }, [exempt, path]);

  useEffect(() => {
    const el = dialog.current;
    if (!visible || !el) return;
    el.showModal();
    el.querySelector("h2")?.focus({ preventScroll: true });
    el.scrollTop = 0;
  }, [visible]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  const validateName = (v: string) => {
    if (!v.trim()) return ""; // optional
    if (v.trim().length > 40) return "Name must be 40 characters or fewer.";
    // Block scripts / HTML-injection attempts
    if (/<[^>]*>/.test(v)) return "Name must not contain HTML.";
    if (/javascript:/i.test(v)) return "Name contains invalid content.";
    return "";
  };

  const error = validateName(name);
  const ready = policies && cookies && !error;
  function save(accept: boolean) {
    if (accept && !ready) return;
    const visitorName = accept && name.trim() ? name.trim() : "Anonymous";
    const now = new Date().toISOString();
    try {
      localStorage.setItem(
        "pf_consent_status",
        accept ? "accepted" : "declined",
      );
      localStorage.setItem("pf_last_prompt_date", now);
      localStorage.setItem("pf_policy_version", version);
      localStorage.setItem("pf_cookie_version", cookieVersion);
      if (accept) localStorage.setItem("pf_visitor_name", visitorName);
      else localStorage.removeItem("pf_visitor_name");
      setNotice(
        accept
          ? editing
            ? "Preferences saved"
            : ""
          : "Continuing without analytics",
      );
    } catch {
      setNotice("This browser can’t remember your preferences.");
    }
    // A first-time decline needs no visitor identifier.
    if (accept) prepareCookies();
    if (hasVisitorCookie())
      void fetch("/api/telemetry/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorName,
          cookieConsent: accept,
          policyAccepted: accept,
          policyVersion: version,
          cookieVersion,
          acceptedAt: accept ? now : undefined,
        }),
      }).catch(() => {});
    if (!accept) {
      for (const key of ["pf_vid", "pf_sid"])
        document.cookie = key + "=; Max-Age=0; Path=/";
    }
    window.dispatchEvent(new Event(changed));
    if (accept && !editing) {
      dialog.current?.scrollTo(0, 0);
      setIntro(true);
    } else dialog.current?.close();
  }

  return (
    <>
      <dialog
        ref={dialog}
        onClose={() => {
          setVisible(false);
          setIntro(false);
        }}
        className={intro ? s.intro : s.dialog}
        aria-labelledby="consent-title"
        aria-describedby={intro ? undefined : "consent-desc"}
        onCancel={(event) => {
          if (editing && !intro) return;
          event.preventDefault();
          if (intro) finishIntro();
          else save(false);
        }}
      >
        {!visible ? null : intro ? (
          <div className={s.scene}>
            <div className={s.sky} aria-hidden>
              <SignalWaves className={s.swell} />
            </div>
            <div
              className={s.greeting}
              data-long={name.trim().length > 18}
              role="status"
            >
              <div className={s.seal} aria-hidden="true">
                <svg viewBox="0 0 120 120" fill="none">
                  <circle
                    cx="60"
                    cy="60"
                    r="57"
                    stroke="#a2bbff"
                    strokeOpacity=".4"
                    strokeDasharray="1 5"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    stroke="#afbaff"
                    strokeOpacity=".4"
                  />
                  <path
                    d="M12 60a48 48 0 0 1 48-48"
                    stroke="#affaff"
                    strokeWidth="2"
                  />
                  <circle cx="60" cy="12" r="3" fill="#e5ffff" />
                  <circle cx="60" cy="108" r="2" fill="#cccaff" />
                </svg>
                <span>JG</span>
              </div>
              <h2 id="consent-title">
                Welcome
                {name.trim() && (
                  <>
                    , <em>{name.trim()}</em>
                  </>
                )}
              </h2>
              <p>
                Jothish Gandham <span aria-hidden="true">/</span> Security
                operations
              </p>
            </div>
            <button ref={skip} className={s.skip} onClick={finishIntro}>
              Skip intro <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className={s.layout}>
            <header className={s.poster}>
              <Horizon className={s.landscape} />
              <div className={s.brand}>
                <span className={s.monogram}>JG</span>Jothish Gandham
              </div>
              <p>
                Security operations
                <br />
                <span>Portfolio</span>
              </p>
            </header>
            <form
              className={s.form}
              onSubmit={(e) => {
                e.preventDefault();
                save(true);
              }}
            >
              <div className={s.eyebrow}>Visitor preferences</div>
              <h2 tabIndex={-1} id="consent-title">
                {editing ? "Privacy settings" : "Before you explore"}
              </h2>
              <p id="consent-desc">
                {updated
                  ? "Please review the updated cookie and analytics options."
                  : "You can explore the full portfolio with or without analytics."}
              </p>
              <label htmlFor="consent-name">
                Your name <small>Optional</small>
              </label>
              <input
                id="consent-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="How should I greet you?"
                autoComplete="given-name"
                maxLength={40}
                aria-invalid={!!error}
                aria-describedby={error ? "name-error" : undefined}
              />
              {error && (
                <p role="alert" id="name-error">
                  {error}
                </p>
              )}
              {editing && (
                <button
                  type="button"
                  ref={preview}
                  disabled={!!error}
                  className={s.preview}
                  onClick={() => {
                    dialog.current?.scrollTo(0, 0);
                    setIntro(true);
                  }}
                >
                  <Play size={14} /> Preview intro
                </button>
              )}
              <div className={s.choices}>
                <label>
                  <input
                    type="checkbox"
                    checked={policies}
                    onChange={(e) => setPolicies(e.target.checked)}
                  />
                  <span>
                    <strong>Portfolio terms</strong>I accept the Terms &amp;
                    Conditions and Privacy Policy and acknowledge the Security
                    Policy.
                  </span>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={cookies}
                    onChange={(e) => setCookies(e.target.checked)}
                  />
                  <span>
                    <strong>Cookies and analytics</strong>Allow measurement of
                    visits and interactions.
                  </span>
                </label>
              </div>
              <div className={s.links}>
                {POLICIES.map(({ name, path, icon: Icon }) => (
                  <a
                    key={path}
                    href={path}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon size={14} />
                    {name}
                    <ArrowUpRight size={12} />
                  </a>
                ))}
              </div>
              <p className={s.hint}>
                I save your choice and any name you submit when you agree. You
                can change these settings in the footer.
              </p>
              <footer>
                <button type="button" onClick={() => save(false)}>
                  Decline &amp; continue
                </button>
                <button type="submit" disabled={!ready}>
                  {editing ? (
                    <>
                      <Check size={16} /> Save choices
                    </>
                  ) : (
                    <>
                      Agree &amp; continue <ArrowRight size={16} />
                    </>
                  )}
                </button>
                {editing && (
                  <button type="button" onClick={() => dialog.current?.close()}>
                    Cancel
                  </button>
                )}
              </footer>
            </form>
          </div>
        )}
      </dialog>
      {notice && (
        <p className={s.notice} role="status">
          {notice}
        </p>
      )}
    </>
  );
}
