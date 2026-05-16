# Live End-to-End Smoke Test Results

**Date:** 2026-05-16  
**Script:** `scripts/codex_image.py`  
**Endpoint:** `https://chatgpt.com/backend-api/codex/responses`  
**Auth:** OAuth via `~/.codex/auth.json` (ChatGPT Codex login)

---

## Step 1: Dry-Run Sanity

```
python3 scripts/codex_image.py --prompt "a tiny test square, flat color" --dry-run
```

**Output:**
```json
{"ok": true, "dry_run": true, "payload": {"model": "gpt-5.5", "instructions": "Generate the requested image using the image_generation tool.", "input": [{"role": "user", "content": [{"type": "input_text", "text": "a tiny test square, flat color"}]}], "tools": [{"type": "image_generation", "size": "1024x1024", "quality": "medium"}], "store": false, "stream": true}}
```

Result: PASS — `ok: true`, `dry_run: true`, payload contains `image_generation` tool.

---

## Step 2: Real Generation

```
python3 scripts/codex_image.py --prompt "a flat minimalist blue circle on white, no text" \
  --out-dir /tmp/cig-smoke --name smoke
```

**Output:**
```json
{"ok": true, "files": ["/tmp/cig-smoke/smoke-001.png"]}
```

**`file` command output:**
```
/tmp/cig-smoke/smoke-001.png: PNG image data, 1024 x 1024, 8-bit/color RGB, non-interlaced
```

**Dimensions:** 1024x1024  
**File size:** 784136 bytes

---

## Step 4: Refinement (ref-image + instruction)

```
python3 scripts/codex_image.py \
  --prompt "a flat minimalist blue circle on white, no text" \
  --ref-image /tmp/cig-smoke/smoke-001.png \
  --instruction "make the circle green instead of blue" \
  --out-dir /tmp/cig-smoke --name smoke-v2
```

**Output:**
```json
{"ok": true, "files": ["/tmp/cig-smoke/smoke-v2-001.png"]}
```

**`file` command output:**
```
/tmp/cig-smoke/smoke-v2-001.png: PNG image data, 1024 x 1024, 8-bit/color RGB, non-interlaced
```

**Dimensions:** 1024x1024  
**File size:** 794631 bytes

---

## Verified Working Header Set

No extra headers were required beyond the base set already in the script:

```python
headers = {
    "Authorization": "Bearer <oauth_token>",
    "Content-Type": "application/json",
    "Accept": "text/event-stream",
    "chatgpt-account-id": "<account_id>",  # only when oauth kind
}
```

Candidates `OpenAI-Beta`, `originator`, `User-Agent`, `version` were NOT needed — the endpoint returned HTTP 200 with the base headers on the first attempt.

---

## Bug Found and Fixed: `extract_images` SSE Event Format Mismatch

The initial run (before fix) returned exit code 3: `no image_generation_call in stream`.

**Root cause:** `extract_images` looked for SSE data with `"type": "image_generation_call"` but the actual Responses API streams:

```
event: response.output_item.done
data: {"type":"response.output_item.done","item":{"type":"image_generation_call","result":"<b64>","status":"generating",...}}
```

The base64 PNG lives in `ev["item"]["result"]`, not `ev["result"]`.

**Fix applied to `scripts/codex_image.py`:** Updated `extract_images` to handle:
1. `response.output_item.done` events where `item.type == "image_generation_call"` → read `item.result` (primary path)
2. Bare `image_generation_call` events → read `ev.result` (legacy fallback, preserves unit test compatibility)

All 15 existing unit tests continue to pass.

---

## Quirks / Notes

- The SSE stream also emits `response.image_generation_call.partial_image` events with a `partial_image_b64` field (a full-resolution intermediate). These are NOT used — the final result in `response.output_item.done` item is the authoritative output.
- The model responds with `quality: low` in the item metadata even when `quality: medium` is requested; the output image quality appears visually adequate.
- `response.output_item.done` for the image item has `"status": "generating"` (not `"completed"`), which is mildly unexpected but the `result` field is populated and valid.
- Latency: approximately 15-25 seconds per image generation.

---

## Regression Tests

```
/opt/homebrew/opt/python@3.11/bin/python3.11 -m pytest tests/test_codex_image.py -q
```

**Result:** `15 passed in 0.03s` — no regressions.

---

## Action Item for Task 13

Task 13 must fold the verified header set into `references/codex-image-api.md`.
