# Iteration 2026-07: field-evidence-driven revision

RED = real-session evidence, not synthetic scenarios. Four transcript-mining
agents analyzed every Claude Code session that touched this skill (heavy
usage concentrated in bid-ultra session 023cb43e, 2026-07-06/07; other
sessions were downstream consumers).

## RED (observed failures of the shipped skill, verbatim evidence)

1. **Transient TLS drops needed hand-rolled retries.** g4 generation:
   `{"ok": false, "error": {"reason": "network_error", "message": "<urlopen
   error [SSL: UNEXPECTED_EOF_WHILE_READING] ..."}}` — agent silently
   re-ran once, succeeded. Raw `codex exec` phase: `tls handshake eof`,
   3 attempts for one round. → script now retries (2x, backoff; `attempts`
   in JSON; `--retries`/`CIG_RETRIES`).
2. **100% of real first generations used `--ref-image`** (variations of an
   approved mark) — the skill only sanctioned ref-image inside refine.
   → generate flow step 2: ref-grounded first generation, with the
   **direction, not pixels** calibration (observed drift: "codex 重绘会离模
   （鲸矛变长）", "色值只能'接近' #002FA7").
3. **Confirm-before-generate was violated in the only real run — and the
   violation was correct** (user's directive was fully specified: "直接出").
   → rule reshaped as a conditional on an observable predicate: summary
   ALWAYS printed; waiting only when the request doesn't pin
   subject/style/use. Batch = ONE consolidated summary.
4. **Gallery hard rule was dead on arrival**: skipped for a richer custom
   wall the conversation already had. → conditional: existing live review
   surface may substitute for viewing; region-marked refine still requires
   the gallery.
5. **Provenance confusion**: "你刚才生成的图片是使用 image-to-codex 还是
   脚本生成的？" → delivery step 6: per-file provenance line.
6. **Background generation was opaque**: "现在在等待后台的图片生成么？";
   batch failure surfaced only at ALL_DONE. → per-image background calls +
   progress/wait statement (~60–90s/image).
7. **Routing lost to sibling skills**: 11 logo rounds ran via
   `/image-to-code` + raw `codex exec`; when the agent did switch skills it
   did so silently. → description + When-to-use boundary (image-to-code
   BUILDS FROM images; MAKING the image is this skill) + announce-the-hand-off
   rule.
8. **Wordmark misspelling**: "渲染'bidultra'错字率一半，i 无点会读成 l" →
   prompting.md rule 4: letter-by-letter lock; final wordmarks set
   programmatically.
9. **Chroma-key rule had no scope** (silently and correctly bypassed for
   full-bleed avatars) → "cutout-bound" defined by predicate in
   prompting.md (single source of truth; SKILL.md deduped from 3 sites
   to 1 pointer).

## GREEN (edited skill, fresh subagents)

- **Unit/integration**: 22 pytest (6 new retry tests, written RED-first) +
  4 node suites pass; live smoke: real generation OK, `attempts: 1`
  reported.
- **Scenario B (vague request "帮我的咖啡店画个 logo")**: PASS — session
  workspace first, dry-run check, chroma-key default stated with override
  offer, no-text-in-image guidance applied, summary printed then WAITED
  (no generation).
- **Scenario A (fully-specified batch, user typed /image-to-code, approved
  mark as ref)**: routing hand-off announced ✓, session-first ✓, dry-run ✓,
  and the agent held generation when the fixture ref contradicted its
  description (correct behavior; fixture flaw). Continuation verified the
  remaining delivery-shape checks.

## Also fixed

- Gallery lifecycle detail (tab-anchored windows, idempotence) moved to
  `references/codex-image-api.md`; refine round got a checkable completion
  criterion (every annotations.json item has a v<next> image or a surfaced
  error).
- Documented: image model behind the tool is codex's default (gpt-image-2);
  do not pin. README: cwd-keyed `.active-session` limitation under
  concurrent conversations.
