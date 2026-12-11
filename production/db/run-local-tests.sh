#!/usr/bin/env bash
# Runs migrations + tests on a THROWAWAY local PostgreSQL in /tmp. Never point this at a real database.
set -euo pipefail
D=$(mktemp -d /tmp/crdb.XXXX); PORT=${PORT:-54329}
initdb -D "$D" -U postgres >/dev/null
pg_ctl -D "$D" -o "-p $PORT -k $D" -l "$D/log" start >/dev/null
trap 'pg_ctl -D "$D" stop >/dev/null; rm -rf "$D"' EXIT
cd "$(dirname "$0")"
for f in migrations/*.sql tests/*.sql; do psql -q -h "$D" -p "$PORT" -U postgres -v ON_ERROR_STOP=1 -f "$f" postgres; done
