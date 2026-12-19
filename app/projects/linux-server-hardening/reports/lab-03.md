# Lab 03 — SSH Security & Firewall Configuration

## 1. Overview

| Attribute | Details |
|---|---|
| **Project** | Linux Server Administration & Security Hardening |
| **Lab** | 03 — SSH Security & Firewall Configuration |
| **Execution Date** | December 14, 2026 |
| **Virtualization Platform** | Oracle VirtualBox (`labnet` NAT Network `10.10.10.0/24`) |
| **Target Server** | `Ubuntu` (`enp0s8`: `10.10.10.10/24`, GW `10.10.10.1`) |
| **Remote SSH Client** | `Kali` (`eth0`: `10.10.10.4/24`) |
| **Lab Status** | Completed |

This lab resolves the inter-VM networking gap identified in Lab 00, deploys and hardens OpenSSH on Ubuntu, configures Ed25519 key-based authentication from Kali Linux, and enforces a host-based UFW firewall policy.

---

## 2. Objectives

- Configure a shared VirtualBox NAT Network (`labnet`) so **Kali Linux** and **Ubuntu** receive distinct reachable IPv4 addresses while preserving internet connectivity.
- Install and enable `openssh-server` on Ubuntu and verify TCP port `22` listening state.
- Deploy Ed25519 SSH key-based authentication from Kali Linux to `vboxuser@10.10.10.10`.
- Harden `sshd` configuration (`/etc/ssh/sshd_config.d/99-hardening.conf`) and validate effective runtime settings.
- Configure UFW (`default deny incoming`, subnet-restricted SSH) and verify enforcement from Kali Linux.

---

## 3. Environment and Prerequisites

| Layer | Component | Configuration |
|---|---|---|
| **VirtualBox Network** | `labnet` (NAT Network) | `10.10.10.0/24`, Gateway `10.10.10.1`, DHCP enabled |
| **Target Server** | `Ubuntu` | `10.10.10.10/24` (`enp0s8`, static), Ubuntu 26.04.1 LTS |
| **Remote SSH Client** | `Kali` | `10.10.10.4/24` (`eth0`, DHCP), user `jothish` |

---

## 4. Practical Activities

### 4.1 Inter-VM VirtualBox Network Configuration

**Objective**

Move both VMs from isolated NAT adapters onto a shared VirtualBox NAT Network (`labnet`), assign a static server IP (`10.10.10.10/24`) on Ubuntu, and confirm ICMP reachability to Kali (`10.10.10.4`).

**Commands Executed**

On **Mac Host**:

```bash
VBoxManage natnetwork add --netname labnet --network "10.10.10.0/24" --enable --dhcp on
VBoxManage natnetwork start --netname labnet
```

On **Ubuntu**:

```bash
sudo nmcli con mod netplan-enp0s8 ipv4.method manual ipv4.addresses 10.10.10.10/24 ipv4.gateway 10.10.10.1 ipv4.dns "8.8.8.8 1.1.1.1" ipv6.method ignore
sudo nmcli con up netplan-enp0s8
ip -br addr && ip route
ping -c 3 10.10.10.4
```

**Key Results**

| Check | Observed Result |
|---|---|
| `Ubuntu` (`enp0s8`) | `10.10.10.10/24` (`UP`), default gateway `10.10.10.1` |
| `Kali` (`eth0`) | `10.10.10.4/24` (`UP`) |
| ICMP (`10.10.10.10` → `10.10.10.4`) | 3 transmitted, 3 received, 0% packet loss (`avg 0.957 ms`) |

**Screenshot Evidence**

![Shared VirtualBox NAT Network and Kali reachability](../evidence/lab-03/01-intervm-network-setup.png)

**Technical Observations**

Switching from separate NAT adapters to `labnet` eliminated the Lab 00 `10.0.2.15` address overlap. Configuring a static IP (`10.10.10.10/24`) on Ubuntu ensures predictable addressing for SSH, UFW, and SOC log correlation.

---

### 4.2 OpenSSH Server Installation and Socket Verification

**Objective**

Install `openssh-server` on Ubuntu, enable `ssh.service`, and verify the daemon is actively listening on TCP port `22`.

**Commands Executed**

```bash
sudo apt-get update
sudo apt-get install -y openssh-server
sudo systemctl enable --now ssh
systemctl status ssh --no-pager
ss -tulpn | grep :22
```

**Key Results**

| Attribute | Observed Value |
|---|---|
| Package Installed | `openssh-server` (`1:10.2p1-2ubuntu3.8` `arm64`) |
| Service State | `active (running)` (`enabled; preset: enabled`, `Main PID: 6842`) |
| Listening Sockets | `0.0.0.0:22` and `[::]:22` (`LISTEN`) |

**Screenshot Evidence**

![OpenSSH installation, service status, and port 22 listener](../evidence/lab-03/02-openssh-install-status.png)

**Technical Observations**

Ubuntu 26.04 initially configures `ssh` with systemd socket activation (`ssh.socket`), causing `systemctl is-active ssh` to report `inactive` until first connection or explicit `systemctl enable --now ssh`. Enabling the service ensures `sshd` runs continuously and passes `sshd -t` preflight checks.

---

### 4.3 Ed25519 Key-Based SSH Authentication from Kali Linux

**Objective**

Generate an Ed25519 SSH key pair on Kali Linux, install the public key on Ubuntu (`vboxuser`), and verify passwordless login.

**Commands Executed**

On **Kali Linux**:

```bash
ssh-keygen -t ed25519 -N "" -f ~/.ssh/id_ed25519
ssh-copy-id -i ~/.ssh/id_ed25519.pub vboxuser@10.10.10.10
ssh -i ~/.ssh/id_ed25519 vboxuser@10.10.10.10 "hostname && whoami && ip -br addr"
```

**Key Results**

| Verification | Observed Result |
|---|---|
| Key Fingerprint | `SHA256:QDDk6DRWeCHf0M83aNDQsrgVcDqMmJ9VT7A7/Ga2djY` (`jothish@kali`) |
| `ssh-copy-id` | `Number of key(s) added: 1` |
| Remote Command Test | Returned `Ubuntu`, `vboxuser`, `enp0s8 UP 10.10.10.10/24` without password prompt |

**Screenshot Evidence**

![Ed25519 SSH key generation and authentication from Kali](../evidence/lab-03/03-ssh-key-auth-kali.png)

**Technical Observations**

Ed25519 keys offer strong cryptographic security with compact key sizes and fast verification. Deploying keys before disabling password authentication prevents administrative lockout.

---

### 4.4 OpenSSH Daemon (`sshd`) Security Hardening

**Objective**

Apply least-privilege SSH daemon settings via `/etc/ssh/sshd_config.d/99-hardening.conf`, validate syntax, restart `ssh`, and verify effective settings.

**Commands Executed**

```bash
printf "PermitRootLogin no\nPasswordAuthentication no\nPubkeyAuthentication yes\nMaxAuthTries 3\nAllowUsers vboxuser soc_analyst\nX11Forwarding no\nClientAliveInterval 300\nClientAliveCountMax 2\n" | sudo tee /etc/ssh/sshd_config.d/99-hardening.conf
sudo sshd -t
sudo systemctl restart ssh
sudo sshd -T | grep -E "^(permitrootlogin|passwordauthentication|pubkeyauthentication|maxauthtries|allowusers|x11forwarding) "
```

**Key Results**

```text
maxauthtries 3
permitrootlogin no
pubkeyauthentication yes
passwordauthentication no
x11forwarding no
allowusers vboxuser
allowusers soc_analyst
```

**Screenshot Evidence**

![OpenSSH hardening configuration and effective sshd -T output](../evidence/lab-03/04-sshd-hardening.png)

**Technical Observations**

Using a drop-in file under `/etc/ssh/sshd_config.d/` avoids modifying vendor defaults while overriding authentication rules cleanly. Disabling root login (`PermitRootLogin no`) and password logins (`PasswordAuthentication no`), capping attempts (`MaxAuthTries 3`), and restricting `AllowUsers` to `vboxuser` and `soc_analyst` eliminates brute-force password exposure.

---

### 4.5 UFW Firewall Configuration and Kali Verification

**Objective**

Enable UFW with a default-deny ingress policy allowing SSH exclusively from `10.10.10.0/24`, and test both SSH hardening and port filtering from Kali Linux.

**Commands Executed**

On **Ubuntu**:

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from 10.10.10.0/24 to any port 22 proto tcp
sudo ufw enable
sudo ufw status verbose
```

On **Kali Linux**:

```bash
ssh -o PubkeyAuthentication=no vboxuser@10.10.10.10
ssh -i ~/.ssh/id_ed25519 vboxuser@10.10.10.10 "echo KEY_AUTH_OK"
nc -zv -w 2 10.10.10.10 23
```

**Key Results**

| Test | Observed Result | Assessment |
|---|---|---|
| UFW Policy | `Status: active`, `deny (incoming)`, `allow (outgoing)`, `22/tcp ALLOW IN 10.10.10.0/24` | PASS |
| Password-Only SSH (`Kali` → `Ubuntu`) | `vboxuser@10.10.10.10: Permission denied (publickey).` | PASS |
| Ed25519 Key SSH (`Kali` → `Ubuntu`) | `KEY_AUTH_OK` | PASS |
| Unallowed Port Probe (`23/tcp`) | `(UNKNOWN) [10.10.10.10] 23 (telnet) : Connection timed out` | PASS |

**Screenshot Evidence**

![UFW firewall rules and verbose status on Ubuntu](../evidence/lab-03/05-ufw-firewall-rules.png)

![Kali validation of SSH key-only auth and UFW port filtering](../evidence/lab-03/06-kali-hardening-test.png)

**Technical Observations**

The Kali test confirms defense in depth: UFW silently drops unauthorized inbound ports (`Connection timed out` on port `23`), permits port `22/tcp` only from the lab subnet `10.10.10.0/24`, and `sshd` rejects password-only authentication (`Permission denied (publickey)`).

---

## 5. Issues Encountered and Troubleshooting

| Issue | Cause | Resolution / Status |
|---|---|---|
| Ubuntu `enp0s8` initially lacked an IPv4 address after live NIC switch to `labnet` | `netplan` config had `dhcp6: true` on an IPv4-only NAT Network and didn't rebind live | Configured static server IP `10.10.10.10/24` with `nmcli` and disabled IPv6 DHCP wait |
| `systemctl is-active ssh` reported `inactive` immediately after install | Ubuntu 26.04 uses socket activation (`ssh.socket`) by default | Executed `sudo systemctl enable --now ssh` and verified `active (running)` |

---

## 6. Final Verification Summary

| Verification Area | Status | Result |
|---|---|---|
| Shared VirtualBox Network (`labnet`) | PASS | `Ubuntu` (`10.10.10.10`) ↔ `Kali` (`10.10.10.4`) reachable |
| OpenSSH Service & Listener | PASS | `ssh.service` active and listening on TCP `22` |
| Ed25519 Key Authentication | PASS | Passwordless login verified from Kali |
| `sshd` Hardening | PASS | Root/password auth disabled, `MaxAuthTries 3`, `AllowUsers` enforced |
| UFW Firewall Policy | PASS | Default deny incoming; `22/tcp` scoped to `10.10.10.0/24`; port `23` blocked |

---

## 7. Skills Demonstrated

- VirtualBox NAT Network topology design and static Linux IP configuration (`nmcli`)
- OpenSSH deployment, systemd socket vs. service behavior, and `sshd -T` verification
- Ed25519 SSH key provisioning and hardened `sshd_config.d` drop-in policies
- UFW host firewall configuration and client-side verification from Kali Linux

---

## 8. Conclusion

Inter-VM connectivity between Kali Linux and Ubuntu is fully operational over `labnet`, OpenSSH is hardened to key-only authentication for authorized users, and UFW enforces default-deny ingress filtering.

---

## 9. Next Lab

**Lab 04 — Services & Network Administration**

Focus areas: managing `systemd` services, inspecting listening sockets and DNS resolution, deploying and securing a local web service (`nginx`), and validating UFW service rules from Kali Linux.
