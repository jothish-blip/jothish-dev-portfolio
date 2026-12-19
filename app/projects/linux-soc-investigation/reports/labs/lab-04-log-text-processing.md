# Lab 04 — Log Text Processing & IP Frequency Analysis

## 1. Overview

| Attribute             | Details                                          |
| --------------------- | ------------------------------------------------ |
| **Project**           | Linux Host-Based SOC Investigation               |
| **Lab**               | 04 — Log Text Processing & IP Frequency Analysis |
| **Execution Date**    | December 14, 2026                                |
| **Investigated Host** | `Ubuntu` (`10.10.10.10/24`)                      |
| **Lab Status**        | Completed                                        |

This lab applies Linux CLI text-processing pipelines (`grep`, `sed`, `awk`, `sort`, `uniq -c`) to extract attacker IP addresses, targeted usernames, and HTTP 404 reconnaissance paths, and packages those pipelines into a reusable L1 triage script ([soc-log-triage.sh](../scripts/soc-log-triage.sh)).

---

## 2. Objectives

- Extract and rank offending source IPs and targeted invalid usernames from `/var/log/auth.log`.
- Extract HTTP `404` reconnaissance paths and client IPs from `/var/log/nginx/access.log`.
- Identify and fix a `sudo` log-echo false positive in text parsing, and deploy [soc-log-triage.sh](../scripts/soc-log-triage.sh).

---

## 3. Environment and Prerequisites

| Component             | Configuration                                    |
| --------------------- | ------------------------------------------------ |
| **Investigated Host** | `Ubuntu` (`10.10.10.10/24`)                      |
| **Log Sources**       | `/var/log/auth.log`, `/var/log/nginx/access.log` |
| **Tools Used**        | `grep`, `sed`, `awk`, `sort`, `uniq`             |

---

## 4. Practical Activities

### 4.1 IP, Username, and HTTP 404 Extraction Pipelines

**Objective**

Quantify SSH attack sources, targeted accounts, and HTTP web enumeration paths using composable Linux CLI pipelines.

**Commands Executed**

```bash
# Offending source IP frequency
sudo grep -E "Invalid user|Connection closed" /var/log/auth.log | grep -oE "[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+" | sort | uniq -c | sort -nr

# Targeted invalid usernames
sudo grep "Invalid user " /var/log/auth.log | sed -E "s/.*Invalid user ([^ ]+) from .*/\1/" | sort | uniq -c | sort -nr

# HTTP 404 reconnaissance probes
sudo awk '$9=="404"{print $1,$6,$7,$9}' /var/log/nginx/access.log | sed 's/"//g'
```

**Key Results**

| Pipeline                   | Observed Output                                                                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Offending Source IPs       | `13` matches from `10.10.10.4`                                                                              |
| Targeted Invalid Usernames | `1 test`, `1 oracle`, `1 guest`, `1 admin` (plus 1 `sudo` command-echo false positive caught during review) |
| HTTP `404` Probes          | `10.10.10.4 GET /admin 404`, `10.10.10.4 GET /wp-login.php 404`, `10.10.10.4 GET /.env 404`                 |

**Screenshot Evidence**

![CLI text-processing pipelines extracting IPs, users, and HTTP 404s](../evidence/lab-04/01-ip-user-extraction-pipeline.png)

**Technical Observations**

The unanchored `grep "Invalid user "` matched a `sudo` audit entry (`COMMAND=/usr/bin/grep Invalid user ...`), demonstrating why SOC analysts must scope log filters by daemon (`sshd.*Invalid user `) to prevent self-observation false positives.

---

### 4.2 Reusable SOC L1 Log-Triage Script

**Objective**

Refine the parsing filter to exclude `sudo` command echoes and execute [soc-log-triage.sh](../scripts/soc-log-triage.sh) cleanly.

**Commands Executed**

```bash
sudo /usr/local/bin/soc-log-triage.sh
```

**Key Results**

```text
--- Top Offending Source IPs (SSH Invalid/Closed/Failed) ---
     12 10.10.10.4

--- Targeted Invalid Usernames (Frequency) ---
      1 test
      1 oracle
      1 guest
      1 admin

--- Accepted SSH Sessions by User & Source IP ---
      7 vboxuser 10.10.10.4

--- Nginx HTTP Reconnaissance Status & Paths ---
      1 10.10.10.4 HEAD / 200
      1 10.10.10.4 GET /wp-login.php 404
      1 10.10.10.4 GET /admin 404
      1 10.10.10.4 GET /.env 404
```

**Screenshot Evidence**

![Clean output of soc-log-triage.sh after false-positive refinement](../evidence/lab-04/02-soc-triage-script.png)

**Technical Observations**

Scoping the regex to `sshd.*Invalid user ` completely eliminated the `sudo` command echo, producing an accurate summary correlating SSH brute-force counts, accepted sessions, and web path probing from `10.10.10.4`.

---

## 5. Issues Encountered and Troubleshooting

| Issue                                                           | Cause                                                           | Resolution / Status                                                                         |
| --------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Bare `grep "Invalid user "` matched `sudo` audit command string | `sudo` logs exact command-line arguments to `/var/log/auth.log` | Updated `soc-log-triage.sh` to `grep -E 'sshd.*Invalid user '` and re-verified clean output |

---

## 6. Final Verification Summary

| Verification Area                     | Status | Result                                                                       |
| ------------------------------------- | ------ | ---------------------------------------------------------------------------- |
| IP & Username Extraction              | PASS   | `10.10.10.4` (`12` failed/closed SSH events) & 4 invalid usernames extracted |
| HTTP 404 Recon Parsing                | PASS   | `/admin`, `/wp-login.php`, `/.env` extracted via `awk` + `sed`               |
| Reusable Script (`soc-log-triage.sh`) | PASS   | False positive fixed; clean triage report generated                          |

---

## 7. Skills Demonstrated

- Linux log parsing with `grep`, `sed`, `awk`, `sort`, and `uniq -c`
- Identifying and eliminating log-analysis self-echo false positives
- Reusable Bash SOC triage automation

---

## 8. Conclusion

Text-processing pipelines and `soc-log-triage.sh` quantified all unauthorized SSH and HTTP reconnaissance events from `10.10.10.4` with zero false positives.

---

## 9. Next Lab

**Lab 05 — Host, Process, Service & Network Investigation**
