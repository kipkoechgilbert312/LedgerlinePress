#!/usr/bin/env bash
# Install a weekly Sunday 03:00 backup cron for the current user.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BACKUP_SCRIPT="$ROOT/scripts/backup.sh"
LOG="$ROOT/scripts/backup-cron.log"

chmod +x "$BACKUP_SCRIPT"

# Load .env DATABASE_URL into cron if present
CRON_LINE="0 3 * * 0 cd $ROOT && set -a && [ -f $ROOT/.env ] && . $ROOT/.env; set +a && BACKUP_DIR=/var/backups/ledgerline $BACKUP_SCRIPT >> $LOG 2>&1"

# Remove any previous ledgerline backup cron, then add
( crontab -l 2>/dev/null | grep -v "ledgerline/scripts/backup.sh" || true; echo "$CRON_LINE" ) | crontab -

echo "[cron] Installed weekly backup (Sunday 03:00)."
echo "[cron] Script: $BACKUP_SCRIPT"
echo "[cron] Log:    $LOG"
echo
crontab -l | grep backup || true
echo
echo "Test once now with:  npm run backup"
