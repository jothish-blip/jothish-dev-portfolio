# Lab 06 — Backup, Recovery & Automation

## 1. Overview

| Attribute | Details |
|---|---|
| **Project** | Linux Server Administration & Security Hardening |
| **Lab** | 06 — Backup, Recovery & Automation |
| **Execution Date** | December 14, 2026 |
| **Target Server** | `Ubuntu` (`10.10.10.10/24`) |
| **Lab Status** | Completed |

This final administration lab implements automated configuration backups with SHA-256 verification, validates archive integrity through a full test restore and `diff -u` comparison, schedules recurring maintenance via `cron`, and completes end-to-end hardening verification.

---

## 2. Objectives

- Execute [backup-configs.sh](../scripts/backup-configs.sh) to archive critical security and system configurations (`/etc/ssh/sshd_config.d`, `/etc/ufw`, `/etc/sudoers.d`, `/etc/netplan`, `/etc/audit/rules.d`, `/srv/secops`).
- Verify backup integrity (`sha256sum -c`) and perform a non-destructive restore test (`tar -xzf` + `diff -u`).
- Schedule daily backup and 6-hour health check automation via `/etc/cron.d/secops-maintenance`.
- Conduct final verification of UFW, `auditd`, and listening sockets across the hardened Ubuntu server.

---

## 3. Environment and Prerequisites

| Component | Configuration |
|---|---|
| **Target Server** | `Ubuntu` — Ubuntu 26.04.1 LTS (`10.10.10.10/24`) |
| **Backup Destination** | `/var/backups/secops` (`0750`, `root:sysadmin`) |
| **Cron Job File** | `/etc/cron.d/secops-maintenance` (`0644`, `root:root`) |

---

## 4. Practical Activities

### 4.1 Configuration Backup Execution

**Objective**

Create a compressed, least-privilege configuration archive with a companion SHA-256 checksum file.

**Commands Executed**

```bash
sudo /usr/local/bin/backup-configs.sh
sudo ls -lh /var/backups/secops
```

**Key Results**

| Artifact | Permissions / Owner | Size / Digest |
|---|---|---|
| `/var/backups/secops/secops-configs-20261214-084904.tar.gz` | `0640` (`root:sysadmin`) | `5.9K` |
| `/var/backups/secops/secops-configs-20261214-084904.tar.gz.sha256` | `0640` (`root:root`) | `0a42a6ac7fcfe4f453a3d32ec55e974e6c98656f913d208e7503d0bc112a62fa` |

**Screenshot Evidence**

![Backup script execution, SHA-256 generation, and permissions](../evidence/lab-06/01-backup-script-execution.png)

**Technical Observations**

Restricting `/var/backups/secops` (`0750`) and archives (`0640`) to `root:sysadmin` ensures non-privileged users cannot inspect server configuration backups such as `sudoers.d` or `ufw` policies.

---

### 4.2 Checksum & Restore Verification

**Objective**

Confirm that the archive is uncorrupted and restores bit-for-bit identical configuration files.

**Commands Executed**

```bash
sudo bash -c "sha256sum -c /var/backups/secops/*.sha256 && \
  rm -rf /tmp/restore-test && mkdir -p /tmp/restore-test && \
  tar -xzf /var/backups/secops/*.tar.gz -C /tmp/restore-test && \
  diff -u /etc/ssh/sshd_config.d/99-hardening.conf /tmp/restore-test/etc/ssh/sshd_config.d/99-hardening.conf && \
  echo RESTORE_VERIFIED && rm -rf /tmp/restore-test"
```

**Key Results**

```text
/var/backups/secops/secops-configs-20261214-084904.tar.gz: OK
RESTORE_VERIFIED
```

**Screenshot Evidence**

![SHA-256 checksum verification and tar restore diff validation](../evidence/lab-06/02-restore-verification.png)

**Technical Observations**

An untested backup is not a reliable recovery control. Validating `sha256sum -c` and running `diff -u` on extracted files confirms the archive is intact and recoverable before any real outage occurs.

---

### 4.3 Scheduled Automation via `cron`

**Objective**

Automate daily backups and 6-hourly health monitoring via `/etc/cron.d/secops-maintenance` ([cron-backup-job](../configurations/cron-backup-job)).

**Commands Executed**

```bash
systemctl is-active cron
ls -l /etc/cron.d/secops-maintenance
cat /etc/cron.d/secops-maintenance
```

**Key Results**

- `cron` daemon status: `active`.
- `/etc/cron.d/secops-maintenance` (`-rw-r--r-- root:root`) schedules:
  - `0 2 * * *` → `/usr/local/bin/backup-configs.sh >> /var/log/secops-maintenance.log 2>&1`
  - `0 */6 * * *` → `/usr/local/bin/system-health-check.sh >> /var/log/secops-maintenance.log 2>&1`

**Screenshot Evidence**

![Cron daemon status and scheduled maintenance job](../evidence/lab-06/03-cron-automation.png)

**Technical Observations**

Placing system schedules in `/etc/cron.d/` with explicit `SHELL`, `PATH`, and `root` execution user prevents environment discrepancies common in per-user crontabs.

---

### 4.4 Final Server Hardening Verification

**Objective**

Verify the consolidated post-hardening security posture across UFW, `auditd`, and listening network sockets.

**Commands Executed**

```bash
sudo ufw status
sudo auditctl -l
sudo ss -tlnp | grep -E ":22|:80"
```

**Key Results**

| Control | Verified Final State |
|---|---|
| UFW Firewall | `Status: active`; `22/tcp` and `80/tcp` `ALLOW` solely from `10.10.10.0/24` |
| `auditd` Rules | 4 active rules (`identity_watch`, `priv_watch`, `sshd_watch`) |
| Listening Services | Only `sshd` (`:22`), `nginx` (`:80`), and loopback `systemd-resolve` (`:53`) |

**Screenshot Evidence**

![Final verification of UFW, auditd rules, and listening TCP ports](../evidence/lab-06/04-final-hardening-verification.png)

**Technical Observations**

All security layers—identity least privilege, SSH key-only authentication, UFW ingress filtering, minimized services, kernel auditing, and automated backups—are active and verified together.

---

## 5. Issues Encountered and Troubleshooting

| Issue | Cause | Resolution / Status |
|---|---|---|
| Unprivileged shell globbing `sudo sha256sum -c /var/backups/secops/*.sha256` failed | `/var/backups/secops` is `0750 root:sysadmin`, preventing `vboxuser` from expanding `*` prior to `sudo` | Executed inside `sudo bash -c "..."`, confirming proper backup directory access isolation |

---

## 6. Final Verification Summary

| Verification Area | Status | Result |
|---|---|---|
| Configuration Backup (`backup-configs.sh`) | PASS | `secops-configs-20261214-084904.tar.gz` (`5.9K`) + `.sha256` created |
| Integrity & Restore Verification | PASS | `sha256sum -c` OK; `diff -u` zero differences (`RESTORE_VERIFIED`) |
| `cron` Automation | PASS | `cron` active; daily backup + 6h health check scheduled |
| Final Hardening Baseline | PASS | UFW, `auditd`, and scoped listeners verified |

---

## 7. Skills Demonstrated

- Automated tarball backup scripting and SHA-256 integrity hashing
- Non-destructive backup restore testing and configuration diffing (`tar`, `diff -u`)
- Scheduled Linux task automation (`/etc/cron.d/`, `cron`)
- End-to-end server hardening validation

---

## 8. Conclusion

**Project 09 — Linux Server Administration & Security Hardening** is complete. The hardened Ubuntu 26.04.1 LTS server (`10.10.10.10`) now serves as the monitored production-style target for **Project 10 — Linux Host-Based SOC Investigation**.

---

## 9. Next Project

**Project 10 — Linux Host-Based SOC Investigation**

Focus areas: forensic baseline collection, controlled SSH/network event simulation from Kali Linux, authentication log analysis, `grep`/`cut`/`sort`/`uniq`/`awk`/`sed` log pipelines, host/network triage, and formal L1 SOC incident reporting.
