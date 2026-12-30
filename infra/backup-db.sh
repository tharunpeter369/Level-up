#!/usr/bin/env bash
# Saves a copy of a database to backups/ (`pnpm db:backup`, needs Docker). Guide: docs/deployment.md
set -euo pipefail
umask 077 # the file holds personal data: only you may read it
cd "$(dirname "$0")/.."

# Asked for, not passed as an argument, so the password never lands in the shell history.
if [[ -z "${BACKUP_DATABASE_URL:-}" ]]; then
  read -rsp "Database URL (hidden while you paste): " BACKUP_DATABASE_URL
  echo
fi
export BACKUP_DATABASE_URL

mkdir -p backups
file="backups/skillforge-$(date +%Y-%m-%d-%H%M%S).dump"
trap 'rm -f "$file.partial"' EXIT # a failed backup must not look like a good one

docker run --rm -e BACKUP_DATABASE_URL pgvector/pgvector:pg18 \
  sh -c 'exec pg_dump --format=custom --no-owner --no-privileges "$BACKUP_DATABASE_URL"' >"$file.partial"
mv "$file.partial" "$file"
echo "Saved $file ($(du -h "$file" | cut -f1 | tr -d ' '))"
