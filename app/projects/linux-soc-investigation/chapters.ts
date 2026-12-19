import {
  Archive,
  Radar,
  KeyRound,
  ListFilter,
  CircuitBoard,
  ClipboardCheck,
} from "lucide-react";
export const chapters = [
  {
    label: "Capture",
    icon: Archive,
    color: "#68ddff",
    title: "What was running before the alert?",
    intro:
      "I captured a baseline on the hardened Ubuntu server before generating any test traffic. Open connections and active sessions could disappear as soon as a process stopped.",
    finding:
      "The case folder held a timestamp, sessions, processes and listening sockets. I kept separate copies of the authentication, system and web logs so later activity wouldn’t change the evidence.",
    result:
      "I set the log copies to read-only and recorded SHA-256 checksums for both sets of files. That gave me a way to detect changes during the investigation.",
    facts: [
      ["Time · UTC", "08:53:01"],
      ["Log files", "3"],
      ["Mode", "0440"],
    ],
    focus: 0,
  },
  {
    label: "Events",
    icon: Radar,
    color: "#ffb878",
    title: "One source, three signal types",
    intro:
      "I used a second virtual machine to generate controlled events on the isolated lab network. I watched how the Ubuntu host recorded the same client across different services.",
    finding:
      "SSH recorded rejected logins, UFW dropped packets and Nginx returned 404s. A separate listener on port 8888 was running locally, even though the firewall blocked access to it.",
    result:
      "I matched the client address and timestamps across the three logs. I kept the local process as a separate finding for Lab 05.",
    facts: [
      ["Source", "10.10.10.4"],
      ["Web misses", "3"],
      ["Listener", ":8888"],
    ],
    focus: 1,
  },
  {
    label: "Logins",
    icon: KeyRound,
    color: "#96aaff",
    title: "Which login was legitimate?",
    intro:
      "The same machine produced a burst of rejected usernames and a successful SSH session. I needed to establish whether the successful connection belonged to an authorized user.",
    finding:
      "The burst ended before authentication. A later session for vboxuser used the expected Ed25519 key. The source address alone couldn’t distinguish the two.",
    result:
      "I checked the key fingerprint in auth.log and traced the sudo entries to vboxuser. When last was unavailable, the authentication log and system journal supplied the timeline.",
    facts: [
      ["Burst · UTC", "08:55:44"],
      ["Login · UTC", "08:57:37"],
      ["Key", "Ed25519"],
    ],
    focus: 0,
  },
  {
    label: "Filters",
    icon: ListFilter,
    color: "#62e7cf",
    title: "The search that counted itself",
    intro:
      "I wrote a shell script to group authentication events by address and username, then extract web requests that returned 404.",
    finding:
      "My first search picked up a sudo entry containing the search command itself. Counting that line would have inflated the results.",
    result:
      "I restricted the username filter to sshd messages and checked the output against the original logs. The revised script returned four invalid usernames and three missing web paths.",
    facts: [
      ["SSH events", "12"],
      ["Invalid users", "4"],
      ["HTTP 404", "3"],
    ],
    focus: 1,
  },
  {
    label: "Trace",
    icon: CircuitBoard,
    color: "#ffa387",
    title: "Who opened port 8888?",
    intro:
      "A blocked connection told me the firewall was doing its job. It left another question open. Why was a process listening on that port in the first place?",
    finding:
      "I traced the socket to PID 14033 and followed its executable link in /proc to Python 3.14. The process belonged to the local lab user and had no approved role on the server.",
    result:
      "I stopped the process, checked the listening sockets again and reviewed auditd. Only ports 22, 53 and 80 remained, and the watched files showed no unauthorized changes.",
    facts: [
      ["Process", "14033"],
      ["Port 8888", "Closed"],
      ["Expected", "3 ports"],
    ],
    focus: 0,
  },
  {
    label: "Report",
    icon: ClipboardCheck,
    color: "#75ecc1",
    title: "Closing the case",
    intro:
      "I aligned the host, firewall, web and authentication records on one UTC timeline. The report separates the simulated remote activity from the local process that needed containment.",
    finding:
      "The evidence showed rejected SSH attempts and blocked traffic. The successful session matched the approved key. I found no evidence of unauthorized access in the records I reviewed.",
    result:
      "I saved and hashed the combined findings, documented the containment check and closed INC-2026-1214-01. The full Tier 1 report follows the lab notes.",
    facts: [
      ["Severity", "Medium"],
      ["Status", "Closed"],
      ["End · UTC", "09:00"],
    ],
    focus: 0,
  },
];
export const scenes = [
  "Evidence vault",
  "Host telemetry",
  "SSH access gate",
  "Log filters",
  "Socket isolation",
  "Case timeline",
];
export const captions = [
  [
    "Capturing volatile state",
    "Preserving three log copies",
    "Evidence sealed · SHA-256",
  ],
  [
    "Isolated network · labnet",
    "Matching SSH, UFW and HTTP",
    "Three sources · one client",
  ],
  [
    "Reviewing SSH attempts",
    "Checking the key fingerprint",
    "Authorized · vboxuser",
  ],
  ["Grouping log entries", "Removing the sudo echo", "Four invalid usernames"],
  [
    "Listening on TCP 8888",
    "Tracing PID 14033",
    "Port closed · sockets verified",
  ],
  [
    "Ordering events in UTC",
    "Checking containment",
    "INC-2026-1214-01 · closed",
  ],
];
