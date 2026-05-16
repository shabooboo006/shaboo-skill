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
