# Lab 02 — Controlled Suspicious Event Simulation

## 1. Overview

| Attribute              | Details                                     |
| ---------------------- | ------------------------------------------- |
| **Project**            | Linux Host-Based SOC Investigation          |
| **Lab**                | 02 — Controlled Suspicious Event Simulation |
| **Execution Date**     | December 14, 2026                           |
| **Simulated Attacker** | `Kali` (`10.10.10.4/24`)                    |
| **Target Server**      | `Ubuntu` (`10.10.10.10/24`)                 |
| **Lab Status**         | Completed                                   |

This lab generates controlled, benign security events across SSH, TCP port probing, HTTP reconnaissance, and an unauthorized local TCP listener so authentic host telemetry can be investigated in Labs 03–06.

---

## 2. Objectives

- Simulate SSH username enumeration and brute-force probes from Kali Linux (`10.10.10.4`) against Ubuntu (`10.10.10.10`).
- Perform TCP port probing (`21`, `23`, `80`, `443`, `3306`, `8888`) and HTTP 404 reconnaissance (`/admin`, `/wp-login.php`, `/.env`).
- Start an unapproved local listener (`python3 -m http.server 8888`) on Ubuntu for host-level process/socket triage.
- Confirm all simulated events are recorded in `/var/log/auth.log`, `/var/log/nginx/access.log`, and kernel UFW logs.

---

## 3. Environment and Prerequisites

| Component       | Configuration                                                              |
| --------------- | -------------------------------------------------------------------------- |
| **Source Host** | `Kali` (`10.10.10.4/24`, `ssh`, `nc`, `curl`)                              |
| **Target Host** | `Ubuntu` (`10.10.10.10/24`, hardened `sshd`, UFW active, `nginx` on `:80`) |

---

## 4. Practical Activities

### 4.1 Kali Linux Probe & Reconnaissance Simulation

**Objective**

Execute controlled SSH enumeration, multi-port probing, HTTP path discovery, and one legitimate SSH session from Kali Linux.

**Commands Executed**

On **Ubuntu** (anomalous listener simulation):

```bash
nohup python3 -m http.server 8888 --bind 0.0.0.0 >/tmp/anom_8888.log 2>&1 &
```

On **Kali Linux**:

```bash
for u in admin root test guest oracle; do
  ssh -o BatchMode=yes -o ConnectTimeout=2 $u@10.10.10.10 2>&1 | head -n 1
done
for p in 21 23 80 443 3306 8888; do
  nc -zv -w 1 10.10.10.10 $p 2>&1
done
for p in admin wp-login.php .env; do
  curl -s -o /dev/null -w "$p:%{http_code} " http://10.10.10.10/$p
done
ssh -i ~/.ssh/id_ed25519 vboxuser@10.10.10.10 "echo AUTH_LEGIT_SESSION"
```

**Key Results**

| Simulation                                                   | Observed Client Result                                                                      |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| SSH Enumeration (`admin`, `root`, `test`, `guest`, `oracle`) | All 5 attempts rejected (`Permission denied (publickey).`)                                  |
| TCP Port Scan (`21, 23, 80, 443, 3306, 8888`)                | Only `80/tcp` (`open`); all others (`21`, `23`, `443`, `3306`, `8888`) timed out due to UFW |
| HTTP Recon (`/admin`, `/wp-login.php`, `/.env`)              | Returned `404` status codes logged by `nginx`                                               |
| Legitimate Admin Login (`vboxuser` Ed25519)                  | Succeeded (`AUTH_LEGIT_SESSION`)                                                            |

**Screenshot Evidence**

![Controlled SSH, port probe, and HTTP reconnaissance from Kali](../evidence/lab-02/01-kali-ssh-probe-simulation.png)

**Technical Observations**

Even though `python3 -m http.server 8888` bound to `0.0.0.0:8888` on Ubuntu, UFW's default-deny ingress policy blocked Kali's external connection to port `8888` (`Connection timed out`), proving host firewall containment while still leaving a local unapproved listener for host triage.

---

### 4.2 Ubuntu Live Telemetry Verification

**Objective**

Confirm that Ubuntu's authentication, web, and firewall logs captured every simulated event.

**Commands Executed**

```bash
sudo grep -E "Invalid user|Connection closed|Accepted publickey" /var/log/auth.log | tail -n 8
sudo tail -n 3 /var/log/nginx/access.log
sudo dmesg | grep "UFW BLOCK" | tail -n 4
```

**Key Results**

```text
2026-12-14T08:55:44.298131+00:00 Ubuntu sshd-session[14053]: Connection closed by invalid user admin 10.10.10.4 port 44966 [preauth]
2026-12-14T08:55:44.412141+00:00 Ubuntu sshd-session[14057]: Invalid user test from 10.10.10.4 port 44978
[ 2474.603962] [UFW BLOCK] IN=enp0s8 OUT= MAC=08:00:27:56:ac:f4:08:00:27:e0:05:ba:08:00 SRC=10.10.10.4 DST=10.10.10.10 ... DPT=443 ... SYN
[ 2476.639789] [UFW BLOCK] IN=enp0s8 OUT= ... SRC=10.10.10.4 DST=10.10.10.10 ... DPT=8888 ... SYN
```

**Screenshot Evidence**

![Ubuntu auth.log, nginx, and UFW BLOCK telemetry](../evidence/lab-02/02-ubuntu-live-telemetry.png)

**Technical Observations**

The `[UFW BLOCK]` kernel entries record both the source IP (`10.10.10.4`) and source MAC (`08:00:27:e0:05:ba`, matching Kali's VirtualBox adapter), allowing Layer-2/Layer-3 attribution alongside SSH and HTTP logs.

---

## 5. Issues Encountered and Troubleshooting

| Issue                                                       | Cause                                                  | Resolution / Status                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------- |
| Chained `&&` command stopped after `nc` port `8888` timeout | `nc -zv` exits non-zero when a port is filtered by UFW | Executed `curl` 404 probes and legitimate SSH test cleanly afterward |

---

## 6. Final Verification Summary

| Verification Area               | Status | Result                                                    |
| ------------------------------- | ------ | --------------------------------------------------------- |
| SSH Enumeration Simulation      | PASS   | 5 accounts probed from `10.10.10.4`, logged in `auth.log` |
| Port Scan & UFW Blocking        | PASS   | Ports `21, 23, 443, 3306, 8888` logged as `[UFW BLOCK]`   |
| HTTP Recon & Anomalous Listener | PASS   | 404s logged in `nginx`; `python3` bound `:8888` locally   |

---

## 7. Skills Demonstrated

- Controlled adversary emulation in an isolated VirtualBox lab (`labnet`)
- Multi-source Linux telemetry verification (`auth.log`, `nginx/access.log`, `dmesg` UFW logs)

---

## 8. Conclusion

Controlled malicious and benign events are now present across Ubuntu's host logs and process/socket state, ready for structured L1 SOC investigation.

---

## 9. Next Lab

**Lab 03 — SSH Authentication & Login Analysis**
