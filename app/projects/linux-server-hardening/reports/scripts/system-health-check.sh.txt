#!/usr/bin/env bash
# Reusable server health check script for Project 09 (Lab 05/06)
set -euo pipefail

echo "=== SYSTEM HEALTH CHECK ($(date -u '+%Y-%m-%d %H:%M:%S UTC')) ==="
echo "Host: $(hostname) | Kernel: $(uname -r)"
echo "Uptime: $(uptime -p) | Load: $(cut -d' ' -f1-3 /proc/loadavg)"
echo ""
echo "--- Memory ---"
free -h
echo ""
echo "--- Root Disk Usage ---"
df -h /
echo ""
echo "--- Failed Systemd Units ---"
systemctl --failed --no-pager
echo ""
echo "--- Core Service States ---"
for svc in ssh nginx ufw rsyslog cron auditd; do
    printf "%-10s: %s\n" "$svc" "$(systemctl is-active "$svc" 2>/dev/null || echo 'inactive')"
done
echo ""
echo "--- Listening TCP Ports ---"
ss -tlnH | awk '{print $4}'
