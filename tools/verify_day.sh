#!/bin/bash
# Runs the SQL of day 1..N, in order, on a fresh schema of the real PostgreSQL in Docker (company-postgres),
# and prints the output of the steps of day N only (earlier days run silently).
# Needs Docker with the compose stack's container (company-postgres) and a Git Bash shell (cygpath).
# Usage: bash tools/verify_day.sh N   (wipes the public schema of company_db first)
set -u
export MSYS_NO_PATHCONV=1
N="$1"
ROOT="$(cd "$(dirname "$0")/.." && pwd)/days"
psql_in() { docker exec -i company-postgres psql -U company_user -d company_db -v ON_ERROR_STOP=1 "$@"; }

docker start company-postgres >/dev/null 2>&1
for i in $(seq 1 30); do docker exec company-postgres pg_isready -U company_user -d company_db >/dev/null 2>&1 && break; sleep 2; done
echo "PostgreSQL: $(psql_in -t -A -c 'SHOW server_version;')"
psql_in -q -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;" >/dev/null

for d in $(seq 1 "$N"); do
  dir=$(ls -d "$ROOT"/day"$(printf '%02d' "$d")"-* 2>/dev/null | head -1)
  [ -z "$dir" ] && { echo "no folder for day $d"; exit 1; }
  # steps in the order listed in day.json
  wdir=$(cygpath -m "$dir")
  for f in $(python -c "import json,sys;print(' '.join(json.load(open(sys.argv[1]+'/day.json',encoding='utf8'))['sql']))" "$wdir"); do
    if [ "$d" = "$N" ]; then echo; echo "########## day $d / $f"; psql_in < "$dir/$f" || { echo "!!! FAILED: $f"; exit 1; }
    else psql_in -q < "$dir/$f" >/dev/null || { echo "!!! FAILED in earlier day: $f"; exit 1; }; fi
  done
done
