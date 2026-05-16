#!/usr/bin/env bash
set -euo pipefail
SESSION_DIR="${1:?session dir required}"
PIDFILE="$SESSION_DIR/.server/pid"
[ -f "$PIDFILE" ] && kill "$(cat "$PIDFILE")" 2>/dev/null || true
rm -f "$PIDFILE"
echo '{"type":"server-stopped"}'
