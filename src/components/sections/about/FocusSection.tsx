"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Monitor,
  Network,
  ScanSearch,
  ShieldCheck,
  Code2,
  GitBranch,
  Crosshair,
  Compass,
  Telescope,
  ChevronRight,
} from "lucide-react";
import { trackEvent, TELEMETRY_EVENTS } from "@/lib/telemetry/events";
import s from "./Operations.module.css";

const priorities = [
  {
    name: "Objectives",
    icon: Crosshair,
    title: "Build better detections",
    text: "I’m testing alerts against repeatable lab events and documenting the steps so others can reproduce them. I’d like to contribute that work to open source.",
  },
  {
    name: "Interests",
    icon: Compass,
    title: "Connect the evidence",
    text: "I like comparing network traffic with host logs. A packet can show a connection attempt, while a process record can tell me what was listening.",
  },
  {
    name: "Exploring",
    icon: Telescope,
    title: "Hunt for unusual behavior",
    text: "I’m learning how Windows records process activity, how to turn a pattern into a detection rule and when to start an incident response.",
  },
];

const toolkit = [
  {
    name: "Operating systems",
    icon: Monitor,
    tools: "Linux · Windows",
    title: "Harden a server",
    text: "I set up users, restricted SSH access and tested the firewall on an Ubuntu server.",
    link: "Server hardening",
    url: "/projects/linux-server-hardening#lab-03",
  },
  {
    name: "Network analysis",
    icon: Network,
    tools: "Wireshark · tcpdump",
    title: "Follow a packet",
    text: "I isolated DNS queries in a packet capture and inspected the responses to see which hosts were communicating.",
    link: "Wireshark analysis",
    url: "/projects/detection-and-response/wireshark-packet-analysis",
  },
  {
    name: "SIEM & detection",
    icon: ScanSearch,
    tools: "Splunk · Google Chronicle · Suricata",
    title: "Check an alert",
    text: "I matched a Suricata alert to the corresponding event in the JSON log to examine the network flow behind it.",
    link: "Suricata alert analysis",
    url: "/projects/detection-and-response/suricata-alert-analysis",
  },
  {
    name: "Endpoint security",
    icon: ShieldCheck,
    tools: "Windows Event Logs · EDR concepts · Linux logs",
    title: "Identify a process",
    text: "I traced a listening socket to the executable behind it on Ubuntu, then confirmed that the listener had stopped.",
    link: "Host investigation",
    url: "/projects/linux-soc-investigation#lab-05",
  },
  {
    name: "Programming",
    icon: Code2,
    tools: "Python · SQL · Scripting",
    title: "Update an allow list",
    text: "I wrote a Python script to remove revoked IP addresses from a file and write the remaining entries back.",
    link: "Python automation",
    url: "/projects/python-file-updates",
  },
  {
    name: "Development",
    icon: GitBranch,
    tools: "Git · GitHub · Version control",
    title: "Document the investigation",
    text: "I keep scripts, lab notes and screenshots together so readers can check the evidence behind a conclusion.",
    link: "Incident report",
    url: "/projects/linux-soc-investigation#lab-06",
  },
];

export default function FocusSection() {
  const section = useRef<HTMLElement>(null);
  const [index, select] = useState(0);
  const item = toolkit[index];
  useEffect(() => {
    const node = section.current;
    if (!node) return;
    let started = 0,
      peak = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio >= 0.1) {
            if (!started) {
              started = Date.now();
              trackEvent({
                type: TELEMETRY_EVENTS.FOCUS_ENTER,
                metadata: { section: "focus" },
              });
            }
            peak = Math.max(peak, Math.round(entry.intersectionRatio * 100));
          } else if (started) {
            trackEvent({
              type: TELEMETRY_EVENTS.FOCUS_EXIT,
              metadata: {
                section: "focus",
                duration_seconds: Math.round((Date.now() - started) / 1000),
                scroll_depth: peak,
              },
            });
            started = peak = 0;
          }
        }
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <section
      ref={section}
      aria-label="Current operations and technical toolkit"
      className={s.section}
    >
      <header className={s.heading}>
        <div>
          <span className={s.kicker}>Current operations</span>
          <h3>What I’m working on</h3>
        </div>
        <a href="/about">
          More about me <ArrowUpRight size={16} />
        </a>
      </header>
      <div className={s.priorities}>
        {priorities.map(({ name, icon: Icon, title, text }) => (
          <article key={name}>
            <span className={s.label}>
              <Icon size={18} aria-hidden />
              {name}
            </span>
            <h4>{title}</h4>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <div className={s.toolkit}>
        <div className={s.menu}>
          <h3>Technical toolkit</h3>
          <div role="group" aria-label="Choose a toolkit category">
            {toolkit.map(({ name, icon: Icon }, i) => (
              <button
                key={name}
                type="button"
                onClick={() => select(i)}
                aria-pressed={i === index}
                aria-controls="tool-example"
              >
                <Icon aria-hidden size={18} />
                {name}
                <ChevronRight size={16} aria-hidden />
              </button>
            ))}
          </div>
          <a href="#skills">
            Explore all skills <ArrowUpRight size={16} />
          </a>
        </div>
        <article
          className={s.demo}
          id="tool-example"
          aria-live="polite"
          aria-atomic="true"
        >
          <div className={s.diagram} aria-hidden>
            <svg viewBox="0 0 480 140" fill="none">
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(240 ${96 - i * 14})`}>
                  <path
                    d="M-79 0 0 -36 79 0 0 36Z"
                    fill={i === 2 ? "#414eab" : "#191f52"}
                    stroke="#9bbdff"
                  />
                  <path
                    d="M-79 0v5l79 36 79-36v-5L0 36Z"
                    fill="#1e2b69"
                    stroke="#829bff"
                  />
                </g>
              ))}
              {[-1, 1].map((side) => (
                <g key={side} transform={`translate(240 69) scale(${side} 1)`}>
                  {[0, 1, 2].map((i) => (
                    <g key={i} opacity={i === index % 3 ? 1 : 0.42}>
                      <path
                        d={`M${64 - i * 8} ${8 + i * 6}h42l48 ${(i - 1) * 38}h90`}
                        stroke="#9ce8ff"
                      />
                      <circle
                        cx={154 - i * 8}
                        cy={8 + i * 6 + (i - 1) * 38}
                        r={i === index % 3 ? 4 : 2}
                        fill="#b4fbff"
                      />
                    </g>
                  ))}
                </g>
              ))}
            </svg>
            <item.icon
              key={item.name}
              className={s.symbol}
              size={48}
              strokeWidth={1.6}
            />
          </div>
          <div key={index} className={s.example}>
            <span>{item.tools}</span>
            <h4>{item.title}</h4>
            <p>{item.text}</p>
            <a href={item.url}>
              {item.link}
              <ArrowUpRight size={16} />
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
