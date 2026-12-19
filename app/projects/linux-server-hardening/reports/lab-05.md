# Lab 05 — Logging, Monitoring & Auditing

## 1. Overview

| Attribute | Details |
|---|---|
| **Project** | Linux Server Administration & Security Hardening |
| **Lab** | 05 — Logging, Monitoring & Auditing |
| **Execution Date** | December 14, 2026 |
| **Target Server** | `Ubuntu` (`10.10.10.10/24`) |
| **Lab Status** | Completed |

This lab configures and validates host-level observability and security auditing on the Ubuntu server: `rsyslog` and `systemd-journald` telemetry, kernel-level `auditd` integrity rules on critical authentication/SSH files, and reusable Bash monitoring and log-analysis scripts.

---

## 2. Objectives

- Verify `rsyslog` and `systemd-journald` activity, journal storage consumption, and SSH authentication logging in `/var/log/auth.log`.
- Install `auditd`, deploy persistent file-integrity watch rules (`/etc/audit/rules.d/secops.rules`), and verify event capture with `ausearch`.
- Deploy and execute reusable health-check (`system-health-check.sh`) and log-analysis (`log-analysis.sh`) scripts.

---

## 3. Environment and Prerequisites

| Component | Configuration |
|---|---|
| **Target Server** | `Ubuntu` — Ubuntu 26.04.1 LTS (`10.10.10.10/24`) |
| **Logging Daemons** | `rsyslog`, `systemd-journald`, `auditd` |
| **Scripts Deployed** | `/usr/local/bin/system-health-check.sh`, `/usr/local/bin/log-analysis.sh` (`0750`) |

---

## 4. Practical Activities

### 4.1 `rsyslog`, `systemd-journald`, and Authentication Log Inspection

**Objective**

Confirm `rsyslog` and `systemd-journald` are active, inspect journal disk footprint, and review recent SSH authentication events in `/var/log/auth.log`.

**Commands Executed**

```bash
systemctl is-active rsyslog systemd-journald
journalctl --disk-usage
sudo grep -E "sshd.*(Accepted|Connection closed|Failed|Invalid)" /var/log/auth.log | tail -n 8
```

**Key Results**

- Both `rsyslog` and `systemd-journald` reported `active`.
- Journal disk usage: `128M`.
- `/var/log/auth.log` recorded both pre-hardening `Accepted password` (`10.10.10.4`), Ed25519 `Accepted publickey` (`SHA256:QDDk6DRWeCHf0M83aNDQsrgVcDqMmJ9VT7A7/Ga2djY`), and rejected password-only `[preauth]` closures from `10.10.10.4`.

**Screenshot Evidence**

![rsyslog, journald disk usage, and SSH auth.log entries](../evidence/lab-05/01-rsyslog-journald.png)

**Technical Observations**

The authentication log provides exact timestamps, source IP (`10.10.10.4`), source ports, authentication methods, and key fingerprints—establishing the forensic baseline used in Project 10.

---

### 4.2 `auditd` Deployment and File-Integrity Watch Rules

**Objective**

Install `auditd`, monitor writes/attribute changes to identity, privilege, and SSH configuration files, and confirm rule triggering via `ausearch`.

**Commands Executed**

```bash
sudo apt-get install -y auditd
printf "%s\n" \
  "-w /etc/passwd -p wa -k identity_watch" \
  "-w /etc/shadow -p wa -k identity_watch" \
  "-w /etc/sudoers.d -p wa -k priv_watch" \
  "-w /etc/ssh/sshd_config.d/99-hardening.conf -p wa -k sshd_watch" \
  | sudo tee /etc/audit/rules.d/secops.rules
sudo augenrules --load
sudo auditctl -l
sudo chmod 0644 /etc/ssh/sshd_config.d/99-hardening.conf
sudo ausearch -k sshd_watch | tail -n 8
```

**Key Results**

```text
-w /etc/passwd -p wa -k identity_watch
-w /etc/shadow -p wa -k identity_watch
-w /etc/sudoers.d -p wa -k priv_watch
-w /etc/ssh/sshd_config.d/99-hardening.conf -p wa -k sshd_watch
```

`ausearch -k sshd_watch` captured `SYSCALL` (`chmod`, `auid=1000`, `uid=0`) and `PATH` (`name="/etc/ssh/sshd_config.d/99-hardening.conf"`, `key="sshd_watch"`).

**Screenshot Evidence**

![auditd rules loaded and sshd_watch event verified via ausearch](../evidence/lab-05/02-auditd-rules.png)

**Technical Observations**

Unlike standard syslog entries, `auditd` logs kernel-level syscall metadata including `auid=1000` (tracking the original logged-in user `vboxuser` even after privilege escalation via `sudo`), preventing attribution loss during tampering investigations.

---

### 4.3 Reusable System Health Monitoring Script

**Objective**

Deploy and run [system-health-check.sh](../scripts/system-health-check.sh) to summarize uptime, memory, root disk utilization, failed systemd units, core security services, and listening TCP ports.

**Commands Executed**

```bash
sudo /usr/local/bin/system-health-check.sh
```

**Key Results**

| Check | Observed Output |
|---|---|
| Uptime & Load | `up 33 minutes`, load `0.63 0.69 0.45` |
| Memory / Disk | `3.3Gi` total (`1.2Gi` available); `/dev/sda2` `31%` used (`16G` free) |
| Failed Units | `0 loaded units listed` |
| Core Services | `ssh`, `nginx`, `ufw`, `rsyslog`, `cron`, `auditd` — all `active` |
| Listening TCP Ports | `127.0.0.53%lo:53`, `127.0.0.54:53`, `0.0.0.0:22`, `0.0.0.0:80`, `[::]:22`, `[::]:80` |

**Screenshot Evidence**

![Execution of system-health-check.sh](../evidence/lab-05/03-health-monitoring-script.png)

**Technical Observations**

Automating health verification into a single deterministic script eliminates ad-hoc command repetition and creates consistent output suitable for scheduled cron logging in Lab 06.

---

### 4.4 Reusable Log Analysis Script

**Objective**

Deploy and execute [log-analysis.sh](../scripts/log-analysis.sh) to quantify SSH authentication successes/failures, `sudo` invocations, and boot-level journal errors.

**Commands Executed**

```bash
sudo /usr/local/bin/log-analysis.sh
```

**Key Results**

| Metric | Observed Count / Output |
|---|---|
| Accepted SSH Logins | `3` |
| Failed SSH Attempts | `3` |
| `sudo` Invocations | `329` |
| Journal Errors (`journalctl -p err -b -n 5`) | Non-critical VirtualBox/GNOME `vmwgfx` & `gkr-pam` boot warnings |

**Screenshot Evidence**

![Execution of log-analysis.sh summarizing auth.log and journal errors](../evidence/lab-05/04-log-analysis-script.png)

**Technical Observations**

Separating accepted logins, failed/preauth closures, and `sudo` volume surfaces authentication anomalies immediately and prepares repeatable triage workflows for Lab 06 automation and Project 10 SOC investigations.

---

## 5. Issues Encountered and Troubleshooting

| Issue | Cause | Resolution / Status |
|---|---|---|
| Base64 transfer via virtual keyboard exceeded buffer when combined into one long string | VirtualBox `keyboardputstring` drops characters on very large single-shot payloads | Deployed cleanly via temporary local HTTP transfer and verified executable checksum/runs |

---

## 6. Final Verification Summary

| Verification Area | Status | Result |
|---|---|---|
| `rsyslog` & `systemd-journald` | PASS | Both `active`; `128M` journal usage; `auth.log` events verified |
| `auditd` Integrity Watches | PASS | 4 rules loaded via `augenrules`; `sshd_watch` trigger verified via `ausearch` |
| `system-health-check.sh` | PASS | All 6 core services `active`, `0` failed units, expected sockets only |
| `log-analysis.sh` | PASS | SSH accepted (`3`), failed (`3`), `sudo` (`329`), and journal errors summarized |

---

## 7. Skills Demonstrated

- Syslog and systemd journal verification (`rsyslog`, `journalctl`, `/var/log/auth.log`)
- Kernel auditing (`auditd`, `augenrules`, `auditctl`, `ausearch`)
- Reusable Bash monitoring and log-triage scripting (`set -euo pipefail`)

---

## 8. Conclusion

Host-level logging, kernel file-integrity auditing (`auditd`), and repeatable health and authentication-summary scripts are operational on the Ubuntu server.

---

## 9. Next Lab

**Lab 06 — Backup, Recovery & Automation**

Focus areas: automated configuration backups (`backup-configs.sh`), SHA-256 integrity verification, test restoration and config diff validation, and scheduled `cron` execution.
