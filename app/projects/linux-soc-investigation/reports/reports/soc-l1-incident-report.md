# SOC Tier 1 Incident Investigation Report

| Field                  | Details                                                                       |
| ---------------------- | ----------------------------------------------------------------------------- |
| **Incident ID**        | `INC-2026-1214-01` (Controlled Lab Investigation)                             |
| **Date (UTC)**         | December 14, 2026                                                             |
| **Investigated Asset** | `Ubuntu` (`10.10.10.10/24`, Ubuntu 26.04.1 LTS ARM64)                         |
| **Observed Source**    | `10.10.10.4` (`MAC: 08:00:27:e0:05:ba`, Kali Linux)                           |
| **Severity**           | Medium (Controlled Reconnaissance + Local Unapproved Listener; No Compromise) |
| **Status**             | Closed — Contained & Verified                                                 |

---

## 1. Executive Summary

On December 14, 2026, host-based monitoring detected automated SSH user enumeration, multi-port TCP scanning, and HTTP path reconnaissance originating from `10.10.10.4` against `Ubuntu` (`10.10.10.10`), alongside an unapproved local `python3` TCP listener on port `8888`. Hardened OpenSSH (`PasswordAuthentication no`, `PermitRootLogin no`) and UFW (`default deny incoming`) blocked all unauthorized remote access, `auditd` confirmed zero unauthorized changes to identity or SSH configuration files, and the rogue port `8888` process (PID `14033`) was terminated.

---

## 2. Reconstructed Timeline (UTC)

| Time (UTC)    | Source / Log                    | Event Observed                                                                                             |
| ------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `08:53:01`    | `case-01/timestamp.txt`         | Baseline forensic acquisition & SHA-256 hashing completed prior to simulation                              |
| `08:53`       | Host process state              | Unapproved `python3 -m http.server 8888` started (`PID 14033`, user `vboxuser`)                            |
| `08:55:44`    | `/var/log/auth.log`             | Rapid SSH probes from `10.10.10.4` (`admin`, `root`, `test`, `guest`, `oracle`) — all rejected `[preauth]` |
| `08:55–08:56` | `dmesg` (`[UFW BLOCK]`)         | Inbound TCP SYN probes from `10.10.10.4` to ports `21`, `23`, `443`, `3306`, `8888` dropped by UFW         |
| `08:57`       | `/var/log/nginx/access.log`     | HTTP `404` probes from `10.10.10.4` targeting `/admin`, `/wp-login.php`, `/.env`                           |
| `08:57:37`    | `/var/log/auth.log`             | Authorized Ed25519 SSH session (`vboxuser`, `SHA256:QDDk6DR...`) verified                                  |
| `09:00`       | Host triage (`ss` / `ausearch`) | PID `14033` (`/usr/bin/python3.14`) traced and terminated; `auditd` confirmed clean; port `8888` closed    |

---

## 3. Indicators of Compromise (IOCs) & Observed Artifacts

- **Source IP / MAC:** `10.10.10.4` / `08:00:27:e0:05:ba`
- **SSH Enumeration Usernames:** `admin`, `root`, `test`, `guest`, `oracle`
- **HTTP Recon Paths:** `GET /admin`, `GET /wp-login.php`, `GET /.env` (`404`)
- **Scanned Ports Blocked by UFW:** `21/tcp`, `23/tcp`, `443/tcp`, `3306/tcp`, `8888/tcp`
- **Anomalous Local Process:** `PID 14033` — `/usr/bin/python3.14 -m http.server 8888 --bind 0.0.0.0`

---

## 4. Impact & Integrity Verification

- **Authentication Integrity:** All unauthorized SSH attempts failed at `[preauth]`; legitimate logins matched the known Ed25519 fingerprint (`SHA256:QDDk6DRWeCHf0M83aNDQsrgVcDqMmJ9VT7A7/Ga2djY`).
- **File Integrity (`auditd`):** `ausearch -k identity_watch -k priv_watch -k sshd_watch` confirmed zero unauthorized modifications to `/etc/passwd`, `/etc/shadow`, `/etc/sudoers.d`, or `/etc/ssh/sshd_config.d/99-hardening.conf`.
- **Containment:** Process `14033` terminated via `kill`; post-containment `ss -tlnp` verified only expected ports (`53`, `22`, `80`) open.

---

## 5. Recommendations

1. Keep UFW default-deny ingress enabled so unapproved local listeners cannot be reached over the network.
2. Add `fail2ban` or rate-limiting rules if exposed beyond the isolated lab subnet to throttle repeated SSH preauth probes.
3. Install `wtmpdb` if traditional `last` reporting is required alongside `/var/log/auth.log` and `journalctl` on Ubuntu 26.04.
4. Schedule `soc-log-triage.sh` or forward `/var/log/auth.log`, `nginx`, and `auditd` logs to a central SIEM in future labs.
