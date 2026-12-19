#!/usr/bin/env bash
# Reusable authentication & system error log summary script for Project 09 (Lab 05)
set -euo pipefail

AUTH_LOG="${1:-/var/log/auth.log}"

echo "=== LOG ANALYSIS SUMMARY ($(date -u '+%Y-%m-%d %H:%M:%S UTC')) ==="
echo "Target Log: $AUTH_LOG"
echo "Accepted SSH Logins : $(grep -c 'Accepted ' "$AUTH_LOG" 2>/dev/null || echo 0)"
echo "Failed SSH Attempts : $(grep -cE 'Failed password|Invalid user|Connection closed by authenticating' "$AUTH_LOG" 2>/dev/null || echo 0)"
echo "Sudo Invocations    : $(grep -c 'sudo:' "$AUTH_LOG" 2>/dev/null || echo 0)"
echo ""
echo "--- Recent SSH Authentication Events (Last 5) ---"
grep -E 'sshd.*(Accepted|Failed|Invalid|Connection closed by authenticating)' "$AUTH_LOG" 2>/dev/null | tail -n 5 || true
echo ""
echo "--- Journal Errors (Current Boot, Last 5) ---"
journalctl -p err -b -n 5 --no-pager 2>/dev/null || true
