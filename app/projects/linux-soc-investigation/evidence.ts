export const evidence = [
  [
    [
      "01-evidence-workspace-collection.png",
      "Volatile evidence acquisition and SHA-256 manifest",
    ],
    [
      "02-log-preservation.png",
      "Preserved read-only log copies and SHA-256 checksums",
    ],
  ],
  [
    [
      "01-kali-ssh-probe-simulation.png",
      "Controlled SSH, port probe, and HTTP reconnaissance from Kali",
    ],
    [
      "02-ubuntu-live-telemetry.png",
      "Ubuntu auth.log, nginx, and UFW BLOCK telemetry",
    ],
  ],
  [
    [
      "01-auth-log-ssh-triage.png",
      "SSH authentication events in /var/log/auth.log",
    ],
    [
      "02-login-history-sudo-audit.png",
      "Login history check and sudo command audit trail",
    ],
  ],
  [
    [
      "01-ip-user-extraction-pipeline.png",
      "CLI text-processing pipelines extracting IPs, users, and HTTP 404s",
    ],
    [
      "02-soc-triage-script.png",
      "Clean output of soc-log-triage.sh after false-positive refinement",
    ],
  ],
  [
    [
      "01-suspicious-process-socket-triage.png",
      "Socket triage, /proc binary verification, and UFW drop logs",
    ],
    [
      "02-auditd-integrity-containment.png",
      "auditd integrity verification and post-containment ss -tlnp",
    ],
  ],
  [
    [
      "01-cross-source-correlation.png",
      "Cross-source SOC triage correlation output and SHA-256 verification",
    ],
  ],
] as const;
