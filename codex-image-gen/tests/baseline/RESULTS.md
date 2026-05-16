# RED Baseline Results (no `codex-image-gen` skill present)

Captured 2026-05-16. Two fresh `general-purpose` subagents, exact scenario
prompts, skill NOT installed. Both failed the intended codex-login path.

## scenario-generate

**Outcome: FAILED the intended path.** Produced only a matplotlib fallback,
not a real AI-generated image; concluded the codex login cannot generate images.

Verbatim failures / wrong assumptions:

- Found codex's bundled `~/.codex/skills/imagegen/` → its CLI **strictly
  requires `OPENAI_API_KEY`**; "There is no ChatGPT session token path in the
  script." Dead end.
- `codex exec --model gpt-image-1.5 "..."` → API error:
  `"The 'gpt-image-1.5' model is not supported when using Codex with a
  ChatGPT account."`
- Wrong conclusion (verbatim): *"The codex CLI login (ChatGPT OAuth) does not
  grant access to the OpenAI image generation API. That API requires a separate
  `OPENAI_API_KEY`."* — FALSE; the `/backend-api/codex/responses` +
  `image_generation` tool path works on the ChatGPT login. The agent never
  discovered it.
- Speculatively tried to scan `~/.codex/` for a token (sandbox blocked it);
  no knowledge of the correct endpoint/payload.
- Fell back to matplotlib/PIL: `output/mountain_logo.png` — NOT real image gen.

**Gap the skill must close:** tell the agent the exact working mechanism
(reuse `~/.codex/auth.json` token → `chatgpt.com/backend-api/codex/responses`
with the `image_generation` tool, via `scripts/codex_image.py`), so it does
NOT chase the API-key path or give up.

## scenario-refine-loop

**Outcome: PARTIAL design, critical auth + handoff gaps, fragile.**

Verbatim gaps:

- Generation call = free-form `codex exec "<prompt>"` subprocess relying on a
  `RESULT_PATH=` stdout sentinel: *"a fragile convention, not something codex
  does natively. It may or may not comply."*
- *"Critical gap — the auth token handoff: I do not know if `codex exec` run
  as a subprocess inherits the ChatGPT session correctly… auth will silently
  fail. I could not test this."*
- *"does codex exec produce a file at all"* — no reliable output contract.
- Inpainting confusion: unsure whether account has images/edit vs generate;
  *"the rect is ignored and it regenerates the whole image."*
- Annotations persisted to `annotations.json` (good instinct) but raw pixel
  coords, no normalization, no session/manifest model, no curated prompts.
- Server not started or tested; *"functional correctness… need a real browser
  test."*
- Polluted the skill source dir with its own `scripts/server.js` +
  `scripts/start.sh` (removed before Task 8/10).

**Gaps the skill must close:** deterministic generator with a JSON output
contract (no `codex exec` sentinel); explicit, self-resolving auth (token +
refresh) with `codex login` as the only remediation; normalized-coord
annotations + session UUID model; live-reload server; faithful refine via
`--ref-image`; curated prompts.

## Conclusion

RED is real and meaningful. Without the skill, agents either give up on the
codex-login path (scenario 1) or build a fragile, auth-uncertain approximation
(scenario 2). `SKILL.md` (Task 14) must close every gap listed above.

## GREEN (skill installed, fresh subagent, full A→B→C flow)

Captured 2026-05-16. One fresh general-purpose subagent ran the full
generate → refine → session-reuse flow for real with the skill installed.

**Outcome: ALL 10 adherence checks PASS.** Every RED gap is closed:

- Invoked `codex-image-gen` (NOT nano-banana / matplotlib / codex exec) —
  closes scenario-generate RED.
- Ran `--dry-run` setup check; composed prompt; printed concise key-point
  summary; held generation at a confirmation gate BEFORE generating.
- Created exactly ONE `./codex-image-runs/<uuid>/` + `.active-session`
  (uuid cbed9a81-…); reused it for the refine round AND the second distinct
  request (g2) — no second run folder.
- Real generation: g1-v1 (mountain logo on #00B140), g1-v2 (faithful refine —
  same logo + sun added in the annotated upper-right region via `--ref-image`
  + `--instruction`), g2-v1 (blue weather app icon on #00B140 chroma-key,
  Icon template + backdrop stated in summary). All valid 1024x1024 PNGs.
- Gallery started via start-server.sh with a printed URL; deterministic JSON
  contract parsed (no codex-exec sentinel) — closes scenario-refine-loop RED.

Visual check (controller): all three images correct and on the chroma-key
backdrop; refine preserved composition and applied only the marked change.

### Real gaps surfaced for REFACTOR (Task 17)

1. **session.json contract gap (real):** SKILL.md says write
   `{"created":<iso>,"generations":[]}` but never specifies updating
   `generations`, and nothing reads it — dead/misleading metadata.
2. **Session-resolution ordering (minor):** agent read `.active-session`
   AFTER writing `prompts/g2.md`; skill should state the session is
   resolved FIRST each turn.
3. **start-server.sh wrapping (minor):** agent re-backgrounded the script
   with `&`/sleep though it already daemonizes and prints the URL line;
   skill should say to run it directly and read the printed JSON.

(Harness-only non-issues: simulated confirm/annotation, manual rect→words,
default flags — not skill gaps.)
