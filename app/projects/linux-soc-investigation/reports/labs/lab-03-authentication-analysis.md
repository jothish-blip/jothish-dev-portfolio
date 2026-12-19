# Lab 03 — SSH Authentication & Login Analysis

## 1. Overview

| Attribute             | Details                                  |
| --------------------- | ---------------------------------------- |
| **Project**           | Linux Host-Based SOC Investigation       |
| **Lab**               | 03 — SSH Authentication & Login Analysis |
| **Execution Date**    | December 14, 2026                        |
| **Investigated Host** | `Ubuntu` (`10.10.10.10/24`)              |
| **Lab Status**        | Completed                                |

This lab investigates SSH authentication records and privilege escalation (`sudo`) activity in `/var/log/auth.log` to distinguish unauthorized enumeration from legitimate key-based administrative sessions.

---

## 2. Objectives

- Inspect `/var/log/auth.log` for invalid-user probes, pre-authentication disconnects, and accepted SSH sessions.
- Distinguish legitimate key-based logins (via Ed25519 fingerprint) from unauthorized probes.
- Audit `sudo` session openings and executed administrative commands.

---

## 3. Environment and Prerequisites

| Component              | Configuration               |
| ---------------------- | --------------------------- |
| **Investigated Host**  | `Ubuntu` (`10.10.10.10/24`) |
| **Primary Log Source** | `/var/log/auth.log`         |

---

## 4. Practical Activities

### 4.1 SSH Authentication Event Triage (`auth.log`)

**Objective**

Examine SSH daemon messages to reconstruct attacker enumeration versus authorized login timestamps, source IPs, ports, and key fingerprints.

**Commands Executed**

```bash
sudo grep -E "Invalid user|Accepted publickey|Accepted password" /var/log/auth.log | tail -n 12
```

**Key Results**

```text
2026-12-14T08:33:59.863834+00:00 Ubuntu sshd-session[11509]: Accepted password for vboxuser from 10.10.10.4 port 40500 ssh2
2026-12-14T08:34:06.220076+00:00 Ubuntu sshd-session[11590]: Accepted publickey for vboxuser from 10.10.10.4 port 37794 ssh2: ED25519 SHA256:QDDk6DRWeCHf0M83aNDQsrgVcDqMmJ9VT7A7/Ga2djY
2026-12-14T08:55:44.298131+00:00 Ubuntu sshd-session[14053]: Connection closed by invalid user admin 10.10.10.4 port 44966 [preauth]
2026-12-14T08:55:44.412141+00:00 Ubuntu sshd-session[14057]: Invalid user test from 10.10.10.4 port 44978
2026-12-14T08:55:44.474088+00:00 Ubuntu sshd-session[14059]: Invalid user guest from 10.10.10.4 port 44984
2026-12-14T08:55:44.538178+00:00 Ubuntu sshd-session[14061]: Invalid user oracle from 10.10.10.4 port 44986
2026-12-14T08:57:37.431282+00:00 Ubuntu sshd-session[14086]: Accepted publickey for vboxuser from 10.10.10.4 port 35114 ssh2: ED25519 SHA256:QDDk6DRWeCHf0M83aNDQsrgVcDqMmJ9VT7A7/Ga2djY
```

**Screenshot Evidence**

![SSH authentication events in /var/log/auth.log](../evidence/lab-03/01-auth-log-ssh-triage.png)

**Technical Observations**

Rapid sub-second probes (`08:55:44.298`–`08:55:44.545`) targeting `admin`, `root`, `test`, `guest`, and `oracle` indicate automated scripting. Notice `root` does not trigger an `Invalid user` line because `root` exists in `/etc/passwd`; instead `sshd` logs `Connection closed by authenticating user root ... [preauth]` when `PermitRootLogin no` / key-only auth blocks it. Legitimate `vboxuser` sessions are verifiable via the exact Ed25519 key fingerprint.

---

### 4.2 Login History & `sudo` Privilege Escalation Audit

**Objective**

Review login session history utilities and inspect `sudo` command execution records in `/var/log/auth.log`.

**Commands Executed**

```bash
last -n 8
sudo lastb -n 5
sudo grep "sudo:" /var/log/auth.log | tail -n 5
```

**Key Results**

- On Ubuntu 26.04, `last` is no longer installed by default (`Command 'last' not found, but can be installed with: sudo apt install wtmpdb`).
- `sudo` entries in `/var/log/auth.log` recorded exact TTY (`pts/0`), working directory (`/home/vboxuser`), `USER=root`, and executed `COMMAND=` strings by `vboxuser(uid=1000)`.

**Screenshot Evidence**

![Login history check and sudo command audit trail](../evidence/lab-03/02-login-history-sudo-audit.png)

**Technical Observations**

Where legacy `wtmp`/`last` is absent on modern Ubuntu 26.04, `/var/log/auth.log` and `journalctl` serve as the authoritative source for SSH login and `sudo` privilege-escalation accountability.

---

## 5. Issues Encountered and Troubleshooting

| Issue                                      | Cause                                                            | Resolution / Status                                                                     |
| ------------------------------------------ | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `last` command unavailable on Ubuntu 26.04 | Legacy `util-linux` `last` replaced by optional `wtmpdb` package | Pivoted directly to `/var/log/auth.log` and `journalctl` for login and `sudo` timelines |

---

## 6. Final Verification Summary

| Verification Area                       | Status | Result                                                       |
| --------------------------------------- | ------ | ------------------------------------------------------------ |
| SSH Brute-Force / Enumeration Detection | PASS   | Sub-second burst from `10.10.10.4` (`08:55:44 UTC`) isolated |
| Legitimate Key Fingerprint Verification | PASS   | `ED25519 SHA256:QDDk6DR...` confirmed for `vboxuser`         |
| `sudo` Escalation Audit                 | PASS   | All `sudo` invocations attributed to `vboxuser(uid=1000)`    |

---

## 7. Skills Demonstrated

- SSH authentication log forensics (`/var/log/auth.log`)
- Differentiating invalid-user vs. valid-account preauth rejection behavior (`root` vs. `admin`)
- `sudo` privilege escalation auditing

---

## 8. Conclusion

Authentication triage confirmed automated SSH user enumeration from `10.10.10.4` at `08:55:44 UTC` was fully blocked by hardened SSH controls, and all privileged `sudo` actions belonged to authorized administrator `vboxuser`.

---

## 9. Next Lab

**Lab 04 — Log Text Processing & IP Frequency Analysis**
