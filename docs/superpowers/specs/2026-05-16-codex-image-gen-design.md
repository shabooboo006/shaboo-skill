# Design: `codex-image-gen` skill

Date: 2026-05-16
Status: Approved (brainstorming complete, pending spec review)

## 1. Purpose & Core Principle

A standalone Claude skill that generates images by **reusing the local codex login**
(no separate API key), ships a **curated built-in prompt library**, and provides a
**brainstorm-style HTML companion** for visually reviewing results and iteratively
refining marked regions of dissatisfying images.

Differentiator vs. codex's own bundled `imagegen` skill:

- Ready-made, random-access curated prompt bank (from `awesome-gpt-image-2`).
- Auto-composed best prompt with a terminal key-point summary for confirmation.
- Visual gallery + region-mark + regenerate loop (like the superpowers brainstorm
  companion), fully self-contained inside this skill.

Non-goals (YAGNI): no multi-provider abstraction, no paid OpenAI Images API path,
no pixel-exact mask inpainting, no desktop/web app, no interactive prompt picking.

## 2. Skill Directory Layout (self-contained, no runtime dependency on other skills)

```
codex-image-gen/
  SKILL.md                      # workflow + when-to-use, token-lean
  scripts/
    codex_image.py              # stdlib-only generator (no API key)
    server.cjs                  # WebSocket gallery server (specialized from brainstorm)
    gallery-template.html       # image gallery + region-marking UI frame
    helper.js                   # injected client JS (annotation capture, live reload)
    start-server.sh             # launch companion (background, prints URL)
    stop-server.sh              # stop companion
  references/
    prompt-library.md           # curated ~50-80 templates by taxonomy
    prompting.md                # augmentation rules (scene -> subject -> detail -> constraints)
    fetch-more.md               # how to pull long-tail prompts from awesome-gpt-image-2
    codex-image-api.md          # endpoint / payload / SSE / troubleshooting reference
```

All companion code is copied and specialized into this skill. There is **no runtime
coupling** to `superpowers/brainstorming`; the brainstorm scripts are only a design
reference.

## 3. Generation Backend — `scripts/codex_image.py`

- Python 3.11+, **standard library only** (no external packages).
- Auth resolution order:
  1. `OPENAI_API_KEY` environment variable, if set.
  2. ChatGPT OAuth access token from `~/.codex/auth.json`.
  3. If the OAuth token is expired, **auto-refresh** using the `refresh_token` in
     `~/.codex/auth.json` and persist the refreshed token back.
- Request: `POST https://chatgpt.com/backend-api/codex/responses`
  - Base URL overridable via `OPENAI_BASE_URL`; if it contains `backend-api/codex`,
    the script appends `/responses`.
  - Headers: `Authorization: Bearer <token>`, `Content-Type: application/json`,
    `Accept: text/event-stream`.
  - Payload (text-to-image):
    ```json
    {
      "model": "gpt-5.5",
      "instructions": "Generate the requested image using the image_generation tool.",
      "input": [{"role": "user", "content": "<prompt>"}],
      "tools": [{"type": "image_generation", "size": "<size>", "quality": "<quality>"}],
      "store": false,
      "stream": true
    }
    ```
  - Payload (refine, when `--ref-image` given): the previous image is included as a
    visual input item in `input[].content` (input_image / data URL), with an
    instruction to keep everything and change only the marked region(s).
- Response: read SSE line-by-line, parse `data: ` JSON lines, find an
  `image_generation_call` event, base64-decode the result, write PNG to disk.
- CLI flags:
  - `--prompt TEXT` (or stdin)
  - `--model` (default `gpt-5.5`; overridable)
  - `--size` (default `1024x1024`)
  - `--quality` (`low|medium|high`, default `medium`)
  - `--count N` (N sequential calls; default 1)
  - `--out-dir DIR`, `--name PREFIX`
  - `--ref-image FILE` (refine: prior image as visual input)
  - `--instruction TEXT` (refine constraint text)
  - `--dry-run` (print resolved payload, make no network call)
- Output contract: on success, print a single JSON status line to stdout listing the
  written file paths; non-zero exit + JSON error on failure (so the skill can parse
  results deterministically). Machine-distinguishable failure reasons: auth missing,
  token refresh failed, network error, no image in response.

## 4. Prompt Handling (no interactive picking)

At runtime the skill:

1. Classifies the user's request into the `awesome-gpt-image-2` taxonomy
   (Use Cases / Style / Subjects).
2. Pulls the closest curated template from `references/prompt-library.md`.
3. Augments it with the user's specifics using `references/prompting.md` rules
   (structure: scene -> subject -> details -> constraints; quote exact text verbatim;
   add only implied detail, never invent new creative requirements).
4. Prints a **concise key-point summary** of the composed prompt to the terminal.
5. Waits for the user to confirm or request tweaks.
6. On confirmation, generates.

For niche categories not covered by the curated set, `references/fetch-more.md`
documents how to pull additional templates from the `awesome-gpt-image-2` repo
(network required for the long tail).

Prompt library scope: a hand-picked **~50-80 templates** across the taxonomy,
stored in `references/prompt-library.md`, loaded on demand (token-efficient).

**High-frequency icon case (first-class).** Generating icons for software
(web, PC desktop app, iOS app, Android/mobile app, favicon) is an explicit,
high-priority use case and MUST have a best-in-class dedicated template set.
Because these outputs are almost always background-removed (抠图) afterward,
icon/cutout-bound prompts **default to a perfectly uniform flat chroma-key
background** (`#00B140` pure green; fall back to `#FF00FF` pure magenta if the
subject contains green), centered subject, even frontal lighting, no drop
shadow on the backdrop, generous margin — so the result keys out cleanly.
The skill states the chosen backdrop color in the terminal key-point summary.

## 5. Per-Session Workspace

```
./codex-image-runs/
  .active-session               # marker file: current session UUID
  <session-uuid>/               # created ONCE at first generation trigger per conversation
    session.json                # meta: created-at, list of generations
    prompts/
      g1.md  g2.md              # per-generation chosen prompt + key-points + history
    images/
      g1-v1-001.png  g1-v2-001.png  g2-v1-001.png
                                # g<N> = generation, v<N> = refine round, NNN = image index
    annotations.json            # latest region marks (written by the server)
    gallery.html                # session gallery (served by the companion)
    .server/                    # server-info, events (internal server state)
```

Session lifecycle:

- On the **first** generation trigger in a conversation: generate a UUID, create
  `./codex-image-runs/<session-uuid>/`, and write the UUID into
  `./codex-image-runs/.active-session`.
- All later generations and refinements in the **same conversation** reuse that
  folder. New distinct generation requests increment `g2`, `g3`, …; refine rounds
  increment `v2`, `v3`, … for the affected images.
- SKILL.md instructs reuse; the `.active-session` marker makes session continuity
  robust to context summarization.
- Workspace root (`./codex-image-runs/`) is overridable via arg/env.

## 6. HTML Companion + Refine Loop

- `scripts/server.cjs`: a small Node WebSocket+HTTP server, specialized from the
  proven brainstorm companion pattern (RFC6455 WS handshake, no npm deps). It:
  - Serves `gallery.html` (the session gallery) and the image files.
  - File-watches the session `images/` directory and **broadcasts a live reload**
    when a new generation or refine round lands, so one browser tab shows the
    whole session's evolving set.
  - Receives region annotations over WebSocket and persists them to
    `annotations.json`.
  - Auto-stops on idle timeout or owner-process exit (same lifecycle approach as
    the brainstorm server).
- Gallery UI (`gallery-template.html` + `helper.js`): all images of the current
  session in a grid. Per image:
  - A **"select" mode** to draw one or more rectangles over the raster image;
    each rectangle captures normalized coordinates and an attached **text note**
    (the modification constraint).
  - An optional whole-image note.
  - A **"Regenerate selected"** button that persists `annotations.json` and shows
    a "return to terminal" indicator.
- **Refine model — faithful refine:** regeneration calls
  `codex_image.py --ref-image <prev-image> --instruction "keep everything; change
  only the marked region(s) [coords]: <notes>"`. Honest limitation: on the
  codex-login path there is no mask/edit endpoint, so this is **model-guided
  refine via visual input, not pixel-exact inpainting**. This limitation is stated
  in SKILL.md and surfaced to the user.
- **Minimal terminal trigger:** after marking regions and clicking "Regenerate
  selected" in the browser, the user returns to the terminal and types a short
  keyword (e.g., `go`). The skill reads `annotations.json`, regenerates only the
  flagged images into the next `vN`, and the server live-reloads the gallery.
  Loop until the user is satisfied.

## 7. End-to-End Workflow

1. User: "generate X".
2. Skill composes the best prompt (taxonomy -> curated template -> augmentation),
   prints a concise key-point summary.
3. User confirms or tweaks.
4. On first trigger this conversation: create session UUID workspace.
   `codex_image.py` generates round `g1-v1`.
5. Companion auto-starts, prints the local URL; user opens the gallery.
6. User reviews. If unsatisfied: enters select mode, draws region(s), writes the
   fix note(s), clicks "Regenerate selected", returns to terminal, types `go`.
7. Skill reads `annotations.json`, refines only flagged images
   (`--ref-image` + instruction) into `g1-v2`; gallery live-reloads.
8. Loop step 6-7 until satisfied. Final image paths reported in the terminal.
9. Further distinct requests in the same conversation reuse the session folder as
   `g2`, `g3`, …

## 8. Validation Approach (TDD-for-skills)

Per the writing-skills discipline (RED -> GREEN -> REFACTOR):

- **RED (baseline):** run subagent scenarios **without** the skill — (a) "generate
  an image via codex login", (b) "run a mark-region-and-regenerate loop" — and
  capture exact failures, gaps, and wrong assumptions.
- **GREEN:** write SKILL.md + scripts addressing those specific gaps; re-run the
  scenarios with the skill present and verify a fresh agent can: resolve auth,
  generate, start the companion, complete a mark -> `go` -> refine cycle, and
  reuse the session folder.
- **REFACTOR:** close any new gaps/rationalizations found; rebuild any
  rationalization/red-flag guidance; re-test until reliable.
- Backend exercised with `--dry-run` during testing to avoid spending real
  generations; at least one real end-to-end generation to confirm the live path.

Success criteria: a fresh agent, given only the skill, can generate an image and
complete one full region-mark refine cycle without external help.

## 9. Key Risks & Mitigations

- **Reverse-engineered endpoint may change.** Mitigation: isolate all endpoint
  details in `codex_image.py` + `references/codex-image-api.md`; emit clear,
  machine-distinguishable error reasons; document the failure mode in SKILL.md.
- **OAuth token refresh edge cases.** Mitigation: explicit refresh path, persist
  refreshed token, distinct error on refresh failure with remediation text.
- **Refine fidelity expectations.** Mitigation: explicitly document that refine is
  model-guided, not pixel-exact; encourage tight, specific region notes.
- **Session continuity across context summarization.** Mitigation: `.active-session`
  marker file as the source of truth for the active session folder.
