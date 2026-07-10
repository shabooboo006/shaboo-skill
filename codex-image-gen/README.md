# codex-image-gen

Generate images via the local codex login (no API key), with a curated prompt
library and a live HTML gallery for region-marked regeneration.

- Install: `ln -sfn $(pwd) ~/.claude/skills/codex-image-gen`
- Requires: a working `codex login` (`~/.codex/auth.json`), Python 3.11+, Node.
- Usage: just ask Claude to generate/refine an image. See `SKILL.md`.
- Tests: `python3 -m pytest tests/`; `node tests/test_*.cjs`.
- Transient network drops (chatgpt.com TLS resets) are retried automatically
  (`--retries` / `CIG_RETRIES`, default 2).
- Limitation: refine/ref-image is model-guided redrawing, not pixel-exact
  inpainting — geometry and colors drift; derive exact finals from the master.
- Limitation: `.active-session` is keyed to the working directory, so two
  concurrent conversations in one repo share a session folder.
