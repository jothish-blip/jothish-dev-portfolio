#!/usr/bin/env bash
# Reusable L1 SOC authentication & web log triage script (Project 10 Lab 04)
set -euo pipefail

AUTH_LOG="${1:-/var/log/auth.log}"
NGINX_LOG="${2:-/var/log/nginx/access.log}"

echo "=== SOC L1 LOG TRIAGE SUMMARY ($(date -u '+%Y-%m-%d %H:%M:%S UTC')) ==="
echo ""
echo "--- Top Offending Source IPs (SSH Invalid/Closed/Failed) ---"
grep -E 'sshd.*(Invalid user|Connection closed by invalid|Connection closed by authenticating|Failed password)' "$AUTH_LOG" \
    | grep -oE '[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+' \
    | sort | uniq -c | sort -nr || true

echo ""
echo "--- Targeted Invalid Usernames (Frequency) ---"
grep -E 'sshd.*Invalid user ' "$AUTH_LOG" \
    | sed -E 's/.*Invalid user ([^ ]+) from .*/\1/' \
    | sort | uniq -c | sort -nr || true

echo ""
echo "--- Accepted SSH Sessions by User & Source IP ---"
grep 'Accepted ' "$AUTH_LOG" \
    | awk '{for(i=1;i<=NF;i++){if($i=="for") u=$(i+1); if($i=="from") ip=$(i+1)}; print u, ip}' \
    | sort | uniq -c | sort -nr || true

echo ""
echo "--- Nginx HTTP Reconnaissance Status & Paths ---"
awk '{print $1, $6, $7, $9}' "$NGINX_LOG" 2>/dev/null | sed 's/"//g' | sort | uniq -c | sort -nr || true
