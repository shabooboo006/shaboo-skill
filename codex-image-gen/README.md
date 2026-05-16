# codex-image-gen

Generate images via the local codex login (no API key), with a curated prompt
library and a live HTML gallery for region-marked regeneration.

- Install: `ln -sfn $(pwd) ~/.claude/skills/codex-image-gen`
- Requires: a working `codex login` (`~/.codex/auth.json`), Python 3.11+, Node.
- Usage: just ask Claude to generate/refine an image. See `SKILL.md`.
- Tests: `python3 -m pytest tests/`; `node tests/test_*.cjs`.
- Limitation: refine is model-guided, not pixel-exact inpainting.
