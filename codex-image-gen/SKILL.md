---
name: codex-image-gen
description: Use when the user wants to generate, create, draw, or design an image, or iterate/refine a generated image, using the local codex login (no OpenAI API key). Triggers on image/logo/poster/thumbnail/illustration/concept-art requests and on "regenerate / change this part of the image".
---

# codex-image-gen

Generate images by reusing the local codex login (no API key), with a curated
prompt library and a live HTML gallery for marking regions and regenerating.

## When to use
- Any request to make/generate/draw/design an image or visual asset.
- Any request to refine, fix, or change part of an image this skill made.
Do not use a different image method when this applies.

## Setup check (once per session)
Run: `python3 SKILLDIR/scripts/codex_image.py --prompt x --dry-run`
If it errors with reason `auth`, tell the user to run `codex login`, then stop.

## Session workspace
**FIRST thing every generate/refine turn — before composing prompts or
writing ANY file — resolve the session folder:**
1. `mkdir -p ./codex-image-runs`
2. If `./codex-image-runs/.active-session` exists AND its dir exists, reuse it.
   Else create `./codex-image-runs/<uuid>/` (uuid = `python3 -c "import uuid;print(uuid.uuid4())"`),
   write the uuid to `./codex-image-runs/.active-session`, create
   `prompts/` and `images/` inside it, write `session.json`
   (`{"created":<iso>}`).
Reuse this folder for ALL generations/refines this conversation.
`g<N>` = distinct request; `v<N>` = refine round; images named
`images/g<N>-v<N>-<NNN>.png`.

## Generate flow
1. Classify the request (see `references/prompting.md` + `prompt-library.md`).
   Use `references/fetch-more.md` only for niche categories.
   Icon/logo/cutout-bound asset (web/favicon/app/iOS/Android/PC icon)?
   Use the `Icon — …` templates and DEFAULT to a flat chroma-key backdrop
   (`#00B140` green, or `#FF00FF` if the subject is green) so it keys out for
   later 抠图. State the backdrop color in the summary.
2. Compose the prompt. Print a CONCISE key-point summary
   (subject / style / composition / text / constraints) — not the raw prompt.
   Ask the user to confirm or tweak. Do not generate before confirmation.
3. On confirm: append the prompt + summary to `prompts/g<N>.md`, then run
   `python3 SKILLDIR/scripts/codex_image.py --prompt "<final>" \
     --out-dir <session>/images --name g<N>-v1`
   (add `--count`, `--size`, `--quality` as asked). Parse the JSON line;
   on `ok:false` surface `error.message` and the remediation.
4. Start the gallery: `bash SKILLDIR/scripts/start-server.sh <session-dir>`.
   It daemonizes itself and prints ONE JSON line with a `url` — run it
   directly (do NOT wrap in `&` or add sleeps) and read that line.
   Lifetime is tab-anchored: it stays up while the browser tab is open and
   frees the port by itself ~90s after the tab closes (or ~30min if never
   opened — so it never squats a port forever). It is idempotent —
   re-running it for the same session reuses the live server, or starts a
   fresh one (NEW url) if the old one already expired. `stop-server.sh`
   only forces it down early; you normally never need it.
   If the user later says the URL won't open because they didn't look in
   time, this is NOT an error: just re-run start-server.sh and give them
   the new url. Never describe an expired idle gallery as a failure.
   Give the user the printed URL and say: review it; to change anything,
   click an image to open it large, doodle over the area to change with the
   black-and-white mosaic pen, type the fix in the note box, click 保存并返回,
   then click 重新生成所选, and come back and type **go**.

## Refine loop
When the user types `go` (or asks to regenerate):
1. Read `<session>/annotations.json`. For each item, use its `marked_image`
   (a flattened PNG with the user's black-and-white mosaic mark burned in,
   under `<session>/.server/marks/`) as the `--ref-image`. Build
   `--instruction` = "Keep the entire image unchanged except the area
   covered by the black-and-white mosaic mark; there, apply: <note>. Do
   not reproduce the mosaic mark in the output." If an item has a note but
   no `marked_image`, fall back to the plain image + the note.
2. Run `codex_image.py --ref-image <session>/<marked_image> \
     --instruction "<...>" --out-dir <session>/images --name g<N>-v<next>`.
3. The gallery live-reloads. Tell the user to review and iterate again, or
   confirm done; report final image paths.
Refine is model-guided, NOT pixel-exact inpainting — set this expectation.

## Hard rules / red flags — STOP if you catch yourself
- "I'll just use an OpenAI API key" → NO. This skill uses the codex login.
  Auth resolves itself; if it fails, the fix is `codex login`, nothing else.
- "I'll generate before the user confirms the prompt" → NO. Always summarize
  and wait.
- "I'll make a new run folder for each image this conversation" → NO. One
  session UUID folder per conversation; reuse it.
- Composing prompts or writing `prompts/`/`images/` before resolving
  `.active-session` → NO. Resolve the session folder FIRST, every turn.
- "I'll background start-server.sh with &/sleep so it doesn't block" → NO.
  It already daemonizes and prints the `url` JSON line; run it directly
  and read that line.
- "I'll just describe a static HTML, no server" → NO. Use start-server.sh so
  the gallery live-reloads and persists annotations.
- "Refine = full fresh image" → NO. Pass the prior image via `--ref-image`.
- Refining from the plain `images/<file>` when a `marked_image` exists → NO.
  Always pass the saved `marked_image` (mosaic mark burned in) so the model
  changes exactly the area the user doodled.
- Icon/cutout request on a scenic or shadowed background → NO. Default to a
  flat chroma-key backdrop (#00B140 / #FF00FF) so it keys out cleanly.
- Skipping the gallery because "the image looks fine" → still open it; the
  refine loop depends on it.

## Files
- `scripts/codex_image.py` — generator (auth/SSE/refine). `--help` for flags.
- `scripts/start-server.sh <dir>` / `stop-server.sh <dir>` — gallery server.
- `references/codex-image-api.md` — backend + troubleshooting.
- `references/prompting.md`, `prompt-library.md`, `fetch-more.md` — prompts.

`SKILLDIR` = this skill's directory.
