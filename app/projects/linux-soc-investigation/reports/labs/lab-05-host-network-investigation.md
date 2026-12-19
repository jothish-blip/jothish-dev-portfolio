# Lab 05 — Host, Process, Service & Network Investigation

## 1. Overview

| Attribute             | Details                                             |
| --------------------- | --------------------------------------------------- |
| **Project**           | Linux Host-Based SOC Investigation                  |
| **Lab**               | 05 — Host, Process, Service & Network Investigation |
| **Execution Date**    | December 14, 2026                                   |
| **Investigated Host** | `Ubuntu` (`10.10.10.10/24`)                         |
| **Lab Status**        | Completed                                           |

This lab pivots from log triage to live host-level socket, process, firewall, and kernel integrity (`auditd`) investigation—identifying, inspecting, and containing the unauthorized TCP port `8888` listener introduced in Lab 02.

---

## 2. Objectives

- Inspect listening TCP sockets (`ss -tlnp`) to detect unauthorized network listeners.
- Trace the anomalous socket's PID to its command line (`pgrep -af`) and executable path (`/proc/<PID>/exe`).
- Correlate blocked scan attempts in kernel UFW logs (`[UFW BLOCK]`).
- Verify identity/SSH configuration integrity via `auditd` (`ausearch`), terminate the unapproved listener, and confirm clean post-containment socket state.

---

## 3. Environment and Prerequisites

| Component             | Configuration                                                   |
| --------------------- | --------------------------------------------------------------- |
| **Investigated Host** | `Ubuntu` (`10.10.10.10/24`)                                     |
| **Tools Used**        | `ss`, `pgrep`, `ls -l /proc/*/exe`, `dmesg`, `ausearch`, `kill` |

---

## 4. Practical Activities

### 4.1 Anomalous Process, Socket & UFW Drop Triage

**Objective**

Identify any listening ports outside the approved baseline (`22`, `80`, local `53`), inspect the backing process binary, and review firewall drop telemetry.

**Commands Executed**

```bash
sudo ss -tlnp
pgrep -af "http.server"
sudo ls -l /proc/$(pgrep -f http.server)/exe
sudo dmesg | grep "UFW BLOCK" | tail -n 4
```

**Key Results**

| Indicator                 | Observed Evidence                                                                                              | Assessment                      |
| ------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Unauthorized Socket       | `0.0.0.0:8888` owned by `python3`, PID `14033`                                                                 | Anomaly (unapproved listener)   |
| Command & Binary          | `14033 python3 -m http.server 8888 --bind 0.0.0.0`; `/proc/14033/exe -> /usr/bin/python3.14` (user `vboxuser`) | Confirmed Lab 02 rogue listener |
| UFW Drops (`[UFW BLOCK]`) | `SRC=10.10.10.4 DST=10.10.10.10 MAC=08:00:27:e0:05:ba` probing `DPT=443`, `3306`, `8888`                       | External access blocked by UFW  |

**Screenshot Evidence**

![Socket triage, /proc binary verification, and UFW drop logs](../evidence/lab-05/01-suspicious-process-socket-triage.png)

**Technical Observations**

Inspecting `/proc/<PID>/exe` confirms whether a running process uses a legitimate system binary (`python3.14`) or a deleted/hidden payload. Meanwhile, UFW logs prove the host firewall prevented `10.10.10.4` from reaching the rogue `8888` listener over the network.

---

### 4.2 `auditd` File-Integrity Verification & Process Containment

**Objective**

Confirm no unauthorized modifications occurred on watched identity/SSH files via `ausearch`, terminate PID `14033`, and verify clean post-containment socket state.

**Commands Executed**

```bash
sudo ausearch -k identity_watch -k priv_watch -k sshd_watch | grep -E "time->|type=PATH|comm=" | tail -n 8
kill $(pgrep -f "http.server")
sudo ss -tlnp
```

**Key Results**

- `ausearch` showed only the authorized `08:40:38` `auditctl`/`chmod` administrative action on `/etc/ssh/sshd_config.d/99-hardening.conf` (zero tampering on `/etc/passwd`, `/etc/shadow`, or `/etc/sudoers.d`).
- `kill 14033` terminated `python3 -m http.server 8888` (`[1]+ Terminated`).
- Post-containment `sudo ss -tlnp` confirmed only approved listeners (`53`, `22`, `80`) remain active.

**Screenshot Evidence**

![auditd integrity verification and post-containment ss -tlnp](../evidence/lab-05/02-auditd-integrity-containment.png)

**Technical Observations**

Combining `auditd` verification with live socket containment ensures both runtime persistence (rogue process) and configuration persistence (backdoor user/SSH edits) are checked before closing an incident.

---

## 5. Issues Encountered and Troubleshooting

| Issue                                             | Cause                                                      | Resolution / Status                                                                         |
| ------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Unapproved listener `0.0.0.0:8888` active on host | Simulated rogue `python3 -m http.server` started in Lab 02 | Identified PID `14033`, verified binary path, terminated process, and confirmed port closed |

---

## 6. Final Verification Summary

| Verification Area         | Status | Result                                                          |
| ------------------------- | ------ | --------------------------------------------------------------- |
| Socket & `/proc` Triage   | PASS   | PID `14033` (`python3.14`) on `:8888` identified and attributed |
| Firewall Drop Correlation | PASS   | `10.10.10.4` probes to `443`, `3306`, `8888` blocked by UFW     |
| `auditd` Integrity Check  | PASS   | Zero unauthorized identity/sudoers/SSH changes                  |
| Containment Verification  | PASS   | Port `8888` closed; clean `ss -tlnp` restored                   |

---

## 7. Skills Demonstrated

- Socket-to-process attribution (`ss -tlnp`, `pgrep -af`, `/proc/<PID>/exe`)
- Host firewall packet-drop analysis (`[UFW BLOCK]`)
- Kernel file-integrity log verification (`ausearch`) and process containment (`kill`)

---

## 8. Conclusion

The unauthorized `8888/tcp` listener was contained, `auditd` confirmed intact authentication and SSH configuration files, and the host returned to its hardened baseline.

---

## 9. Next Lab

**Lab 06 — Evidence Correlation & Incident Reporting**
