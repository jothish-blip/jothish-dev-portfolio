# Lab 00 — Environment Preparation

## 1. Overview

| Attribute | Details |
|---|---|
| **Project** | Linux Server Administration & Security Hardening |
| **Lab** | 00 — Environment Preparation |
| **Virtualization Platform** | Oracle VirtualBox |
| **Host Machine** | MacBook Air M5 (Apple Silicon / ARM64) |
| **Target Server** | `Ubuntu` — Ubuntu 26.04.1 LTS (`Resolute`), `vboxuser` |
| **Remote SSH Client** | `Kali` — Kali Linux (ARM64) |
| **Lab Status** | Completed |

This lab establishes and verifies the baseline Ubuntu virtual machine and Kali Linux remote client inside Oracle VirtualBox, confirming operating system details, hardware resources, storage layout, networking, external connectivity, and package management before moving on to administration and hardening tasks.

---

## 2. Objectives

- Verify the Ubuntu 26.04.1 LTS installation, kernel version, hostname, and ARM64 architecture.
- Inspect CPU core allocation, memory utilization, swap configuration, and virtual disk partitioning.
- Validate network interface addressing, routing, ICMP/HTTPS internet connectivity, and APT repository access.
- Investigate baseline remote SSH connectivity from the Kali Linux VM to the Ubuntu VM.

---

## 3. Environment and Prerequisites

### 3.1 Host & Virtual Machine Specifications

| Layer | Component | Configuration |
|---|---|---|
| **Host** | MacBook Air M5 | Apple Silicon (ARM64), Oracle VirtualBox |
| **Target Server** | `Ubuntu` | Ubuntu 26.04.1 LTS (`Resolute`), Kernel `7.0.0-48-generic`, 4 vCPUs, 4096 MB allocated RAM; 3.3 GiB visible to the guest OS, 25 GB disk, `enp0s8` (`10.0.2.15/24`, NAT) |
| **Remote Client** | `Kali` | Kali Linux (ARM64), 3 vCPUs, 3106 MB RAM, `eth0` (`10.0.2.15/24`, NAT) |

### 3.2 Environment Architecture Diagram

```text
                      MacBook Air M5 (ARM64)
                                |
                        Oracle VirtualBox
                                |
             +------------------+------------------+
             |                                     |
   Ubuntu Virtual Machine                 Kali Linux Virtual Machine
      (Target Server)                        (Remote SSH Client)
             |                                     |
   +---------+---------+                           |
   |         |         |                           |
  CPU       RAM     Storage                  CPU: 3 cores
4 cores   3.3 GiB    25 GB                   RAM: 3106 MB
   |         |         |                           |
   +---------+---------+                           |
             |                                     |
     Network Interface                     Network Interface
         enp0s8                                  eth0
    IP: 10.0.2.15/24                      IP: 10.0.2.15/24
    GW: 10.0.2.2                          GW: 10.0.2.2
             |                                     |
             +------------------+------------------+
                                |
                         Internet Access
        (Inter-VM SSH networking to be configured in Lab 03)
```

---

## 4. Practical Activities

### 4.1 Operating System Verification

**Objective**

Verify the installed Linux distribution, release version, kernel, hostname, and processor architecture.

**Commands Executed**

```bash
lsb_release -a
uname -a
hostnamectl
uname -m
```

**Key Results**

| Attribute | Observed Value |
|---|---|
| Distribution | Ubuntu |
| Version | 26.04.1 LTS (`resolute`) |
| Kernel | `Linux 7.0.0-48-generic` |
| Architecture | `aarch64` / `arm64` |
| Static Hostname | `Ubuntu` |

**Screenshot Evidence**

![Operating system and kernel verification](../evidence/lab-00/01-system-information.png)

**Technical Observations**

Ubuntu 26.04.1 LTS is running on ARM64 (`aarch64`) with kernel `7.0.0-48-generic`, matching the Apple Silicon host virtualization environment. `lsb_release`, `uname`, and `hostnamectl` together confirm distribution release, kernel build, and host identity.

---

### 4.2 CPU and Memory Inspection

**Objective**

Inspect available CPU cores, memory utilization, and swap configuration.

**Commands Executed**

```bash
nproc
free -h
```

**Key Results**

| Resource | Observed Value |
|---|---|
| CPU Cores | 4 |
| Total Memory | 3.3 GiB |
| Used / Available Memory | 3.0 GiB used / 299 MiB available |
| Buff/Cache | 390 MiB |
| Swap | 0 B (not configured) |

**Screenshot Evidence**

![CPU and memory inspection](../evidence/lab-00/02-cpu-memory.png)

**Technical Observations**

The VM has 4 vCPUs available. Memory availability is relatively tight (~299 MiB available, with 390 MiB in reclaimable `buff/cache`) and no swap space is configured, so memory usage should be monitored during subsequent service and hardening labs.

---

### 4.3 Storage and Filesystem Inspection

**Objective**

Inspect block devices, partitions, sizes, and mount points.

**Commands Executed**

```bash
lsblk
```

**Key Results**

| Device | Size | Type | Mount Point |
|---|---:|---|---|
| `/dev/sda` | 25 GB | Disk | — |
| `/dev/sda1` | 1 GB | Partition | `/boot/efi` |
| `/dev/sda2` | 23.9 GB | Partition | `/` |
| `loop0`–`loop13` | — | Loop | `/snap/*` |

**Screenshot Evidence**

![Storage and partition layout](../evidence/lab-00/03-storage-layout.png)

**Technical Observations**

The 25 GB virtual disk is partitioned into a 1 GB EFI system partition (`/boot/efi`) and a 23.9 GB root filesystem (`/`). The `loop` devices correspond to installed Snap packages.

---

### 4.4 Network Configuration

**Objective**

Inspect network interfaces, IP addressing, and the kernel routing table.

**Commands Executed**

```bash
ip addr
ip route
```

**Key Results**

| Component | Observed Value |
|---|---|
| Network Interface | `enp0s8` (`UP`) |
| Guest IPv4 Address | `10.0.2.15/24` (DHCP) |
| Default Gateway | `10.0.2.2` |

```text
default via 10.0.2.2 dev enp0s8 proto dhcp src 10.0.2.15 metric 100
10.0.2.0/24 dev enp0s8 proto kernel scope link src 10.0.2.15 metric 100
```

**Screenshot Evidence**

![Network configuration and routing](../evidence/lab-00/04-network-configuration.png)

**Technical Observations**

The interface `enp0s8` received `10.0.2.15/24` via DHCP with default gateway `10.0.2.2`, which is consistent with VirtualBox NAT networking.

---

### 4.5 Internet Connectivity Verification

**Objective**

Verify external IP reachability (ICMP) and outbound HTTPS connectivity.

**Commands Executed**

```bash
ping -c 4 8.8.8.8
curl -I https://google.com
```

**Key Results**

| Test | Observed Result |
|---|---|
| ICMP (`8.8.8.8`) | 4 transmitted, 4 received, 0% packet loss (`rtt min/avg/max = 15.636/19.749/24.070 ms`) |
| HTTPS (`google.com`) | `HTTP/2 301` redirect to `https://www.google.com/` |

**Screenshot Evidence**

![Internet connectivity verification](../evidence/lab-00/05-internet-connectivity.png)

**Technical Observations**

Zero packet loss to `8.8.8.8` confirms IP-level routing through the NAT gateway, and the `HTTP/2 301` response from `google.com` confirms working DNS resolution, TCP/TLS handshake, and HTTPS egress.

---

### 4.6 Package Management and Repository Verification

**Objective**

Refresh APT package indexes and verify `curl` availability and repository reachability.

**Commands Executed**

```bash
sudo apt update
sudo apt install curl
curl --version
```

**Key Results**

| Check | Observed Result |
|---|---|
| APT Repositories | `resolute`, `resolute-security`, `resolute-updates`, `resolute-backports` reachable |
| Upgradable Packages | 140 packages available for upgrade |
| `curl` Version | `8.18.0 (aarch64-unknown-linux-gnu)` with `OpenSSL/3.5.5` |

**Screenshot Evidence**

![Package management and curl verification](../evidence/lab-00/06-package-management.png)

**Technical Observations**

`sudo apt update` successfully refreshed package metadata without installing upgrades (`sudo apt upgrade` is reserved for Lab 01). `curl` 8.18.0 (installed earlier in the lab) is linked against OpenSSL 3.5.5 and verified ready for HTTPS diagnostics.

---

### 4.7 SSH Remote Connectivity Investigation (Deferred)

**Objective**

Test baseline network reachability and SSH connectivity from **Kali Linux** (remote SSH client) to **Ubuntu** (target server) inside VirtualBox.

**Commands Executed**

On **Ubuntu**:

```bash
ip -br addr
```

On **Kali Linux**:

```bash
ip -br addr
ip route
ping -c 4 10.0.2.15
ssh vboxuser@10.0.2.15
```

**Key Results**

```text
# Kali Linux ip -br addr & ip route
eth0             UP             10.0.2.15/24 ...
default via 10.0.2.2 dev eth0 proto dhcp src 10.0.2.15 metric 100

# Connectivity test from Kali Linux
4 packets transmitted, 4 received, 0% packet loss
rtt min/avg/max/mdev = 0.026/0.034/0.038/0.004 ms
ssh: connect to host 10.0.2.15 port 22: Connection refused
```

**Screenshot Evidence**

![SSH connectivity investigation from Kali Linux to Ubuntu](../evidence/lab-00/07-ssh-connectivity-investigation.png)

**Technical Observations**

Both `Ubuntu` (`enp0s8`) and `Kali` (`eth0`) received `10.0.2.15/24` because both VMs are attached to separate default VirtualBox **NAT** adapters (`nic1 = nat`). Running two VMs in the same VirtualBox hypervisor does not automatically enable guest-to-guest communication: on isolated NAT adapters, `10.0.2.15` resolves to each VM's own local interface (evidenced by the ~0.034 ms ping RTT), and `ssh` returns `Connection refused` on port 22. Configuring a shared VirtualBox network (NAT Network or Host-Only), OpenSSH server (`sshd`), key-based authentication, and UFW rules will be completed in Lab 03.

---

## 5. Issues Encountered and Troubleshooting

| Issue | Cause | Resolution / Plan |
|---|---|---|
| `curl` initially missing during early testing | Not pre-installed in base Ubuntu desktop/server image | Installed via `sudo apt install curl` and verified with `curl --version` |
| Kali-to-Ubuntu SSH to `10.0.2.15` failed (`Connection refused`) | Separate VirtualBox NAT adapters caused overlapping guest IP addresses (`10.0.2.15/24` on both VMs). Kali was effectively testing its own IP address rather than Ubuntu; Ubuntu's OpenSSH server status has not yet been verified. | Deferred to Lab 03: configure a shared VirtualBox NAT Network / Host-Only adapter, then verify `sshd` and UFW on Ubuntu. |

---

## 6. Final Verification Summary

| Verification Area | Status | Summary |
|---|---|---|
| OS & Kernel Identification | PASS | Ubuntu 26.04.1 LTS (`resolute`), Kernel `7.0.0-48-generic`, ARM64 |
| CPU & Memory Inspection | PASS | 4 vCPUs, 3.3 GiB RAM, 0 B swap |
| Storage & Partitions | PASS | 25 GB disk (`/boot/efi` + `/`) |
| Network Interface & Routing | PASS | `enp0s8` `10.0.2.15/24`, GW `10.0.2.2` |
| Internet Connectivity | PASS | ICMP 0% loss; HTTPS `HTTP/2 301` |
| APT Repositories & `curl` | PASS | 4 repos reachable, 140 upgradable, `curl 8.18.0` |
| SSH Remote Connectivity (Kali → Ubuntu) | DEFERRED | Separate NAT adapters (`10.0.2.15`); scheduled for Lab 03 |

---

## 7. Skills Demonstrated

- Linux system, kernel, CPU, memory, and block-storage inspection (`lsb_release`, `uname`, `hostnamectl`, `nproc`, `free`, `lsblk`)
- Network interface, routing, and connectivity diagnostics (`ip addr`, `ip route`, `ping`, `curl`)
- APT repository verification (`apt update`)
- VirtualBox NAT networking analysis and multi-VM topology troubleshooting

---

## 8. Conclusion

The Ubuntu target VM and Kali Linux client VM are verified and ready for administration exercises. All baseline evidence has been captured in `evidence/lab-00/`, and the networking requirements for inter-VM SSH access have been documented for Lab 03.

---

## 9. Next Lab

**Lab 01 — System Administration and Package Management**

Focus areas: system inventory, package upgrades (`sudo apt upgrade`), storage/filesystem analysis, Linux directory hierarchy, and resource monitoring.
