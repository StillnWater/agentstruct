"""Tests for the Milestone 3 export endpoints (server.py).

Proves the studio's Build action talks to the real exporter: a valid
spec produces a real package (manifest + sources + zip), an invalid
spec is refused with actionable errors, and a spec with lint errors
cannot be exported. No network, no model key.
"""
import io
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from fastapi.testclient import TestClient

from harnesslab.primitives import HarnessSpec
from harnesslab.server import app

client = TestClient(app)


def support_payload() -> dict:
    example = Path(__file__).resolve().parents[1] / "examples" / "support-agent" / "harness.json"
    return HarnessSpec.model_validate_json(example.read_text()).model_dump()


def test_preview_valid_spec_returns_manifest_and_sources():
    resp = client.post("/api/export/preview", json=support_payload())
    assert resp.status_code == 200
    body = resp.json()
    assert body["valid"] is True
    manifest = body["manifest"]
    assert manifest["package"] == "support_agent"
    assert manifest["root_dir"] == "support-agent-harness"
    assert manifest["exporter_version"] == "0.1.0"
    assert manifest["spec_hash"]
    assert manifest["file_count"] == len(body["files"])
    assert manifest["total_bytes"] > 0
    assert manifest["zip_sha256"]
    paths = [f["path"] for f in body["files"]]
    assert "src/support_agent/__main__.py" in paths
    assert "pyproject.toml" in paths
    assert "harness.yaml" in paths
    for f in body["files"]:
        assert f["size_bytes"] == len(f["content"].encode())
        assert f["sha256"]  # manifest hash present for every file


def test_preview_rejects_wrong_types_with_field_locations():
    resp = client.post("/api/export/preview", json={"name": "t", "context": {"max_tokens": "lots"}})
    assert resp.status_code == 200
    body = resp.json()
    assert body["valid"] is False
    assert body["manifest"] is None
    assert body["files"] == []
    assert any(err["loc"] == ["context", "max_tokens"] for err in body["errors"])


def test_preview_refuses_spec_with_lint_errors():
    payload = support_payload()
    payload["context"]["compact_at"] = 8000  # == max_tokens: lint error
    resp = client.post("/api/export/preview", json=payload)
    assert resp.status_code == 200
    body = resp.json()
    assert body["valid"] is False
    assert body["manifest"] is None
    assert "compact_at>=max_tokens" in body["blocked_by"]
    assert any(f["rule"] == "compact_at>=max_tokens" for f in body["findings"])


def test_preview_allows_warnings_but_reports_them():
    # No eval cases is a warning, not an error — export proceeds.
    payload = support_payload()
    payload["evals"] = []
    resp = client.post("/api/export/preview", json=payload)
    assert resp.status_code == 200
    body = resp.json()
    assert body["valid"] is True
    assert any(w["rule"] == "no-evals" for w in body["warnings"])


def test_download_returns_zip_matching_preview():
    preview = client.post("/api/export/preview", json=support_payload()).json()
    resp = client.post("/api/export/download", json=support_payload())
    assert resp.status_code == 200
    assert resp.headers["content-type"] == "application/zip"
    assert resp.headers["content-disposition"] == 'attachment; filename="support-agent-harness.zip"'
    assert resp.headers["x-export-spec-hash"] == preview["manifest"]["spec_hash"]
    with zipfile.ZipFile(io.BytesIO(resp.content)) as zf:
        names = zf.namelist()
        assert len(names) == preview["manifest"]["file_count"]
        assert all(n.startswith("support-agent-harness/") for n in names)
        assert all(not n.startswith("/") and ".." not in n for n in names)
        main = zf.read("support-agent-harness/src/support_agent/__main__.py").decode()
        assert "def main(" in main
        assert "import harnesslab" not in main


def test_download_refuses_invalid_spec_with_422():
    resp = client.post("/api/export/download", json={"name": "t", "cost": {"max_usd_per_run": "free"}})
    assert resp.status_code == 422
    detail = resp.json()["detail"]
    assert detail["valid"] is False
    assert detail["errors"]


def test_download_refuses_lint_error_spec_with_422():
    payload = support_payload()
    payload["guardrails"]["allowed_tools"] = ["x"]
    payload["guardrails"]["blocked"] = ["x"]  # contradiction: lint error
    resp = client.post("/api/export/download", json=payload)
    assert resp.status_code == 422
    assert "allowed-and-blocked" in resp.json()["detail"]["blocked_by"]
