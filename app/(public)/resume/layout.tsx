import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Resume | Jothish Gandham — SOC Analyst L1 | Junior Security Analyst",
  description:
    "Resume of Jothish Gandham — SOC Analyst L1 | Junior Security Analyst specializing in SIEM monitoring (Splunk, Wazuh), alert triage, Windows/Linux endpoint investigation, Suricata IDS, and incident response.",
  alternates: {
    canonical: "https://www.webjothishanalyst.site/resume",
  },
  openGraph: {
    title: "Resume | Jothish Gandham — SOC Analyst L1 | Junior Security Analyst",
    description:
      "Resume of Jothish Gandham — SOC Analyst L1 | Junior Security Analyst covering Splunk, Wazuh, Sysmon, Suricata, MITRE ATT&CK, auditd, and Linux/Windows SOC investigations.",
    url: "https://www.webjothishanalyst.site/resume",
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: "Resume | Jothish Gandham — SOC Analyst L1 | Junior Security Analyst",
    description:
      "SOC Analyst L1 & Junior Security Analyst resume covering SIEM monitoring, alert triage, Windows/Linux endpoint forensics, and incident documentation.",
  },
};

export default function ResumeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
