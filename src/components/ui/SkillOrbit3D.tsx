"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { skillDomains } from "@/components/sections/skills/data";
import { courseUrl } from "@/lib/projects/courseRoutes";
import s from "./SkillOrbit.module.css";

export const evidenceByDomain: Record<
  string,
  [string, string, string, string[]]
> = {
  "domain-soc": [
    "Suricata",
    "Tracing an alert",
    "I followed a Suricata alert from the short log to its matching flow in eve.json.",
    ["07.6", "10", "07.5"],
  ],
  "domain-network": [
    "Wireshark",
    "Reading a packet",
    "I filtered a capture by IP address, then examined DNS queries and HTTP requests.",
    ["07.2", "07.3", "03"],
  ],
  "domain-os": [
    "Linux",
    "Limiting access",
    "I checked the permissions on hidden files and removed unnecessary write access.",
    ["04", "09", "10"],
  ],
  "domain-prog": [
    "Python",
    "Updating an allow list",
    "I read the file, removed the addresses that no longer belonged and saved the revised list.",
    ["08", "05", "09"],
  ],
  "domain-fundamentals": [
    "NIST CSF",
    "Reviewing controls",
    "I compared a retailer’s controls with its business risks and identified gaps in compliance.",
    ["02", "06", "03"],
  ],
  "domain-dfir": [
    "SHA-256",
    "Checking a suspicious file",
    "I used the file hash to review threat intelligence and group the indicators I found.",
    ["07.4", "10", "07.7"],
  ],
  "domain-tools": [
    "SQL",
    "Finding failed logins",
    "I filtered login records by time, location and result to isolate events for review.",
    ["05", "07.2", "07.6"],
  ],
};

export default function SkillOrbit3D({
  activeDomainId,
  onSelectDomain,
}: {
  activeDomainId?: string;
  onSelectDomain?: (id: string) => void;
}) {
  const [local, setLocal] = useState(skillDomains[0].id);
  const index = skillDomains.findIndex(
    (d) => d.id === (activeDomainId ?? local),
  );
  const selected = skillDomains[index];
  const [tool, title, copy, ids] = evidenceByDomain[selected.id];
  const select = (i: number) => {
    const id = skillDomains[(i + skillDomains.length) % skillDomains.length].id;
    setLocal(id);
    onSelectDomain?.(id);
  };
  const Icon = selected.icon;
  return (
    <section aria-label="Skill map" className={s.map}>
      <div className={s.space}>
        <div className={s.orbit}>
          <span className={s.ring} />
          <span className={s.core}>
            <Icon size={34} />
          </span>
          {skillDomains.map((domain, i) => {
            const a = ((i - index) * 2 * Math.PI) / skillDomains.length;
            const depth = (1 + Math.cos(a)) / 2;
            const ToolIcon = domain.icon;
            return (
              <button
                type="button"
                key={domain.id}
                aria-pressed={i === index}
                onClick={() => select(i)}
                style={{
                  left: 50 + 36 * Math.sin(a) + "%",
                  top: 50 + 38 * Math.cos(a) + "%",
                  transform: `translate(-50%,-50%) translateZ(${Math.round(depth * 38)}px) scale(${(0.87 + 0.13 * depth).toFixed(3)})`,
                }}
              >
                <ToolIcon size={16} />
                {evidenceByDomain[domain.id][0]}
              </button>
            );
          })}
        </div>
      </div>
      <div className={s.details}>
        <div className={s.controls}>
          <span>{selected.title}</span>
          <button
            type="button"
            aria-label="Previous skill"
            onClick={() => select(index - 1)}
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            aria-label="Next skill"
            onClick={() => select(index + 1)}
          >
            <ChevronRight />
          </button>
        </div>
        <div key={tool} aria-live="polite" className={s.story}>
          <h3>{title}</h3>
          <p>{copy}</p>
          <Link href={courseUrl(ids[0])}>
            See {tool} in use <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
