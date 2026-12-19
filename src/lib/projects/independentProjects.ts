export interface IndependentLabItem {
  code: string;
  title: string;
  focus: string;
  url: string;
}

export interface IndependentProject {
  id: string;
  badge: string;
  title: string;
  description: string;
  environment: string;
  status: string;
  category: string;
  coverImage: string;
  caseStudy?: string;
  githubUrl: string;
  readmeUrl: string;
  technologies: string[];
  skills: string[];
  highlights: { label: string; value: string }[];
  whyBuilt: string;
  whatWorkedOn: string;
  outcome: string;
  labs: IndependentLabItem[];
}

const REPO_TREE = "https://github.com/jothish-blip/cybersecurity-portfolio/tree/main";
const REPO_BLOB = "https://github.com/jothish-blip/cybersecurity-portfolio/blob/main";

export const independentProjects: IndependentProject[] = [
  {
    id: "linux-server-hardening",
    caseStudy: "/projects/linux-server-hardening",
    badge: "Flagship 01",
    title: "Linux Server Administration & Security Hardening",
    description:
      "End-to-end Ubuntu 26.04.1 LTS ARM64 server build and defense-in-depth hardening in VirtualBox—covering RBAC, POSIX ACLs, key-only OpenSSH, UFW, service minimization, auditd, and verified SHA-256 cron backups.",
    environment: "Ubuntu 26.04.1 LTS (10.10.10.10) ↔ Kali Linux (10.10.10.4)",
    status: "Security Hardening",
    category: "System Administration & Hardening",
    coverImage: "/independent-projects/linux-server-hardening/cover.jpg",
    githubUrl: `${REPO_TREE}/09%20-%20Linux%20Server%20Administration%20%26%20Security%20Hardening`,
    readmeUrl: `${REPO_BLOB}/09%20-%20Linux%20Server%20Administration%20%26%20Security%20Hardening/README.md`,
    technologies: ["Ubuntu Linux", "Bash", "OpenSSH", "UFW", "auditd", "Nginx", "Cron"],
    skills: [
      "Role-Based Access Control & POSIX ACLs",
      "OpenSSH Key-Only & Daemon Hardening",
      "Host Firewalling & Attack Surface Reduction",
      "Kernel File Integrity Auditing (auditd)",
      "Automated Backup & Restore Verification",
    ],
    highlights: [
      { label: "SSH Policy", value: "Ed25519 Key-Only · No Root" },
      { label: "Firewall", value: "UFW Deny-In · 10.10.10.0/24" },
      { label: "Auditing", value: "auditd · rsyslog · journald" },
      { label: "Recovery", value: "Daily Cron · SHA-256 Diff" },
    ],
    whyBuilt:
      "To go beyond isolated CLI exercises and engineer a complete, verifiable Ubuntu server from bare VM provisioning to hardened, monitored, and recoverable infrastructure.",
    whatWorkedOn:
      "Provisioned role-based groups (secops, sysadmin, auditors), SGID workspaces, POSIX ACLs, hardened sshd_config.d, subnet-scoped UFW rules, disabled cups/avahi listeners, deployed auditd watches, and built reusable Bash health, log, and backup scripts.",
    outcome:
      "Delivered a hardened Ubuntu server verified live against a Kali Linux remote client across seven documented labs with 39 captured evidence screenshots.",
    labs: [
      {
        code: "Lab 00",
        title: "Environment Preparation",
        focus: "ARM64 Ubuntu & Kali VM verification, storage, routing, and initial SSH baseline",
        url: `${REPO_BLOB}/09%20-%20Linux%20Server%20Administration%20%26%20Security%20Hardening/labs/Lab%2000%20%E2%80%94%20environment-setup.md`,
      },
      {
        code: "Lab 01",
        title: "System Administration & Package Management",
        focus: "System inventory, log disk ranking, dpkg ownership, process sorting, and health checks",
        url: `${REPO_BLOB}/09%20-%20Linux%20Server%20Administration%20%26%20Security%20Hardening/labs/Lab%2001%20%E2%80%94%20System%20Administration%20and%20Package%20Management.md`,
      },
      {
        code: "Lab 02",
        title: "User, Group & Access Administration",
        focus: "RBAC accounts, scoped sudoers.d, SGID /srv/secops, POSIX ACLs, and shadow audit",
        url: `${REPO_BLOB}/09%20-%20Linux%20Server%20Administration%20%26%20Security%20Hardening/labs/Lab%2002%20%E2%80%94%20User%2C%20Group%20%26%20Access%20Administration.md`,
      },
      {
        code: "Lab 03",
        title: "SSH Security & Firewall Configuration",
        focus: "VirtualBox labnet, Ed25519 keys from Kali, sshd hardening, and UFW verification",
        url: `${REPO_BLOB}/09%20-%20Linux%20Server%20Administration%20%26%20Security%20Hardening/labs/Lab%2003%20%E2%80%94%20SSH%20Security%20%26%20Firewall%20Configuration.md`,
      },
      {
        code: "Lab 04",
        title: "Services & Network Administration",
        focus: "Disabled cups/avahi listeners, deployed subnet-scoped Nginx, and DNS diagnostics",
        url: `${REPO_BLOB}/09%20-%20Linux%20Server%20Administration%20%26%20Security%20Hardening/labs/Lab%2004%20%E2%80%94%20Services%20%26%20Network%20Administration.md`,
      },
      {
        code: "Lab 05",
        title: "Logging, Monitoring & Auditing",
        focus: "rsyslog, journald, auditd watches, system-health-check.sh, and log-analysis.sh",
        url: `${REPO_BLOB}/09%20-%20Linux%20Server%20Administration%20%26%20Security%20Hardening/labs/Lab%2005%20%E2%80%94%20Logging%2C%20Monitoring%20%26%20Auditing.md`,
      },
      {
        code: "Lab 06",
        title: "Backup, Recovery & Automation",
        focus: "backup-configs.sh, SHA-256 verification, tar restore diff, and cron scheduling",
        url: `${REPO_BLOB}/09%20-%20Linux%20Server%20Administration%20%26%20Security%20Hardening/labs/Lab%2006%20%E2%80%94%20Backup%2C%20Recovery%20%26%20Automation.md`,
      },
    ],
  },
  {
    id: "linux-soc-investigation",
    caseStudy: "/projects/linux-soc-investigation",
    badge: "Flagship 02",
    title: "Linux Host-Based SOC Investigation",
    description:
      "Practical Tier 1 SOC investigation on the hardened Ubuntu server—preserving SHA-256 hashed volatile state, triaging Kali-simulated SSH/HTTP/port probes, building grep/sed/awk pipelines, and containing an unapproved listener.",
    environment: "Ubuntu Host Target (10.10.10.10) · Kali Emulation (10.10.10.4)",
    status: "SOC L1 Investigation",
    category: "Incident Response & Host Forensics",
    coverImage: "/independent-projects/linux-soc-investigation/cover.jpg",
    githubUrl: `${REPO_TREE}/10%20-%20Linux%20Host-Based%20SOC%20Investigation`,
    readmeUrl: `${REPO_BLOB}/10%20-%20Linux%20Host-Based%20SOC%20Investigation/README.md`,
    technologies: ["Linux CLI", "auth.log", "auditd", "UFW Logs", "Bash", "ss /proc"],
    skills: [
      "Order-of-Volatility Evidence Preservation",
      "SSH Authentication & sudo Log Forensics",
      "CLI Text Processing (grep, sed, awk, sort, uniq)",
      "Socket-to-Process Attribution (/proc/PID/exe)",
      "SOC Tier 1 Timeline & Incident Reporting",
    ],
    highlights: [
      { label: "Custody", value: "0440 Copies · SHA-256" },
      { label: "Auth Triage", value: "12 Probes · Ed25519 Match" },
      { label: "Containment", value: "PID 14033 (:8888) Killed" },
      { label: "Deliverable", value: "Formal SOC L1 Report" },
    ],
    whyBuilt:
      "To complement packet-level network detection with realistic Linux host forensics—preserving volatile artifacts, eliminating false positives in log pipelines, and writing a complete L1 incident report.",
    whatWorkedOn:
      "Collected SHA-256 hashed sessions/processes/sockets, simulated SSH username brute force, port scans, and Nginx 404 recon from Kali, refined soc-log-triage.sh to eliminate sudo self-echo false positives, and traced/terminated an anomalous port 8888 Python server.",
    outcome:
      "Correlated Layer-2 MAC, Layer-3 IP, SSH preauth logs, UFW drops, and auditd syscalls to confirm zero system compromise and close incident INC-2026-1214-01.",
    labs: [
      {
        code: "Lab 01",
        title: "Forensic Baseline & Evidence Collection",
        focus: "Order-of-volatility capture (w, ps, ss) and 0440 SHA-256 log preservation",
        url: `${REPO_BLOB}/10%20-%20Linux%20Host-Based%20SOC%20Investigation/labs/lab-01-evidence-collection.md`,
      },
      {
        code: "Lab 02",
        title: "Controlled Suspicious Event Simulation",
        focus: "Kali SSH enumeration, multi-port scan, HTTP 404 recon, and rogue :8888 listener",
        url: `${REPO_BLOB}/10%20-%20Linux%20Host-Based%20SOC%20Investigation/labs/lab-02-controlled-events.md`,
      },
      {
        code: "Lab 03",
        title: "SSH Authentication & Login Analysis",
        focus: "auth.log [preauth] analysis, Ed25519 key correlation, and sudo escalation audit",
        url: `${REPO_BLOB}/10%20-%20Linux%20Host-Based%20SOC%20Investigation/labs/lab-03-authentication-analysis.md`,
      },
      {
        code: "Lab 04",
        title: "Log Text Processing & IP Frequency Analysis",
        focus: "grep/sed/awk/sort/uniq pipelines, false-positive fix, and soc-log-triage.sh",
        url: `${REPO_BLOB}/10%20-%20Linux%20Host-Based%20SOC%20Investigation/labs/lab-04-log-text-processing.md`,
      },
      {
        code: "Lab 05",
        title: "Host, Process, Service & Network Investigation",
        focus: "ss -tlnp and /proc/14033/exe inspection, UFW drop triage, auditd, and containment",
        url: `${REPO_BLOB}/10%20-%20Linux%20Host-Based%20SOC%20Investigation/labs/lab-05-host-network-investigation.md`,
      },
      {
        code: "Lab 06",
        title: "Evidence Correlation & Incident Reporting",
        focus: "Cross-source UTC timeline, SHA-256 correlation bundle, and L1 Incident Report",
        url: `${REPO_BLOB}/10%20-%20Linux%20Host-Based%20SOC%20Investigation/labs/lab-06-incident-reporting.md`,
      },
    ],
  },
];

export function flagshipLabUrl(lab: IndependentLabItem) {
  const project = independentProjects.find(item => item.labs.includes(lab));
  return project?.caseStudy ? project.caseStudy + "#lab-" + lab.code.slice(-2) : lab.url;
}
