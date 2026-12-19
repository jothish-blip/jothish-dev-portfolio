import {
  Activity,
  Boxes,
  Cpu,
  Fingerprint,
  HardDrive,
  Network,
  ShieldCheck,
} from "lucide-react";

export const chapters = [
  {
    label: "Setup",
    icon: Boxes,
    color: "#74dbff",
    title: "Two machines, one address",
    intro:
      "Before changing the server, I needed to know what I was starting with. I checked the Ubuntu VM’s hardware, storage and route to the internet, then tried to reach it from Kali.",
    finding:
      "Both machines reported 10.0.2.15. VirtualBox had given each VM its own private network. Ubuntu could reach the internet, but that didn’t give Kali a route to Ubuntu.",
    result:
      "I recorded the baseline and left remote access open as a question for Lab 03, where I moved both machines onto a shared network.",
    facts: [
      ["CPU", "4 vCPUs"],
      ["Memory", "3.3 GiB"],
      ["Disk", "25 GB"],
    ],
    focus: 6,
  },
  {
    label: "System",
    icon: Cpu,
    color: "#a5b4ff",
    title: "Where did the disk space go?",
    intro:
      "I took inventory before applying updates. I measured disk use, traced installed files back to their packages and compared the processes using the most CPU and memory.",
    finding:
      "The system journal alone accounted for 113 MB of the 119 MB under /var/log. That gave me a specific place to watch as the server started collecting more events.",
    result:
      "I verified the package lifecycle by installing, running and removing tree. The upgrade simulation succeeded, but I paused the full upgrade when the mirror slowed to about 4.2 KB/s.",
    facts: [
      ["Root used", "30%"],
      ["Upgradable", "135"],
      ["Held back", "8"],
    ],
    focus: 1,
  },
  {
    label: "Access",
    icon: Fingerprint,
    color: "#55e7c7",
    title: "Read the evidence. Keep it intact.",
    intro:
      "An analyst and an auditor need different rights over the same files. I built separate accounts for analysis, review and backup work, then tested what each account could actually do.",
    finding:
      "I set group inheritance on /srv/secops so new files stayed with the team. A POSIX access control list let the auditor inspect the shared evidence without joining the group that could edit it.",
    result:
      "The auditor could read the test file. A write attempt failed with a permission error, which was the result I wanted. I also confirmed root was the only account with user ID zero.",
    facts: [
      ["Directory", "2770"],
      ["Audit read", "Allowed"],
      ["Audit write", "Denied"],
    ],
    focus: 3,
  },
  {
    label: "SSH",
    icon: ShieldCheck,
    color: "#ffcc80",
    title: "A private route into Ubuntu",
    intro:
      "I returned to the connection problem from Lab 00. A shared VirtualBox network gave Kali and Ubuntu distinct addresses, but Ubuntu didn’t pick up an IPv4 address after the switch.",
    finding:
      "I assigned Ubuntu a stable address on the lab network. Once I verified key authentication from Kali, I disabled direct root and password logins and limited incoming SSH to the lab subnet.",
    result:
      "Kali connected with an Ed25519 key. The password-only test failed, and the firewall blocked the comparison port. This verified both the login policy and the network boundary.",
    facts: [
      ["Key", "Ed25519"],
      ["Root login", "Off"],
      ["Password", "Off"],
    ],
    focus: 5,
  },
  {
    label: "Services",
    icon: Network,
    color: "#89daff",
    title: "Which services belong here?",
    intro:
      "I compared the services running on the machine with the sockets accepting traffic. Two desktop defaults stood out on a server that didn’t need printing or local service discovery.",
    finding:
      "I disabled CUPS and Avahi along with their activation sockets, then checked the listening ports again. That second check showed that the unwanted listeners were gone.",
    result:
      "I introduced one intentional service, Nginx, and limited access to the lab network. A request from Kali returned HTTP 200, confirming the web server was reachable from the intended client.",
    facts: [
      ["Printing", "Off"],
      ["Discovery", "Off"],
      ["Nginx", "200 OK"],
    ],
    focus: 4,
  },
  {
    label: "Audit",
    icon: Activity,
    color: "#c7acff",
    title: "Can I trace a change?",
    intro:
      "A hardened configuration still needs a record of what changes. I checked authentication events in the system logs and added audit rules for sensitive configuration files.",
    finding:
      "Loading the rules was only the first check. I triggered a controlled change and found the matching sshd_watch event in the audit log. That linked the configuration to a retrievable record.",
    result:
      "I wrote two Bash scripts to summarize service health and authentication activity. The sample contained three accepted and three failed SSH events. All six core services were active.",
    facts: [
      ["Rules", "4"],
      ["Services", "6 active"],
      ["Failed units", "0"],
    ],
    focus: 1,
  },
  {
    label: "Recovery",
    icon: HardDrive,
    color: "#68ebbd",
    title: "Proving the backup works",
    intro:
      "I wanted to finish with a recovery test. I wrote a script to archive the server configuration and create a SHA-256 checksum, then restored a copy separately for comparison.",
    finding:
      "The first checksum check failed because my shell couldn’t expand a wildcard inside the restricted backup directory. I ran the check with the right directory access and kept the permissions intact.",
    result:
      "The checksum matched and the restored file showed no differences. I scheduled daily backups and a health check every six hours, then verified the firewall, audit rules and listening services again.",
    facts: [
      ["Integrity", "SHA-256"],
      ["Differences", "0"],
      ["Backups", "Daily"],
    ],
    focus: 1,
  },
];

export const scenes = [
  "Isolated virtual machines",
  "ARM64 motherboard",
  "Access badges",
  "SSH and firewall",
  "Network services",
  "Audit workstation",
  "Recovery drive",
];
export const captions = [
  [
    "Checking two VirtualBox guests",
    "Separate NAT networks",
    "Same IP, no route between guests",
  ],
  [
    "Inspecting the ARM64 board",
    "Checking processor and memory",
    "4 virtual CPUs · 3.3 GiB RAM",
  ],
  [
    "Comparing two roles",
    "Testing the auditor account",
    "Auditor can read, but cannot write",
  ],
  [
    "Checking remote access",
    "Applying the SSH policy",
    "Key accepted · password rejected",
  ],
  [
    "CUPS and Avahi listening",
    "Closing ports 631 and 5353",
    "Nginx verified · HTTP 200 from Kali",
  ],
  [
    "Reading authentication logs",
    "Counting SSH events",
    "3 accepted · 3 failed",
  ],
  [
    "Opening the backup archive",
    "Checking the restored file",
    "SHA-256 matched · 0 differences",
  ],
];
