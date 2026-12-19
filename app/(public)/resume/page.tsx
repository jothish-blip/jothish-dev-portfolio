"use client";

import { useEffect, useState, Suspense } from "react";
import Image from "next/image";
import TiltCard3D from "@/components/ui/TiltCard3D";
import { googleSpecializations } from "@/components/sections/about/data";
import styles from "./resume.module.css";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  Download,
  ArrowLeft,
  ShieldCheck,
  Terminal as TerminalIcon,
  Monitor,
  Activity,
  GraduationCap,
  Copy,
  Check,
  ArrowUpRight,
  ExternalLink,
} from "lucide-react";
import { trackEvent, TELEMETRY_EVENTS } from "@/lib/telemetry/events";

const PDF_RESUME_PATH = "/Jothish_Gandham_SOC_Analyst_L1_Resume.pdf";

const GithubIcon = ({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) => (
  <svg
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3-.3 6-1.5 6-6.5a5.4 5.4 0 0 0-1.5-3.8 5.3 5.3 0 0 0-.1-3.8s-1.2-.4-3.9 1.4a13.3 13.3 0 0 0-7 0C6.2 1.6 5 2 5 2a5.3 5.3 0 0 0-.1 3.8A5.4 5.4 0 0 0 3.5 9.5c0 5 3 6.2 6 6.5a4.8 4.8 0 0 0-1 3.2v4" />
    <path d="M9 18c-4.5 1.6-5-2.5-7-3" />
  </svg>
);

const LinkedinIcon = ({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) => (
  <svg
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const TECHNICAL_SKILLS = [
  {
    domain: "Security Information and Event Management (SIEM)",
    items: "Splunk, Wazuh, security dashboards, event correlation",
  },
  {
    domain: "Security operations",
    items:
      "Alert triage, threat detection, log analysis, incident response, incident documentation",
  },
  {
    domain: "Endpoint",
    items:
      "Endpoint Detection and Response (EDR), Sysmon, Windows Event Logs, security event analysis",
  },
  {
    domain: "Network security",
    items:
      "Suricata intrusion detection system (IDS), Wireshark, TCP/IP, SSH, HTTP, UFW firewall",
  },
  {
    domain: "Systems",
    items:
      "Windows, Linux security (Ubuntu), Active Directory, authentication monitoring, access control",
  },
  {
    domain: "Scripting and queries",
    items: "Python, PowerShell, Bash, Splunk Search Processing Language (SPL)",
  },
  {
    domain: "Investigation",
    items:
      "MITRE ATT&CK, auditd, network traffic analysis, process investigation, phishing analysis",
  },
  {
    domain: "Soft skills",
    items:
      "Analytical thinking, problem-solving, attention to detail and written communication",
  },
];

const LAB_PROJECTS = [
  {
    title: "Enterprise SOC Monitoring & Incident Response Lab",
    stack: "Splunk, Wazuh, Sysmon, MITRE ATT&CK",
    icon: ShieldCheck,
    url: undefined,
    bullets: [
      "Centralized endpoint logs in two SIEM platforms, Splunk and Wazuh, for security monitoring and alert triage.",
      "Correlated alerts across endpoints and recorded the evidence and response actions in lab investigation notes.",
    ],
  },
  {
    title: "SIEM Security Monitoring & Alert Investigation",
    stack: "Splunk, SPL, Suricata",
    icon: Activity,
    url: undefined,
    bullets: [
      "Built Splunk dashboards and wrote SPL detection rules to flag suspicious activity for review.",
      "Cross-checked suspicious sign-ins against Suricata alerts to identify related network activity.",
    ],
  },
  {
    title: "Windows Endpoint Detection & Investigation",
    stack: "Active Directory, Sysmon, PowerShell, EDR",
    icon: Monitor,
    url: undefined,
    bullets: [
      "Investigated unusual sign-ins and process launches using Windows Event Logs and Sysmon records.",
      "Tested endpoint response actions and documented the results in the lab investigation notes.",
    ],
  },
  {
    title: "Linux Host-Based SOC Investigation",
    stack: "Ubuntu, Bash, auditd, UFW",
    icon: TerminalIcon,
    url: "/projects/linux-soc-investigation",
    bullets: [
      "Distinguished 12 failed or closed SSH events from 7 valid logins and identified 3 HTTP reconnaissance paths.",
      "Contained an unauthorized TCP listener and documented indicators of compromise (IOCs) in a SOC L1 report.",
    ],
  },
];

const CERTIFICATIONS = ["network-security", "cybersecurity"].map(
  slug => googleSpecializations.find(spec => spec.slug === slug)!
);
const FILTERS = ["All", "Splunk", "Sysmon", "Suricata", "Ubuntu"];
const EMAIL = "jothishgandham2@gmail.com";

function SmartBackButton() {
  const searchParams = useSearchParams();
  const fromTerminal = searchParams.get("from") === "terminal";

  if (fromTerminal) {
    return (
      <Link
        href="/#terminal"
        className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.24em] text-muted hover:text-foreground transition-colors group w-fit"
      >
        <span className="p-2 rounded-sm border border-surface bg-surface/20 group-hover:bg-surface transition-colors">
          <ArrowLeft size={14} />
        </span>
        Return to Terminal
      </Link>
    );
  }

  return (
    <Link
      href="/"
      className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.24em] text-muted hover:text-foreground transition-colors group w-fit"
    >
      <span className="p-2 rounded-sm border border-surface bg-surface/20 group-hover:bg-surface transition-colors">
        <ArrowLeft size={14} />
      </span>
      Back to Portfolio
    </Link>
  );
}

function CopyEmail() {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timeout = window.setTimeout(() => setStatus(""), 3000);
    return () => clearTimeout(timeout);
  }, [status]);

  return (
    <button type="button" aria-label="Copy email address" className={styles.copy}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(EMAIL);
          setStatus("Copied");
        } catch {
          setStatus("Select the email address to copy it.");
        }
      }}>
      {status === "Copied" ? <Check size={15} /> : <Copy size={15} />}
      <span role="status">{status}</span>
    </button>
  );
}

function Profile() {
  return (
    <header className={styles.profile}>
      <svg viewBox="0 0 1100 400" preserveAspectRatio="none" className={styles.wave} aria-hidden="true">
        <defs>
          <linearGradient id="resume-wave">
            <stop stopColor="#7770ff" stopOpacity="0" />
            <stop offset=".44" stopColor="#756aff" />
            <stop offset=".78" stopColor="#72d9ff" />
            <stop offset="1" stopColor="#918aff" />
          </linearGradient>
        </defs>
        {Array.from({length: 36}, (_,i) => (
          <path key={i} fill="none" stroke="url(#resume-wave)" strokeWidth=".85"
            d={`M0 ${270+i*4} C 300 ${490-i*3} 470 ${20+i*8} 670 ${176+i*4} S 935 ${390-i*13} 1100 ${60+i*7}`} />
        ))}
      </svg>
      <div className={styles.intro}>
        <p className={styles.kicker}><span />Open to SOC opportunities</p>
        <h1>Jothish <em>Gandham</em></h1>
        <p className={styles.role}>SOC Analyst L1 <span>/</span> Junior Security Analyst</p>
        <p className={styles.summary}>
          I’m a third-year B.Tech student investigating Windows and Linux alerts. In a phishing simulation, I reviewed a malicious attachment, documented the evidence in ticket A-2703 and escalated it to Tier 2.
        </p>
        <div className={styles.social}>
          <a href="https://www.linkedin.com/in/jothish-gandham-5b90b334a" target="_blank" rel="noreferrer"><LinkedinIcon size={15} />LinkedIn <ArrowUpRight size={13} /></a>
          <a href="https://github.com/jothish-blip" target="_blank" rel="noreferrer"><GithubIcon size={15} />GitHub <ArrowUpRight size={13} /></a>
          <a href="https://www.webjothishanalyst.site/" target="_blank" rel="noreferrer"><Globe size={15} />Portfolio <ArrowUpRight size={13} /></a>
        </div>
      </div>
      <div className={styles.portrait}>
        <TiltCard3D maxTilt={7} scale={1.02}>
          <div className={styles.frame}>
            <Image src="/images/profile.jpeg" alt="Jothish Gandham" width={224} height={280} loading="eager" />
            <span aria-hidden="true" />
          </div>
        </TiltCard3D>
      </div>
    </header>
  );
}

function LabExperience() {
  const [filter, setFilter] = useState("All");
  const labs = LAB_PROJECTS.filter(lab => filter === "All" || lab.stack.split(", ").includes(filter));
  return (
    <section id="resume-labs" className={styles.labs}>
      <div className={styles.sectionTitle}>
        <h2>Lab experience</h2>
        <span aria-live="polite">{labs.length} of {LAB_PROJECTS.length} labs</span>
      </div>
      <div className={styles.filters} role="group" aria-label="Filter labs by technology">
        {FILTERS.map(tool => (
          <button type="button" key={tool} aria-pressed={filter === tool} onClick={() => setFilter(tool)}>{tool}</button>
        ))}
      </div>
      {labs.map(({title,stack,icon: Icon,bullets,url}) => (
        <article key={title} className={styles.lab}>
          <div className={styles.icon}><Icon size={20}/></div>
          <div>
            <h3>{title}</h3>
            <p className={styles.stack}>{stack}</p>
            <ul>{bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>
            {url && <a href={url} className={styles.evidence}>Read the investigation <ExternalLink size={14} /></a>}
          </div>
        </article>
      ))}
    </section>
  );
}

export default function ResumePage() {
  useEffect(() => {
    trackEvent({ type: TELEMETRY_EVENTS.RESUME_VIEW });
  }, []);

  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <div className={styles.toolbar}>
          <Suspense fallback={<span />}><SmartBackButton /></Suspense>
          <a href={PDF_RESUME_PATH} download="Jothish_Gandham_SOC_Analyst_L1_Resume.pdf"
            onClick={() => trackEvent({type: TELEMETRY_EVENTS.RESUME_DOWNLOAD})}
            aria-label="Download Jothish Gandham SOC Analyst L1 Resume as PDF" className={styles.download}>
            <Download size={16} /> Download PDF
          </a>
        </div>
        <Profile />
        <div className={styles.contacts}>
          <div><a href={`mailto:${EMAIL}`}><Mail size={16} />{EMAIL}</a><CopyEmail /></div>
          <a href="tel:+918374754009"><Phone size={16} /> +91 8374754009</a>
          <span><MapPin size={16} />Guntur, Andhra Pradesh, India</span>
        </div>
        <nav aria-label="Résumé sections" className={styles.index}>
          {["Labs", "Skills", "Certifications", "Education"].map(label =>
            <a key={label} href={`#resume-${label.toLowerCase()}`}>{label}</a>)}
        </nav>
        <section className={styles.featured} aria-label="Featured investigations">
          <Link href="/projects/linux-server-hardening">
            <span>01 / Prevention <ArrowUpRight size={16}/></span>
            <strong>Linux server hardening</strong>
            <p>SSH keys, firewall rules and access checks</p>
          </Link>
          <Link href="/projects/linux-soc-investigation">
            <span>02 / Response <ArrowUpRight size={16}/></span>
            <strong>Linux host investigation</strong>
            <p>From an unexpected listener to containment</p>
          </Link>
        </section>
        <div className={styles.columns}>
          <LabExperience />
          <section id="resume-skills" className={styles.skills}>
            <h2>Technical skills</h2>
            {TECHNICAL_SKILLS.map(skill => (
              <div key={skill.domain}>
                <h3>{skill.domain}</h3>
                <p>{skill.items}</p>
              </div>
            ))}
          </section>
        </div>
        <div className={styles.credentials}>
          <section id="resume-certifications">
            <h2>Certifications</h2>
            {CERTIFICATIONS.map(cert => (
              <a key={cert.slug} className={styles.cert} href={cert.credlyBadge.badgeUrl} target="_blank" rel="noreferrer">
                <Image src={cert.credlyBadge.image} width={68} height={68} alt="" />
                <div><h3>Google {cert.title}</h3><p>{cert.credlyBadge.issuedDate} · Verify on Credly</p></div>
                <ArrowUpRight size={18} />
              </a>
            ))}
          </section>
          <section id="resume-education">
            <h2>Education</h2>
            <div className={styles.degree}>
              <GraduationCap size={26} />
              <h3>B.Tech in Computer Science and Engineering</h3>
              <p>Cyber Security and Forensics</p>
              <p>Sandip University, Nashik, Maharashtra, India</p>
              <p>Expected graduation · July 2028</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
