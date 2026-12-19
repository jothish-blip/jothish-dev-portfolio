# Lab 02 — User, Group & Access Administration

## 1. Overview

| Attribute | Details |
|---|---|
| **Project** | Linux Server Administration & Security Hardening |
| **Lab** | 02 — User, Group & Access Administration |
| **Execution Date** | December 14, 2026 |
| **Virtualization Platform** | Oracle VirtualBox |
| **Host Machine** | MacBook Air M5 (Apple Silicon / ARM64) |
| **Target Server** | `Ubuntu` — Ubuntu 26.04.1 LTS (`Resolute`), `vboxuser` |
| **Lab Status** | Completed |

This lab extends foundational file permissions (covered in Activity 04) into Linux server user, group, and access administration: role-based accounts, password aging policies, least-privilege `sudo` delegation, SGID shared team directories, fine-grained POSIX ACLs, and an account security audit.

---

## 2. Objectives

- Create role-based functional groups (`secops`, `sysadmin`, `auditors`) and user/service accounts (`soc_analyst`, `audit_ro`, `backup_svc`) with password aging constraints.
- Delegate narrowly scoped `sudo` privileges via `/etc/sudoers.d/` and validate syntax with `visudo -c`.
- Configure a shared team directory (`/srv/secops`) using SGID group inheritance and verify access isolation.
- Apply POSIX Access Control Lists (`setfacl` / `getfacl`) to grant read-only access without expanding group membership.
- Audit `/etc/passwd`, `/etc/group`, and `/etc/shadow` status for UID 0 accounts, interactive shells, privilege groups, and locked accounts.

---

## 3. Environment and Prerequisites

| Component | Configuration |
|---|---|
| **Target Machine** | `Ubuntu` — Ubuntu 26.04.1 LTS (`Resolute`), Kernel `7.0.0-48-generic` |
| **Admin Account** | `vboxuser` (`sudo` group) |
| **Tools Used** | `groupadd`, `useradd`, `chage`, `visudo`, `chmod`, `setfacl`, `getfacl`, `getent`, `awk` |

---

## 4. Practical Activities

### 4.1 Role-Based User, Group & Password Aging Configuration

**Objective**

Provision functional groups, interactive operational accounts, and a non-login service account, and enforce password aging on `soc_analyst`.

**Commands Executed**

```bash
sudo groupadd -f secops
sudo groupadd -f sysadmin
sudo groupadd -f auditors
sudo useradd -m -s /bin/bash -G secops,adm soc_analyst
sudo useradd -m -s /bin/bash -G auditors audit_ro
sudo useradd -r -s /usr/sbin/nologin -g sysadmin backup_svc
sudo chage -M 90 -m 7 -W 14 soc_analyst
id soc_analyst && id audit_ro && id backup_svc
sudo chage -l soc_analyst
```

**Key Results**

| Account | UID / GID | Groups / Shell | Password Policy |
|---|---|---|---|
| `soc_analyst` | `uid=1001` / `gid=1004` | `soc_analyst`, `adm`, `secops` (`/bin/bash`) | Min `7` days, Max `90` days, Warn `14` days (expires Mar 14, 2027) |
| `audit_ro` | `uid=1002` / `gid=1005` | `audit_ro`, `auditors` (`/bin/bash`) | Locked until explicitly provisioned |
| `backup_svc` | `uid=997` / `gid=1002` | `sysadmin` (`/usr/sbin/nologin`) | System account, non-interactive shell, locked |

**Screenshot Evidence**

![User, group, and password aging configuration](../evidence/lab-02/01-user-group-creation.png)

**Technical Observations**

Separating `soc_analyst` (added to `adm` for log reading and `secops` for workspace access), `audit_ro` (isolated to `auditors`), and `backup_svc` (`-r` system account with `/usr/sbin/nologin`) enforces separation of duties and prevents service accounts from obtaining interactive shell sessions.

---

### 4.2 Least-Privilege Sudo Delegation

**Objective**

Grant `soc_analyst` read-only service and journal inspection privileges via `/etc/sudoers.d/soc-analyst` without adding the user to the full `sudo` group.

**Commands Executed**

```bash
printf "soc_analyst ALL=(root) NOPASSWD: /usr/bin/systemctl status *, /usr/bin/journalctl -n *\n" | sudo tee /etc/sudoers.d/soc-analyst
sudo chmod 0440 /etc/sudoers.d/soc-analyst
sudo visudo -c
sudo -l -U soc_analyst
sudo -l -U audit_ro
```

**Key Results**

```text
/etc/sudoers: parsed OK
User soc_analyst may run the following commands on Ubuntu:
    (root) NOPASSWD: /usr/bin/systemctl status *, /usr/bin/journalctl -n *
User audit_ro is not allowed to run sudo on Ubuntu.
```

**Screenshot Evidence**

![Least-privilege sudoers policy verification](../evidence/lab-02/02-sudo-privilege-control.png)

**Technical Observations**

Validating `/etc/sudoers.d/soc-analyst` (`0440`) with `visudo -c` prevents syntax errors that could lock out administrative `sudo` access. `sudo -l -U` confirms `soc_analyst` can inspect systemd unit status and journal tails while `audit_ro` has zero `sudo` privileges.

---

### 4.3 Shared Team Directory and SGID Inheritance

**Objective**

Create `/srv/secops` with SGID group inheritance so files created by `secops` members automatically inherit the `secops` group while denying access to others.

**Commands Executed**

```bash
sudo mkdir -p /srv/secops
sudo chown root:secops /srv/secops
sudo chmod 2770 /srv/secops
sudo -u soc_analyst bash -c "echo Baseline Audit Policy > /srv/secops/policy.txt"
ls -ld /srv/secops
sudo ls -l /srv/secops
sudo -u audit_ro ls /srv/secops
```

**Key Results**

| Path | Permissions & Ownership | Behavior Verified |
|---|---|---|
| `/srv/secops` | `drwxrws---` (`root:secops`) | SGID (`s`) active on group execute bit; non-members (`vboxuser`, `audit_ro`) denied |
| `/srv/secops/policy.txt` | `-rw-r--r--` (`soc_analyst:secops`) | Group `secops` inherited automatically from parent directory |

**Screenshot Evidence**

![Shared SGID directory and group inheritance](../evidence/lab-02/03-shared-directory-sgid.png)

**Technical Observations**

Without SGID (`2770`), `policy.txt` created by `soc_analyst` would default to `soc_analyst`'s primary group (`soc_analyst`), blocking collaboration with other `secops` analysts. Testing as `audit_ro` returned `Permission denied`, confirming directory isolation before ACL delegation.

---

### 4.4 POSIX Access Control Lists (ACLs)

**Objective**

Grant `audit_ro` read-only access to `/srv/secops/policy.txt` using POSIX ACLs without adding `audit_ro` to the `secops` group.

**Commands Executed**

```bash
sudo setfacl -m u:audit_ro:rx /srv/secops
sudo setfacl -m u:audit_ro:r /srv/secops/policy.txt
sudo getfacl -p /srv/secops/policy.txt
sudo -u audit_ro cat /srv/secops/policy.txt
sudo -u audit_ro touch /srv/secops/fail.txt
```

**Key Results**

| Verification | Observed Output |
|---|---|
| `getfacl -p /srv/secops/policy.txt` | Named user entry `user:audit_ro:r--` applied alongside `group::r--`, `mask::r--` |
| Read Test (`audit_ro`) | `cat` succeeded (`Baseline Audit Policy`) |
| Write Test (`audit_ro`) | `touch: cannot touch '/srv/secops/fail.txt': Permission denied` |

**Screenshot Evidence**

![POSIX ACL read-only delegation and write denial](../evidence/lab-02/04-acl-permissions.png)

**Technical Observations**

ACLs allow cross-team read-only auditing (`r-x` directory traversal + `r--` file read) without granting `secops` group membership or write privileges. Standard `chmod` cannot express per-user exceptions cleanly without modifying global `other` permissions.

---

### 4.5 Account and Privilege Security Audit

**Objective**

Audit `/etc/passwd`, `/etc/group`, and `/etc/shadow` status to verify there are no unauthorized UID `0` accounts, unexpected interactive shells, or unapproved `sudo` members.

**Commands Executed**

```bash
awk -F: '$3==0{print "UID0:",$1}' /etc/passwd
grep -vE "nologin|false|sync" /etc/passwd | cut -d: -f1,7
getent group sudo adm secops auditors
sudo awk -F: '$2~/^!/||$2==""{print $1,"LOCKED"}' /etc/shadow | tail -n 5
```

**Key Results**

| Audit Check | Observed Result | Assessment |
|---|---|---|
| UID `0` Accounts | Only `root` | PASS |
| Interactive Shells (`/bin/bash`) | `root`, `vboxuser`, `soc_analyst`, `audit_ro` | PASS |
| Privileged Group `sudo` | Only `vboxuser` | PASS |
| Diagnostic Log Group `adm` | `syslog`, `vboxuser`, `soc_analyst` | PASS |
| Locked Accounts (tail sample) | `rtkit`, `colord`, `gdm`, `audit_ro`, `backup_svc` (`LOCKED`) | PASS |

**Screenshot Evidence**

![Account, group, and shadow lock security audit](../evidence/lab-02/05-account-security-audit.png)

**Technical Observations**

The audit confirms `root` is the sole UID `0` account, `vboxuser` is the sole `sudo` group member, `backup_svc` uses `/usr/sbin/nologin` and a locked password entry, and `audit_ro` remains password-locked for local/SSH sign-in while still usable via controlled administrative delegation.

---

## 5. Issues Encountered and Troubleshooting

| Issue | Cause | Resolution / Status |
|---|---|---|
| Unprivileged `ls -l /srv/secops` returned `Permission denied` for `vboxuser` | Directory mode `2770` (`root:secops`) intentionally restricts access to `root` and `secops` | Verified directory contents with `sudo ls -l`, confirming least-privilege isolation |

---

## 6. Final Verification Summary

| Verification Area | Status | Result |
|---|---|---|
| User, Group & Aging Policy | PASS | `secops`, `sysadmin`, `auditors`, `soc_analyst`, `audit_ro`, `backup_svc` configured |
| Sudoers Policy & Validation | PASS | `/etc/sudoers.d/soc-analyst` (`0440`) parsed OK via `visudo -c` |
| SGID Shared Directory | PASS | `/srv/secops` (`2770`) enforces `secops` group inheritance |
| POSIX ACL Delegation | PASS | `audit_ro` granted read-only access; write attempts denied |
| Account Security Audit | PASS | Single UID `0` (`root`), expected interactive shells and group memberships |

---

## 7. Skills Demonstrated

- Role-based Linux user, system account, and group administration (`useradd`, `groupadd`, `chage`)
- Scoped `sudoers.d` privilege delegation and validation (`visudo -c`, `sudo -l`)
- SGID shared directory configuration and permission testing (`chmod 2770`)
- Fine-grained POSIX ACL management (`setfacl`, `getfacl`)
- Account, interactive shell, and shadow-lock auditing (`awk`, `getent`, `grep`)

---

## 8. Conclusion

Role-based access control is now active on the Ubuntu target server with minimal `sudo` exposure, SGID-protected collaboration under `/srv/secops`, POSIX ACL read-only auditing, and verified account hygiene.

---

## 9. Next Lab

**Lab 03 — SSH Security & Firewall Configuration**

Focus areas: configuring inter-VM VirtualBox networking between **Kali Linux** and **Ubuntu**, installing and hardening OpenSSH (`sshd_config`), deploying key-based authentication, and enforcing UFW firewall rules.
