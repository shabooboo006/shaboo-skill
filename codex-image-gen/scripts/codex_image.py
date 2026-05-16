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
