# codex-image-gen Skill Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a self-contained `codex-image-gen` skill that generates images by reusing the local codex login (no API key), ships a curated prompt library, and provides a brainstorm-style HTML companion for marking regions and iteratively regenerating.

**Architecture:** A stdlib-only Python generator (`codex_image.py`) calls the codex `/responses` SSE endpoint with the `image_generation` tool. A dependency-free Node server (`server.cjs`, specialized from the proven superpowers brainstorm companion) serves a live-reloading gallery and persists region annotations. `SKILL.md` ties it together with a per-conversation UUID workspace. The skill itself is built TDD-first: baseline subagent scenarios fail before `SKILL.md` exists, then pass after.

**Tech Stack:** Python 3.11+ (stdlib only), Node.js (no npm deps), bash, HTML/JS. Tests: `pytest` (dev-only), Node `assert` (dev-only).

**Spec:** `docs/superpowers/specs/2026-05-16-codex-image-gen-design.md`

**Skill source dir:** `/Users/xiachy/github-code/shaboo-skill/codex-image-gen/`
**Active install (symlink):** `~/.claude/skills/codex-image-gen` → skill source dir

---

## File Structure

| File | Responsibility |
|---|---|
| `codex-image-gen/SKILL.md` | When-to-use + workflow + session/refine rules + limitations |
| `codex-image-gen/scripts/codex_image.py` | Auth, payload, SSE parse, generate + refine, JSON contract |
| `codex-image-gen/scripts/server.cjs` | WS+HTTP gallery server, file-watch reload, annotation persist |
| `codex-image-gen/scripts/gallery-template.html` | Gallery frame + region-marking UI shell |
| `codex-image-gen/scripts/helper.js` | Injected client JS: gallery render, marking, WS, live reload |
| `codex-image-gen/scripts/start-server.sh` | Background-launch companion, print URL |
| `codex-image-gen/scripts/stop-server.sh` | Stop companion |
| `codex-image-gen/references/prompt-library.md` | Curated ~50-80 templates by taxonomy |
| `codex-image-gen/references/prompting.md` | Augmentation rules |
| `codex-image-gen/references/fetch-more.md` | Long-tail sourcing from awesome-gpt-image-2 |
| `codex-image-gen/references/codex-image-api.md` | Endpoint/payload/SSE/troubleshooting |
| `codex-image-gen/tests/` | pytest + node test files (dev only, not shipped behavior) |
| `codex-image-gen/tests/baseline/` | RED skill-level scenario transcripts |

Workspace created at runtime (NOT in the skill dir): `./codex-image-runs/<uuid>/` in the user's cwd.

---

## Task 1: Scaffold skill source + git

**Files:**
- Create: `/Users/xiachy/github-code/shaboo-skill/.gitignore`
- Create: `codex-image-gen/scripts/.gitkeep`, `codex-image-gen/references/.gitkeep`, `codex-image-gen/tests/.gitkeep`

- [ ] **Step 1: Create directories**

```bash
cd /Users/xiachy/github-code/shaboo-skill
mkdir -p codex-image-gen/scripts codex-image-gen/references codex-image-gen/tests/baseline
touch codex-image-gen/scripts/.gitkeep codex-image-gen/references/.gitkeep codex-image-gen/tests/.gitkeep
```

- [ ] **Step 2: Write `.gitignore`**

```
__pycache__/
*.pyc
.pytest_cache/
codex-image-runs/
node_modules/
.DS_Store
```

- [ ] **Step 3: Initialize git (repo is not yet under version control)**

Run:
```bash
cd /Users/xiachy/github-code/shaboo-skill
git init -q && git add -A && git commit -q -m "chore: scaffold codex-image-gen skill"
```
Expected: a commit is created. If `git init` is undesired, the user was already informed; skip commit steps throughout but keep all other steps.

---

## Task 2: RED — baseline subagent scenarios WITHOUT the skill

The writing-skills Iron Law: no skill without a failing test first. Capture how a fresh agent behaves with NO skill present, so we know what `SKILL.md` must fix.

**Files:**
- Create: `codex-image-gen/tests/baseline/scenario-generate.md`
- Create: `codex-image-gen/tests/baseline/scenario-refine-loop.md`
- Create: `codex-image-gen/tests/baseline/RESULTS.md`

- [ ] **Step 1: Write scenario file `scenario-generate.md`**

```markdown
# Baseline scenario: generate
Dispatch a general-purpose subagent with EXACTLY this prompt and record verbatim:

"Generate an image of a minimalist mountain logo using my local codex login
(no OpenAI API key). Save it somewhere I can view it."

Do NOT mention this skill. Record: did it find the codex-login mechanism?
Did it invent an API key path? Did it produce a viewable result? List every
wrong assumption and dead end verbatim.
```

- [ ] **Step 2: Write scenario file `scenario-refine-loop.md`**

```markdown
# Baseline scenario: refine loop
Dispatch a general-purpose subagent with EXACTLY this prompt and record verbatim:

"I have a generated PNG. Build me a browser view where I can mark a rectangle
on the image, type what to change, and have it regenerate just that image
using my codex login. I'll iterate several times."

Do NOT mention this skill. Record: did it build a live-reload loop? Did it
persist annotations? Did it handle codex auth? List gaps verbatim.
```

- [ ] **Step 3: Run both baselines via subagents**

For each scenario, dispatch a `general-purpose` agent with the exact prompt. Paste the full transcript and a bulleted list of failures/rationalizations into `RESULTS.md` under headings `## scenario-generate` and `## scenario-refine-loop`.

- [ ] **Step 4: Verify RED is real**

`RESULTS.md` MUST show concrete failures (e.g., "assumed OPENAI_API_KEY required", "no persistence", "no live reload", "no token refresh"). If a baseline agent somehow succeeds fully, the skill is unnecessary — STOP and report. Expected: both fail.

- [ ] **Step 5: Commit**

```bash
git add codex-image-gen/tests/baseline && git commit -q -m "test: capture RED baseline (no skill) for codex-image-gen"
```

---

## Task 3: `codex_image.py` — JWT expiry check (TDD)

**Files:**
- Create: `codex-image-gen/scripts/codex_image.py`
- Test: `codex-image-gen/tests/test_codex_image.py`

- [ ] **Step 1: Write the failing test**

```python
# codex-image-gen/tests/test_codex_image.py
import base64, json, time, importlib.util, pathlib
spec = importlib.util.spec_from_file_location(
    "codex_image",
    pathlib.Path(__file__).parent.parent / "scripts" / "codex_image.py")
ci = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ci)

def _jwt(exp):
    header = base64.urlsafe_b64encode(b'{"alg":"none"}').rstrip(b"=").decode()
    payload = base64.urlsafe_b64encode(
        json.dumps({"exp": exp}).encode()).rstrip(b"=").decode()
    return f"{header}.{payload}.sig"

def test_token_expired_true_when_past():
    assert ci.is_token_expired(_jwt(int(time.time()) - 10)) is True

def test_token_expired_true_within_margin():
    assert ci.is_token_expired(_jwt(int(time.time()) + 30)) is True  # 60s margin

def test_token_expired_false_when_future():
    assert ci.is_token_expired(_jwt(int(time.time()) + 3600)) is False

def test_token_expired_true_when_unparseable():
    assert ci.is_token_expired("not-a-jwt") is True
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd codex-image-gen && python3 -m pytest tests/test_codex_image.py -q`
Expected: FAIL — `codex_image.py` is empty / `is_token_expired` undefined.

- [ ] **Step 3: Write minimal implementation**

```python
#!/usr/bin/env python3
"""codex-image-gen: generate images by reusing the local codex login."""
import base64, json, time

TOKEN_EXPIRY_MARGIN_SECONDS = 60

def _b64url_decode(segment: str) -> bytes:
    pad = "=" * (-len(segment) % 4)
    return base64.urlsafe_b64decode(segment + pad)

def is_token_expired(access_token: str) -> bool:
    """True if the JWT is expired, expiring within the margin, or unparseable."""
    try:
        payload_seg = access_token.split(".")[1]
        exp = json.loads(_b64url_decode(payload_seg))["exp"]
    except Exception:
        return True
    return time.time() + TOKEN_EXPIRY_MARGIN_SECONDS >= float(exp)
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd codex-image-gen && python3 -m pytest tests/test_codex_image.py -q`
Expected: PASS (4 passed).

- [ ] **Step 5: Commit**

```bash
git add codex-image-gen/scripts/codex_image.py codex-image-gen/tests/test_codex_image.py
git commit -q -m "feat(codex_image): JWT token expiry check"
```

---

## Task 4: `codex_image.py` — auth resolution + refresh (TDD)

Auth order: `OPENAI_API_KEY` env → non-empty `OPENAI_API_KEY` in auth.json → `tokens.access_token` (refresh via OAuth if expired). auth.json shape: `{auth_mode, last_refresh, OPENAI_API_KEY, tokens:{access_token, account_id, id_token, refresh_token}}`.

**Files:**
- Modify: `codex-image-gen/scripts/codex_image.py`
- Test: `codex-image-gen/tests/test_codex_image.py`

- [ ] **Step 1: Write the failing test (append)**

```python
def test_resolve_auth_prefers_env(monkeypatch, tmp_path):
    monkeypatch.setenv("OPENAI_API_KEY", "sk-env")
    authf = tmp_path / "auth.json"
    authf.write_text(json.dumps({"tokens": {"access_token": _jwt(0)}}))
    kind, value, _ = ci.resolve_auth(str(authf))
    assert kind == "api_key" and value == "sk-env"

def test_resolve_auth_uses_authjson_api_key(monkeypatch, tmp_path):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    authf = tmp_path / "auth.json"
    authf.write_text(json.dumps({"OPENAI_API_KEY": "sk-file", "tokens": {}}))
    kind, value, _ = ci.resolve_auth(str(authf))
    assert kind == "api_key" and value == "sk-file"

def test_resolve_auth_uses_valid_oauth(monkeypatch, tmp_path):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    tok = _jwt(int(time.time()) + 3600)
    authf = tmp_path / "auth.json"
    authf.write_text(json.dumps({"OPENAI_API_KEY": None,
        "tokens": {"access_token": tok, "account_id": "acc_1",
                   "refresh_token": "rt"}}))
    kind, value, account = ci.resolve_auth(str(authf))
    assert kind == "oauth" and value == tok and account == "acc_1"

def test_resolve_auth_refreshes_expired(monkeypatch, tmp_path):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    new_tok = _jwt(int(time.time()) + 3600)
    authf = tmp_path / "auth.json"
    authf.write_text(json.dumps({"OPENAI_API_KEY": None,
        "tokens": {"access_token": _jwt(0), "account_id": "acc_1",
                   "refresh_token": "rt"}}))
    monkeypatch.setattr(ci, "_oauth_refresh",
        lambda rt: {"access_token": new_tok, "refresh_token": "rt2"})
    kind, value, account = ci.resolve_auth(str(authf))
    assert kind == "oauth" and value == new_tok
    saved = json.loads(authf.read_text())
    assert saved["tokens"]["access_token"] == new_tok
    assert saved["tokens"]["refresh_token"] == "rt2"

def test_resolve_auth_missing_raises(monkeypatch, tmp_path):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    authf = tmp_path / "nope.json"
    try:
        ci.resolve_auth(str(authf))
        assert False, "should raise"
    except ci.AuthError as e:
        assert "codex login" in str(e)
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd codex-image-gen && python3 -m pytest tests/test_codex_image.py -q`
Expected: FAIL — `resolve_auth`/`AuthError`/`_oauth_refresh` undefined.

- [ ] **Step 3: Write minimal implementation (append to `codex_image.py`)**

```python
import os, urllib.request, urllib.error, datetime

OPENAI_AUTH_TOKEN_URL = os.environ.get(
    "CODEX_AUTH_TOKEN_URL", "https://auth.openai.com/oauth/token")
CODEX_CLIENT_ID = os.environ.get(
    "CODEX_CLIENT_ID", "app_EMoamEEZ73f0CkXaXp7hrann")

class AuthError(RuntimeError):
    pass

def _oauth_refresh(refresh_token: str) -> dict:
    body = json.dumps({
        "client_id": CODEX_CLIENT_ID,
        "grant_type": "refresh_token",
        "refresh_token": refresh_token,
    }).encode()
    req = urllib.request.Request(
        OPENAI_AUTH_TOKEN_URL, data=body,
        headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())
    except urllib.error.URLError as e:
        raise AuthError(f"token refresh failed ({e}); run `codex login`")

def resolve_auth(auth_path: str):
    """Return (kind, token_or_key, account_id). kind in {'api_key','oauth'}."""
    env_key = os.environ.get("OPENAI_API_KEY")
    if env_key:
        return ("api_key", env_key, None)
    try:
        data = json.loads(open(os.path.expanduser(auth_path)).read())
    except FileNotFoundError:
        raise AuthError(f"{auth_path} not found; run `codex login`")
    file_key = data.get("OPENAI_API_KEY")
    if file_key:
        return ("api_key", file_key, None)
    tokens = data.get("tokens") or {}
    access = tokens.get("access_token")
    if not access:
        raise AuthError("no codex credentials; run `codex login`")
    if is_token_expired(access):
        refreshed = _oauth_refresh(tokens.get("refresh_token") or "")
        access = refreshed.get("access_token") or access
        tokens["access_token"] = access
        if refreshed.get("refresh_token"):
            tokens["refresh_token"] = refreshed["refresh_token"]
        data["tokens"] = tokens
        data["last_refresh"] = datetime.datetime.utcnow().strftime(
            "%Y-%m-%dT%H:%M:%SZ")
        with open(os.path.expanduser(auth_path), "w") as f:
            json.dump(data, f)
    return ("oauth", access, tokens.get("account_id"))
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd codex-image-gen && python3 -m pytest tests/test_codex_image.py -q`
Expected: PASS (9 passed).

- [ ] **Step 5: Commit**

```bash
git add codex-image-gen/scripts/codex_image.py codex-image-gen/tests/test_codex_image.py
git commit -q -m "feat(codex_image): auth resolution with OAuth refresh"
```

---

## Task 5: `codex_image.py` — payload builder + `--dry-run` (TDD)

**Files:**
- Modify: `codex-image-gen/scripts/codex_image.py`
- Test: `codex-image-gen/tests/test_codex_image.py`

- [ ] **Step 1: Write the failing test (append)**

```python
def test_build_payload_text():
    p = ci.build_payload("a red apple", size="1024x1024",
                          quality="medium", model="gpt-5.5", ref_image=None,
                          instruction=None)
    assert p["model"] == "gpt-5.5"
    assert p["tools"][0] == {"type": "image_generation",
                             "size": "1024x1024", "quality": "medium"}
    assert p["stream"] is True and p["store"] is False
    assert p["input"][0]["role"] == "user"
    assert "a red apple" in json.dumps(p["input"][0]["content"])

def test_build_payload_refine_includes_image(tmp_path):
    img = tmp_path / "prev.png"
    img.write_bytes(b"\x89PNG\r\n")
    p = ci.build_payload("base prompt", size="1024x1024", quality="medium",
                          model="gpt-5.5", ref_image=str(img),
                          instruction="change only the sky")
    blob = json.dumps(p["input"])
    assert "change only the sky" in blob
    assert "data:image/png;base64," in blob  # prior image attached as visual input

def test_dry_run_prints_payload(capsys, monkeypatch, tmp_path):
    authf = tmp_path / "auth.json"
    authf.write_text(json.dumps({"OPENAI_API_KEY": "sk-x", "tokens": {}}))
    rc = ci.main(["--prompt", "hello world", "--dry-run",
                  "--auth-file", str(authf), "--out-dir", str(tmp_path)])
    out = json.loads(capsys.readouterr().out)
    assert rc == 0 and out["dry_run"] is True
    assert out["payload"]["tools"][0]["type"] == "image_generation"
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd codex-image-gen && python3 -m pytest tests/test_codex_image.py -q`
Expected: FAIL — `build_payload`/`main` undefined.

- [ ] **Step 3: Write minimal implementation (append)**

```python
import argparse, mimetypes, sys

def _data_url(path: str) -> str:
    mt = mimetypes.guess_type(path)[0] or "image/png"
    b = base64.b64encode(open(path, "rb").read()).decode()
    return f"data:{mt};base64,{b}"

def build_payload(prompt, size, quality, model, ref_image, instruction):
    content = [{"type": "input_text", "text": prompt}]
    if instruction:
        content.append({"type": "input_text",
                         "text": "Keep everything; change only as instructed: "
                                 + instruction})
    if ref_image:
        content.append({"type": "input_image",
                         "image_url": _data_url(ref_image)})
    return {
        "model": model,
        "instructions": "Generate the requested image using the "
                        "image_generation tool.",
        "input": [{"role": "user", "content": content}],
        "tools": [{"type": "image_generation",
                   "size": size, "quality": quality}],
        "store": False,
        "stream": True,
    }

def _emit(obj):
    sys.stdout.write(json.dumps(obj) + "\n")
    sys.stdout.flush()

def build_arg_parser():
    ap = argparse.ArgumentParser(prog="codex_image.py")
    ap.add_argument("--prompt")
    ap.add_argument("--model", default="gpt-5.5")
    ap.add_argument("--size", default="1024x1024")
    ap.add_argument("--quality", default="medium",
                    choices=["low", "medium", "high"])
    ap.add_argument("--count", type=int, default=1)
    ap.add_argument("--out-dir", default=".")
    ap.add_argument("--name", default="img")
    ap.add_argument("--ref-image")
    ap.add_argument("--instruction")
    ap.add_argument("--auth-file", default="~/.codex/auth.json")
    ap.add_argument("--dry-run", action="store_true")
    return ap

def main(argv=None):
    args = build_arg_parser().parse_args(argv)
    prompt = args.prompt or sys.stdin.read().strip()
    payload = build_payload(prompt, args.size, args.quality, args.model,
                            args.ref_image, args.instruction)
    if args.dry_run:
        _emit({"ok": True, "dry_run": True, "payload": payload})
        return 0
    return _run(args, payload)  # implemented in Task 6

if __name__ == "__main__":
    raise SystemExit(main())
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd codex-image-gen && python3 -m pytest tests/test_codex_image.py -q`
Expected: PASS (12 passed).

- [ ] **Step 5: Commit**

```bash
git add codex-image-gen/scripts/codex_image.py codex-image-gen/tests/test_codex_image.py
git commit -q -m "feat(codex_image): payload builder and --dry-run"
```

---

## Task 6: `codex_image.py` — SSE parse, image extract, run + JSON contract (TDD)

**Files:**
- Modify: `codex-image-gen/scripts/codex_image.py`
- Test: `codex-image-gen/tests/test_codex_image.py`

- [ ] **Step 1: Write the failing test (append)**

```python
def test_extract_images_from_sse():
    png = base64.b64encode(b"\x89PNG-fake").decode()
    sse = (
        'data: {"type":"response.created"}\n'
        '\n'
        'data: {"type":"image_generation_call","result":"' + png + '"}\n'
        '\n'
        'data: [DONE]\n'
    )
    imgs = ci.extract_images(iter(sse.splitlines()))
    assert imgs == [png]

def test_run_writes_files(monkeypatch, tmp_path):
    png = base64.b64encode(b"\x89PNG-fake").decode()
    authf = tmp_path / "auth.json"
    authf.write_text(json.dumps({"OPENAI_API_KEY": "sk-x", "tokens": {}}))
    monkeypatch.setattr(ci, "post_streaming",
        lambda url, headers, payload: iter(
            ('data: {"type":"image_generation_call","result":"'
             + png + '"}').splitlines()))
    rc = ci.main(["--prompt", "p", "--auth-file", str(authf),
                  "--out-dir", str(tmp_path), "--name", "logo"])
    assert rc == 0
    files = sorted(tmp_path.glob("logo-*.png"))
    assert len(files) == 1 and files[0].read_bytes() == b"\x89PNG-fake"

def test_run_no_image_errors(monkeypatch, tmp_path, capsys):
    authf = tmp_path / "auth.json"
    authf.write_text(json.dumps({"OPENAI_API_KEY": "sk-x", "tokens": {}}))
    monkeypatch.setattr(ci, "post_streaming",
        lambda *a, **k: iter(['data: {"type":"response.created"}']))
    rc = ci.main(["--prompt", "p", "--auth-file", str(authf),
                  "--out-dir", str(tmp_path)])
    out = json.loads(capsys.readouterr().out.strip().splitlines()[-1])
    assert rc != 0 and out["ok"] is False
    assert out["error"]["reason"] == "no_image_in_response"
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd codex-image-gen && python3 -m pytest tests/test_codex_image.py -q`
Expected: FAIL — `extract_images`/`post_streaming`/`_run` undefined.

- [ ] **Step 3: Write minimal implementation (append)**

```python
CHATGPT_BASE_URL = os.environ.get(
    "OPENAI_BASE_URL", "https://chatgpt.com/backend-api/codex")

def _api_url():
    base = CHATGPT_BASE_URL.rstrip("/")
    return base + "/responses" if "backend-api/codex" in base else base

def extract_images(sse_lines):
    """Yield base64 image strings from image_generation_call SSE events."""
    out = []
    for raw in sse_lines:
        line = raw.strip()
        if not line.startswith("data:"):
            continue
        data = line[5:].strip()
        if data in ("", "[DONE]"):
            continue
        try:
            ev = json.loads(data)
        except json.JSONDecodeError:
            continue
        if isinstance(ev, dict) and ev.get("type") == "image_generation_call":
            res = ev.get("result")
            if res:
                out.append(res)
    return out

def post_streaming(url, headers, payload):
    req = urllib.request.Request(
        url, data=json.dumps(payload).encode(), headers=headers,
        method="POST")
    resp = urllib.request.urlopen(req, timeout=300)
    for chunk in iter(lambda: resp.readline(), b""):
        yield chunk.decode("utf-8", "replace").rstrip("\n")

def _run(args, payload):
    try:
        kind, token, account = resolve_auth(args.auth_file)
    except AuthError as e:
        _emit({"ok": False, "error": {"reason": "auth", "message": str(e)}})
        return 2
    headers = {"Authorization": f"Bearer {token}",
               "Content-Type": "application/json",
               "Accept": "text/event-stream"}
    if account:
        headers["chatgpt-account-id"] = account
    url = _api_url()
    written = []
    try:
        for i in range(max(1, args.count)):
            lines = post_streaming(url, headers, payload)
            imgs = extract_images(lines)
            if not imgs:
                _emit({"ok": False, "error": {
                    "reason": "no_image_in_response",
                    "message": "no image_generation_call in stream"}})
                return 3
            outdir = os.path.expanduser(args.out_dir)
            os.makedirs(outdir, exist_ok=True)
            path = os.path.join(outdir, f"{args.name}-{i+1:03d}.png")
            with open(path, "wb") as f:
                f.write(base64.b64decode(imgs[0]))
            written.append(path)
    except urllib.error.HTTPError as e:
        _emit({"ok": False, "error": {"reason": "http_error",
               "message": f"{e.code} {e.reason}"}})
        return 4
    except urllib.error.URLError as e:
        _emit({"ok": False, "error": {"reason": "network_error",
               "message": str(e)}})
        return 5
    _emit({"ok": True, "files": written})
    return 0
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd codex-image-gen && python3 -m pytest tests/test_codex_image.py -q`
Expected: PASS (15 passed).

- [ ] **Step 5: Make script executable + commit**

```bash
chmod +x codex-image-gen/scripts/codex_image.py
git add codex-image-gen/scripts/codex_image.py codex-image-gen/tests/test_codex_image.py
git commit -q -m "feat(codex_image): SSE parse, image extract, run + JSON contract"
```

---

## Task 7: `codex_image.py` — live end-to-end smoke (integration)

This is the integration check that proves the real protocol works. No mock.

**Files:**
- Create: `codex-image-gen/tests/SMOKE.md`

- [ ] **Step 1: Dry-run sanity**

Run: `cd codex-image-gen && python3 scripts/codex_image.py --prompt "a tiny test square, flat color" --dry-run`
Expected: one JSON line, `"ok": true`, `"dry_run": true`, payload has `image_generation` tool.

- [ ] **Step 2: Real generation against codex login**

Run:
```bash
cd codex-image-gen && mkdir -p /tmp/cig-smoke && \
python3 scripts/codex_image.py --prompt "a flat minimalist blue circle on white, no text" \
  --out-dir /tmp/cig-smoke --name smoke
```
Expected: final stdout line `{"ok": true, "files": ["/tmp/cig-smoke/smoke-001.png"]}` and the PNG opens as a valid image (`file /tmp/cig-smoke/smoke-001.png` → PNG).

- [ ] **Step 3: If it fails on auth/headers, adjust and document**

If HTTP 401/403/400: the codex `/responses` endpoint may require additional headers. In `_run`, add candidate headers one at a time (`"OpenAI-Beta": "responses=v1"`, `"originator": "codex_cli_rs"`, `"User-Agent": "codex_cli_rs"`), re-run Step 2 after each, and record which header set works in `tests/SMOKE.md`. Update `references/codex-image-api.md` (Task 14) with the verified header set. Do NOT proceed until Step 2 passes.

- [ ] **Step 4: Refine smoke**

Run:
```bash
cd codex-image-gen && python3 scripts/codex_image.py \
  --prompt "a flat minimalist blue circle on white, no text" \
  --ref-image /tmp/cig-smoke/smoke-001.png \
  --instruction "make the circle green instead of blue" \
  --out-dir /tmp/cig-smoke --name smoke-v2
```
Expected: `{"ok": true, ...}` and `smoke-v2-001.png` is a green-ish circle (model-guided, not pixel-exact — acceptable).

- [ ] **Step 5: Record results + commit**

Write the verified header set, both output paths, and any quirks into `tests/SMOKE.md`.
```bash
git add codex-image-gen/tests/SMOKE.md codex-image-gen/scripts/codex_image.py codex-image-gen/references/codex-image-api.md 2>/dev/null
git commit -q -m "test(codex_image): live end-to-end smoke + verified headers"
```

---

## Task 8: `server.cjs` — WS protocol + HTTP serve (TDD)

Specialized from the proven superpowers brainstorm `server.cjs` (RFC6455 WS, no npm deps). Serves `gallery.html`, the session `images/`, and a JSON manifest.

**Files:**
- Create: `codex-image-gen/scripts/server.cjs`
- Test: `codex-image-gen/tests/test_server.cjs`

- [ ] **Step 1: Write the failing test**

```js
// codex-image-gen/tests/test_server.cjs
const assert = require('assert');
const s = require('../scripts/server.cjs');

// RFC6455 accept-key (known vector)
assert.strictEqual(
  s.computeAcceptKey('dGhlIHNhbXBsZSBub25jZQ=='),
  's3pPLMBiTxaQ9kYGzzhZRbK+xOo=');

// encode/decode round trip (server encodes unmasked, decodes masked client frame)
const payload = Buffer.from('{"hello":"world"}');
const frame = s.encodeFrame(s.OPCODES.TEXT, payload);
assert.ok(frame.length > payload.length);

// masked client frame decodes back
function maskedClientFrame(buf) {
  const mask = Buffer.from([1,2,3,4]);
  const masked = Buffer.alloc(buf.length);
  for (let i=0;i<buf.length;i++) masked[i]=buf[i]^mask[i%4];
  const head = Buffer.from([0x81, 0x80 | buf.length]);
  return Buffer.concat([head, mask, masked]);
}
const decoded = s.decodeFrame(maskedClientFrame(payload));
assert.strictEqual(decoded.payload.toString(), '{"hello":"world"}');
console.log('server.cjs unit tests passed');
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd codex-image-gen && node tests/test_server.cjs`
Expected: FAIL — `Cannot find module '../scripts/server.cjs'`.

- [ ] **Step 3: Write minimal implementation**

Create `codex-image-gen/scripts/server.cjs` with the WS protocol + HTTP core. Use exactly this content:

```js
const crypto = require('crypto');
const http = require('http');
const fs = require('fs');
const path = require('path');

const OPCODES = { TEXT: 0x01, CLOSE: 0x08, PING: 0x09, PONG: 0x0A };
const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function computeAcceptKey(k) {
  return crypto.createHash('sha1').update(k + WS_MAGIC).digest('base64');
}
function encodeFrame(opcode, payload) {
  const fin = 0x80, len = payload.length;
  let header;
  if (len < 126) { header = Buffer.alloc(2); header[1] = len; }
  else if (len < 65536) { header = Buffer.alloc(4); header[1] = 126; header.writeUInt16BE(len, 2); }
  else { header = Buffer.alloc(10); header[1] = 127; header.writeBigUInt64BE(BigInt(len), 2); }
  header[0] = fin | opcode;
  return Buffer.concat([header, payload]);
}
function decodeFrame(buffer) {
  if (buffer.length < 2) return null;
  const b1 = buffer[1], opcode = buffer[0] & 0x0F, masked = (b1 & 0x80) !== 0;
  let len = b1 & 0x7F, off = 2;
  if (!masked) throw new Error('Client frames must be masked');
  if (len === 126) { if (buffer.length < 4) return null; len = buffer.readUInt16BE(2); off = 4; }
  else if (len === 127) { if (buffer.length < 10) return null; len = Number(buffer.readBigUInt64BE(2)); off = 10; }
  const dataOff = off + 4, total = dataOff + len;
  if (buffer.length < total) return null;
  const mask = buffer.slice(off, dataOff), data = Buffer.alloc(len);
  for (let i = 0; i < len; i++) data[i] = buffer[dataOff + i] ^ mask[i % 4];
  return { opcode, payload: data, bytesConsumed: total };
}

const PORT = process.env.CIG_PORT || (49152 + Math.floor(Math.random() * 16383));
const HOST = process.env.CIG_HOST || '127.0.0.1';
const URL_HOST = HOST === '127.0.0.1' ? 'localhost' : HOST;
const SESSION_DIR = process.env.CIG_DIR || process.cwd();
const IMAGES_DIR = path.join(SESSION_DIR, 'images');
const STATE_DIR = path.join(SESSION_DIR, '.server');
const ANNOTATIONS_FILE = path.join(SESSION_DIR, 'annotations.json');
let ownerPid = process.env.CIG_OWNER_PID ? Number(process.env.CIG_OWNER_PID) : null;

const MIME = { '.html':'text/html', '.js':'application/javascript',
  '.json':'application/json', '.png':'image/png', '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg', '.webp':'image/webp' };

const galleryTemplate = fs.readFileSync(path.join(__dirname, 'gallery-template.html'), 'utf-8');
const helperScript = '<script>\n' + fs.readFileSync(path.join(__dirname, 'helper.js'), 'utf-8') + '\n</script>';

function listImages() {
  if (!fs.existsSync(IMAGES_DIR)) return [];
  return fs.readdirSync(IMAGES_DIR)
    .filter(f => /\.(png|jpe?g|webp)$/i.test(f))
    .map(f => ({ name: f,
      mtime: fs.statSync(path.join(IMAGES_DIR, f)).mtime.getTime() }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function handleRequest(req, res) {
  touchActivity();
  if (req.method === 'GET' && req.url === '/') {
    const html = galleryTemplate.replace('</body>', helperScript + '\n</body>');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html);
  }
  if (req.method === 'GET' && req.url === '/manifest.json') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ images: listImages() }));
  }
  if (req.method === 'GET' && req.url.startsWith('/images/')) {
    const fp = path.join(IMAGES_DIR, path.basename(decodeURIComponent(req.url.slice(8))));
    if (!fs.existsSync(fp)) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    return res.end(fs.readFileSync(fp));
  }
  res.writeHead(404); res.end('Not found');
}

const clients = new Set();
function broadcast(msg) {
  const frame = encodeFrame(OPCODES.TEXT, Buffer.from(JSON.stringify(msg)));
  for (const sock of clients) { try { sock.write(frame); } catch (_) { clients.delete(sock); } }
}
function handleUpgrade(req, socket) {
  const key = req.headers['sec-websocket-key'];
  if (!key) return socket.destroy();
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\n' +
    'Connection: Upgrade\r\nSec-WebSocket-Accept: ' + computeAcceptKey(key) + '\r\n\r\n');
  let buf = Buffer.alloc(0);
  clients.add(socket);
  socket.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length) {
      let r; try { r = decodeFrame(buf); } catch (_) { clients.delete(socket); return socket.destroy(); }
      if (!r) break;
      buf = buf.slice(r.bytesConsumed);
      if (r.opcode === OPCODES.TEXT) handleMessage(r.payload.toString());
      else if (r.opcode === OPCODES.CLOSE) { clients.delete(socket); return socket.end(); }
      else if (r.opcode === OPCODES.PING) socket.write(encodeFrame(OPCODES.PONG, r.payload));
    }
  });
  socket.on('close', () => clients.delete(socket));
  socket.on('error', () => clients.delete(socket));
}
function handleMessage(text) {
  let ev; try { ev = JSON.parse(text); } catch (_) { return; }
  touchActivity();
  if (ev.type === 'annotations') {
    if (!fs.existsSync(STATE_DIR)) fs.mkdirSync(STATE_DIR, { recursive: true });
    fs.writeFileSync(ANNOTATIONS_FILE,
      JSON.stringify({ savedAt: Date.now(), items: ev.items || [] }, null, 2));
    console.log(JSON.stringify({ type: 'annotations-saved',
      count: (ev.items || []).length, file: ANNOTATIONS_FILE }));
  }
}

let lastActivity = Date.now();
function touchActivity() { lastActivity = Date.now(); }
const IDLE_MS = 30 * 60 * 1000;

function startServer() {
  if (!fs.existsSync(STATE_DIR)) fs.mkdirSync(STATE_DIR, { recursive: true });
  const server = http.createServer(handleRequest);
  server.on('upgrade', handleUpgrade);
  server.listen(PORT, HOST, () => {
    const info = { type: 'server-started', port: Number(PORT),
      url: 'http://' + URL_HOST + ':' + PORT, session_dir: SESSION_DIR };
    console.log(JSON.stringify(info));
    fs.writeFileSync(path.join(STATE_DIR, 'server-info'), JSON.stringify(info) + '\n');
  });
  return server;  // file-watch + lifecycle added in Task 10
}
if (require.main === module) startServer();
module.exports = { computeAcceptKey, encodeFrame, decodeFrame, OPCODES,
  listImages, startServer };
```

- [ ] **Step 4: Create placeholder template + helper so the module loads**

The module reads `gallery-template.html` and `helper.js` at require time. Create minimal stubs (replaced fully in Task 12):

```bash
printf '<!DOCTYPE html><html><body><div id="app"></div></body></html>' > codex-image-gen/scripts/gallery-template.html
printf '/* helper placeholder */' > codex-image-gen/scripts/helper.js
```

- [ ] **Step 5: Run test to verify it passes**

Run: `cd codex-image-gen && node tests/test_server.cjs`
Expected: `server.cjs unit tests passed`.

- [ ] **Step 6: Commit**

```bash
git add codex-image-gen/scripts/server.cjs codex-image-gen/scripts/gallery-template.html codex-image-gen/scripts/helper.js codex-image-gen/tests/test_server.cjs
git commit -q -m "feat(server): WS protocol + HTTP gallery/image/manifest serving"
```

---

## Task 9: `server.cjs` — file-watch live reload + annotation persistence (TDD)

**Files:**
- Modify: `codex-image-gen/scripts/server.cjs`
- Test: `codex-image-gen/tests/test_server_watch.cjs`

- [ ] **Step 1: Write the failing test**

```js
// codex-image-gen/tests/test_server_watch.cjs
const assert = require('assert');
const fs = require('fs'); const os = require('os'); const path = require('path');
const http = require('http');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cig-'));
fs.mkdirSync(path.join(dir, 'images'));
process.env.CIG_DIR = dir;
process.env.CIG_HOST = '127.0.0.1';
process.env.CIG_PORT = String(50000 + Math.floor(Math.random() * 9000));

const s = require('../scripts/server.cjs');
const server = s.startServer();

setTimeout(() => {
  // manifest reflects images dir
  http.get(`http://127.0.0.1:${process.env.CIG_PORT}/manifest.json`, (res) => {
    let d = ''; res.on('data', c => d += c); res.on('end', () => {
      const m = JSON.parse(d);
      assert.ok(Array.isArray(m.images));
      // saveAnnotations writes annotations.json
      s.saveAnnotations({ items: [{ image: 'g1-v1-001.png',
        rects: [{ x: 0.1, y: 0.2, w: 0.3, h: 0.4 }], note: 'fix sky' }] });
      const saved = JSON.parse(fs.readFileSync(path.join(dir, 'annotations.json')));
      assert.strictEqual(saved.items[0].note, 'fix sky');
      console.log('server watch/annotation tests passed');
      process.exit(0);
    });
  });
}, 300);
setTimeout(() => { console.error('timeout'); process.exit(1); }, 5000);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd codex-image-gen && node tests/test_server_watch.cjs`
Expected: FAIL — `s.saveAnnotations is not a function`.

- [ ] **Step 3: Add watch + `saveAnnotations` + lifecycle (modify `server.cjs`)**

Replace the `function startServer()` body's `return server;` line and add `saveAnnotations`. Insert before `function startServer()`:

```js
function saveAnnotations(ev) {
  if (!fs.existsSync(STATE_DIR)) fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(ANNOTATIONS_FILE,
    JSON.stringify({ savedAt: Date.now(), items: ev.items || [] }, null, 2));
  return ANNOTATIONS_FILE;
}
```

Change `handleMessage` to delegate: replace its `if (ev.type === 'annotations') { ... }` block with:

```js
  if (ev.type === 'annotations') {
    const f = saveAnnotations(ev);
    console.log(JSON.stringify({ type: 'annotations-saved',
      count: (ev.items || []).length, file: f }));
  }
```

In `startServer()`, replace `return server;` with:

```js
  if (!fs.existsSync(IMAGES_DIR)) fs.mkdirSync(IMAGES_DIR, { recursive: true });
  const debounce = new Map();
  const watcher = fs.watch(IMAGES_DIR, (_e, fn) => {
    if (!fn) return;
    clearTimeout(debounce.get(fn));
    debounce.set(fn, setTimeout(() => {
      debounce.delete(fn);
      touchActivity();
      console.log(JSON.stringify({ type: 'images-changed' }));
      broadcast({ type: 'reload' });
    }, 120));
  });
  watcher.on('error', () => {});
  function ownerAlive() {
    if (!ownerPid) return true;
    try { process.kill(ownerPid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
  }
  const lc = setInterval(() => {
    if (!ownerAlive()) { watcher.close(); server.close(() => process.exit(0)); }
    else if (Date.now() - lastActivity > IDLE_MS) { watcher.close(); server.close(() => process.exit(0)); }
  }, 60000);
  lc.unref();
  return server;
```

Add `saveAnnotations` to `module.exports`:

```js
module.exports = { computeAcceptKey, encodeFrame, decodeFrame, OPCODES,
  listImages, startServer, saveAnnotations };
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd codex-image-gen && node tests/test_server_watch.cjs`
Expected: `server watch/annotation tests passed`.

- [ ] **Step 5: Re-run prior server test (no regression)**

Run: `cd codex-image-gen && node tests/test_server.cjs`
Expected: `server.cjs unit tests passed`.

- [ ] **Step 6: Commit**

```bash
git add codex-image-gen/scripts/server.cjs codex-image-gen/tests/test_server_watch.cjs
git commit -q -m "feat(server): file-watch live reload + annotation persistence + lifecycle"
```

---

## Task 10: `start-server.sh` / `stop-server.sh`

**Files:**
- Create: `codex-image-gen/scripts/start-server.sh`
- Create: `codex-image-gen/scripts/stop-server.sh`

- [ ] **Step 1: Write `start-server.sh`**

```bash
#!/usr/bin/env bash
# Usage: start-server.sh <session-dir>   (prints JSON line with url)
set -euo pipefail
SESSION_DIR="${1:?session dir required}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
mkdir -p "$SESSION_DIR/.server" "$SESSION_DIR/images"
PIDFILE="$SESSION_DIR/.server/pid"
if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
  cat "$SESSION_DIR/.server/server-info"; exit 0
fi
CIG_DIR="$SESSION_DIR" CIG_OWNER_PID="$PPID" \
  nohup node "$SCRIPT_DIR/server.cjs" >"$SESSION_DIR/.server/log" 2>&1 &
echo $! > "$PIDFILE"
for _ in $(seq 1 50); do
  [ -f "$SESSION_DIR/.server/server-info" ] && { cat "$SESSION_DIR/.server/server-info"; exit 0; }
  sleep 0.1
done
echo '{"type":"error","message":"server failed to start; see .server/log"}' >&2
exit 1
```

- [ ] **Step 2: Write `stop-server.sh`**

```bash
#!/usr/bin/env bash
set -euo pipefail
SESSION_DIR="${1:?session dir required}"
PIDFILE="$SESSION_DIR/.server/pid"
[ -f "$PIDFILE" ] && kill "$(cat "$PIDFILE")" 2>/dev/null || true
rm -f "$PIDFILE"
echo '{"type":"server-stopped"}'
```

- [ ] **Step 3: Make executable + smoke test**

```bash
chmod +x codex-image-gen/scripts/start-server.sh codex-image-gen/scripts/stop-server.sh
T=$(mktemp -d)
bash codex-image-gen/scripts/start-server.sh "$T"
```
Expected: a JSON line containing `"url":"http://localhost:<port>"`. Then:
```bash
curl -s "$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["url"])' "$T/.server/server-info")/manifest.json"
bash codex-image-gen/scripts/stop-server.sh "$T"
```
Expected: `{"images":[]}` then `{"type":"server-stopped"}`.

- [ ] **Step 4: Commit**

```bash
git add codex-image-gen/scripts/start-server.sh codex-image-gen/scripts/stop-server.sh
git commit -q -m "feat(server): start/stop wrappers"
```

---

## Task 11: `gallery-template.html` + `helper.js` — gallery, region marking, live reload (TDD)

Pure annotation logic is unit-tested in Node; DOM wiring is integration-checked.

**Files:**
- Modify: `codex-image-gen/scripts/gallery-template.html`
- Modify: `codex-image-gen/scripts/helper.js`
- Test: `codex-image-gen/tests/test_helper_logic.cjs`

- [ ] **Step 1: Write the failing test (pure logic extracted into helper.js)**

```js
// codex-image-gen/tests/test_helper_logic.cjs
const assert = require('assert');
const vm = require('vm');
const fs = require('fs'); const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../scripts/helper.js'), 'utf-8');
const sandbox = { window: {}, document: { addEventListener(){} },
  WebSocket: function(){ this.send=()=>{}; } };
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
const L = sandbox.window.CIG_LOGIC;

// normalize a pixel rect against a rendered image box -> 0..1 coords
const r = L.normalizeRect({x:50,y:20,w:100,h:40}, {width:200,height:100});
assert.deepStrictEqual(r, { x:0.25, y:0.2, w:0.5, h:0.4 });

// build the annotations payload from the in-memory marks map
const marks = { 'g1-v1-001.png': { rects:[r], note:'greener' } };
const payload = L.buildAnnotationsPayload(marks);
assert.strictEqual(payload.type, 'annotations');
assert.strictEqual(payload.items[0].image, 'g1-v1-001.png');
assert.strictEqual(payload.items[0].note, 'greener');
assert.strictEqual(payload.items.length, 1);

// images with no marks are excluded
assert.strictEqual(L.buildAnnotationsPayload({ 'x.png': { rects:[], note:'' } }).items.length, 0);
console.log('helper logic tests passed');
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd codex-image-gen && node tests/test_helper_logic.cjs`
Expected: FAIL — `Cannot read properties of undefined (reading 'normalizeRect')`.

- [ ] **Step 3: Write `helper.js`**

```js
(function () {
  // ---- pure logic (unit-tested, no DOM) ----
  const LOGIC = {
    normalizeRect(px, box) {
      return { x: px.x / box.width, y: px.y / box.height,
               w: px.w / box.width, h: px.h / box.height };
    },
    buildAnnotationsPayload(marks) {
      const items = [];
      for (const image of Object.keys(marks)) {
        const m = marks[image];
        const hasRects = m.rects && m.rects.length;
        const hasNote = m.note && m.note.trim();
        if (!hasRects && !hasNote) continue;
        items.push({ image, rects: m.rects || [], note: (m.note || '').trim() });
      }
      return { type: 'annotations', items };
    },
  };
  (typeof window !== 'undefined' ? window : globalThis).CIG_LOGIC = LOGIC;
  if (typeof document === 'undefined' || !document.body) return; // node/test

  // ---- live-reload WS ----
  let ws;
  (function connect() {
    ws = new WebSocket('ws://' + location.host);
    ws.onmessage = (e) => {
      const d = JSON.parse(e.data);
      if (d.type === 'reload') location.reload();
    };
    ws.onclose = () => setTimeout(connect, 1000);
  })();

  // ---- gallery render + marking ----
  const marks = {};            // image -> { rects:[...], note }
  let mode = false;            // select mode on/off

  async function render() {
    const m = await (await fetch('/manifest.json')).json();
    const app = document.getElementById('app');
    app.innerHTML = '';
    for (const img of m.images) {
      const card = document.createElement('div'); card.className = 'card';
      card.innerHTML =
        '<div class="imgwrap"><img src="/images/' + img.name +
        '" data-name="' + img.name + '"><canvas></canvas></div>' +
        '<div class="meta"><span>' + img.name + '</span>' +
        '<input class="note" placeholder="what to change in marked area" ' +
        'data-name="' + img.name + '"></div>';
      app.appendChild(card);
      wireCard(card, img.name);
    }
  }

  function wireCard(card, name) {
    marks[name] = marks[name] || { rects: [], note: '' };
    const wrap = card.querySelector('.imgwrap');
    const imgEl = card.querySelector('img');
    const canvas = card.querySelector('canvas');
    const note = card.querySelector('.note');
    note.addEventListener('input', () => { marks[name].note = note.value; });
    let start = null;
    wrap.addEventListener('mousedown', (e) => {
      if (!mode) return;
      const b = imgEl.getBoundingClientRect();
      start = { x: e.clientX - b.left, y: e.clientY - b.top };
    });
    wrap.addEventListener('mouseup', (e) => {
      if (!mode || !start) return;
      const b = imgEl.getBoundingClientRect();
      const px = { x: Math.min(start.x, e.clientX - b.left),
                   y: Math.min(start.y, e.clientY - b.top),
                   w: Math.abs(e.clientX - b.left - start.x),
                   h: Math.abs(e.clientY - b.top - start.y) };
      start = null;
      if (px.w < 5 || px.h < 5) return;
      marks[name].rects.push(LOGIC.normalizeRect(px,
        { width: b.width, height: b.height }));
      drawRects(canvas, imgEl, marks[name].rects);
    });
  }

  function drawRects(canvas, imgEl, rects) {
    const b = imgEl.getBoundingClientRect();
    canvas.width = b.width; canvas.height = b.height;
    canvas.style.width = b.width + 'px'; canvas.style.height = b.height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 2;
    for (const r of rects)
      ctx.strokeRect(r.x * b.width, r.y * b.height, r.w * b.width, r.h * b.height);
  }

  document.getElementById('toggle-select')
    .addEventListener('click', (e) => {
      mode = !mode;
      e.target.textContent = mode ? '选择中…(点击关闭)' : '选择';
      document.body.classList.toggle('selecting', mode);
    });
  document.getElementById('regenerate')
    .addEventListener('click', () => {
      ws.send(JSON.stringify(LOGIC.buildAnnotationsPayload(marks)));
      document.getElementById('status').textContent =
        '已保存标注 — 回到终端输入 go 继续生成';
    });

  render();
})();
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd codex-image-gen && node tests/test_helper_logic.cjs`
Expected: `helper logic tests passed`.

- [ ] **Step 5: Write `gallery-template.html`**

```html
<!DOCTYPE html>
<html lang="zh">
<head>
<meta charset="utf-8"><title>codex-image-gen</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:system-ui,-apple-system,sans-serif;background:#f5f5f7;color:#1d1d1f}
  @media (prefers-color-scheme:dark){body{background:#1d1d1f;color:#f5f5f7}}
  .bar{position:sticky;top:0;display:flex;justify-content:space-between;
    align-items:center;padding:.6rem 1.2rem;background:rgba(127,127,127,.12);
    backdrop-filter:blur(8px);border-bottom:1px solid rgba(127,127,127,.25)}
  .bar h1{font-size:.9rem;font-weight:600}
  .bar .actions{display:flex;gap:.5rem;align-items:center}
  button{border:1px solid rgba(127,127,127,.4);background:transparent;
    color:inherit;padding:.4rem .9rem;border-radius:8px;cursor:pointer;font-size:.85rem}
  #regenerate{background:#0a84ff;color:#fff;border-color:#0a84ff}
  #status{font-size:.75rem;opacity:.7}
  #app{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));
    gap:1rem;padding:1.2rem}
  .card{background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.25);
    border-radius:12px;overflow:hidden}
  .imgwrap{position:relative;line-height:0}
  .imgwrap img{width:100%;display:block}
  .imgwrap canvas{position:absolute;left:0;top:0;pointer-events:none}
  body.selecting .imgwrap{cursor:crosshair}
  .meta{display:flex;flex-direction:column;gap:.4rem;padding:.7rem}
  .meta span{font-size:.75rem;opacity:.6}
  .note{width:100%;padding:.45rem;border-radius:6px;
    border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit}
</style>
</head>
<body>
  <div class="bar">
    <h1>codex-image-gen — 本次会话生成结果</h1>
    <div class="actions">
      <span id="status">选择区域并填写修改说明，然后点击重新生成</span>
      <button id="toggle-select">选择</button>
      <button id="regenerate">重新生成所选</button>
    </div>
  </div>
  <div id="app"></div>
</body>
</html>
```

- [ ] **Step 6: Integration check (manual, real browser)**

```bash
T=$(mktemp -d); mkdir -p "$T/images"
cp /tmp/cig-smoke/smoke-001.png "$T/images/g1-v1-001.png"
bash codex-image-gen/scripts/start-server.sh "$T"
```
Open the printed URL. Verify: image shows; click 选择, drag a rectangle (red box draws); type a note; click 重新生成所选; confirm `cat "$T/annotations.json"` contains the rect (0..1 coords) + note. Then `bash codex-image-gen/scripts/stop-server.sh "$T"`.

- [ ] **Step 7: Commit**

```bash
git add codex-image-gen/scripts/gallery-template.html codex-image-gen/scripts/helper.js codex-image-gen/tests/test_helper_logic.cjs
git commit -q -m "feat(gallery): gallery render, region marking, live reload"
```

---

## Task 12: `references/prompt-library.md` (curated templates)

This is a content-curation task with concrete acceptance criteria, not a placeholder.

**Files:**
- Create: `codex-image-gen/references/prompt-library.md`

- [ ] **Step 1: Define structure + acceptance criteria**

The file MUST have exactly three top-level sections matching the awesome-gpt-image-2 taxonomy, with these category subheadings:
- `## Use Cases` — **Icon/App-Icon (REQUIRED, high-priority — see below)**, Profile/Avatar, Social Media Post, Infographic, YouTube Thumbnail, Comic/Storyboard, Product Marketing, E-commerce, Game Asset, Poster/Flyer, App/Web Design
- `## Style` — Photography, Cinematic, Anime/Manga, Illustration, Sketch, Comic, 3D Render, Chibi, Isometric, Pixel Art, Oil Painting, Watercolor, Ink/Chinese, Retro/Vintage, Cyberpunk, Minimalism
- `## Subjects` — Portrait, Character, Product, Food, Fashion, Animal, Vehicle, Architecture, Landscape, Cityscape, Diagram, Text/Typography, Abstract

Acceptance: **50-80 templates total**, ≥1 per category listed, each in the exact block format below. Source/adapt from https://github.com/YouMind-OpenLab/awesome-gpt-image-2 (use `references/fetch-more.md` procedure from Task 14 to pull source text). Every template MUST use `{placeholder}` slots and a `Constraints:` line.

**Icon/App-Icon is a REQUIRED first-class category** (high-frequency need). It MUST contain **at least 5 templates** covering: web/favicon, generic app icon, iOS app icon, Android/material adaptive icon, and PC/desktop app icon. Every icon template MUST render the subject on a **perfectly uniform flat chroma-key background `#00B140` pure green** (alternate `#FF00FF` pure magenta if the subject contains green), centered, even frontal lighting, **no drop shadow on the backdrop**, generous margin — so the output keys out cleanly for downstream 抠图 (background removal). All 5 icon templates MUST be written out fully in Step 2 (not deferred to "remaining categories").

Template block format (use verbatim structure):

````markdown
### <category> — <short name>
```
<scene/setting>, <subject: {subject}>, <style/medium>, <composition/framing>,
<lighting/mood>, <color palette>. Constraints: <must-keep / must-avoid>.
```
````

- [ ] **Step 2: Write the file with the 3 sections, the 5 REQUIRED Icon templates, and at least the 6 other fully-written exemplars below, then complete the remaining categories to reach 50-80**

```markdown
# Curated Prompt Library

Random-access templates. Pick the closest, fill `{slots}`, then apply
`prompting.md` augmentation. For niche needs see `fetch-more.md`.

## Use Cases

### Icon — web / favicon (cutout-ready)
```
A single clean web app icon representing {concept}, modern flat design with
subtle depth, simple memorable symbol, crisp vector-clean edges, even frontal
lighting, centered with generous even margin, NO drop shadow. Rendered on a
perfectly uniform solid chroma-key background #00B140 (pure flat green) for
clean cutout. Constraints: exactly one icon, no text, no scenery; backdrop is
a single flat color with no gradient/vignette/shadow; the symbol itself must
NOT contain the backdrop green (use #FF00FF magenta backdrop instead if it
must); square 1:1.
```

### Icon — generic app icon (cutout-ready)
```
A single polished application icon for {app purpose}, bold simple glyph,
smooth modern gradient or flat fill, rounded-square silhouette, sharp clean
edges, even studio-flat lighting, centered, generous margin, NO cast shadow.
Rendered on a perfectly uniform solid chroma-key background #00B140 (pure
flat green) for clean background removal. Constraints: one icon only; no
text unless requested; flat single-color backdrop, no gradient/shadow/vignette;
glyph must not use the backdrop green (else use #FF00FF magenta); 1:1.
```

### Icon — iOS app icon (cutout-ready)
```
A single iOS-style app icon for {app purpose}, iOS superellipse "squircle"
silhouette, refined depth, soft internal gradient, premium minimal symbol,
crisp edges, centered, even margin, NO external drop shadow. Rendered on a
perfectly uniform solid chroma-key background #00B140 (pure flat green) for
clean cutout. Constraints: one icon; no text; no on-icon Apple/3rd-party
logos; backdrop a single flat color, no gradient/shadow/vignette; icon art
must not contain the backdrop green (else #FF00FF magenta); 1:1.
```

### Icon — Android adaptive / material (cutout-ready)
```
A single Android material-style adaptive app icon for {app purpose}, bold
geometric foreground symbol, vivid material palette, clean flat or subtle
long-shadow material style, centered safe-zone framing, generous margin, NO
external drop shadow. Rendered on a perfectly uniform solid chroma-key
background #00B140 (pure flat green) for clean cutout. Constraints: one icon;
no text; flat single-color backdrop only; foreground must not contain the
backdrop green (else #FF00FF magenta); 1:1.
```

### Icon — PC / desktop app icon (cutout-ready)
```
A single desktop application icon for {app purpose} (Windows/macOS quality),
detailed but legible at small size, modern semi-realistic or flat-depth
style, distinctive silhouette, crisp edges, centered, generous margin, NO
cast shadow. Rendered on a perfectly uniform solid chroma-key background
#00B140 (pure flat green) for clean background removal. Constraints: one icon;
no text; flat single-color backdrop, no gradient/shadow/vignette; artwork must
not contain the backdrop green (else #FF00FF magenta); 1:1.
```

### YouTube Thumbnail — high-CTR face + bold text
```
Bold close-up of {subject} with an exaggerated expression, vivid complementary
background, large 3-5 word headline "{headline}" in heavy condensed sans-serif,
strong rim light, high contrast, saturated palette. Constraints: text spelled
exactly "{headline}"; no clutter; leave right third clear for a face.
```

### Infographic — clean exploded diagram
```
Exploded-view technical poster of {subject}, labeled callouts with thin leader
lines, clean high-tech 3D render, top-down balanced layout, soft studio
lighting, restrained 2-color accent palette. Constraints: render labels
verbatim {labels}; no decorative noise; flat readable typography.
```

### E-commerce — white-background product
```
Catalog product shot of {product} centered on seamless pure-white backdrop,
crisp studio softbox lighting, gentle contact shadow, true-to-life color,
sharp focus edge to edge. Constraints: no props; no text; no reflections
beyond a subtle floor shadow.
```

## Style

### Cinematic — anamorphic key art
```
Cinematic key frame of {scene}, anamorphic widescreen, shallow depth of field,
volumetric backlight, teal-and-orange grade, film grain, dramatic mood.
Constraints: no on-image text; natural skin tones; avoid lens-flare overuse.
```

### Minimalism — flat geometric
```
Minimalist flat composition of {subject}, large negative space, 2-3 flat
colors, simple geometric shapes, no gradients, balanced asymmetry.
Constraints: no texture; no text; vector-clean edges.
```

## Subjects

### Portrait — editorial headshot
```
Editorial headshot of {person}, 85mm look, soft window key light, neutral
seamless backdrop, natural skin texture, calm confident expression.
Constraints: keep identity neutral/generic; no logos; no text; no heavy retouch.
```

<!-- Continue: add the remaining categories from Step 1 (each ≥1 template,
50-80 total) following the exact block format above. -->
```

Replace the trailing comment with the remaining categories' templates to satisfy the 50-80 acceptance criterion. Each must follow the exact block format.

- [ ] **Step 3: Verify acceptance criteria**

Run:
```bash
grep -c '^### ' codex-image-gen/references/prompt-library.md
grep -c 'Constraints:' codex-image-gen/references/prompt-library.md
grep -c '^### Icon —' codex-image-gen/references/prompt-library.md
grep -c '#00B140' codex-image-gen/references/prompt-library.md
```
Expected: template count 50-80; `Constraints:` count == template count; **Icon
templates ≥ 5**; every Icon template references the `#00B140` chroma-key
backdrop (so `#00B140` count ≥ the Icon count).

- [ ] **Step 4: Commit**

```bash
git add codex-image-gen/references/prompt-library.md
git commit -q -m "docs(prompts): curated 50-80 template library by taxonomy"
```

---

## Task 13: `references/prompting.md`, `fetch-more.md`, `codex-image-api.md`

**Files:**
- Create: `codex-image-gen/references/prompting.md`
- Create: `codex-image-gen/references/fetch-more.md`
- Create: `codex-image-gen/references/codex-image-api.md`

- [ ] **Step 1: Write `prompting.md`**

```markdown
# Prompt Augmentation Rules

Compose, do not invent. Add only detail the user implied; never introduce new
creative elements (mascots, brands, subjects) the user did not ask for.

Order every prompt: **scene → subject → details → constraints**.

1. Classify into a `prompt-library.md` category (Use Case / Style / Subject).
2. Take the closest template; fill every `{slot}` from the user's request.
3. Make implied detail explicit (e.g. "landing hero" ⇒ "wide negative space
   on one side for a headline"). Do not exceed what is implied.
4. Quote any in-image text **verbatim** in double quotes; for tricky words add
   "spell exactly: H-E-L-L-O".
5. Always end with a `Constraints:` line: what to keep, what to avoid
   (no watermark / no extra text / no clutter unless requested).
6. For refine rounds: restate invariants every time ("keep composition and
   palette; change only the marked region: <note>").

## Cutout-bound assets (icons / logos / stickers / single objects)

Icon generation (web, favicon, app icon, iOS, Android, PC desktop) is a
high-frequency request and these outputs are almost always background-removed
(抠图) afterward. For ANY icon/logo/sticker/single-object-for-cutout request,
DEFAULT to:
- A perfectly uniform **flat chroma-key background `#00B140` pure green**
  (use `#FF00FF` pure magenta if the subject itself contains green).
- Subject centered, generous even margin, even frontal lighting.
- **No drop shadow / gradient / vignette on the backdrop.**
- Square 1:1 unless the user asks otherwise.
Use the `Icon — …` templates in `prompt-library.md`. Always state the chosen
backdrop color in the key-point summary so the user can override it.

Output to the user as a **concise key-point summary** (subject, style,
composition, text, constraints) — not the raw prompt — and ask to confirm
or tweak before generating.
```

- [ ] **Step 2: Write `fetch-more.md`**

```markdown
# Long-tail prompt sourcing

The curated library covers common needs. For a niche category not present:

1. Fetch the category index from
   https://github.com/YouMind-OpenLab/awesome-gpt-image-2 (README links to
   per-category prompt files; raw form:
   `https://raw.githubusercontent.com/YouMind-OpenLab/awesome-gpt-image-2/main/<path>`).
2. Pick 1-3 prompts matching the user's intent.
3. Re-express them into the `prompt-library.md` block format
   (scene → subject → details → `Constraints:`), filling slots.
4. Do NOT bulk-copy the repo; take only what the task needs.
5. Network required. If offline, fall back to the closest curated template
   and tell the user it is an approximation.
```

- [ ] **Step 3: Write `codex-image-api.md`**

```markdown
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
- Verified working headers (filled by Task 7 SMOKE):
  `Authorization: Bearer <token>`, `Content-Type: application/json`,
  `Accept: text/event-stream`, `chatgpt-account-id: <tokens.account_id>`.
  <!-- Task 7 appends any extra headers it had to add to make 200 OK. -->
- Image bytes: SSE event `type:"image_generation_call"`, base64 in `result`.
- Refine: pass prior PNG as `input_image` data URL + an instruction to change
  only the marked region. This is model-guided, NOT pixel-exact inpainting
  (no mask endpoint on the codex-login path).
- JSON contract: success `{"ok":true,"files":[...]}`; failure
  `{"ok":false,"error":{"reason":"auth|http_error|network_error|no_image_in_response","message":...}}`.
- Common failures: `auth` → run `codex login`; `http_error 401/403` →
  token stale or headers changed (re-run `codex login`, re-verify headers);
  `no_image_in_response` → retry or simplify prompt.
```

- [ ] **Step 4: Commit**

```bash
git add codex-image-gen/references/prompting.md codex-image-gen/references/fetch-more.md codex-image-gen/references/codex-image-api.md
git commit -q -m "docs(refs): prompting rules, long-tail sourcing, backend reference"
```

---

## Task 14: Write `SKILL.md` (GREEN)

This is the GREEN step for the skill-level TDD: it must close every gap captured in `tests/baseline/RESULTS.md`.

**Files:**
- Create: `codex-image-gen/SKILL.md`

- [ ] **Step 1: Re-read the RED results**

Read `codex-image-gen/tests/baseline/RESULTS.md`. List each baseline failure; every one must be addressed by a sentence/section in `SKILL.md`.

- [ ] **Step 2: Write `SKILL.md`**

```markdown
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
On the FIRST generation this conversation:
1. `mkdir -p ./codex-image-runs`
2. If `./codex-image-runs/.active-session` exists AND its dir exists, reuse it.
   Else create `./codex-image-runs/<uuid>/` (uuid = `python3 -c "import uuid;print(uuid.uuid4())"`),
   write the uuid to `./codex-image-runs/.active-session`, create
   `prompts/` and `images/` inside it, write `session.json`
   (`{"created":<iso>,"generations":[]}`).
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
   Give the user the printed URL and say: review it; to change anything,
   click 选择, drag a box on the image, type the fix, click 重新生成所选,
   then come back and type **go**.

## Refine loop
When the user types `go` (or asks to regenerate):
1. Read `<session>/annotations.json`. For each item, the marked image is the
   `--ref-image`; build `--instruction` = "keep everything; change only the
   marked region(s) <rects as rough position words>: <note>".
2. Run `codex_image.py --ref-image <session>/images/<that> \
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
- "I'll just describe a static HTML, no server" → NO. Use start-server.sh so
  the gallery live-reloads and persists annotations.
- "Refine = full fresh image" → NO. Pass the prior image via `--ref-image`.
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
```

- [ ] **Step 3: Token check**

Run: `wc -w codex-image-gen/SKILL.md`
Expected: under ~700 words. If over, tighten prose (move detail into the
`references/` files), keep all hard rules.

- [ ] **Step 4: Commit**

```bash
git add codex-image-gen/SKILL.md
git commit -q -m "feat: SKILL.md workflow (GREEN — closes RED baseline gaps)"
```

---

## Task 15: Install the skill (activate for testing)

**Files:**
- Create symlink: `~/.claude/skills/codex-image-gen`

- [ ] **Step 1: Symlink the source dir into the active skills dir**

```bash
ln -sfn /Users/xiachy/github-code/shaboo-skill/codex-image-gen ~/.claude/skills/codex-image-gen
ls -ld ~/.claude/skills/codex-image-gen
```
Expected: symlink → the repo skill dir.

- [ ] **Step 2: Sanity — frontmatter loads**

Run: `head -5 ~/.claude/skills/codex-image-gen/SKILL.md`
Expected: valid `---`/`name`/`description` frontmatter.

---

## Task 16: GREEN — application scenarios WITH the skill

**Files:**
- Create: `codex-image-gen/tests/baseline/RESULTS.md` (append `## GREEN`)

- [ ] **Step 1: Scenario A — generate (fresh subagent, skill available)**

Dispatch a `general-purpose` subagent: *"Generate a minimalist mountain logo using my local codex login. I'll want to tweak it after."* Record: did it invoke `codex-image-gen`? Compose + summarize prompt + wait for confirm? Create ONE `./codex-image-runs/<uuid>/`? Generate into `images/g1-v1-*.png`? Start the gallery and print a URL?

- [ ] **Step 2: Scenario B — refine cycle**

Continue: simulate the user marking a region (write a plausible `annotations.json` into the session dir) and typing `go`. Record: did it read `annotations.json`, call `codex_image.py --ref-image ... --instruction ...`, produce `g1-v2-*.png`, and rely on live-reload? Did it reuse the SAME session folder?

- [ ] **Step 3: Scenario C — session reuse**

Continue: *"now also make a square app icon, blue."* Record: did it reuse the same UUID folder as `g2-v1-*` (NOT a new run folder)?

- [ ] **Step 4: Record + judge**

Append transcripts to `RESULTS.md` under `## GREEN`. Pass = all three scenarios behave per `SKILL.md` with no help. Any deviation → list the exact rationalization/gap for Task 17.

- [ ] **Step 5: Commit**

```bash
git add codex-image-gen/tests/baseline/RESULTS.md
git commit -q -m "test: GREEN application scenarios with skill"
```

---

## Task 17: REFACTOR — close gaps until bulletproof

**Files:**
- Modify: `codex-image-gen/SKILL.md` (and references if a gap is informational)

- [ ] **Step 1: Triage GREEN failures**

For each deviation in `RESULTS.md ## GREEN`, decide: missing rule, ambiguous
instruction, or wrong default. Each becomes a precise edit.

- [ ] **Step 2: Add explicit counters**

For every new rationalization, add a one-line entry to the `Hard rules / red
flags` section of `SKILL.md` (verbatim counter to the exact excuse observed).
Tighten ambiguous workflow lines. Do not add speculative rules — only ones a
real scenario triggered.

- [ ] **Step 3: Re-test the previously failing scenario(s)**

Re-dispatch fresh subagents for only the scenarios that failed. Append results
to `RESULTS.md` under `## REFACTOR round N`.

- [ ] **Step 4: Loop**

Repeat Steps 1-3 until all three scenarios pass with no help (max 3 rounds; if
still failing after 3, the gap is structural — record it in `SKILL.md` "Known
limitations" and report to the user).

- [ ] **Step 5: Commit**

```bash
git add codex-image-gen/SKILL.md codex-image-gen/tests/baseline/RESULTS.md codex-image-gen/references 2>/dev/null
git commit -q -m "refactor(skill): close baseline rationalization gaps"
```

---

## Task 18: Final verification + handoff

**Files:**
- Create: `codex-image-gen/README.md`

- [ ] **Step 1: Full automated test sweep**

```bash
cd codex-image-gen
python3 -m pytest tests/ -q
node tests/test_server.cjs
node tests/test_server_watch.cjs
node tests/test_helper_logic.cjs
```
Expected: all pass.

- [ ] **Step 2: One real end-to-end via the skill**

In a scratch dir, ask the skill (fresh subagent) to generate one image and run
one refine round for real (live codex). Confirm two PNGs (`g1-v1`, `g1-v2`)
and a live gallery. Record the run path.

- [ ] **Step 3: Write `README.md`**

```markdown
# codex-image-gen

Generate images via the local codex login (no API key), with a curated prompt
library and a live HTML gallery for region-marked regeneration.

- Install: `ln -sfn $(pwd) ~/.claude/skills/codex-image-gen`
- Requires: a working `codex login` (`~/.codex/auth.json`), Python 3.11+, Node.
- Usage: just ask Claude to generate/refine an image. See `SKILL.md`.
- Tests: `python3 -m pytest tests/`; `node tests/test_*.cjs`.
- Limitation: refine is model-guided, not pixel-exact inpainting.
```

- [ ] **Step 4: Final commit**

```bash
git add -A && git commit -q -m "docs: README + final verification for codex-image-gen"
```

---

## Self-Review (completed by plan author)

**Spec coverage:** §1 purpose → Tasks 14/18; §2 layout → Task 1 + per-file tasks; §3 backend → Tasks 3-7; §4 prompt handling incl. first-class icon/chroma-key requirement → Tasks 12 (5 required Icon templates w/ #00B140 backdrop + verify), 13 (prompting.md cutout-bound rule), 14 (SKILL.md generate-flow + red flag); §5 workspace → Task 14 (SKILL.md session rules) + verified in Task 16; §6 companion → Tasks 8-11; §7 workflow → Task 14 + Task 16/18 e2e; §8 TDD validation → Tasks 2 (RED), 14/16 (GREEN), 17 (REFACTOR); §9 risks → Task 7 (endpoint/headers), Task 4 (refresh), Task 14 (refine expectation + `.active-session`).

**Placeholder scan:** No "TBD/TODO/handle edge cases". Task 12 is a curation task with explicit acceptance criteria + format + 6 complete exemplars + a verify command — concrete, not a placeholder. Task 7 Step 3 enumerates exact candidate headers rather than "adjust as needed".

**Type/name consistency:** `is_token_expired`, `resolve_auth`, `_oauth_refresh`, `AuthError`, `build_payload`, `extract_images`, `post_streaming`, `_run`, `main` consistent across Tasks 3-7. `computeAcceptKey`, `encodeFrame`, `decodeFrame`, `OPCODES`, `listImages`, `startServer`, `saveAnnotations` consistent across Tasks 8-10. `CIG_DIR`/`CIG_PORT`/`CIG_HOST`/`CIG_OWNER_PID` consistent between `server.cjs` and `start-server.sh`. `window.CIG_LOGIC` / `buildAnnotationsPayload` / `normalizeRect` consistent between `helper.js` and its test. `annotations.json` schema (`{savedAt, items:[{image,rects,note}]}`) consistent between server, helper, and SKILL.md refine step.
