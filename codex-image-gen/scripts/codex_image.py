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
        if not isinstance(exp, (int, float)):
            return True  # non-numeric exp -> treat as unparseable
    except Exception:
        return True
    return time.time() + TOKEN_EXPIRY_MARGIN_SECONDS >= float(exp)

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
        data["last_refresh"] = datetime.datetime.now(
            datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        with open(os.path.expanduser(auth_path), "w") as f:
            json.dump(data, f)
    return ("oauth", access, tokens.get("account_id"))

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
    ap.add_argument("--retries", type=int,
                    default=int(os.environ.get("CIG_RETRIES", "2")),
                    help="extra attempts on transient failures "
                         "(network / HTTP 5xx / empty stream)")
    return ap

def main(argv=None):
    args = build_arg_parser().parse_args(argv)
    prompt = args.prompt or sys.stdin.read().strip()
    payload = build_payload(prompt, args.size, args.quality, args.model,
                            args.ref_image, args.instruction)
    if args.dry_run:
        _emit({"ok": True, "dry_run": True, "payload": payload})
        return 0
    return _run(args, payload)

CHATGPT_BASE_URL = os.environ.get(
    "OPENAI_BASE_URL", "https://chatgpt.com/backend-api/codex")

def _api_url():
    base = CHATGPT_BASE_URL.rstrip("/")
    return base + "/responses" if "backend-api/codex" in base else base

def extract_images(sse_lines):
    """Return base64 image strings from image_generation_call SSE events.

    The Responses API streams events in the format:
      event: response.output_item.done
      data: {"type":"response.output_item.done","item":{"type":"image_generation_call","result":"<b64>",...}}

    A fallback also handles bare {"type":"image_generation_call","result":"<b64>"} events.
    """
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
        if not isinstance(ev, dict):
            continue
        etype = ev.get("type", "")
        # Primary: output_item.done wrapping an image_generation_call item
        if etype == "response.output_item.done":
            item = ev.get("item") or {}
            if item.get("type") == "image_generation_call":
                res = item.get("result")
                if res:
                    out.append(res)
        # Fallback: bare image_generation_call event (legacy / future)
        elif etype == "image_generation_call":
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

_EXIT_CODE = {"no_image_in_response": 3, "http_error": 4, "network_error": 5}

def _attempt_image(url, headers, payload, retries):
    """One image with transient-failure retries (chatgpt.com drops TLS
    mid-stream routinely). Returns (b64_image, attempts) or raises the
    terminal error as ("reason", "message", attempts) via _RunError."""
    last = None
    for attempt in range(1, retries + 2):
        try:
            imgs = extract_images(post_streaming(url, headers, payload))
            if imgs:
                return imgs[0], attempt
            last = ("no_image_in_response",
                    "no image_generation_call in stream")
        except urllib.error.HTTPError as e:
            last = ("http_error", f"{e.code} {e.reason}")
            if e.code < 500:
                raise _RunError(*last, attempt)   # 4xx: retry won't fix it
        except (urllib.error.URLError, OSError) as e:
            last = ("network_error", str(e))
        if attempt <= retries:
            time.sleep(min(2 * attempt, 5))
    raise _RunError(*last, retries + 1)

class _RunError(Exception):
    def __init__(self, reason, message, attempts):
        self.reason, self.message, self.attempts = reason, message, attempts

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
    attempts = 0
    # one image per call by design; --count makes N sequential calls
    for i in range(max(1, args.count)):
        try:
            b64, n = _attempt_image(url, headers, payload, args.retries)
        except _RunError as e:
            _emit({"ok": False, "error": {
                "reason": e.reason, "message": e.message,
                "attempts": attempts + e.attempts}})
            return _EXIT_CODE[e.reason]
        attempts += n
        outdir = os.path.expanduser(args.out_dir)
        os.makedirs(outdir, exist_ok=True)
        path = os.path.join(outdir, f"{args.name}-{i+1:03d}.png")
        with open(path, "wb") as f:
            f.write(base64.b64decode(b64))
        written.append(path)
    _emit({"ok": True, "files": written, "attempts": attempts})
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
