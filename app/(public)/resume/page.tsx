"use client";

import React, { useEffect, useState, Suspense } from "react";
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
  Award,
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
    url: "https://github.com/jothish-blip/cybersecurity-portfolio/tree/main/10%20-%20Linux%20Host-Based%20SOC%20Investigation",
    bullets: [
      "Distinguished 12 failed or closed SSH events from 7 valid logins and identified 3 HTTP reconnaissance paths.",
      "Contained an unauthorized TCP listener and documented indicators of compromise (IOCs) in a SOC L1 report.",
    ],
  },
];

const CERTIFICATIONS = [
  {
    name: "Google Network Security Specialization",
    date: "Aug 2026",
  },
  {
    name: "Google Cybersecurity Professional Certificate",
    date: "Jul 2026",
  },
];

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

export default function ResumePage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);

    trackEvent({
      type: TELEMETRY_EVENTS.RESUME_VIEW,
    });
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-background text-foreground selection:bg-blue-500/30 font-sans overflow-hidden">
      <style>{`
        :root {
          --accent-resume: #1f4e79;
        }
        html.dark {
          --accent-resume: #3b82f6;
        }
        .resume-link {
          color: var(--accent-resume);
          text-decoration: none;
          transition: all 0.3s ease;
        }
        .resume-link:hover {
          opacity: 0.8;
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .resume-border {
          border-color: color-mix(in srgb, var(--accent-resume) 30%, transparent);
        }
      `}</style>

      {/* Atmospheric Glow Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-0 pointer-events-none flex items-center justify-center overflow-hidden w-full h-[600px]">
        <div
          className={`w-[400px] h-[200px] md:w-[800px] md:h-[300px] blur-[100px] rounded-[100%] transition-all duration-1000 ease-out mix-blend-screen ${
            isMounted ? "opacity-20 scale-100" : "opacity-0 scale-90"
          }`}
          style={{ backgroundColor: "var(--accent-resume)" }}
        />
        <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(circle,currentColor_1px,transparent_1px)] bg-[size:16px_16px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-32 pb-14 md:pt-36 md:pb-20">
        {/* TOP TOOLBAR */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 transition-all duration-700 delay-100 ${
            isMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <Suspense
            fallback={
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.24em] text-muted w-fit">
                <span className="p-2 rounded-sm border border-surface bg-surface/20 opacity-50">
                  <ArrowLeft size={14} />
                </span>
                Loading...
              </div>
            }
          >
            <SmartBackButton />
          </Suspense>

          <a
            href={PDF_RESUME_PATH}
            download="Jothish_Gandham_SOC_Analyst_L1_Resume.pdf"
            onClick={() =>
              trackEvent({ type: TELEMETRY_EVENTS.RESUME_DOWNLOAD })
            }
            aria-label="Download Jothish Gandham SOC Analyst L1 Resume as PDF"
            className="flex items-center justify-center gap-2 px-6 py-3 border rounded-sm text-[10px] font-mono uppercase tracking-[0.24em] transition-all duration-300 w-fit"
            style={{
              borderColor:
                "color-mix(in srgb, var(--accent-resume) 40%, transparent)",
              backgroundColor:
                "color-mix(in srgb, var(--accent-resume) 10%, transparent)",
              color: "var(--accent-resume)",
            }}
          >
            <Download size={14} aria-hidden="true" />
            Download PDF
          </a>
        </div>

        {/* RESUME PAPER CONTAINER */}
        <div
          className={`bg-background border border-surface shadow-2xl rounded-sm p-6 sm:p-12 md:p-16 transition-all duration-1000 delay-200 ${
            isMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {/* HEADER SECTION */}
          <header className="text-center border-b-[2px] resume-border pb-8 mb-10">
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight uppercase mb-3"
              style={{ color: "var(--accent-resume)" }}
            >
              Jothish Gandham
            </h1>
            <p className="text-[14px] md:text-[16px] font-mono uppercase tracking-[0.2em] text-foreground/90 font-semibold mb-6">
              SOC Analyst L1 | Junior Security Analyst
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[13px] md:text-[14px] text-muted font-medium mb-4">
              <a
                href="tel:+918374754009"
                className="flex items-center gap-1.5 hover:text-foreground transition-colors"
              >
                <Phone size={14} /> +91 8374754009
              </a>
              <span className="hidden sm:inline text-surface-strong">|</span>
              <a
                href="mailto:jothishgandham2@gmail.com"
                className="flex items-center gap-1.5 hover:text-foreground transition-colors"
              >
                <Mail size={14} /> jothishgandham2@gmail.com
              </a>
              <span className="hidden sm:inline text-surface-strong">|</span>
              <span className="flex items-center gap-1.5">
                <MapPin size={14} /> Guntur, Andhra Pradesh, India
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[13px] md:text-[14px] font-medium">
              <span className="flex items-center gap-1.5">
                <LinkedinIcon size={14} className="text-muted" />
                <a
                  href="https://www.linkedin.com/in/jothish-gandham-5b90b334a"
                  target="_blank"
                  rel="noreferrer"
                  className="resume-link"
                >
                  linkedin.com/in/jothish-gandham-5b90b334a
                </a>
              </span>
              <span className="hidden sm:inline text-surface-strong">|</span>
              <span className="flex items-center gap-1.5">
                <GithubIcon size={14} className="text-muted" />
                <a
                  href="https://github.com/jothish-blip"
                  target="_blank"
                  rel="noreferrer"
                  className="resume-link"
                >
                  github.com/jothish-blip
                </a>
              </span>
              <span className="hidden sm:inline text-surface-strong">|</span>
              <span className="flex items-center gap-1.5">
                <Globe size={14} className="text-muted" />
                <a
                  href="https://www.webjothishanalyst.site/"
                  target="_blank"
                  rel="noreferrer"
                  className="resume-link"
                >
                  webjothishanalyst.site
                </a>
              </span>
            </div>
          </header>

          <div className="space-y-12">
            {/* PROFESSIONAL SUMMARY */}
            <section>
              <h2
                className="flex items-center gap-2 text-[15px] font-bold uppercase tracking-widest border-b border-surface pb-2 mb-4"
                style={{ color: "var(--accent-resume)" }}
              >
                Professional Summary
              </h2>
              <p className="text-[14px] md:text-[15px] leading-relaxed text-foreground/90">
                Third-year B.Tech student with hands-on Security Operations
                Center (SOC) experience across four labs covering SIEM
                monitoring, alert triage and incident investigation on Windows
                and Linux. In a phishing simulation, followed a playbook to
                review a malicious attachment, update security ticket A-2703 and
                escalate it to a Tier 2 analyst.
              </p>
            </section>

            {/* TECHNICAL SKILLS */}
            <section>
              <h2
                className="flex items-center gap-2 text-[15px] font-bold uppercase tracking-widest border-b border-surface pb-2 mb-5"
                style={{ color: "var(--accent-resume)" }}
              >
                Technical Skills
              </h2>
              <div className="grid grid-cols-1 gap-3 text-[14px] md:text-[15px] leading-relaxed">
                {TECHNICAL_SKILLS.map((skill) => (
                  <div
                    key={skill.domain}
                    className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 pb-2 border-b border-surface/50 last:border-b-0 last:pb-0"
                  >
                    <strong className="text-foreground shrink-0">
                      {skill.domain}:
                    </strong>
                    <span className="text-muted">{skill.items}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* RELEVANT EXPERIENCE – CYBERSECURITY LAB PROJECTS */}
            <section>
              <h2
                className="flex items-center gap-2 text-[15px] font-bold uppercase tracking-widest border-b border-surface pb-2 mb-6"
                style={{ color: "var(--accent-resume)" }}
              >
                Relevant Experience – Cybersecurity Lab Projects
              </h2>

              <div className="space-y-8">
                {LAB_PROJECTS.map((project) => {
                  const Icon = project.icon;
                  return (
                    <div
                      key={project.title}
                      className="relative pl-4 border-l-2 resume-border"
                    >
                      <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-background border-2 resume-border" />
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <h3 className="text-[16px] font-bold text-foreground flex items-center gap-2">
                          <Icon
                            size={16}
                            style={{ color: "var(--accent-resume)" }}
                          />
                          {project.url ? (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noreferrer"
                              className="resume-link inline-flex items-center gap-1.5"
                            >
                              {project.title}
                              <ExternalLink size={13} />
                            </a>
                          ) : (
                            project.title
                          )}
                        </h3>
                      </div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-3">
                        {project.stack}
                      </p>
                      <ul className="space-y-2 text-[14px] md:text-[15px] text-muted list-disc list-outside ml-5 marker:text-surface-strong">
                        {project.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* CERTIFICATIONS */}
            <section>
              <h2
                className="flex items-center gap-2 text-[15px] font-bold uppercase tracking-widest border-b border-surface pb-2 mb-5"
                style={{ color: "var(--accent-resume)" }}
              >
                Certifications
              </h2>
              <div className="space-y-3 text-[14px] md:text-[15px]">
                {CERTIFICATIONS.map((cert) => (
                  <div
                    key={cert.name}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 pb-2 border-b border-surface/50 last:border-b-0 last:pb-0"
                  >
                    <span className="font-semibold text-foreground/95 flex items-center gap-2">
                      <Award
                        size={15}
                        style={{ color: "var(--accent-resume)" }}
                      />
                      {cert.name}
                    </span>
                    <span className="font-mono text-[12px] text-muted uppercase tracking-wider">
                      {cert.date}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* EDUCATION */}
            <section>
              <h2
                className="flex items-center gap-2 text-[15px] font-bold uppercase tracking-widest border-b border-surface pb-2 mb-5"
                style={{ color: "var(--accent-resume)" }}
              >
                Education
              </h2>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-1.5">
                <div className="text-[16px] font-bold text-foreground flex items-center gap-2">
                  <GraduationCap
                    size={16}
                    style={{ color: "var(--accent-resume)" }}
                  />
                  Bachelor of Technology (B.Tech) in Computer Science and Engineering
                </div>
                <div className="font-mono text-[12px] text-muted mt-1 sm:mt-0 uppercase tracking-wider shrink-0">
                  Expected graduation Jul 2028
                </div>
              </div>
              <p className="text-[14px] md:text-[15px] text-muted mb-1">
                Sandip University, Nashik, Maharashtra, India ·{" "}
                <strong className="text-foreground">
                  Specialization in Cyber Security and Forensics
                </strong>
              </p>
              <p className="text-[13px] md:text-[14px] text-muted/90 font-mono">
                Third-year undergraduate
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
