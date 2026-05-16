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
