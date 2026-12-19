# Lab 04 — Services & Network Administration

## 1. Overview

| Attribute | Details |
|---|---|
| **Project** | Linux Server Administration & Security Hardening |
| **Lab** | 04 — Services & Network Administration |
| **Execution Date** | December 14, 2026 |
| **Target Server** | `Ubuntu` (`10.10.10.10/24`) |
| **Remote Verification Client** | `Kali` (`10.10.10.4/24`) |
| **Lab Status** | Completed |

This lab covers `systemd` service management, listening socket auditing, disabling unnecessary desktop/printing network listeners (`cups` and `avahi-daemon`), deploying and firewall-scoping `nginx`, and DNS/neighbor diagnostics.

---

## 2. Objectives

- Audit running `systemd` service units and verify core infrastructure daemons (`ssh`, `rsyslog`, `cron`, `ufw`).
- Inspect all listening TCP and UDP sockets (`ss -tulpn`) to identify exposed or unnecessary services.
- Disable unnecessary printing and mDNS listeners (`cups`, `cups-browsed`, `avahi-daemon`) to reduce attack surface.
- Deploy `nginx`, restrict HTTP (`80/tcp`) in UFW to the `10.10.10.0/24` lab subnet, and verify HTTP access from Kali Linux.
- Verify DNS resolver configuration and ARP/neighbor cache entries.

---

## 3. Environment and Prerequisites

| Component | Configuration |
|---|---|
| **Target Server** | `Ubuntu` (`10.10.10.10/24`, `enp0s8`, UFW active) |
| **Test Client** | `Kali` (`10.10.10.4/24`, `eth0`, `curl`) |

---

## 4. Practical Activities

### 4.1 Systemd Service and Core Daemon Verification

**Objective**

List active `systemd` services and confirm core administration, logging, scheduling, and firewall daemons are running.

**Commands Executed**

```bash
systemctl list-units --type=service --state=running --no-pager | head -n 18
systemctl is-active ssh rsyslog cron ufw
```

**Key Results**

| Service | State | Role |
|---|---|---|
| `ssh` | `active` | Hardened remote OpenSSH administration |
| `rsyslog` | `active` | System and authentication log aggregation |
| `cron` | `active` | Scheduled maintenance and backup execution |
| `ufw` | `active` | Host-based ingress firewall |
| `avahi-daemon`, `cups`, `cups-browsed` | `active` (initial) | mDNS and printing services identified for removal |

**Screenshot Evidence**

![Running systemd services and core daemon states](../evidence/lab-04/01-systemd-services.png)

**Technical Observations**

All four core server daemons (`ssh`, `rsyslog`, `cron`, `ufw`) are active. However, `avahi-daemon`, `cups`, and `cups-browsed` were also active from the base desktop image and provide unnecessary network/local listeners for a hardened server.

---

### 4.2 Listening Socket Audit

**Objective**

Enumerate all listening TCP/UDP sockets and associated processes using `ss -tulpn`.

**Commands Executed**

```bash
sudo ss -tulpn
ss -tnp
```

**Key Results**

| Proto | Local Address:Port | Process | Assessment |
|---|---|---|---|
| `udp` | `0.0.0.0:5353`, `[::]:5353` | `avahi-daemon` | Unnecessary mDNS exposure on all interfaces |
| `udp`/`tcp` | `127.0.0.53:53`, `127.0.0.54:53` | `systemd-resolve` | Expected local DNS stub resolver |
| `udp` | `127.0.0.1:323`, `[::1]:323` | `chronyd` | Expected local NTP daemon |
| `tcp` | `127.0.0.1:631`, `[::1]:631` | `cupsd` | Unnecessary IPP print server |
| `tcp` | `0.0.0.0:22`, `[::]:22` | `sshd` | Expected hardened SSH listener |

**Screenshot Evidence**

![Listening TCP and UDP sockets via ss -tulpn](../evidence/lab-04/02-listening-ports-sockets.png)

**Technical Observations**

`avahi-daemon` was bound to wildcard `0.0.0.0:5353` and `[::]:5353`, exposing mDNS on the lab network, while `cupsd` listened on `631/tcp`. Auditing sockets directly reveals services that may not be obvious from high-level package checks.

---

### 4.3 Service Surface Reduction (Disabling `cups` and `avahi-daemon`)

**Objective**

Stop and disable `cups`, `cups-browsed`, and `avahi-daemon` (including their socket activation units) and confirm their ports no longer listen.

**Commands Executed**

```bash
sudo systemctl disable --now cups.service cups.socket cups-browsed.service avahi-daemon.service avahi-daemon.socket
sudo ss -tulpn
```

**Key Results**

- Removed multi-user, printer, and socket symlinks for `cups`, `cups-browsed`, and `avahi-daemon`.
- Post-change `sudo ss -tulpn` confirmed ports `5353/udp` (`avahi-daemon`) and `631/tcp` (`cupsd`) are completely closed, leaving only `systemd-resolve`, `chronyd`, and `sshd`.

**Screenshot Evidence**

![Service disabling and reduced listening socket table](../evidence/lab-04/03-service-hardening-disable.png)

**Technical Observations**

Disabling both `.service` and `.socket` units prevents systemd socket activation from restarting disabled daemons on demand.

---

### 4.4 Web Service Deployment (`nginx`), UFW Rule, and Kali Verification

**Objective**

Deploy `nginx`, permit HTTP (`80/tcp`) from the `10.10.10.0/24` subnet in UFW, and verify live HTTP responses from Kali Linux.

**Commands Executed**

On **Ubuntu**:

```bash
sudo apt-get install -y nginx
sudo ufw allow from 10.10.10.0/24 to any port 80 proto tcp
systemctl is-active nginx
sudo ss -tulpn | grep :80
```

On **Kali Linux**:

```bash
curl -I http://10.10.10.10
```

**Key Results**

| Verification | Observed Value |
|---|---|
| `nginx` Package & Status | `nginx 1.28.3-2ubuntu1.14` (`active`), listening on `0.0.0.0:80` and `[::]:80` |
| UFW Rule | `80/tcp ALLOW IN 10.10.10.0/24` added |
| Kali `curl -I http://10.10.10.10` | `HTTP/1.1 200 OK`, `Server: nginx/1.28.3 (Ubuntu)` |

**Screenshot Evidence**

![Nginx installation, UFW rule, and port 80 listener](../evidence/lab-04/04-web-service-nginx.png)

![HTTP 200 OK verification from Kali Linux](../evidence/lab-04/04b-kali-http-test.png)

**Technical Observations**

Scoping port `80/tcp` to `10.10.10.0/24` preserves default-deny ingress posture for external sources while enabling verified service delivery across the lab network.

---

### 4.5 DNS Resolution and Neighbor Diagnostics

**Objective**

Inspect per-interface DNS configuration, validate hostname resolution, and inspect Layer-2 neighbor/ARP cache entries.

**Commands Executed**

```bash
resolvectl status enp0s8
getent hosts google.com
ip neigh
```

**Key Results**

| Diagnostic | Observed Value |
|---|---|
| DNS Servers (`enp0s8`) | `8.8.8.8`, `1.1.1.1` (Current: `1.1.1.1`) |
| `getent hosts google.com` | Resolved (`2404:6800:4007:83a::200e google.com`) |
| `ip neigh` | `10.10.10.1` (`52:54:00:12:35:00`, `REACHABLE`), `10.10.10.4` (`08:00:27:e0:05:ba`, Kali) |

**Screenshot Evidence**

![DNS resolver status and neighbor ARP entries](../evidence/lab-04/05-dns-network-diagnostics.png)

**Technical Observations**

`resolvectl` confirms DNS resolution uses our configured resolvers (`1.1.1.1` / `8.8.8.8`), and `ip neigh` records Kali's VirtualBox MAC (`08:00:27:e0:05:ba`) alongside the `labnet` gateway (`10.10.10.1`).

---

## 5. Issues Encountered and Troubleshooting

| Issue | Cause | Resolution / Status |
|---|---|---|
| Unnecessary listeners (`5353/udp`, `631/tcp`) active on default image | Desktop `avahi-daemon` and `cups` units enabled by default | Disabled both `.service` and `.socket` units and verified removal via `ss -tulpn` |

---

## 6. Final Verification Summary

| Verification Area | Status | Result |
|---|---|---|
| Core Systemd Services | PASS | `ssh`, `rsyslog`, `cron`, `ufw` all `active` |
| Unnecessary Service Removal | PASS | `avahi-daemon` and `cups` disabled; ports `5353` and `631` closed |
| `nginx` Deployment & UFW | PASS | `nginx 1.28.3` active on `:80`, allowed for `10.10.10.0/24`, `HTTP 200` from Kali |
| DNS & Neighbor Resolution | PASS | `resolvectl`, `getent`, and `ip neigh` verified |

---

## 7. Skills Demonstrated

- `systemd` service and socket-unit lifecycle hardening (`systemctl disable --now`)
- Network socket auditing (`ss -tulpn`)
- Web server deployment (`nginx`) paired with subnet-scoped UFW firewall rules
- DNS (`resolvectl`, `getent`) and ARP/neighbor (`ip neigh`) diagnostics

---

## 8. Conclusion

The Ubuntu server runs only essential services (`sshd`, `nginx`, `systemd-resolve`, `chronyd`, `rsyslog`, `cron`, `ufw`), with unnecessary listeners closed and service reachability verified from Kali Linux.

---

## 9. Next Lab

**Lab 05 — Logging, Monitoring & Auditing**

Focus areas: `rsyslog` and `journald` log inspection, `auditd` kernel file integrity watches, and reusable Bash health and log-analysis automation scripts.
