#!/usr/bin/env bash
# Dump the Postgres database with pg_dump.
# Set DATABASE_URL in the environment before running this script.
# The script never prints that value.
set -euo pipefail

if [ -z "${DATABASE_URL:-}" ]; then
  echo "DATABASE_URL is not set." >&2
  exit 1
fi

output="${1:-peedeeif-backup.dump}"
pg_dump --dbname="$DATABASE_URL" --format=custom --file="$output"
echo "Wrote $output"
