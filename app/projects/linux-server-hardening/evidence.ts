// Filenames and captions from the seven lab reports, grouped by lab number.
export const evidence = [
  [
    ["01-system-information.png", "Operating system and kernel verification"],
    ["02-cpu-memory.png", "CPU and memory inspection"],
    ["03-storage-layout.png", "Storage and partition layout"],
    ["04-network-configuration.png", "Network configuration and routing"],
    ["05-internet-connectivity.png", "Internet connectivity verification"],
    ["06-package-management.png", "Package management and curl verification"],
    [
      "07-ssh-connectivity-investigation.png",
      "SSH connectivity investigation from Kali Linux to Ubuntu",
    ],
  ],

  [
    [
      "01-system-inventory.png",
      "Linux system inventory and resource inspection",
    ],
    [
      "02-filesystem-investigation.png",
      "Filesystem utilization and log directory size ranking",
    ],
    [
      "03-package-inventory.png",
      "Installed software and curl package ownership verification",
    ],
    [
      "04-package-management.png",
      "Package lifecycle verification and tree removal",
    ],
    ["05-security-updates.png", "APT upgrade simulation and reboot status"],
    [
      "06-process-monitoring.png",
      "CPU/memory process sorting and controlled process termination",
    ],
    [
      "07-system-health.png",
      "System service health, package check, routing, and kernel Oops log",
    ],
  ],

  [
    [
      "01-user-group-creation.png",
      "User, group, and password aging configuration",
    ],
    [
      "02-sudo-privilege-control.png",
      "Least-privilege sudoers policy verification",
    ],
    [
      "03-shared-directory-sgid.png",
      "Shared SGID directory and group inheritance",
    ],
    [
      "04-acl-permissions.png",
      "POSIX ACL read-only delegation and write denial",
    ],
    [
      "05-account-security-audit.png",
      "Account, group, and shadow lock security audit",
    ],
  ],

  [
    [
      "01-intervm-network-setup.png",
      "Shared VirtualBox NAT Network and Kali reachability",
    ],
    [
      "02-openssh-install-status.png",
      "OpenSSH installation, service status, and port 22 listener",
    ],
    [
      "03-ssh-key-auth-kali.png",
      "Ed25519 SSH key generation and authentication from Kali",
    ],
    [
      "04-sshd-hardening.png",
      "OpenSSH hardening configuration and effective sshd -T output",
    ],
    [
      "05-ufw-firewall-rules.png",
      "UFW firewall rules and verbose status on Ubuntu",
    ],
    [
      "06-kali-hardening-test.png",
      "Kali validation of SSH key-only auth and UFW port filtering",
    ],
  ],

  [
    [
      "01-systemd-services.png",
      "Running systemd services and core daemon states",
    ],
    [
      "02-listening-ports-sockets.png",
      "Listening TCP and UDP sockets via ss -tulpn",
    ],
    [
      "03-service-hardening-disable.png",
      "Service disabling and reduced listening socket table",
    ],
    [
      "04-web-service-nginx.png",
      "Nginx installation, UFW rule, and port 80 listener",
    ],
    ["04b-kali-http-test.png", "HTTP 200 OK verification from Kali Linux"],
    [
      "05-dns-network-diagnostics.png",
      "DNS resolver status and neighbor ARP entries",
    ],
  ],

  [
    [
      "01-rsyslog-journald.png",
      "rsyslog, journald disk usage, and SSH auth.log entries",
    ],
    [
      "02-auditd-rules.png",
      "auditd rules loaded and sshd_watch event verified via ausearch",
    ],
    ["03-health-monitoring-script.png", "Execution of system-health-check.sh"],
    [
      "04-log-analysis-script.png",
      "Execution of log-analysis.sh summarizing auth.log and journal errors",
    ],
  ],

  [
    [
      "01-backup-script-execution.png",
      "Backup script execution, SHA-256 generation, and permissions",
    ],
    [
      "02-restore-verification.png",
      "SHA-256 checksum verification and tar restore diff validation",
    ],
    [
      "03-cron-automation.png",
      "Cron daemon status and scheduled maintenance job",
    ],
    [
      "04-final-hardening-verification.png",
      "Final verification of UFW, auditd rules, and listening TCP ports",
    ],
  ],
] as const;
