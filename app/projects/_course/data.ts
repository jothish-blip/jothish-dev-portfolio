import { at } from "../_lab/stop";

function chapter(
  label: string,
  title: string,
  intro: string,
  color = "#91afff",
  focus = 0,
) {
  return { label, title, intro, color, focus };
}
export const summaries: Record<string, ReturnType<typeof chapter>[]> = {
  "01": [
    chapter(
      "Profile",
      "Professional statement",
      "My path into security operations, the principles I work by and the skills I’m developing.",
    ),
  ],
  "02": [
    chapter(
      "Audit",
      "Botium Toys security audit",
      "The retailer’s risk score was 8 out of 10. I reviewed its controls against the business risks and checked where its practices fell short of compliance requirements.",
    ),
  ],
  "03": [
    chapter(
      "Network",
      "Two hours offline",
      "An ICMP flood overwhelmed a fictional multimedia company’s internal network. I used the NIST Cybersecurity Framework to trace the disruption from a missing firewall policy to the restoration of critical services.",
      "#6edcff",
    ),
  ],
  "04": [
    chapter(
      "Access",
      "Linux file permissions",
      "I compared the access policy with the permissions on a research team’s files, hidden archive and drafts directory, then checked each change in the terminal.",
    ),
  ],
  "05": [
    chapter(
      "Queries",
      "SQL filtering queries",
      "Six queries narrow down failed logins, dates and locations, then identify which employee groups need security updates.",
    ),
  ],
  "06": [
    chapter(
      "Risk",
      "Vulnerability assessment",
      "I assessed an exposed database server, scored three threats by likelihood and severity, and prioritized safeguards for customer data.",
    ),
  ],
  "07": [
    chapter(
      "Intake",
      "A clinic loses access to its records",
      "I documented a simulated ransomware incident using five questions. Who was involved, what happened, when and where did it happen, and why did it matter?",
      "#ffa486",
    ),
    chapter(
      "Packets",
      "Following a packet through Wireshark",
      "I opened a packet capture, isolated traffic by address and examined the DNS and HTTP details behind individual requests.",
      "#7dd9ff",
      2,
    ),
    chapter(
      "Capture",
      "From live traffic to a saved capture",
      "I identified the interface, captured traffic with tcpdump and reopened the PCAP file to compare packet summaries with the underlying bytes.",
      "#81e7cf",
      3,
    ),
    chapter(
      "File",
      "What did the file hash reveal?",
      "I checked a suspicious file’s SHA-256 hash against VirusTotal findings and organized the related indicators using the Pyramid of Pain.",
      "#bcb0ff",
    ),
    chapter(
      "Phishing",
      "Deciding when to escalate",
      "A password-protected attachment led to a confirmed malicious executable. I followed the phishing playbook and documented the handoff to a Tier 2 analyst.",
      "#ffb684",
    ),
    chapter(
      "Alerts",
      "Connecting a Suricata alert to its flow",
      "I examined a detection rule against sample traffic, read the alerts and used the flow identifier to connect related records in the JSON log.",
      "#74e6bb",
      2,
    ),
    chapter(
      "Journal",
      "Five investigations in one journal",
      "I brought the incident notes, tools and supporting observations together, then reflected on the decisions that were hardest to make.",
      "#8bbaff",
    ),
  ],
  "08": [
    chapter(
      "Python",
      "Updating an allow list with Python",
      "I read an IP allow list from a file, compared it with the removal list and saved the remaining addresses back to the file.",
    ),
  ],
};
export const models = {
  "03": {
    scenes: ["Network recovery"],
    captions: [
      [
        "ICMP traffic builds up",
        "Firewall blocks the flood",
        "Critical services restored",
      ],
    ],
    stops: [
      [
        at(
          [-2.15, 1.35, 0],
          "Traffic surge",
          "An ICMP flood made internal resources unavailable for about two hours.",
          1,
        ),
        at(
          [0, 2.2, 0],
          "Firewall policy",
          "An unconfigured firewall left the internal network exposed to the surge.",
          2,
        ),
        at(
          [2.05, 1.54, 0],
          "Service recovery",
          "The response team prioritized restoring essential business services.",
          6,
        ),
      ],
    ],
  },
};
