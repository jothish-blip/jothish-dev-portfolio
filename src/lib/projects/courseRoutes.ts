export const courseSlugs = [
  "professional-statement",
  "botium-toys-security-audit",
  "network-security-event-analysis",
  "linux-file-permissions",
  "sql-filtering-queries",
  "vulnerability-assessment",
  "detection-and-response",
  "python-file-updates",
];
export const detectionSlugs = [
  "incident-handlers-journal",
  "wireshark-packet-analysis",
  "tcpdump-packet-capture",
  "suspicious-file-investigation",
  "phishing-response-playbook",
  "suricata-alert-analysis",
  "final-incident-handlers-journal",
];
export function courseUrl(id: string) {
  const [course, project] = id.split(".");
  const path = "/projects/" + courseSlugs[Number(course) - 1];
  return project ? path + "/" + detectionSlugs[Number(project) - 1] : path;
}
export function hasModel(id: string) {
  return id === "03";
}
