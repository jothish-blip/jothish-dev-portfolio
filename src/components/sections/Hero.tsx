"use client";

import { Launcher } from "@/components/soc/Launcher";
import IncidentHero from "./IncidentHero";
import {
  Mail,
  Phone,
  ArrowUpRight,
  ArrowDown,
  FileText,
  Layers,
  Terminal,
  FolderOpen,
  Award,
} from "lucide-react";
import MagneticButton from "@/components/ui/MagneticButton";
import AttackMap from "@/components/ui/AttackMap";
import { CountUpMetric } from "@/components/ui/CyberScrambleText";
import { independentProjects } from "@/lib/projects/independentProjects";
import { projects } from "@/lib/projects/projectData";
import { googleSpecializations } from "./about/data";
import SignalWaves from "../SignalWaves";
import s from "./Hero.module.css";

const metrics = [
  [
    "Flagship projects",
    independentProjects.length,
    "#independent-projects",
    Layers,
  ],
  [
    "Linux labs",
    independentProjects.reduce((n, item) => n + item.labs.length, 0),
    "#independent-projects",
    Terminal,
  ],
  ["Course projects", projects.length, "#projects", FolderOpen],
  [
    "Google certificates",
    googleSpecializations.filter((item) => item.status === "completed").length,
    "#credentials",
    Award,
  ],
] as const;

const GithubIcon = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3-.3 6-1.5 6-6.5a5.4 5.4 0 0 0-1.5-3.8 5.3 5.3 0 0 0-.1-3.8s-1.2-.4-3.9 1.4a13.3 13.3 0 0 0-7 0C6.2 1.6 5 2 5 2a5.3 5.3 0 0 0-.1 3.8A5.4 5.4 0 0 0 3.5 9.5c0 5 3 6.2 6 6.5a4.8 4.8 0 0 0-1 3.2v4"></path>
    <path d="M9 18c-4.5 1.6-5-2.5-7-3"></path>
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
    <rect width="4" height="12" x="2" y="9"></rect>
    <circle cx="4" cy="4" r="2"></circle>
  </svg>
);

const channels = [
  [
    "LinkedIn",
    "https://www.linkedin.com/in/jothish-gandham-5b90b334a/",
    LinkedinIcon,
  ],
  ["GitHub", "https://github.com/jothish-blip", GithubIcon],
  ["Email", "mailto:jothishgandham2@gmail.com", Mail],
  ["Phone", "tel:+918374754009", Phone],
] as const;

function track(target: string, social = false) {
  if (!social && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    navigator.vibrate?.(10);
  void import("@/lib/telemetry/events").then(
    ({ trackEvent, TELEMETRY_EVENTS }) =>
      trackEvent(
        social
          ? {
              type: TELEMETRY_EVENTS.SOCIAL_CLICK,
              metadata: { platform: target.toLowerCase() },
            }
          : { type: TELEMETRY_EVENTS.CTA_CLICK, metadata: { target } },
      ),
  );
}

export default function Hero({
  showFlagships = true,
}: {
  showFlagships?: boolean;
}) {
  return (
    <div className={s.hero}>
      <SignalWaves className={s.waves} />
      <div className={s.wrap}>
        <div className={s.row} data-compact={!showFlagships}>
          <div className={s.identity}>
            <a className={s.status} href="/contact">
              <span />
              Open to SOC opportunities <ArrowUpRight size={14} />
            </a>
            <h1>
              Jothish <span>Gandham</span>
            </h1>
            <p className={s.role}>SOC analyst in training</p>
            <p className={s.pitch}>
              I’m a cybersecurity student who investigates suspicious activity
              on Linux systems. I document each step, from the first alert to
              containment.
            </p>
            <div className={s.actions}>
              <MagneticButton>
                <a
                  href={showFlagships ? "#independent-projects" : "#projects"}
                  onClick={() => track("projects")}
                >
                  View projects <ArrowDown size={17} />
                </a>
              </MagneticButton>
              <MagneticButton>
                <a href="/resume" onClick={() => track("resume")}>
                  <FileText size={17} /> Résumé
                </a>
              </MagneticButton>
            </div>
            <div className={s.channels}>
              {channels.map(([label, href, Icon]) => (
                <a
                  key={label}
                  href={href}
                  title={label}
                  aria-label={label}
                  target={href.startsWith("https") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  onClick={() => track(label, true)}
                >
                  <Icon className="w-[17px] h-[17px]" />
                </a>
              ))}
              <Launcher subtle view="Recruiter">
                Recruiter brief
              </Launcher>
            </div>
          </div>
          <div className={s.preview}>
            {showFlagships && <IncidentHero />}
            <div className={s.tools}>
              <AttackMap />
              <Launcher view="City">3D SOC Command Center</Launcher>
            </div>
          </div>
        </div>
        <nav className={s.metrics} aria-label="Portfolio highlights">
          {metrics
            .slice(showFlagships ? 0 : 2)
            .map(([label, count, href, Icon]) => (
              <a href={href} key={label}>
                <Icon size={20} aria-hidden />
                <strong>
                  <CountUpMetric target={count} suffix="" />
                </strong>
                <span>{label}</span>
                <ArrowUpRight size={15} aria-hidden />
              </a>
            ))}
        </nav>
      </div>
    </div>
  );
}
