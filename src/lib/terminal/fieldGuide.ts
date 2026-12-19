// Local reference commands. No network access or shell execution.
export const fieldGuide = {
  Network: {
    dns: "Follow a name from query to answer. Compare the requesting host, record type and response code.",
    dhcp: "Match an address to its lease at the time of the event. Today's owner may be different.",
    arp: "ARP maps a local IPv4 address to a hardware address. A gateway change can also reflect legitimate failover.",
    tcp: "SYN, SYN-ACK and ACK establish a connection. Repeated SYNs alone do not prove it succeeded.",
    udp: "UDP has no connection handshake. Pair requests and replies using timestamps, addresses and ports.",
    icmp: "ICMP carries diagnostics and errors. See the flood investigation with project 03.",
    tls: "Check the server name, certificate chain and validity dates when investigating a handshake error.",
    http: "Read the request method, host and path alongside the response status. A 403 indicates refusal.",
    https:
      "HTTPS protects HTTP in transit. A valid certificate alone says little about the site's intent.",
    subnet:
      "A /24 IPv4 prefix leaves eight address bits, giving 256 addresses in that block.",
    nat: "Address translation can hide several hosts behind one public address. Correlate source ports and time.",
    vlan: "A VLAN separates a layer 2 broadcast domain. Check routing rules for traffic between VLANs.",
    vpn: "Match a tunnel session to its assigned internal address before attributing an event to a user.",
    pcap: "Packet captures preserve traffic for review. Check the capture interface and time range first.",
    wireshark:
      "Follow a stream to see an exchange in order. Open the packet analysis with project 07.2.",
    tcpdump:
      "Compare the capture filter with the traffic you expected to see. Try project 07.3.",
    firewall:
      "Check direction, protocol and rule order. Record which rule allowed or denied the flow.",
    proxy:
      "A proxy connects on a client's behalf. Match its request logs with destination events.",
  },
  Operations: {
    soc: "A security operations center investigates alerts, coordinates response and records decisions. Try flagship.",
    siem: "A SIEM brings events from different sources together. Join login and endpoint events by host and time.",
    edr: "Endpoint detection and response tools record process activity. Trace parent and child processes together.",
    ids: "An intrusion detection system reports suspicious activity. Check the triggering traffic before escalating.",
    ips: "An intrusion prevention system can block traffic. Check whether the action was alert, drop or reject.",
    ioc: "An indicator of compromise is a clue such as a file hash. Record its source and when it was seen.",
    triage:
      "Identify the affected asset, validate the signal, assess impact and decide who should act next.",
    severity:
      "Severity describes potential harm. Priority also considers urgency and the affected business service.",
    baseline:
      "Compare activity against a similar time window for the same role or host, including scheduled jobs.",
    correlation:
      "Connect records using shared identifiers. Account for clock differences before ordering events.",
    timeline:
      "Normalize event times to UTC, keep the originals and separate observation from inference.",
    containment:
      "Limit the affected scope, preserve evidence and document the decision owner. Try project 10 lab 05.",
    recovery:
      "Restore from a trusted state, validate the service and monitor for recurrence.",
    escalation:
      "Include impact, timestamps, supporting evidence, actions taken and the decision you need.",
    handoff:
      "Summarize open questions, current risk, next action and the person responsible for it.",
    phishing:
      "Compare sender and reply addresses and record message identifiers. See project 07.5.",
    suricata:
      "Compare an alert signature with the related flow and protocol events. Try project 07.6.",
    splunk:
      "Events are organized into indexes. Check the time picker and source type before interpreting empty results.",
    wazuh:
      "Compare the agent name, rule description and original log to understand an alert.",
    sysmon:
      "Sysmon event 1 records process creation. Use the process GUID to link related events.",
    ticket:
      "A-2703 · Phishing simulation. I documented a suspicious attachment and escalated to Tier 2.",
    journal:
      "Record what happened, the evidence and the decision at each step. Compare project 07.1 and project 07.7.",
  },
  Systems: {
    linux:
      "Explore Ubuntu server controls with project 09 and host investigations with project 10.",
    permissions:
      "Read file mode bits in owner, group and other order. See project 04.",
    chmod:
      "Mode 640 grants owner read and write, group read and no access to others.",
    ownership:
      "Check the owning user and group alongside permission bits. An ACL can grant additional access.",
    auditd:
      "Linux audit events may span several records. Group records by audit event serial number.",
    journalctl:
      "The system journal groups messages by unit and boot. Check the boot boundary when tracing a restart.",
    ufw: "Ubuntu's firewall front end manages filtering rules. Compare expected services with permitted traffic.",
    systemd:
      "A service can be running now yet disabled at startup. Check both states when reviewing a host.",
    process:
      "Record the executable, user, start time and parent. A numeric process ID can be reused.",
    listener:
      "A listening socket waits for connections. Check the bind address and owning process. Try project 10 lab 05.",
    windows:
      "Windows Security events 4624 and 4625 describe successful and failed logons. Compare logon types.",
    sql: "Use WHERE to select matching rows and parentheses to make AND and OR groups explicit. Try project 05.",
    python:
      "The file update project reads an allow list, removes entries and writes the revised list. Try project 08.",
    hashing:
      "A digest helps compare file contents. Preserve the algorithm name and the original evidence.",
    backup:
      "A restore test checks whether saved data can actually be recovered within the required time.",
  },
  Governance: {
    audit:
      "Compare each control with evidence, document gaps and assign follow-up. See project 02.",
    risk: "Describe what could happen, how likely it is and what the impact would be. See project 06.",
    asset:
      "Inventory the owner, purpose, data sensitivity and dependencies of a resource.",
    cia: "Confidentiality limits disclosure, integrity addresses unauthorized changes and availability keeps services usable.",
    mfa: "Multifactor authentication combines distinct factors, such as a password and a hardware key.",
    rbac: "Role-based access control assigns permissions to job roles. Review access after transfers.",
    privilege:
      "Least privilege limits access to the resources and duration needed for a task.",
    authentication:
      "Authentication checks identity. A successful sign-in tells you which credentials were accepted.",
    authorization:
      "Authorization decides whether an identity may perform a particular action on a resource.",
    cve: "A CVE identifier names a disclosed vulnerability. Confirm product and version before assuming exposure.",
    cvss: "CVSS scores technical severity. Asset importance and exposure help determine local priority.",
    patching:
      "Track affected versions, test the update, schedule deployment and verify the installed version.",
    retention:
      "Define how long to keep each type of data and when to review or delete it.",
    privacy:
      "Collect only what the investigation needs and redact personal details before sharing reports.",
    integrity:
      "Compare evidence with a trusted reference and document who handled it and when.",
  },
};
