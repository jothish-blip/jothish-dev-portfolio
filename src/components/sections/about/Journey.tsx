"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import TiltCard3D from "@/components/ui/TiltCard3D";
import s from "./Journey.module.css";

const steps = [
  [
    "2022 — 2024",
    "Mathematics & science",
    "I studied mathematics, physics and chemistry at Narayana Junior College in Vijayawada.",
    "View education",
    "/resume#resume-education",
  ],
  [
    "2024 — 2028",
    "Computer science",
    "I’m studying computer science with a focus on cybersecurity and forensics at Sandip University in Nashik.",
    "My credentials",
    "/certificates/cybersecurity",
  ],
  [
    "2026",
    "Defending a server",
    "I configured a Linux host, limited access to its services and tested whether I could recover its configuration.",
    "Explore the build",
    "/projects/linux-server-hardening",
  ],
  [
    "Now",
    "Investigating alerts",
    "I traced an unexpected listener on port 8888 to its process, stopped it and verified the result in my isolated lab.",
    "Read the investigation",
    "/projects/linux-soc-investigation#lab-05",
  ],
];
export function Portrait() {
  return (
    <TiltCard3D maxTilt={7} scale={1.01} glareColor="#95dbff">
      <figure className={s.photo}>
        <Image
          src="/images/profile.jpeg"
          alt="Jothish Gandham"
          width={400}
          height={500}
          sizes="(max-width: 600px) 70vw, 300px"
        />
        <figcaption>
          <span>JG</span> Guntur, India
        </figcaption>
      </figure>
    </TiltCard3D>
  );
}
export function Journey() {
  const [selected, set] = useState(3);
  return (
    <div className={s.journey}>
      <h3>My path into security</h3>
      {steps.map(([date, title, text, label, href], i) => (
        <div key={title} className={s.step}>
          <button
            type="button"
            aria-expanded={selected === i}
            onClick={() => set(i === selected ? -1 : i)}
          >
            <small>{date}</small>
            {title}
          </button>
          {selected === i && (
            <div className={s.notes}>
              <p>{text}</p>
              <Link href={href}>
                {label}
                <ArrowUpRight size={14} />
              </Link>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
