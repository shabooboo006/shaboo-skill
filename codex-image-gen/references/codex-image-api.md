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
- Verified working header set (Task 7 live smoke, HTTP 200, no extras needed):
  `Authorization: Bearer <token>`, `Content-Type: application/json`,
  `Accept: text/event-stream`, `chatgpt-account-id: <tokens.account_id>`.
- Image bytes: SSE event `response.output_item.done` whose `data` is
  `{"type":"response.output_item.done","item":{"type":"image_generation_call",
  "result":"<base64>"}}`. A bare `{"type":"image_generation_call",
  "result":...}` event is also handled (legacy/fallback).
- Refine: pass prior PNG as `input_image` data URL + an instruction to change
  only the marked region. This is model-guided, NOT pixel-exact inpainting
  (no mask endpoint on the codex-login path).
- JSON contract: success `{"ok":true,"files":[...]}`; failure
  `{"ok":false,"error":{"reason":"auth|http_error|network_error|no_image_in_response","message":...}}`.
- Common failures: `auth` → run `codex login`; `http_error 401/403` →
  token stale or headers changed (re-run `codex login`, re-verify headers);
  `no_image_in_response` → retry or simplify prompt.
