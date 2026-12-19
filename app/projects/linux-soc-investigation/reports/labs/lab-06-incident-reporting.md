# Lab 06 — Evidence Correlation & Incident Reporting

## 1. Overview

| Attribute             | Details                                        |
| --------------------- | ---------------------------------------------- |
| **Project**           | Linux Host-Based SOC Investigation             |
| **Lab**               | 06 — Evidence Correlation & Incident Reporting |
| **Execution Date**    | December 14, 2026                              |
| **Investigated Host** | `Ubuntu` (`10.10.10.10/24`)                    |
| **Case Workspace**    | `/home/vboxuser/soc-lab/case-01`               |
| **Lab Status**        | Completed                                      |

This final SOC investigation lab correlates findings across `auth.log`, `nginx/access.log`, UFW kernel logs, `auditd`, and volatile socket/process state, preserves the hashed correlation artifact, and delivers the formal L1 SOC Incident Report ([soc-l1-incident-report.md](../reports/soc-l1-incident-report.md)).

---

## 2. Objectives

- Generate and hash a unified cross-source log correlation report inside `~/soc-lab/case-01`.
- Reconstruct a complete UTC timeline linking Kali Linux (`10.10.10.4`) activity with Ubuntu host telemetry.
- Document findings, root cause, containment verification, and recommendations in a formal SOC L1 Incident Report.

---

## 3. Environment and Prerequisites

| Component                | Configuration                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------- |
| **Investigated Host**    | `Ubuntu` (`10.10.10.10/24`)                                                                    |
| **Preserved Case Files** | `/home/vboxuser/soc-lab/case-01/` (`logs.sha256`, `manifest.sha256`, `correlation-report.txt`) |

---

## 4. Practical Activities

### 4.1 Cross-Source Evidence Correlation & Hashing

**Objective**

Execute `soc-log-triage.sh`, archive the correlation output inside `~/soc-lab/case-01/correlation-report.txt`, and verify SHA-256 checksums.

**Commands Executed**

```bash
sudo /usr/local/bin/soc-log-triage.sh | tee ~/soc-lab/case-01/correlation-report.txt
sha256sum ~/soc-lab/case-01/correlation-report.txt ~/soc-lab/case-01/logs.sha256
```

**Key Results**

| Correlated Source           | Key Finding                                                                                                                         | SHA-256 / Reference                          |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `/var/log/auth.log`         | `12` failed/closed SSH probes (`admin`, `test`, `guest`, `oracle`, `root`, `vboxuser`) + `7` valid Ed25519 logins from `10.10.10.4` | `logs.sha256` (`4105cd142389...`)            |
| `/var/log/nginx/access.log` | `3` HTTP `404` probes (`/admin`, `/wp-login.php`, `/.env`) from `10.10.10.4`                                                        | Preserved in `case-01`                       |
| `dmesg` (`[UFW BLOCK]`)     | Filtered TCP probes (`21`, `23`, `443`, `3306`, `8888`) from `10.10.10.4` (`08:00:27:e0:05:ba`)                                     | Verified in Lab 05                           |
| `ss` / `/proc` / `auditd`   | Unapproved `python3` `:8888` PID `14033` contained; zero `auditd` tampering                                                         | `correlation-report.txt` (`059f1fa7a242...`) |

**Screenshot Evidence**

![Cross-source SOC triage correlation output and SHA-256 verification](../evidence/lab-06/01-cross-source-correlation.png)

**Technical Observations**

Correlating Layer-2 MAC (`08:00:27:e0:05:ba`), Layer-3 IP (`10.10.10.4`), SSH preauth logs, HTTP 404 paths, `auditd` syscalls, and `/proc/14033/exe` eliminates ambiguity and confirms that external network probes were fully blocked while the local unapproved listener was cleanly contained.

---

### 4.2 Formal SOC L1 Incident Report

**Objective**

Produce an executive- and analyst-ready incident report documenting scope, timeline, indicators of compromise (IOCs), containment, and defensive recommendations.

**Deliverable**

- [soc-l1-incident-report.md](../reports/soc-l1-incident-report.md)

---

## 5. Issues Encountered and Troubleshooting

| Issue                   | Cause                                                             | Resolution / Status                            |
| ----------------------- | ----------------------------------------------------------------- | ---------------------------------------------- |
| None during correlation | All preserved logs, triage scripts, and SHA-256 manifests matched | Correlation report archived and hashed cleanly |

---

## 6. Final Verification Summary

| Verification Area        | Status | Result                                                                              |
| ------------------------ | ------ | ----------------------------------------------------------------------------------- |
| Cross-Source Correlation | PASS   | `auth.log`, `nginx`, `ufw`, `auditd`, and `ss` correlated (`10.10.10.4`)            |
| Evidence Integrity       | PASS   | `correlation-report.txt` (`059f1fa7...`) and `logs.sha256` (`4105cd14...`) recorded |
| L1 Incident Report       | PASS   | Published in `reports/soc-l1-incident-report.md`                                    |

---

## 7. Skills Demonstrated

- Multi-source Linux host telemetry correlation
- Forensic timeline reconstruction and IOC documentation
- SOC Tier 1 incident escalation and reporting

---

## 8. Conclusion

**Project 10 — Linux Host-Based SOC Investigation** is complete. All evidence screenshots, reusable triage automation (`soc-log-triage.sh`), and the formal L1 Incident Report are finalized and ready for portfolio publication.
