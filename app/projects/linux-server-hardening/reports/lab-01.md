# Lab 01 — System Administration and Package Management

## 1. Overview

| Attribute | Details |
|---|---|
| **Project** | Linux Server Administration & Security Hardening |
| **Lab** | 01 — System Administration and Package Management |
| **Execution Date** | December 8, 2026 |
| **Virtualization Platform** | Oracle VirtualBox |
| **Host Machine** | MacBook Air M5 (Apple Silicon / ARM64) |
| **Target Server** | `Ubuntu` — Ubuntu 26.04.1 LTS (`Resolute`), `vboxuser` |
| **Lab Status** | Completed (all local checks & pending tasks verified; full APT upgrade deferred due to upstream mirror throughput) |

This lab covers practical Linux system administration on the Ubuntu VM: system inventory, filesystem and log directory investigation, package inventory and lifecycle management, security update assessment, process monitoring and controlled termination, and system health verification.

---

## 2. Objectives

- Inspect operating system, CPU architecture, hardware vulnerability mitigations, memory resources, uptime, and NTP synchronization.
- Investigate Linux filesystems, security-relevant `/etc` paths, and `/var/log` storage consumption.
- Inventory installed packages, inspect metadata, and verify binary-to-package ownership.
- Perform package lifecycle tasks (`install`, `remove`, `apt update`, upgrade simulation, and live upgrade attempt).
- Sort and monitor running processes by CPU and memory usage, and perform controlled process termination.
- Assess systemd service health, package dependency integrity, kernel error logs, routing, and storage health.

---

## 3. Environment and Prerequisites

The Ubuntu VM prepared in Lab 00 was reused for all activities (`Kali` was not required for this lab).

| Component | Configuration |
|---|---|
| **Host Machine** | MacBook Air M5 (ARM64), Oracle VirtualBox |
| **Target Machine** | `Ubuntu` — Ubuntu 26.04.1 LTS (`Resolute`), Kernel `7.0.0-48-generic` |
| **Resources** | 4 vCPUs, 4096 MB allocated RAM (3.3 GiB visible to guest OS), 25 GB disk, Swap `0 B` |
| **Network** | VirtualBox NAT (`enp0s8`, `10.0.2.15/24`, GW `10.0.2.2`) |

---

## 4. Practical Activities

### 4.1 System Inventory

**Objective**

Inspect the operating system, processor architecture, kernel vulnerability mitigations, memory availability, uptime, and time synchronization.

**Commands Executed**

```bash
whoami
hostnamectl
lscpu
free -h
uptime
timedatectl
```

**Key Results**

| Attribute | Observed Value |
|---|---|
| Current User / Hostname | `vboxuser` / `Ubuntu` |
| Operating System & Kernel | Ubuntu 26.04.1 LTS, `Linux 7.0.0-48-generic` (`arm64` / `aarch64`) |
| CPU | 4 vCPUs (`Vendor ID: Apple`) |
| CPU Mitigations | Meltdown: Not affected; Spectre v1/v2: Mitigated (`CSV2, not BHB`); Spec Store Bypass: Vulnerable |
| Memory | `3.3 GiB` total, `2.1 GiB` used, `795 MiB` free, `635 MiB` buff/cache, `1.2 GiB` available, `0 B` swap |
| Uptime & Load Average | `20 min`, 1 user, load `0.01, 0.38, 0.37` |
| Time Synchronization | `Etc/UTC`, System clock synchronized: `yes`, NTP service: `active` |

**Screenshot Evidence**

![Linux system inventory and resource inspection](../evidence/lab-01/01-system-inventory.png)

**Technical Observations**

The load averages (`0.01, 0.38, 0.37`) are well below the 4-core capacity. Active NTP synchronization in UTC ensures consistent timestamps for correlating system and security logs. No swap is configured, so available memory (`1.2 GiB` at inspection, dropping under desktop load) remains worth monitoring.

---

### 4.2 Filesystem and Directory Investigation

**Objective**

Inspect filesystem types, root disk utilization, key `/etc` security paths, and `/var/log` disk consumption including top log consumers.

**Commands Executed**

```bash
lsblk -f -e 7
df -h -x squashfs -x tmpfs
ls -l /etc
ls -lah /var/log
sudo du -sh /var/log
sudo du -sh /var/log/* | sort -hr | head -n 5
```

**Key Results**

| Filesystem / Path | Details / Observed Usage |
|---|---|
| `/dev/sda1` (`/boot/efi`) | `vfat` (FAT32), `1.1G` size, `6.6M` used (`1%`) |
| `/dev/sda2` (`/`) | `ext4`, `24G` size, `6.7G` used, `16G` available (`30%`) |
| Total `/var/log` Usage | `119M` |
| Top 5 `/var/log` Entries | `journal` (`113M`), `syslog` (`2.8M`), `installer` (`1.3M`), `dpkg.log` (`1.1M`), `kern.log` (`652K`) |
| Security Paths Verified (`/etc`) | `passwd`, `shadow`, `group`, `sudoers`, `ssh`, `ufw`, `pam.d`, `apparmor.d` |

**Screenshot Evidence**

![Filesystem utilization and log directory size ranking](../evidence/lab-01/02-filesystem-investigation.png)

**Technical Observations**

The ext4 root filesystem has `16G` (`70%`) free space, and `100%`-full SquashFS loop mounts for Snap packages are expected read-only behavior. An initial unprivileged `du` failed on protected directories (`/var/log/private`, `/var/log/sssd`, `/var/log/chrony`), demonstrating Linux access controls:

```text
du: cannot read directory '/var/log/private': Permission denied
head: error reading '/var/log': Is a directory
```

Running `sudo du -sh /var/log/* | sort -hr | head -n 5` resolved the earlier aggregate-only output and confirmed systemd journal logs (`113M`) account for most of `/var/log`.

---

### 4.3 Package Inventory and Investigation

**Objective**

Inventory installed packages, inspect metadata for `curl`, and verify binary-to-package ownership.

**Commands Executed**

```bash
apt list --installed | wc -l
which curl
dpkg -S /usr/bin/curl
dpkg -s curl
apt show curl
```

**Key Results**

| Attribute | Observed Value |
|---|---|
| Installed Package Listing Count | `1502` lines |
| Binary Path & Ownership | `/usr/bin/curl` owned by package `curl` (`curl: /usr/bin/curl`) |
| Package Status & Version | `install ok installed`, `8.18.0-1ubuntu2.8` (`arm64`) |
| Key Dependencies | `libcurl4t64 (= 8.18.0-1ubuntu2.8)`, `libc6 (>= 2.34)`, `zlib1g (>= 1:1.1.4)` |

**Screenshot Evidence**

![Installed software and curl package ownership verification](../evidence/lab-01/03-package-inventory.png)

**Technical Observations**

`which` locates the executable in `$PATH`, `dpkg -S /usr/bin/curl` verifies which Debian package owns the binary on disk (useful when auditing unexpected binaries during incident response), and `dpkg -s` confirms its local installation state and dependencies.

---

### 4.4 Package Lifecycle and Security Updates

**Objective**

Verify installed monitoring tools (`htop`), practice package installation/removal (`tree`), and assess/simulate system and security upgrades.

#### 4.4.1 Package Verification, Installation, and Removal

**Commands Executed**

```bash
which htop
dpkg -l htop
sudo apt-get install -y tree
tree -L 1
sudo apt-get remove -y tree
```

**Key Results**

| Package | Action | Observed Result |
|---|---|---|
| `htop` | Verified installed | `/usr/bin/htop`, version `3.4.1-5build2` (`arm64`, status `ii`) |
| `tree` | Installed & executed | Version `2.3.1-1` installed; `tree -L 1` listed `11 directories, 0 files` |
| `tree` | Removed | Uninstalled cleanly; `162 kB` disk space freed |

**Screenshot Evidence**

![Package lifecycle verification and tree removal](../evidence/lab-01/04-package-management.png)

#### 4.4.2 Security Update Assessment, Simulation, and Upgrade Attempt

**Commands Executed**

```bash
sudo apt update
sudo apt list --upgradable
sudo apt-get upgrade -s
sudo apt-get upgrade -y
ls -la /var/run/reboot-required*
```

**Key Results**

| Attribute | Observed Value |
|---|---|
| APT Repositories | `resolute`, `resolute-security`, `resolute-updates`, `resolute-backports` |
| Upgradable Packages | `143` total (`135` selected in `apt-get upgrade -s`, `0` new, `0` removed, `8` not upgraded) |
| Deferred (Phased) / Kept Back | Phased: `localsearch`, `xwayland`; Kept back: 6 Mesa packages (`libegl-mesa0`, `libgbm1`, `libgl1-mesa-dri`, `libglx-mesa0`, `mesa-libgallium`, `mesa-vulkan-drivers`) |
| Reboot Required Flag | No (`/var/run/reboot-required` not present) |
| Live Upgrade Status | Initiated (`154 MB / 166 MB` to fetch); stalled at `~4.2 KB/s` (`8h 57m` ETA) on `in.archive.ubuntu.com` |

**Screenshot Evidence**

![APT upgrade simulation and reboot status](../evidence/lab-01/05-security-updates.png)

**Technical Observations**

Removing `tree` after testing demonstrates minimizing unnecessary utilities to keep the attack surface small. For system patching, `sudo apt-get upgrade -s` safely previewed the full upgrade plan (`135` upgradable, `8` held/phased). During the live `apt-get upgrade -y` run, upstream throughput from `in.archive.ubuntu.com` dropped to `4,198 B/s` (`8h 57m` ETA on `libwebkit2gtk-4.1-0`), and `ports.ubuntu.com` / `security.ubuntu.com` timed out during mirror checks, so completing the remaining `154 MB` download is deferred until normal mirror bandwidth is available.

---

### 4.5 Process and Resource Monitoring

**Objective**

Rank running processes by CPU and memory utilization and demonstrate controlled creation, identification, and termination of a background process.

**Commands Executed**

```bash
ps aux --sort=-%cpu | head -n 6
ps aux --sort=-%mem | head -n 6
sleep 300 &
pgrep sleep
kill 7114
jobs
```

**Key Results**

| Metric / Task | Observed Result |
|---|---|
| Top CPU Consumer | `gnome-shell` (PID `2755`, `3.5%` CPU, `10.6%` MEM) |
| Top Memory Consumer | `ptyxis` (PID `4896`, `11.2%` MEM, `1.3%` CPU), followed by `gnome-shell` (`10.6%` MEM) |
| Background Job Lifecycle | Started `sleep 300 &` → PID `7114` confirmed via `pgrep sleep` → terminated via `kill 7114` (`[1]+ Terminated`) → `jobs` returned empty |

**Screenshot Evidence**

![CPU/memory process sorting and controlled process termination](../evidence/lab-01/06-process-monitoring.png)

**Technical Observations**

An earlier attempt using bare `ps --sort` failed because a sort field is mandatory:

```text
error: long sort specification must follow --sort
```

Executing `ps aux --sort=-%cpu` and `ps aux --sort=-%mem` confirmed desktop components (`ptyxis` and `gnome-shell`) are the primary memory consumers, while `kill` (`SIGTERM`) cleanly terminated the test background job.

---

### 4.6 System Health Verification

**Objective**

Verify systemd service status, package dependency integrity, recent kernel/system errors, memory headroom, network routing, and root disk space.

**Commands Executed**

```bash
systemctl --failed
journalctl -p err -b -n 6 --no-pager
sudo apt-get check
free -h
ip route
df -h /
```

**Key Results**

| Health Indicator | Observed Result | Assessment |
|---|---|---|
| Failed systemd Units | `0 loaded units listed` | PASS |
| Package Dependency Health | `apt-get check` completed with zero errors | PASS |
| Memory Availability | `3.3 GiB` total, `2.2 GiB` used, `1.1 GiB` available, `0 B` swap | Informational |
| Network Routing | `default via 10.0.2.2 dev enp0s8`, subnet `10.0.2.0/24` | PASS |
| Root Storage | `/dev/sda2`: `24G` total, `6.7G` used, `16G` available (`30%`) | PASS |
| Kernel Error Log | `Internal error: Oops: 0000000096000006 [#1] SMP` at `17:50:58` | WARNING |

```text
Dec 08 17:50:58 Ubuntu kernel: [ffff000000008000] pgd=1800000123a9f403, p4d=1800000123a9f403, pud=1800000123a9e403, pmd=0000000000000000
Dec 08 17:50:58 Ubuntu kernel: Internal error: Oops: 0000000096000006 [#1] SMP
Dec 08 17:50:58 Ubuntu kernel: Code: ffff8000 aa1e03e9 d503201f f9401003 (79400062)
```

**Screenshot Evidence**

![System service health, package check, routing, and kernel Oops log](../evidence/lab-01/07-system-health.png)

**Technical Observations**

All systemd services and APT package dependencies are healthy, and storage and NAT routing remain intact. However, `journalctl -p err -b` recorded an ARM64 kernel `Oops` (`level 2 translation fault` at `17:50:58`). The VM continued operating normally afterward, and there is no evidence of a security incident, but the fault should be monitored across future reboots and kernel updates.

---

## 5. Issues Encountered and Troubleshooting

| Issue | Cause | Resolution / Status |
|---|---|---|
| Permission denied on `du -sh /var/log` | Restricted subdirectories (`private`, `sssd`, `chrony`) | Resolved with `sudo` (`119M` total) and ranked top 5 consumers |
| `head /var/log` and `ps --sort` failed | Invalid syntax (`head` requires files; `--sort` requires a key) | Corrected to `sudo du -sh /var/log/* \| sort -hr` and `ps aux --sort=-%cpu / -%mem` |
| Typo `sudo apt updgrade` | Misspelled subcommand | Corrected to `sudo apt-get upgrade` |
| Live `apt-get upgrade -y` stalled (`154 MB` remaining) | Upstream mirror `in.archive.ubuntu.com` throttled to `~4.2 KB/s` (`8h 57m` ETA) | Completed dry-run simulation (`apt-get upgrade -s`) and reboot check; full upgrade deferred until faster network/mirror access |
| Kernel `Oops` (`0000000096000006`) in `journalctl` | Root cause undetermined (virtualized ARM64 kernel fault at `17:50:58`) | Documented as an ongoing stability watch item |

---

## 6. Final Verification Summary

| Verification Area | Status | Result |
|---|---|---|
| System & Hardware Inventory | PASS | Ubuntu 26.04.1 LTS, Kernel `7.0.0-48-generic`, 4 vCPUs, NTP active |
| Filesystem & Log Size Ranking | PASS | `ext4` root `30%` used; `/var/log` `119M` (`journal` `113M`) |
| Package Inventory & Ownership | PASS | `1502` listed lines; `dpkg -S /usr/bin/curl` → `curl` |
| Package Lifecycle (`htop`, `tree`) | PASS | `htop` verified; `tree` installed, executed, and removed |
| Security Update Simulation & Check | PASS | `apt-get upgrade -s` (`135` upgradable, `8` held/phased); reboot not required |
| Full APT System Upgrade | PARTIAL | Initiated; paused due to `~4.2 KB/s` mirror speed (`154 MB` pending) |
| Process CPU/Memory Sorting | PASS | Top CPU (`gnome-shell`) and memory (`ptyxis`) verified |
| Controlled Process Termination | PASS | `sleep 300 &` (PID `7114`) identified and terminated |
| System Services, Deps & Routing | PASS | `0` failed units, `apt-get check` clean, NAT route intact |
| Kernel Stability | WARNING | Kernel `Oops` recorded at `17:50:58`; monitoring ongoing |

---

## 7. Skills Demonstrated

- Linux system, CPU mitigation, memory, and NTP diagnostics (`hostnamectl`, `lscpu`, `free`, `timedatectl`)
- Filesystem layout and privileged log storage analysis (`lsblk`, `df`, `sudo du -sh ... | sort -hr`)
- Package inventory, dependency inspection, and binary ownership auditing (`apt`, `dpkg -s`, `dpkg -S`)
- Safe upgrade simulation (`apt-get upgrade -s`) and mirror throughput troubleshooting
- Process sorting and signal-based process control (`ps aux --sort`, `pgrep`, `kill`, `jobs`)
- Systemd, journald error log, and package integrity triage (`systemctl --failed`, `journalctl -p err`, `apt-get check`)

---

## 8. Conclusion

All local administration exercises and previously pending verification tasks (`sudo du -sh /var/log/* | sort -hr | head -n 5`, `dpkg -S /usr/bin/curl`, `ps aux --sort=-%cpu/-%mem`, and `apt-get upgrade -s`) were executed, verified, and captured in `evidence/lab-01/`. Full package download completion (`154 MB`) remains deferred due to `~4.2 KB/s` upstream mirror throughput, and the `17:50:58` kernel `Oops` remains logged for ongoing monitoring.

---

## 9. Next Lab

**Lab 02 — User, Group & Access Administration**

Focus areas: creating and auditing users and groups, configuring `sudo` privileges, reviewing `/etc/passwd` and `/etc/shadow` permissions, and enforcing least-privilege file access.
