#!/usr/bin/env bash
# One-shot PM2 setup so Ledgerline survives crashes and reboots.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v pm2 >/dev/null 2>&1; then
  echo "Installing pm2 globally..."
  sudo npm install -g pm2
fi

if [ ! -d dist ] && [ ! -d .output ]; then
  echo "No build found — running npm run build..."
  npm run build
fi

# Prefer ecosystem file
pm2 delete ledgerline 2>/dev/null || true
pm2 start ecosystem.config.cjs
pm2 save

echo
echo "=== Enable start-on-reboot ==="
echo "PM2 will print a line starting with 'sudo'. Copy and run that line:"
echo
pm2 startup

echo
echo "Then check:  pm2 status"
echo "Logs:        pm2 logs ledgerline"
