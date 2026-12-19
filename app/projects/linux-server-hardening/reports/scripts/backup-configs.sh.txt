#!/usr/bin/env bash
# Reusable configuration backup script with SHA-256 integrity verification (Lab 06)
set -euo pipefail

BACKUP_DIR="/var/backups/secops"
TIMESTAMP="$(date -u '+%Y%m%d-%H%M%S')"
ARCHIVE="${BACKUP_DIR}/secops-configs-${TIMESTAMP}.tar.gz"
CHECKSUM_FILE="${ARCHIVE}.sha256"

mkdir -p "$BACKUP_DIR"
chown root:sysadmin "$BACKUP_DIR"
chmod 0750 "$BACKUP_DIR"

tar -czf "$ARCHIVE" \
    /etc/ssh/sshd_config.d \
    /etc/ufw \
    /etc/sudoers.d \
    /etc/netplan \
    /etc/audit/rules.d \
    /srv/secops 2>/dev/null

chown root:sysadmin "$ARCHIVE"
chmod 0640 "$ARCHIVE"
sha256sum "$ARCHIVE" | tee "$CHECKSUM_FILE"
chmod 0640 "$CHECKSUM_FILE"
echo "Backup completed: $ARCHIVE"
