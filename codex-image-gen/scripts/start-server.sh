#!/usr/bin/env bash
# Usage: start-server.sh <session-dir>   (prints JSON line with url)
set -euo pipefail
SESSION_DIR="${1:?session dir required}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
mkdir -p "$SESSION_DIR/.server" "$SESSION_DIR/images"
PIDFILE="$SESSION_DIR/.server/pid"
if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
  cat "$SESSION_DIR/.server/server-info"; exit 0
fi
CIG_DIR="$SESSION_DIR" CIG_OWNER_PID="$PPID" \
  nohup node "$SCRIPT_DIR/server.cjs" >"$SESSION_DIR/.server/log" 2>&1 &
echo $! > "$PIDFILE"
for _ in $(seq 1 50); do
  [ -f "$SESSION_DIR/.server/server-info" ] && { cat "$SESSION_DIR/.server/server-info"; exit 0; }
  sleep 0.1
done
echo '{"type":"error","message":"server failed to start; see .server/log"}' >&2
exit 1
