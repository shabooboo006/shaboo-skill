#!/usr/bin/env bash
# Usage: start-server.sh <session-dir>   (prints ONE JSON line with url)
# Self-daemonizes the gallery server. Idempotent: reuses a server ONLY if it
# is actually serving this session (an HTTP probe — a live-but-unrelated or
# half-dead process is NOT reused). The server frees the port by itself once
# the browser tab closes (no owner-PID; see server.cjs lifecycle).
set -euo pipefail
SESSION_DIR="${1:?session dir required}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
mkdir -p "$SESSION_DIR/.server" "$SESSION_DIR/images"
STATE="$SESSION_DIR/.server"
PIDFILE="$STATE/pid"
INFO="$STATE/server-info"

# Reuse only a server that actually answers for THIS session.
if [ -f "$INFO" ] && python3 - "$INFO" <<'PY'
import json, sys, urllib.request
try:
    info = json.load(open(sys.argv[1]))
    with urllib.request.urlopen(info["url"], timeout=2) as r:
        sys.exit(0 if r.status == 200 else 1)
except Exception:
    sys.exit(1)
PY
then
  cat "$INFO"; exit 0
fi

# Stale / dead / never-started: clean and start fresh.
if [ -f "$PIDFILE" ]; then kill "$(cat "$PIDFILE")" 2>/dev/null || true; fi
rm -f "$INFO" "$PIDFILE"
CIG_DIR="$SESSION_DIR" \
  nohup node "$SCRIPT_DIR/server.cjs" >"$STATE/log" 2>&1 &
echo $! > "$PIDFILE"
for _ in $(seq 1 50); do
  [ -f "$INFO" ] && { cat "$INFO"; exit 0; }
  sleep 0.1
done
echo '{"type":"error","message":"server failed to start; see .server/log"}' >&2
exit 1
