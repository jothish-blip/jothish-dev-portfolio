# 10 — Linux Host-Based SOC Investigation

Practical L1 SOC host-based investigation conducted on the hardened **Ubuntu 26.04.1 LTS** server (`10.10.10.10`) using **Kali Linux** (`10.10.10.4`) inside **Oracle VirtualBox** (`labnet` `10.10.10.0/24`) for controlled adversary event simulation.

This project complements **Activity 07 (Detection & Response)**—which focused on network packet captures and Suricata alerts—by demonstrating live Linux host evidence preservation, SSH authentication log forensics, CLI text-processing pipelines, process/socket triage, and L1 incident reporting.

---

## Project Structure

| Directory                  | Purpose                                                                                        |
| -------------------------- | ---------------------------------------------------------------------------------------------- |
| [`labs/`](./labs/)         | Six sequential SOC investigation lab documents (`lab-01` – `lab-06`)                           |
| [`scripts/`](./scripts/)   | Reusable L1 SOC log-triage Bash script (`soc-log-triage.sh`)                                   |
| [`evidence/`](./evidence/) | Live screenshots captured from Ubuntu and Kali Linux (`evidence/lab-01/` – `evidence/lab-06/`) |
| [`reports/`](./reports/)   | Formal SOC L1 Incident Investigation Report                                                    |

---

## Labs

| Lab        | Title                                          | Status    | Document                                                                            |
| ---------- | ---------------------------------------------- | --------- | ----------------------------------------------------------------------------------- |
| **Lab 01** | Forensic Baseline & Evidence Collection        | Completed | [lab-01-evidence-collection.md](./labs/lab-01-evidence-collection.md)               |
| **Lab 02** | Controlled Suspicious Event Simulation         | Completed | [lab-02-controlled-events.md](./labs/lab-02-controlled-events.md)                   |
| **Lab 03** | SSH Authentication & Login Analysis            | Completed | [lab-03-authentication-analysis.md](./labs/lab-03-authentication-analysis.md)       |
| **Lab 04** | Log Text Processing & IP Frequency Analysis    | Completed | [lab-04-log-text-processing.md](./labs/lab-04-log-text-processing.md)               |
| **Lab 05** | Host, Process, Service & Network Investigation | Completed | [lab-05-host-network-investigation.md](./labs/lab-05-host-network-investigation.md) |
| **Lab 06** | Evidence Correlation & Incident Reporting      | Completed | [lab-06-incident-reporting.md](./labs/lab-06-incident-reporting.md)                 |
