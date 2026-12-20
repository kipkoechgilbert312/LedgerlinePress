#!/usr/bin/env bash
# Backup Ledgerline database + project folder.
# Safe to run manually or from cron (see scripts/install-backup-cron.sh).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/ledgerline}"
KEEP_DAYS="${KEEP_DAYS:-14}"
STAMP="$(date +%Y%m%d-%H%M)"
DB_NAME="${PGDATABASE:-ledgerline}"

mkdir -p "$BACKUP_DIR"

echo "[backup] $(date -Iseconds) starting → $BACKUP_DIR"

# Database dump (local Postgres or any DATABASE_URL with pg_dump)
if command -v pg_dump >/dev/null 2>&1; then
  if [ -n "${DATABASE_URL:-}" ]; then
    # Works with Neon / managed Postgres connection strings
    pg_dump "$DATABASE_URL" --no-owner --no-acl -f "$BACKUP_DIR/db-$STAMP.sql"
  else
    sudo -u postgres pg_dump "$DB_NAME" --no-owner --no-acl -f "$BACKUP_DIR/db-$STAMP.sql" 2>/dev/null \
      || pg_dump -d "$DB_NAME" --no-owner --no-acl -f "$BACKUP_DIR/db-$STAMP.sql"
  fi
  gzip -f "$BACKUP_DIR/db-$STAMP.sql"
  echo "[backup] database → db-$STAMP.sql.gz"
else
  echo "[backup] WARNING: pg_dump not found — skipped database"
fi

# Project code + .env (exclude heavy/rebuildable dirs)
tar -czf "$BACKUP_DIR/code-$STAMP.tar.gz" \
  -C "$(dirname "$ROOT")" \
  --exclude='ledgerline/node_modules' \
  --exclude='ledgerline/dist' \
  --exclude='ledgerline/.output' \
  --exclude='ledgerline/.nitro' \
  --exclude='ledgerline/.vinxi' \
  --exclude='ledgerline/.pglite' \
  --exclude='ledgerline/data' \
  "$(basename "$ROOT")"
echo "[backup] code → code-$STAMP.tar.gz"

# Remove backups older than KEEP_DAYS
find "$BACKUP_DIR" -type f \( -name 'db-*.sql.gz' -o -name 'code-*.tar.gz' \) -mtime +"$KEEP_DAYS" -delete 2>/dev/null || true

echo "[backup] done. Files:"
ls -lh "$BACKUP_DIR" | tail -n 20
echo "[backup] Copy these off the server monthly (scp / FileZilla / Google Drive)."
