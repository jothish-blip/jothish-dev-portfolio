# Lab 01 — Forensic Baseline & Evidence Collection

## 1. Overview

| Attribute             | Details                                      |
| --------------------- | -------------------------------------------- |
| **Project**           | Linux Host-Based SOC Investigation           |
| **Lab**               | 01 — Forensic Baseline & Evidence Collection |
| **Execution Date**    | December 14, 2026                            |
| **Investigated Host** | `Ubuntu` (`10.10.10.10/24`)                  |
| **Case Workspace**    | `/home/vboxuser/soc-lab/case-01`             |
| **Lab Status**        | Completed                                    |

This lab establishes forensic evidence-handling discipline prior to active triage by collecting volatile session, process, and socket state alongside read-only log copies and SHA-256 chain-of-custody manifests.

---

## 2. Objectives

- Create an isolated case directory (`~/soc-lab/case-01`) and capture volatile host artifacts in order of volatility.
- Preserve read-only copies of `/var/log/auth.log`, `/var/log/syslog`, and `/var/log/nginx/access.log`.
- Generate SHA-256 cryptographic hashes for all collected artifacts to guarantee evidence integrity.

---

## 3. Environment and Prerequisites

| Component          | Configuration                                       |
| ------------------ | --------------------------------------------------- |
| **Target Server**  | `Ubuntu` — Ubuntu 26.04.1 LTS (`10.10.10.10/24`)    |
| **Evidence Tools** | `date`, `w`, `ps`, `ss`, `cp`, `chmod`, `sha256sum` |

---

## 4. Practical Activities

### 4.1 Volatile Host State Acquisition & Hashing

**Objective**

Capture UTC timestamp, active user sessions, running process tree, and open network sockets before making investigative changes, then hash the artifacts.

**Commands Executed**

```bash
CASE=~/soc-lab/case-01 && mkdir -p "$CASE"
date -u > "$CASE/timestamp.txt"
w > "$CASE/active_sessions.txt"
ps auxf > "$CASE/processes.txt"
sudo ss -tulpn > "$CASE/sockets.txt"
sha256sum "$CASE"/* > "$CASE/manifest.sha256"
cat "$CASE/manifest.sha256"
head -n 6 "$CASE/active_sessions.txt"
```

**Key Results**

| Artifact              |    Size | SHA-256 Prefix    | Purpose                                            |
| --------------------- | ------: | ----------------- | -------------------------------------------------- |
| `timestamp.txt`       |  `32 B` | `acfd7111ec87...` | Acquisition start time (`08:53:01 UTC`)            |
| `active_sessions.txt` | `268 B` | `ded13c792dda...` | Logged-in user (`vboxuser` on `tty2`, load `0.10`) |
| `processes.txt`       |   `21K` | `38a0bb947e97...` | Baseline process hierarchy (`ps auxf`)             |
| `sockets.txt`         |  `2.2K` | `6b9b0ac5a33f...` | Baseline listening TCP/UDP sockets                 |

**Screenshot Evidence**

![Volatile evidence acquisition and SHA-256 manifest](../evidence/lab-01/01-evidence-workspace-collection.png)

**Technical Observations**

Capturing `w`, `ps auxf`, and `ss -tulpn` first preserves ephemeral memory/network state that disappears on reboot or process exit. Hashing immediately creates an auditable integrity baseline.

---

### 4.2 Log Preservation & Read-Only Permissions

**Objective**

Preserve immutable working copies of authentication, system, and web logs inside the case workspace and record their SHA-256 hashes.

**Commands Executed**

```bash
CASE=~/soc-lab/case-01
sudo cp /var/log/auth.log /var/log/syslog /var/log/nginx/access.log "$CASE/"
sudo chown -R vboxuser:vboxuser "$CASE"
chmod 0440 "$CASE"/*.log
sha256sum "$CASE"/*.log | tee "$CASE/logs.sha256"
ls -lh "$CASE"
```

**Key Results**

| Preserved Log |   Size | Permissions           | SHA-256 Prefix                       |
| ------------- | -----: | --------------------- | ------------------------------------ |
| `access.log`  | `86 B` | `-r--r-----` (`0440`) | `4a9f575b5afe...`                    |
| `auth.log`    |  `99K` | `-r--r-----` (`0440`) | `837d2a27e710...`                    |
| `syslog`      | `3.2M` | `-r--r-----` (`0440`) | `4105cd142389...` (in `logs.sha256`) |

**Screenshot Evidence**

![Preserved read-only log copies and SHA-256 checksums](../evidence/lab-01/02-log-preservation.png)

**Technical Observations**

Analyzing read-only (`0440`) copies inside `case-01` prevents accidental modification of live `/var/log/` files and ensures SHA-256 reproducibility throughout the investigation.

---

## 5. Issues Encountered and Troubleshooting

| Issue                                                   | Cause                              | Resolution / Status                                                           |
| ------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------- |
| Copied `/var/log/*` files initially owned by `root:adm` | `sudo cp` preserves root ownership | Reassigned case copy ownership to `vboxuser` and locked permissions to `0440` |

---

## 6. Final Verification Summary

| Verification Area      | Status | Result                                                                   |
| ---------------------- | ------ | ------------------------------------------------------------------------ |
| Volatile State Capture | PASS   | Timestamp, sessions, processes, and sockets saved & hashed               |
| Log Preservation       | PASS   | `auth.log`, `syslog`, `access.log` preserved (`0440`) with `logs.sha256` |

---

## 7. Skills Demonstrated

- Order-of-volatility Linux host acquisition (`w`, `ps auxf`, `ss -tulpn`)
- Forensic log preservation and read-only evidence handling (`0440`)
- Cryptographic chain-of-custody hashing (`sha256sum`)

---

## 8. Conclusion

A verifiable forensic baseline is preserved under `~/soc-lab/case-01` with SHA-256 integrity manifests before event simulation and triage begin.

---

## 9. Next Lab

**Lab 02 — Controlled Suspicious Event Simulation**
