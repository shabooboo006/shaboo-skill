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
    assert "data:image/png;base64," in blob

def test_dry_run_prints_payload(capsys, monkeypatch, tmp_path):
    authf = tmp_path / "auth.json"
    authf.write_text(json.dumps({"OPENAI_API_KEY": "sk-x", "tokens": {}}))
    rc = ci.main(["--prompt", "hello world", "--dry-run",
                  "--auth-file", str(authf), "--out-dir", str(tmp_path)])
    out = json.loads(capsys.readouterr().out)
    assert rc == 0 and out["dry_run"] is True
    assert out["payload"]["tools"][0]["type"] == "image_generation"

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

def test_token_expired_true_when_exp_not_numeric():
    assert ci.is_token_expired(_jwt("1900000000")) is True  # string exp -> expired
