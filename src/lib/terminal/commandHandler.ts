// =====================================================================
// JOTHISH TERMINAL — ALL-PROJECTS & SOC WORKSTATION COMMAND HANDLER
// Sourced dynamically from projectData.ts (01-08) & independentProjects.ts (09-10)
// =====================================================================

import { fieldGuide } from "./fieldGuide";
import { courseUrl } from "@/lib/projects/courseRoutes";
import { projects as caseStudyProjects } from "@/lib/projects/projectData";
import { independentProjects, IndependentLabItem } from "@/lib/projects/independentProjects";

export type CommandResult =
  | string
  | {
      type: "stream";
      lines: string[];
      delay?: number;
    };

// ─── Contact wizard state ─────────────────────────────────────────────
type ContactStep = "name" | "email" | "message" | "confirm";

type ContactSession = {
  active: boolean;
  step: ContactStep;
  data: { name: string; email: string; message: string };
};

function resetContactSession(): ContactSession {
  return { active: false, step: "name", data: { name: "", email: "", message: "" } };
}

// ─── Global mutable state ─────────────────────────────────────────────
export const analytics = {
  totalCommands: 0,
  commandUsage: {} as Record<string, number>,
  lastCommand: "",
};

export const state = {
  isRoot: false,
  cmdHistory: [] as string[],
  directory: "",
  contactSession: resetContactSession(),
};

// ─── Portfolio config ─────────────────────────────────────────────────
export const PORTFOLIO = {
  name: "Jothish Gandham",
  role: "SOC Analyst L1 | Junior Security Analyst",
  location: "Guntur, Andhra Pradesh, India",
  university: "Sandip University, Nashik (B.Tech CSE — Cyber Security & Forensics, 2028)",
  focus: "SIEM Monitoring (Splunk/Wazuh), Alert Triage & Linux Host Forensics",
  learning: "CompTIA Security+, CySA+, Threat Hunting & Detection Engineering",
  interests: "Ubuntu Hardening, auth.log Forensics, Suricata IDS & Python Automation",
  goal: "Catch attackers before they finish typing their second command",
  github: "https://github.com/jothish-blip",
  githubUsername: "jothish-blip",
  linkedin: "https://www.linkedin.com/in/jothish-gandham-5b90b334a",
  linkedinName: "Jothish Gandham",
  website: "https://www.webjothishanalyst.site/",
  email: "jothishgandham2@gmail.com",
  portfolioVersion: "2.1.0",
  portfolioRepo: "https://github.com/jothish-blip/cybersecurity-portfolio",
};

// ─── Unified Project Index (Projects 01-08 + Flagship 09-10) ─────────
interface UnifiedChildItem {
  id: string;
  title: string;
  description: string;
  outcome?: string;
  url?: string;
}

interface UnifiedProject {
  id: string;
  kind: "Case Study" | "Flagship Build";
  aliases: string[];
  title: string;
  description: string;
  category: string;
  status: string;
  environment?: string;
  technologies: string[];
  skills: string[];
  highlights?: { label: string; value: string }[];
  whyBuilt?: string;
  whatWorkedOn?: string;
  outcome?: string;
  githubUrl: string;
  readmeUrl?: string;
  childrenLabel?: string;
  children?: UnifiedChildItem[];
  quips: string;
}

const CASE_STUDY_QUIPS: Record<string, string> = {
  "01": "Mission statement written with 0 typos and 100% caffeine.",
  "02": "Even toy factories need NIST CSF before hackers steal the teddy bear blueprints.",
  "03": "Wireshark opened. Everyone pretends they understand every TCP flag on the first try.",
  "04": "Rule #1 of Linux: never chmod 777 unless you enjoy interviewing for a new job.",
  "05": "SELECT * FROM suspects WHERE login_time = '03:14 AM';",
  "06": "Found the holes before someone else did. That's called a Tuesday.",
  "07": "Seven independent projects covering packet analysis, incident documentation and response.",
  "08": "Automated IP allowlists so I never have to edit 500 lines by hand again.",
};

const ALL_PROJECTS: UnifiedProject[] = [
  ...caseStudyProjects.map((p) => ({
    id: p.id,
    kind: "Case Study" as const,
    aliases: [p.id, p.id.replace(/^0+/, ""), p.title.toLowerCase()],
    title: p.title,
    description: p.description,
    category: p.category,
    status: String(p.status),
    technologies: p.technologies,
    skills: p.skills,
    whyBuilt: p.whyBuilt,
    whatWorkedOn: p.whatWorkedOn,
    outcome: p.outcome,
    githubUrl: p.githubUrl || PORTFOLIO.portfolioRepo,
    readmeUrl: courseUrl(p.id),
    childrenLabel: p.childProjects?.length ? "Projects" : undefined,
    children: p.childProjects?.map((c) => ({
      id: c.id,
      title: c.title,
      description: c.description,
      outcome: c.outcome,
      url: courseUrl(c.id),
    })),
    quips: CASE_STUDY_QUIPS[p.id] || "Built, documented, and shipped cleanly.",
  })),
  ...independentProjects.map((p, idx) => {
    const numId = idx === 0 ? "09" : "10";
    const quip =
      idx === 0
        ? "Locked down Ubuntu so tight even I had to double-check my Ed25519 key."
        : "Caught a rogue :8888 TCP listener red-handed via /proc/14033/exe. Case closed.";
    return {
      id: numId,
      kind: "Flagship Build" as const,
      aliases:
        idx === 0
          ? ["09", "9", "hardening", "ubuntu", "server", "linux-server-hardening", p.title.toLowerCase()]
          : ["10", "soc", "forensics", "investigation", "linux-soc-investigation", p.title.toLowerCase()],
      title: p.title,
      description: p.description,
      category: p.category,
      status: p.status,
      environment: p.environment,
      technologies: p.technologies,
      skills: p.skills,
      highlights: p.highlights,
      whyBuilt: p.whyBuilt,
      whatWorkedOn: p.whatWorkedOn,
      outcome: p.outcome,
      githubUrl: p.githubUrl,
      readmeUrl: p.caseStudy ?? p.readmeUrl,
      childrenLabel: `Labs (${p.labs.length} Completed)`,
      children: p.labs.map((l: IndependentLabItem) => ({
        id: l.code,
        title: l.title,
        description: l.focus,
        url: p.caseStudy ? p.caseStudy + "#lab-" + l.code.slice(-2) : l.url,
      })),
      quips: quip,
    };
  }),
];

// ─── Jokes bank ───────────────────────────────────────────────────────
let jokeCursor = 0;
const JOKES = [
  "Why do SOC analysts prefer dark mode?\nBecause light attracts bugs — and suspicious alerts at 3 AM.",
  "A TCP packet walks into a bar and says, 'I'd like a beer.'\nBartender: 'You want a beer?'\nTCP packet: 'Yes, I'd like a beer.'",
  "How many Linux admins does it take to change a lightbulb?\nJust one, but first they check journalctl to prove it worked yesterday.",
  "There are 10 kinds of people in the world:\nThose who understand binary, and those whose UFW firewall just dropped them.",
  "Why did the attacker quit trying to brute-force Jothish's Ubuntu server?\nBecause PasswordAuthentication was set to 'no', and guessing an Ed25519 key takes until the heat death of the universe.",
  "Two cybersecurity engineers walk past an open port 8888.\nOne grabs /proc/PID/exe. The other already wrote the L1 Incident Report.",
  "What's the difference between a sysadmin and a magician?\nNothing — until someone types chmod -R 777 / on production.",
  "Why did DNS break at 2 AM?\nTrick question. It's ALWAYS DNS.",
  "Phishing simulation ticket A-2703 summary:\nAttachment looked innocent like 'invoice_final_FINAL.exe'. Nice try, escalated to Tier 2 before coffee finished brewing.",
  "I told a UDP joke once.\nI don't know if you got it, and honestly, I'm not even checking.",
];

function nextJoke(): string {
  const j = JOKES[jokeCursor % JOKES.length];
  jokeCursor++;
  return j;
}

// ─── Certification data ───────────────────────────────────────────────
const CERTS = [
  {
    provider: "Google",
    title: "Network Security Specialization",
    status: "✓ Completed",
    issuedDate: "Aug 2026",
    courseCount: 7,
    highlights: ["Networking", "Firewalls", "IDS/SIEM", "Hardening", "Packet Analysis"],
    courses: [
      "Networking Architecture",
      "Network Operations",
      "Secure Against Network Intrusions",
      "Security Hardening",
      "Introduction to Detection and Incident Response",
      "Network Monitoring and Analysis",
      "Network Traffic and Logs Using IDS and SIEM Tools",
    ],
  },
  {
    provider: "Google",
    title: "Cybersecurity Professional Certificate",
    status: "✓ Completed",
    issuedDate: "Jul 2026",
    courseCount: 8,
    highlights: ["Linux", "Python", "SQL", "SIEM", "Incident Response"],
    courses: [
      "Foundations of Cybersecurity",
      "Play It Safe: Manage Security Risks",
      "Connect and Protect: Networks and Network Security",
      "Tools of the Trade: Linux and SQL",
      "Assets, Threats, and Vulnerabilities",
      "Sound the Alarm: Detection and Response",
      "Automate Cybersecurity Tasks with Python",
      "Put It to Work: Prepare for Cybersecurity Jobs",
    ],
  },
  {
    provider: "Google",
    title: "Prompting Essentials Specialization",
    status: "✓ Completed",
    issuedDate: "Jun 2026",
    courseCount: 4,
    highlights: ["AI Prompting", "Prompt Chaining", "Security Workflows"],
    courses: [
      "Start Writing Prompts like a Pro",
      "Design Prompts for Everyday Work Tasks",
      "Speed Up Data Analysis and Presentation Building",
      "Use AI as a Creative or Expert Partner",
    ],
  },
  {
    provider: "CompTIA",
    title: "Security+",
    status: "▸ In Progress",
    issuedDate: null,
    courseCount: null,
    highlights: ["Threats & Vulnerabilities", "Architecture", "Security Operations"],
    courses: [],
  },
  {
    provider: "CompTIA",
    title: "CySA+",
    status: "▸ In Progress",
    issuedDate: null,
    courseCount: null,
    highlights: ["Threat Management", "Vulnerability Management", "Incident Response"],
    courses: [],
  },
];

// ─── Skill domain data ────────────────────────────────────────────────
const SKILL_DOMAINS = [
  {
    id: "soc",
    title: "Security Operations (SOC) & SIEM",
    description: "Alert triage, SIEM dashboards, event correlation, and L1 incident escalation.",
    skills: ["Alert Triage", "Threat Detection", "Log Analysis", "Incident Response", "Incident Documentation", "IOC Analysis"],
    technologies: ["Splunk", "Wazuh", "SPL", "EDR", "Sysmon", "Windows Event Logs"],
    proficiency: "Solid Hands-On",
    quip: "Can spot an anomaly in auth.log faster than I spot missing semicolons.",
  },
  {
    id: "network",
    title: "Network Security",
    description: "IDS monitoring, packet capture forensics, subnet isolation, and UFW firewalls.",
    skills: ["Traffic Analysis", "Packet Inspection", "TCP/IP", "DNS", "SSH", "HTTP", "Firewalls"],
    technologies: ["Suricata", "Wireshark", "TCPDump", "Nmap", "UFW"],
    proficiency: "Intermediate",
    quip: "Wireshark packets don't lie. Users saying 'I didn't click anything' sometimes do.",
  },
  {
    id: "os",
    title: "Systems & Linux Administration",
    description: "Ubuntu Server hardening, RBAC, POSIX ACLs, auditd, cron automation, and Windows/AD monitoring.",
    skills: ["Linux Security (Ubuntu)", "Active Directory", "RBAC & ACLs", "OpenSSH Hardening", "Access Control"],
    technologies: ["Ubuntu 26.04.1 LTS", "Kali Linux", "Bash", "PowerShell", "auditd", "Nginx"],
    proficiency: "Intermediate",
    quip: "Running Ubuntu ARM64 ↔ Kali in VirtualBox without letting either VM whine.",
  },
  {
    id: "prog",
    title: "Scripting & Queries",
    description: "Automating triage pipelines, backup verification, regex parsing, and threat queries.",
    skills: ["Automation", "Log Text Processing", "Regex Parsing", "Health Checks"],
    technologies: ["Python", "Bash", "PowerShell", "SQL", "SPL", "grep/sed/awk"],
    proficiency: "Solid",
    quip: "Why spend 10 minutes manually sorting IPs when a chaotic awk one-liner takes 2 hours to debug?",
  },
  {
    id: "dfir",
    title: "Investigation & Threat Intelligence",
    description: "Order-of-volatility host forensics, MITRE ATT&CK mapping, and phishing triage.",
    skills: ["MITRE ATT&CK", "Order-of-Volatility Custody", "Process & Socket Investigation", "Phishing Analysis"],
    technologies: ["auditd", "/proc Inspection", "ss", "SHA-256 Hashing", "VirusTotal"],
    proficiency: "Intermediate",
    quip: "Killed rogue TCP listener PID 14033 on :8888 and lived to hash the evidence.",
  },
  {
    id: "fundamentals",
    title: "Security Governance & Soft Skills",
    description: "NIST CSF audits, risk scoring, least privilege, and crisp incident reporting.",
    skills: ["NIST CSF", "NIST SP 800-30", "Analytical Thinking", "Written Communication", "Attention to Detail"],
    technologies: ["CVSS", "Incident Playbooks"],
    proficiency: "Solid",
    quip: "Soft skill: staying calm when an executive says 'is the cloud down?'",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────
function output(text: string): CommandResult {
  return text.trim();
}

function stream(lines: string[], delay = 30): CommandResult {
  return { type: "stream", lines, delay };
}

function findProject(rawQuery: string): UnifiedProject | undefined {
  const q = rawQuery.trim().toLowerCase();
  const qNoZeros = q.replace(/^0+/, "");
  const exact = ALL_PROJECTS.find(
    (p) =>
      p.id.toLowerCase() === q ||
      p.id.replace(/^0+/, "") === qNoZeros ||
      p.aliases.some((a) => a === q)
  );
  if (exact || q.length < 3) return exact;
  return ALL_PROJECTS.find((p) => p.aliases.some((a) => a.includes(q)));
}

function computeStats() {
  const caseStudies = ALL_PROJECTS.filter((p) => p.kind === "Case Study").length;
  const flagshipBuilds = ALL_PROJECTS.filter((p) => p.kind === "Flagship Build").length;
  const childProjects = ALL_PROJECTS.filter((p) => p.kind === "Case Study").reduce(
    (sum, p) => sum + (p.children?.length || 0),
    0
  );
  const flagshipLabs = ALL_PROJECTS.filter((p) => p.kind === "Flagship Build").reduce(
    (sum, p) => sum + (p.children?.length || 0),
    0
  );
  const totalCerts = CERTS.length;
  const completedCerts = CERTS.filter((c) => c.status.includes("Completed")).length;
  const inProgressCerts = CERTS.filter((c) => c.status.includes("Progress")).length;
  const totalCourses = CERTS.reduce((sum, c) => sum + (c.courseCount || 0), 0);
  const totalSkillDomains = SKILL_DOMAINS.length;
  const totalSkills = SKILL_DOMAINS.reduce((sum, d) => sum + d.skills.length + d.technologies.length, 0);
  const allTechs = [...new Set(SKILL_DOMAINS.flatMap((d) => d.technologies))];
  return {
    mainProjects: ALL_PROJECTS.length,
    caseStudies,
    flagshipBuilds,
    childProjects,
    flagshipLabs,
    totalCerts,
    completedCerts,
    inProgressCerts,
    totalCourses,
    totalSkillDomains,
    totalSkills,
    allTechsCount: allTechs.length,
  };
}

function formatProjectInspection(p: UnifiedProject, specificLabArg?: string): string {
  // Optional drilldown into a specific lab (e.g. `project 09 lab 03` or `project 09 03`) or sub-project (`project 07 07.2`)
  if (specificLabArg && p.children?.length) {
    const lq = specificLabArg.trim().toLowerCase().replace(/^lab[-_\s]*/i, "");
    const foundChild = p.children.find((c) => {
      const cid = c.id.toLowerCase();
      const cidNum = cid.replace(/^lab\s*/i, "");
      return (
        cid === specificLabArg.toLowerCase() ||
        cidNum === lq ||
        cidNum.replace(/^0+/, "") === lq.replace(/^0+/, "") ||
        c.title.toLowerCase().includes(lq)
      );
    });

    if (foundChild) {
      return [
        `● [${p.kind.toUpperCase()}] Project ${p.id} → ${foundChild.id}: ${foundChild.title}`,
        "─────────────────────────────────────────────────────────────",
        `Parent Project: ${p.title}`,
        `Focus / Scope:  ${foundChild.description}`,
        ...(foundChild.outcome ? [`Outcome:        ${foundChild.outcome}`] : []),
        ...(p.environment ? [`Environment:    ${p.environment}`] : []),
        ...(foundChild.url ? [`Document URL:   ${foundChild.url}`] : []),
        "",
        `💬 Project note:    ${p.quips}`,
      ].join("\n");
    }
    return `! Lab or sub-project '${specificLabArg}' not found inside Project ${p.id}.\nRun 'project ${p.id}' to list all entries.`;
  }

  const lines = [
    `● [${p.kind.toUpperCase()}] Project ${p.id} — ${p.title}`,
    "─────────────────────────────────────────────────────────────",
    `Description:  ${p.description}`,
    `Category:     ${p.category}`,
    `Status:       ${p.status}`,
  ];

  if (p.environment) lines.push(`Environment:  ${p.environment}`);
  if (p.technologies.length > 0) lines.push(`Technologies: ${p.technologies.join(", ")}`);
  if (p.skills.length > 0) lines.push(`Skills:       ${p.skills.join(", ")}`);

  if (p.highlights && p.highlights.length > 0) {
    lines.push("", "Verification Highlights:");
    p.highlights.forEach((h) => lines.push(`  ▸ ${h.label.padEnd(13)} ${h.value}`));
  }

  if (p.whyBuilt) lines.push("", `Why Built:    ${p.whyBuilt}`);
  if (p.whatWorkedOn) lines.push(`Worked On:    ${p.whatWorkedOn}`);
  if (p.outcome) lines.push(`Outcome:      ${p.outcome}`);

  lines.push("", `GitHub Dir:   ${p.githubUrl}`);
  if (p.readmeUrl) lines.push(`Case Study:   ${p.readmeUrl}`);

  if (p.children && p.children.length > 0) {
    lines.push("", `${p.childrenLabel || "Entries"}:`);
    p.children.forEach((c) => {
      lines.push(`  ${c.id.padEnd(6)} ${c.title}`);
      lines.push(`         ${c.description}`);
      if (c.outcome) lines.push(`         → ${c.outcome}`);
    });
    if (p.kind === "Flagship Build") {
      lines.push("", `▸ Tip: Drill into any lab with 'project ${p.id} lab 03' or 'labs ${p.id}'`);
    }
  }

  lines.push("", `💬 ${p.quips}`);
  return lines.join("\n");
}

// ─── Commands ─────────────────────────────────────────────────────────
type Command = { name: string; execute: (args: string[]) => CommandResult };

const commands: Record<string, Command> = {
  // ── help ──────────────────────────────────────────────────────────
  help: {
    name: "help",
    execute: () =>
      output(`
┌─────────────────────────────────────────────────────────────┐
│        JOTHISH BASH — ALL-PROJECTS & SOC WORKSTATION        │
└─────────────────────────────────────────────────────────────┘

COMMAND DIRECTORY · ${commandCount} commands
  commands [text]       Filter by command name
  guide [topic]         Browse the SOC field guide or search its notes
  dns, triage, chmod    Run a field guide entry directly

ALL PROJECTS & LABS INSPECTION (01–10)
  projects              List all 10 projects (8 case studies + 2 flagships)
  project <id>          Inspect any project (01–10, 07.1–07.7, or 'hardening'/'soc')
  project <id> lab <n>  Drill into a Flagship lab (e.g. 'project 09 lab 03')
  labs [09|10]          Inspect all 13 Ubuntu/Kali hands-on labs
  flagship              Shortcut to inspect Flagship builds (09 & 10)

SKILLS, PROFILE & CERTS
  whoami                Who is Jothish? (+ root status check)
  about                 Backstory & security philosophy
  skills [domain]       Inspect skills (soc, network, os, prog, dfir)
  certifications        Google certs & CompTIA roadmap
  education             B.Tech CSE (Cyber Security & Forensics) + certs
  experience            SOC lab track & practical build log
  stats                 Live portfolio & lab metrics

BASH & FILESYSTEM
  ls [dir]              List files / projects (try 'ls projects', 'ls labs')
  cat <file>            Read files (about.txt, ticket-a2703.log, .bash_history, secret.txt)
  pwd                   Print working directory
  cd <dir>              Change directory (spoiler: nice try)
  uname                 Print system kernel info
  date                  Current timestamp + SOC shift status
  echo <msg>            Print something back
  clear                 Wipe terminal scrollback

FUN, JOKES & EASTER EGGS (Try them!)
  joke                  Drop a fresh cybersecurity / Linux / SOC joke
  coffee                Emergency SOC night-shift espresso injection
  hack                  Attempt unauthorized movie-style hacking
  ping                  Ping Ubuntu Target (10.10.10.10)
  nmap                  Scan hardened target ports
  ssh                   Try password SSH into Ubuntu
  vim / sl / rm         Classic Linux developer traps
  matrix                Enter digital rain mode
  sudo hire jothish     Escalate privileges & hire immediately ;)

CONTACT & LINKS
  contact / email / github / linkedin / social / resume / theme / exit
`),
  },

  // ── banner ────────────────────────────────────────────────────────
  banner: {
    name: "banner",
    execute: () =>
      output(`
 ___  ___  ________  _________  ___  ________  ___  ___
|\\  \\|\\  \\|\\   __  \\|\\___   ___\\\\  \\|\\   ____\\|\\  \\|\\  \\
\\ \\  \\\\\\  \\ \\  \\|\\  \\|___ \\  \\_\\ \\  \\ \\  \\___|\\ \\  \\_\\  \\
 \\ \\   __  \\ \\  \\\\\\  \\   \\ \\  \\ \\ \\  \\ \\_____  \\ \\   __  \\
  \\ \\  \\ \\  \\ \\  \\\\\\  \\   \\ \\  \\ \\ \\  \\|____|\\  \\ \\  \\ \\  \\
   \\ \\__\\ \\__\\ \\_______\\   \\ \\__\\ \\ \\__\\____\\_\\  \\ \\__\\ \\__\\
    \\|__|\\|__|\\|_______|    \\|__|  \\|__|\\_________\\|__|\\|__|
                                        \\|_________|

Jothish Workstation Bash — v${PORTFOLIO.portfolioVersion} (All 10 Projects Indexed)
${PORTFOLIO.name} · ${PORTFOLIO.role}
UFW: Active · SSH Passwords: Disabled · Humor Module: Loaded
Type 'projects' to inspect all 10 builds, 'joke' for laughs, or 'help' for everything.
`),
  },

  // ── whoami ────────────────────────────────────────────────────────
  whoami: {
    name: "whoami",
    execute: () =>
      output(`
● User Shell:     ${state.isRoot ? "root (privileged via 'sudo hire jothish')" : "guest (read-only observer — try 'sudo hire jothish')"}
● Name:           ${PORTFOLIO.name}
● Role:           ${PORTFOLIO.role}
● Location:       ${PORTFOLIO.location}
● Education:      ${PORTFOLIO.university}
● Current Focus:  ${PORTFOLIO.focus}
● Career Goal:    ${PORTFOLIO.goal}

💬 Status: Converting 3 AM coffee into clean auth.log timelines & UFW drops.
`),
  },

  // ── about ─────────────────────────────────────────────────────────
  about: {
    name: "about",
    execute: () =>
      stream([
        "Decrypting bio.txt...",
        "",
        `● ${PORTFOLIO.name} — ${PORTFOLIO.role}`,
        `● ${PORTFOLIO.location} | ${PORTFOLIO.university}`,
        "",
        "I didn't start with everything figured out.",
        "I started by breaking my own Linux VMs just to see why syslog panicked.",
        "",
        "Across 8 Google Cybersecurity case studies and 2 flagship Ubuntu/Kali builds,",
        "I've hardened servers from scratch, debugged false-positive log pipelines,",
        "triaged phishing ticket A-2703, and chased down rogue :8888 TCP listeners.",
        "",
        `Focus:   ${PORTFOLIO.focus}`,
        `Next up: ${PORTFOLIO.learning}`,
        "",
        "💬 Fun fact: My UFW firewall drops packets more reliably than my Wi-Fi.",
        "Run 'projects' to inspect everything (01-10) or 'joke' for a laugh.",
      ]),
  },

  // ── education ─────────────────────────────────────────────────────
  education: {
    name: "education",
    execute: () =>
      output(`
● Degree:    Bachelor of Technology (B.Tech) in Computer Science & Engineering
             Specialization in Cyber Security & Forensics — Sandip University, Nashik
             Third-year undergraduate · Expected graduation Jul 2028

● Cert Timeline:
  Jul 2026   Completed Google Cybersecurity Professional Certificate (8 courses)
  Aug 2026   Completed Google Network Security Specialization (7 courses)
  Now        Advancing toward CompTIA Security+ & CySA+ + live SOC lab builds

💬 Tuition side-effects: Fluent in reading journalctl -xe without crying.
`),
  },

  // ── projects ──────────────────────────────────────────────────────
  projects: {
    name: "projects",
    execute: () => {
      const lines = [
        "ALL PORTFOLIO PROJECTS (10 TOTAL · CASE STUDIES + FLAGSHIP BUILDS)",
        "═══════════════════════════════════════════════════════════════════",
        "",
        "── FLAGSHIP SYSTEMS & SOC BUILDS (09–10) ──────────────────────────",
      ];

      ALL_PROJECTS.filter((p) => p.kind === "Flagship Build").forEach((p) => {
        lines.push(`  ${p.id}  ★ ${p.title}`);
        lines.push(`       [${p.category}] · ${p.status} · ${p.children?.length || 0} Labs · ${p.environment}`);
        lines.push("");
      });

      lines.push("── GOOGLE CYBERSECURITY CASE STUDIES (01–08) ──────────────────────");
      ALL_PROJECTS.filter((p) => p.kind === "Case Study").forEach((p) => {
        const subCount = p.children?.length || 0;
        lines.push(`  ${p.id}  ${p.title}`);
        lines.push(
          `       [${p.category}] · ${p.status}${subCount ? ` · ${subCount} sub-projects (07.1–07.7)` : ""}`
        );
      });

      lines.push(
        "",
        "▸ Inspect any project:  project 09 | project 10 | project 07 | project 02",
        "▸ Drill into a lab:     project 09 lab 03 | project 10 lab 05 | labs",
        "▸ Inspect sub-project:  project 07.2 | project 07.6",
        "",
        "💬 Zero production servers were harmed in these labs (only VirtualBox snapshots)."
      );
      return output(lines.join("\n"));
    },
  },

  // ── project / inspect ─────────────────────────────────────────────
  project: {
    name: "project",
    execute: (args) => {
      if (!args[1]) {
        return output(
          "usage: project <id> [lab <num>]\nExamples: project 09 | project 10 | project 09 lab 03 | project 07.2 | project 05"
        );
      }

      const target = args[1].toLowerCase();

      // Support inspecting `07.1` .. `07.7` directly
      if (/^0?7\.\d+$/.test(target)) {
        const parent07 = ALL_PROJECTS.find((p) => p.id === "07");
        const normChildId = target.startsWith("0") ? target : `0${target}`;
        if (parent07) {
          return output(formatProjectInspection(parent07, normChildId));
        }
      }

      const found = findProject(target);
      if (!found) {
        return output(
          `! Project '${args[1]}' not found in /projects (01–10).\nRun 'projects' to list all 10 projects, or try 'project 09' / 'project 10'.`
        );
      }

      // Optional lab/sub-project selector (`project 09 lab 03` or `project 09 03` or `project 10 06`)
      let labQuery: string | undefined;
      if (args[2]) {
        labQuery = args[2].toLowerCase() === "lab" ? args[3] : args[2];
      }

      return output(formatProjectInspection(found, labQuery));
    },
  },

  // ── flagship ──────────────────────────────────────────────────────
  flagship: {
    name: "flagship",
    execute: (args) => {
      if (args[1]) {
        return commands.project.execute(["project", args[1], ...args.slice(2)]);
      }
      const lines = [
        "FLAGSHIP BUILDS (09 & 10) — UBUNTU 26.04.1 LTS ↔ KALI LINUX",
        "═════════════════════════════════════════════════════════════",
        "",
      ];
      ALL_PROJECTS.filter((p) => p.kind === "Flagship Build").forEach((p) => {
        lines.push(`★ [${p.id}] ${p.title}`);
        lines.push(`  Env:     ${p.environment}`);
        lines.push(`  Outcome: ${p.outcome}`);
        lines.push(`  Labs:    ${p.children?.map((c) => c.id).join(", ")}`);
        lines.push(`  URL:     ${p.readmeUrl || p.githubUrl}`);
        lines.push("");
      });
      lines.push("▸ Inspect details:  project 09  |  project 10  |  labs");
      return output(lines.join("\n"));
    },
  },

  // ── labs ──────────────────────────────────────────────────────────
  labs: {
    name: "labs",
    execute: (args) => {
      const filter = args[1]?.replace(/^0+/, "");
      const targets = ALL_PROJECTS.filter(
        (p) =>
          p.kind === "Flagship Build" &&
          (!filter || p.id.replace(/^0+/, "") === filter || p.aliases.includes(args[1].toLowerCase()))
      );

      if (targets.length === 0) {
        return output("usage: labs [09|10]  (e.g. 'labs', 'labs 09', 'labs 10')");
      }

      const lines = [
        "HANDS-ON UBUNTU & KALI LAB DIRECTORY (13 LABS TOTAL)",
        "═════════════════════════════════════════════════════════════",
      ];
      targets.forEach((p) => {
        lines.push("", `● Project ${p.id} — ${p.title}`);
        p.children?.forEach((l) => {
          lines.push(`  [${l.id}] ${l.title}`);
          lines.push(`           ${l.description}`);
        });
      });
      lines.push("", "▸ Run 'project 09 lab 03' or 'project 10 lab 05' to inspect any single lab.");
      return output(lines.join("\n"));
    },
  },

  // ── skills ────────────────────────────────────────────────────────
  skills: {
    name: "skills",
    execute: (args) => {
      if (!args[1]) {
        const lines = [
          "SKILL DOMAINS — BLUE TEAM & SOC TOOLKIT",
          "═════════════════════════════════════════════════════════════",
          "",
        ];
        SKILL_DOMAINS.forEach((d) => {
          lines.push(`  ${d.id.padEnd(14)}  ${d.title} (${d.proficiency})`);
          lines.push(`                    ${d.description}`);
          lines.push("");
        });
        lines.push("▸ Inspect any domain:  skills soc | skills network | skills os | skills dfir");
        return output(lines.join("\n"));
      }

      const q = args.slice(1).join(" ").toLowerCase();
      const domain = SKILL_DOMAINS.find(
        (d) =>
          d.id.toLowerCase() === q ||
          d.title.toLowerCase().includes(q) ||
          (["linux", "windows", "ubuntu", "kali", "bash"].includes(q) && d.id === "os") ||
          (["python", "sql", "spl", "scripting", "programming"].includes(q) && d.id === "prog") ||
          (["forensics", "dfir", "threat", "mitre"].includes(q) && d.id === "dfir") ||
          (["siem", "splunk", "wazuh"].includes(q) && d.id === "soc")
      );

      if (!domain) {
        return output(`! Unknown skill domain: '${q}'\nAvailable: ${SKILL_DOMAINS.map((d) => d.id).join(", ")}`);
      }

      const lines = [
        `● ${domain.title}`,
        "─────────────────────────────────────────────────────────────",
        `Description:   ${domain.description}`,
        `Proficiency:   ${domain.proficiency}`,
        "",
        `Core Skills:   ${domain.skills.join(", ")}`,
        `Technologies:  ${domain.technologies.join(", ")}`,
      ];

      const related = ALL_PROJECTS.filter((p) => {
        const pTokens = [...p.skills, ...p.technologies].join(" ").toLowerCase();
        const dTokens = [...domain.skills, ...domain.technologies].map((x) => x.toLowerCase());
        return dTokens.some((tok) => pTokens.includes(tok));
      });

      if (related.length > 0) {
        lines.push("", "Used In Projects:");
        related.forEach((p) => lines.push(`  ${p.id}  ${p.title}`));
      }

      lines.push("", `💬 ${domain.quip}`);
      return output(lines.join("\n"));
    },
  },

  // ── certifications ────────────────────────────────────────────────
  certifications: {
    name: "certifications",
    execute: () => {
      const lines = [
        "CERTIFICATIONS & SPECIALIZATIONS",
        "═════════════════════════════════════════════════════════════",
        "",
      ];

      const grouped: Record<string, typeof CERTS> = {};
      CERTS.forEach((c) => {
        if (!grouped[c.provider]) grouped[c.provider] = [];
        grouped[c.provider].push(c);
      });

      for (const [provider, certs] of Object.entries(grouped)) {
        lines.push(`◆ ${provider}`);
        certs.forEach((c) => {
          lines.push(`  ${c.status}  ${c.title}`);
          if (c.issuedDate)
            lines.push(`           Issued: ${c.issuedDate}${c.courseCount ? ` · ${c.courseCount} courses` : ""}`);
          lines.push(`           Focus:  ${c.highlights.join(", ")}`);
          if (c.courses.length > 0) {
            c.courses.forEach((course, i) => {
              const isLast = i === c.courses.length - 1;
              lines.push(`           ${isLast ? "└──" : "├──"} ${course}`);
            });
          }
          lines.push("");
        });
      }

      const s = computeStats();
      lines.push(
        `Summary: ${s.completedCerts} completed · ${s.inProgressCerts} in progress · ${s.totalCourses} total courses`,
        "💬 Still collecting certs like Pokémon badges (except these pay better)."
      );
      return output(lines.join("\n"));
    },
  },

  // ── stats ─────────────────────────────────────────────────────────
  stats: {
    name: "stats",
    execute: () => {
      const s = computeStats();
      return output(`
PORTFOLIO TELEMETRY — v${PORTFOLIO.portfolioVersion}
═════════════════════════════════════════════════════════════
  Total Projects:        ${s.mainProjects} (${s.caseStudies} Case Studies + ${s.flagshipBuilds} Flagship Builds)
  Detection projects:    ${s.childProjects} (Projects 07.1–07.7)
  Ubuntu/Kali Flagships: ${s.flagshipLabs} Labs (09: Lab 00–06, 10: Lab 01–06)
  Total Build Units:     ${s.mainProjects + s.childProjects + s.flagshipLabs}
  Skill Domains:         ${s.totalSkillDomains} (${s.totalSkills}+ skills & tools)
  Certifications:        ${s.totalCerts} (${s.completedCerts} completed, ${s.inProgressCerts} in progress)
  Password SSH Logins:   0 (Ed25519 keys only!)
  Uptime Motivation:     99.98% (drops briefly when DNS acts weird)
`);
    },
  },

  // ── email / github / linkedin / social ────────────────────────────
  email: {
    name: "email",
    execute: () =>
      output(`
Email Address:
  ● Primary:  ${PORTFOLIO.email}

Tip: Run 'contact' to launch the interactive encrypted pigeon (HTTP POST wizard).
`),
  },

  github: {
    name: "github",
    execute: () =>
      output(`
GitHub Profile:
  ● Username:   ${PORTFOLIO.githubUsername}
  ● Profile:    ${PORTFOLIO.github}
  ● Repo:       ${PORTFOLIO.portfolioRepo}

💬 Green contribution squares powered by Bash scripts and late-night fixes.
`),
  },

  linkedin: {
    name: "linkedin",
    execute: () =>
      output(`
LinkedIn Profile:
  ● Name:  ${PORTFOLIO.linkedinName}
  ● URL:   ${PORTFOLIO.linkedin}

💬 Promise I won't post "I am thrilled to announce I ran ls -la today."
`),
  },

  social: {
    name: "social",
    execute: () =>
      output(`
Social & Portfolio Links:
  ● Website   ${PORTFOLIO.website}
  ● GitHub    ${PORTFOLIO.github}
  ● LinkedIn  ${PORTFOLIO.linkedin}
  ● Email     ${PORTFOLIO.email}
`),
  },

  // ── contact ───────────────────────────────────────────────────────
  contact: {
    name: "contact",
    execute: () => {
      state.contactSession = {
        active: true,
        step: "name",
        data: { name: "", email: "", message: "" },
      };
      return output(`
Initializing Direct SOC Dispatch Wizard...
I'll deliver your message straight to ${PORTFOLIO.email}.
Type 'cancel' at any step to bail out.

What's your name, traveler?`);
    },
  },

  // ── resume / ops / exit / clear / theme ───────────────────────────
  resume: { name: "resume", execute: () => "__OPEN_RESUME__" },
  ops:    { name: "ops",    execute: () => "__OPEN_OPS__" },
  clear:  {
    name: "clear",
    execute: () => {
      state.contactSession = resetContactSession();
      return "__CLEAR__";
    },
  },
  exit: {
    name: "exit",
    execute: () => {
      state.contactSession = resetContactSession();
      return "__EXIT__";
    },
  },
  theme: {
    name: "theme",
    execute: () => {
      if (typeof window !== "undefined") {
        const isDark = document.documentElement.classList.toggle("dark");
        return output(
          isDark
            ? "🌙 Dark mode enabled. Retinas protected for 2 AM log triage."
            : "☀️  Light mode enabled. Bold choice — putting on sunglasses now."
        );
      }
      return output("✓ Theme toggled.");
    },
  },

  // ── Filesystem & bash commands ────────────────────────────────────
  pwd: {
    name: "pwd",
    execute: () => output("/home/jothish/cybersecurity-portfolio"+(state.directory?"/"+state.directory:"")),
  },

  cd: {
    name: "cd",
    execute: (args) => {
      const dest=(args[1]||"~").toLowerCase().replace(/\/$/,"").replace(/^~?\//,"");
      if(dest==="." )return commands.pwd.execute([]);
      if(["~","",".."].includes(dest))state.directory="";
      else if(["projects","labs","skills","certifications"].includes(dest)) state.directory=dest;
      else return output("Directory not found. Try cd projects, cd labs, cd skills or cd certifications.");
      return commands.ls.execute(["ls"]);
    },
  },

  ls: {
    name: "ls",
    execute: (args) => {
      const target = (args[1] || state.directory).toLowerCase().replace(/\/$/, "");
      if (target==="skills"||target==="certifications")return commands[target].execute([target]);
      if (target === "projects" || target === "project") {
        const list = ALL_PROJECTS.map(
          (p) =>
            `${p.kind === "Flagship Build" ? "drwx--★---" : "drwxr-xr-x"}  ${p.id}-${p.title
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")}/`
        );
        return output([...list, "", "Run 'project <01-10>' to inspect any project."].join("\n"));
      }
      if (target === "labs") {
        return commands.labs.execute([]);
      }
      if (target === "09" || target === "10") {
        return commands.labs.execute(["labs", target]);
      }

      const s = computeStats();
      return output(`
drwxr-xr-x  projects/          (${s.mainProjects} total: 01–08 + flagship 09–10)
drwxr-xr-x  labs/              (${s.flagshipLabs} Ubuntu/Kali hands-on labs)
drwxr-xr-x  skills/            (${s.totalSkillDomains} domains)
drwxr-xr-x  certifications/    (${s.totalCerts} certs)
-rw-r--r--  about.txt
-r-xr-xr-x  resume.pdf
-rw-r--r--  ticket-a2703.log
-rw-------  secret.txt
-rw-------  .bash_history
-rwxr-xr-x  contact.sh

💬 Hint: Try 'cat ticket-a2703.log' or 'cat secret.txt' or 'ls projects'
`);
    },
  },

  cat: {
    name: "cat",
    execute: (args) => {
      if (!args[1]) return output("usage: cat <file>  (about.txt, resume.pdf, ticket-a2703.log, secret.txt, .bash_history)");
      const file = args[1].toLowerCase().replace(/^\.\//, "");
      if (state.directory==="projects"||file.startsWith("projects/")){
        const project=file.replace(/^projects\//,"").split("-")[0];
        if(/^\d{1,2}(?:\.\d)?$/.test(project))return commands.project.execute(["project",project]);
      }
      switch (file) {
        case "about.txt":
          return commands.about.execute([]);
        case "resume.pdf":
          return commands.resume.execute([]);
        case "contact.sh":
          return output(`#!/bin/bash\n# Launching interactive contact wizard...\n# Run 'contact' directly to send a message!`);
        case "ticket-a2703.log":
          return output(`
[SOC-L1 TICKET #A-2703] Status: ESCALATED -> TIER 2
Source: Phishing Simulation Playbook Drill
Finding: Malicious attachment reviewed, hash verified, headers parsed.
Analyst Note: Never trust 'urgent_payroll_update.pdf.exe'. Ever.
`);
        case "secret.txt":
          return output(
            `🔓 SECRET INTEL DISCOVERED:\n1. SSH password login is OFF across the entire lab (Ed25519 only).\n2. My secret productivity hack is forgetting why I wrote an awk command and refactoring it in Python.\n3. Run 'joke' — there are 10 jokes waiting.`
          );
        case ".bash_history":
          return output(`
  1  sudo ufw status verbose
  2  sudo sshd -T | grep -i passwordauthentication
  3  journalctl -u ssh -n 50 --no-pager
  4  grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c
  5  ss -tlnp | grep 8888
  6  coffee --double-shot --no-sleep
  7  sl   # oops
`);
        default:
          if (/^(0?[1-9]|10)$/.test(file)) {
            return commands.project.execute(["project", file]);
          }
          return output(`cat: ${args[1]}: No such file or directory (or UFW ate it)`);
      }
    },
  },

  uname: {
    name: "uname",
    execute: () =>
      output(
        "Linux jothish-soc-node 6.14.0-hardened #1 SMP PREEMPT_DYNAMIC aarch64 Ubuntu/Kali Portfolio Shell"
      ),
  },

  date: {
    name: "date",
    execute: () =>
      output(
        `${new Date().toUTCString()} — Threat Level: Mildly Caffeinated (All firewalls operational)`
      ),
  },

  echo: {
    name: "echo",
    execute: (args) =>
      output(
        args.length > 1
          ? args.slice(1).join(" ")
          : "...hello? (echo into the void returned nothing. Try 'joke')"
      ),
  },

  experience: {
    name: "experience",
    execute: () =>
      output(`
● SOC Analyst L1 Track & Flagship Infrastructure Builds (2026 – Present)
  Built ${ALL_PROJECTS.length} documented projects spanning Splunk/Wazuh SIEM monitoring,
  alert triage (phishing ticket A-2703), hardened Ubuntu Server administration,
  and live Ubuntu ↔ Kali host-based SOC forensics.

💬 Experience summary: Reads logs for fun, hardens SSH configs on weekends.
`),
  },

  // ── Fun, Jokes & Hacker Easter Eggs ───────────────────────────────
  joke: {
    name: "joke",
    execute: () => output(`🎭 SOC COMEDY MODULE:\n\n${nextJoke()}\n\n(Run 'joke' again for another one!)`),
  },
  jokes: { name: "jokes", execute: () => commands.joke.execute([]) },

  coffee: {
    name: "coffee",
    execute: () =>
      output(`☕ Injecting triple espresso into SOC analyst runtime...\n[ OK ] Alert fatigue suppressed for 42 minutes.\n[WARN] Do not run regex in production while caffeine levels > 90%.`),
  },

  hack: {
    name: "hack",
    execute: () =>
      stream(
        [
          "[*] Initializing neon green Hollywood hacker HUD...",
          "[*] Bypassing mainframe... enhancing... zooming in on reflection...",
          "[!] BLOCKED by UFW rule: 22/tcp ALLOW 10.10.10.4 ONLY.",
          "[!] Plus auditd just logged your mouse clicks to /var/log/audit/audit.log.",
          "",
          "Nice try! Ethical hackers ask first — run 'sudo hire jothish' instead.",
        ],
        60
      ),
  },

  ping: {
    name: "ping",
    execute: (args) => {
      const target = args[1] || "10.10.10.10";
      return output(
        `PING ${target}: 56 data bytes\n64 bytes from ${target}: icmp_seq=1 ttl=64 time=0.42 ms\n64 bytes from ${target}: icmp_seq=2 ttl=64 time=0.39 ms\n\n--- ${target} ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss (unlike 3 AM office Wi-Fi).`
      );
    },
  },

  nmap: {
    name: "nmap",
    execute: () =>
      output(`
Starting Nmap 7.95 ( https://nmap.org )
Nmap scan report for ubuntu-hardened (10.10.10.10)
PORT    STATE SERVICE
22/tcp  open  ssh     (Ed25519 keys only — brute force hopeless)
80/tcp  open  http    (Nginx scoped to labnet 10.10.10.0/24)
8888/tcp filtered rogue-server (Terminated in Project 10 Lab 05!)

Nmap done: 1 IP hardened, 0 regrets.
`),
  },

  ssh: {
    name: "ssh",
    execute: () =>
      output(
        `Permission denied (publickey).\n\nLook at Lab 03 — password auth is disabled!\nTry 'project 09 lab 03' to read how Ed25519 SSH hardening was built.`
      ),
  },

  vim: {
    name: "vim",
    execute: () =>
      output(
        "You just opened vim.\nPopulation: you, forever.\nNo, :wq! won't help you here — type 'help' or 'joke' to escape."
      ),
  },
  vi: { name: "vi", execute: () => commands.vim.execute([]) },
  nano: {
    name: "nano",
    execute: () =>
      output("Ah, a human of culture! Clean, readable, zero existential crisis.\nSadly no files to edit here — try 'cat secret.txt'."),
  },
  sl: {
    name: "sl",
    execute: () =>
      output(`
      ====        ________                ___________
  _D _|  |_______/        \\__I_I_____===__|_________|
   |(_)---  |   H\\________/ |   |        =|___ ___|
   /     |  |   H  |  |     |   |         ||_| |_||
  |      |  |   H  |__--------------------| [___] |
  | ________|___H__/__|_____/[][]~\\_______|       |
  |/ |   |-----------I_____I [][] []  D   |=======|__
__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|__

CHOO CHOO! You meant 'ls', didn't you? 🚂
`),
  },
  rm: {
    name: "rm",
    execute: () =>
      output(
        "🚨 HALT CITIZEN!\nDid you seriously just try 'rm'?\nProtected by AppArmor, read-only browser filesystem, and Jothish's daily SHA-256 cron backup."
      ),
  },

  matrix: {
    name: "matrix",
    execute: () => {
      const chars = "0123456789ABCDEF$#@*";
      const lines = Array.from({ length: 14 }, () =>
        Array.from({ length: 58 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
      );
      lines.push("", "Wake up, Neo... you still have 47 SIEM alerts in the queue.");
      return stream(lines, 20);
    },
  },
};

// ─── Exports ──────────────────────────────────────────────────────────
const entries = Object.entries(fieldGuide).flatMap(([category, notes]) =>
  Object.entries(notes).map(([name, note]) => ({ category, name, note }))
);
for (const { category, name, note } of entries) {
  commands[name] = { name, execute: () => output(`${category} / ${name.toUpperCase()}\n${note}`) };
}

commands.guide = {
  name: "guide",
  execute: ([, ...args]) => {
    const query = args.join(" ").toLowerCase();
    if (!query) return output([
      "SOC field guide · Type any topic as a command, or try guide log.",
      ...Object.entries(fieldGuide).map(([group, notes]) => group + "\n" + Object.keys(notes).join(" · ")),
    ].join("\n\n"));
    return entries.filter(({ category, name, note }) =>
      [category, name, note].some(value => value.toLowerCase().includes(query))
    ).map(({ name, note }) => name + " — " + note).join("\n") || "No matching entries. Type guide for all topics.";
  },
};
commands.commands = {
  name: "commands",
  execute: ([, query = ""]) => Object.keys(commands).sort()
    .filter(name => name.includes(query.toLowerCase())).join(" · ") || "No matches. Type commands to see all.",
};
export const commandCount = Object.keys(commands).length;
export const availableCommands = Object.keys(commands).concat([
  "sudo hire jothish",
  "sudo su",
  "project 09",
  "project 10",
  "project 09 lab 03",
  "project 10 lab 05",
  "ls projects",
  "cat ticket-a2703.log",
  "cat secret.txt",
]);

const aliases: Record<string, string> = {
  p: "projects",
  proj: "project",
  inspect: "project",
  lab: "labs",
  s: "skills",
  a: "about",
  c: "contact",
  h: "help",
  "?": "help",
  e: "email",
  g: "github",
  l: "linkedin",
  j: "joke",
  certs: "certifications",
};

// ─── Main command handler ─────────────────────────────────────────────
export async function handleCommand(input: string): Promise<CommandResult> {
  const fullCommand = input.trim();
  if (!fullCommand) return "";

  if (!state.contactSession.active) state.cmdHistory.push(fullCommand);

  // ── CONTACT WIZARD INTERCEPTOR ──────────────────────────────────
  if (state.contactSession.active) {
    const session = state.contactSession;
    const lowerInput = fullCommand.toLowerCase();

    analytics.totalCommands++;
    analytics.lastCommand = "[contact_wizard]";

    if (["exit", "cancel", "quit", "clear"].includes(lowerInput)) {
      state.contactSession = resetContactSession();
      if (lowerInput === "clear") return "__CLEAR__";
      return output("Contact dispatch aborted. Run 'contact' anytime you change your mind.");
    }

    switch (session.step) {
      case "name":
        session.data.name = fullCommand;
        session.step = "email";
        return output(`Nice to meet you, ${session.data.name}.\nWhat's your email address?`);

      case "email": {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(fullCommand)) {
          return output("Wait — that didn't pass email regex validation! Try a real email:");
        }
        session.data.email = fullCommand;
        session.step = "message";
        return output("Got it. What would you like to talk about?");
      }

      case "message":
        session.data.message = fullCommand;
        session.step = "confirm";
        return output(`
┌─── REVIEW DISPATCH ─────────────────────────────┐
  FROM:     ${session.data.name}
  EMAIL:    ${session.data.email}
  MESSAGE:  ${session.data.message}
└─────────────────────────────────────────────────┘
Send this message? (y / n):`);

      case "confirm": {
        const confirmed = ["y", "yes"].includes(lowerInput);
        const sessionData = { ...session.data };
        state.contactSession = resetContactSession();

        if (confirmed) {
          try {
            const res = await fetch("/api/contact", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                user_name: sessionData.name, user_email: sessionData.email,
                message: sessionData.message, intent: "conversation", context_info: "Terminal",
              }),
            });
            const result = await res.json();
            if (res.ok && result.success && !result.warning) return output("✓ Message received. Thank you for reaching out.");
          } catch {}
          return output("Delivery could not be confirmed. Please email jothishgandham2@gmail.com.");
        }
        return output("Message cancelled. Run 'contact' to try again.");
      }
    }
  }

  // ── STANDARD COMMAND PARSER ─────────────────────────────────────
  const args = fullCommand.split(/\s+/);
  const rawCmd = args[0].toLowerCase();
  const cmdName = Object.hasOwn(aliases, rawCmd) ? aliases[rawCmd] : rawCmd;

  analytics.totalCommands++;
  analytics.lastCommand = cmdName;
  analytics.commandUsage[cmdName] = (analytics.commandUsage[cmdName] || 0) + 1;

  // Sudo handling & humor
  if (cmdName === "sudo") {
    const joined = args.join(" ").toLowerCase();
    if (joined === "sudo hire jothish") {
      state.isRoot = true;
      return output("✓ Permission granted. Root shell unlocked!\nHR onboarding packets dispatched. Welcome aboard!");
    }
    if (args[1] === "su") {
      state.isRoot = true;
      return output("✓ Escalating privileges... root access granted.\nWith great root comes great responsibility (do NOT edit sshd_config without sshd -t).");
    }
    if (joined.includes("sandwich")) {
      return state.isRoot
        ? output("🥪 Okay. Here's your root-privileged sandwich.")
        : output("What? Make it yourself. (Hint: try 'sudo hire jothish' first)");
    }
    return output(
      `[sudo] ${state.isRoot ? "jothish" : "guest"} is not authorized for '${args.slice(1).join(" ") || "magic"}'.\nThis incident will be logged to SOC Ticket #A-2703.`
    );
  }

  if (Object.hasOwn(commands, cmdName)) {
    return commands[cmdName].execute(args);
  }

  return output(
    `bash: ${rawCmd}: command not found\nDid you mean 'projects', 'project 09', 'joke', or 'help'?`
  );
}
