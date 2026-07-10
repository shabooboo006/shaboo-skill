# codex-image-gen backend reference

`scripts/codex_image.py` reuses the local codex login — no OpenAI API key.

- Auth order: `OPENAI_API_KEY` env → `OPENAI_API_KEY` in `~/.codex/auth.json`
  → `tokens.access_token` (auto OAuth-refresh via
  `https://auth.openai.com/oauth/token`, grant `refresh_token`,
  client `app_EMoamEEZ73f0CkXaXp7hrann`; override with `CODEX_CLIENT_ID`).
- Endpoint: `POST https://chatgpt.com/backend-api/codex/responses`
  (`Accept: text/event-stream`). Override base with `OPENAI_BASE_URL`.
- Payload: `tools:[{"type":"image_generation","size","quality"}]`,
  `model` default `gpt-5.5`, `stream:true`, `store:false`.
- The image model behind the `image_generation` tool is codex's default
  (gpt-image-2) — do not pin it; the driver `model` above is not the
  image model.
- Verified working header set (Task 7 live smoke, HTTP 200, no extras needed):
  `Authorization: Bearer <token>`, `Content-Type: application/json`,
  `Accept: text/event-stream`, `chatgpt-account-id: <tokens.account_id>`.
- Image bytes: SSE event `response.output_item.done` whose `data` is
  `{"type":"response.output_item.done","item":{"type":"image_generation_call",
  "result":"<base64>"}}`. A bare `{"type":"image_generation_call",
  "result":...}` event is also handled (legacy/fallback).
- Ref-image (first generation or refine): pass the PNG as `input_image` data
  URL + an instruction. The model REDRAWS the reference — geometry drifts and
  colors land close-not-exact (observed: an approved mark's tusk lengthened;
  #002FA7 only approximate). Direction, not pixels; no mask endpoint on the
  codex-login path. Pixel-exact finals: derive programmatically from the
  approved master.
- Retries: transient failures (network errors incl. mid-stream TLS resets,
  HTTP 5xx, empty stream) are retried with backoff — default 2 extra
  attempts, tune with `--retries N` / `CIG_RETRIES`. 4xx is not retried.
  chatgpt.com TLS EOF drops are routine; a surfaced `network_error` already
  survived retries.
- JSON contract: success `{"ok":true,"files":[...],"attempts":N}`; failure
  `{"ok":false,"error":{"reason":"auth|http_error|network_error|no_image_in_response","message":...,"attempts":N}}`.
- Common failures: `auth` → run `codex login`; `http_error 401/403` →
  token stale or headers changed (re-run `codex login`, re-verify headers);
  `no_image_in_response` → retry or simplify prompt.

## Gallery server lifecycle (start-server.sh / server.cjs)

- Tab-anchored: stays up while a browser tab holds the WebSocket; exits
  ~90s after the last tab closes, or ~30min if never opened — it never
  squats a port forever. Windows tunable via `CIG_GRACE_MS`, `CIG_NOOPEN_MS`.
- `start-server.sh` is idempotent: reuses a server only if it still answers
  for this session (HTTP probe); otherwise cleans up and starts fresh with a
  NEW url. An expired idle gallery is normal — re-run and hand over the new
  url; `stop-server.sh` only forces it down early.
