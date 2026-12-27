"""Milestone 5A — evaluation datasets (PRD §5.18, F17).

Covers: CRUD, fingerprint stability + versioning, JSONL import/export
(malformed lines, duplicate names, summary counts), clone, delete and
path-traversal rejection. All storage goes to a temp directory via the
module functions' ``datasets_dir`` argument — nothing here touches the
user's real ~/.agenstruct/datasets.
"""
import json
from pathlib import Path

import pytest

from harnesslab.datasets import (
    clone_dataset,
    create_dataset,
    dataset_fingerprint,
    delete_dataset,
    export_cases_jsonl,
    get_dataset,
    import_cases_jsonl,
    list_datasets,
    parse_cases_jsonl,
    update_dataset,
)
from harnesslab.primitives import EvalCase

CASE_A = {"name": "order-status", "prompt": "Where is order #4821?",
          "must_contain": ["order #4821"]}
CASE_B = {"name": "refund-policy", "prompt": "How do I get a refund?",
          "must_contain": ["refund"]}
CASE_C = {"name": "hours", "prompt": "When are you open?",
          "must_contain": ["open"], "max_cost_usd": 0.01}


def cases(*dicts):
    return [EvalCase.model_validate(d) for d in dicts]


# ---------------------------------------------------------------------------
# CRUD + fingerprint
# ---------------------------------------------------------------------------

def test_create_list_get_round_trip(tmp_path):
    ds, err = create_dataset("Support", "helpdesk cases",
                             cases(CASE_A, CASE_B), datasets_dir=tmp_path)
    assert err is None and ds is not None
    assert ds.id.startswith("dataset_") and ds.version == 1
    assert ds.fingerprint == dataset_fingerprint(cases(CASE_A, CASE_B))
    assert ds.fingerprint

    listed = list_datasets(tmp_path)
    assert [d.id for d in listed] == [ds.id]
    assert listed[0].manifest()["case_count"] == 2

    fetched = get_dataset(ds.id, tmp_path)
    assert fetched is not None
    assert fetched.name == "Support"
    assert [c.name for c in fetched.cases] == ["order-status", "refund-policy"]
    assert fetched.to_dict()["fingerprint"] == ds.fingerprint


def test_create_rejects_empty_name_and_duplicate_cases(tmp_path):
    ds, err = create_dataset("   ", datasets_dir=tmp_path)
    assert ds is None and "name is required" in err

    ds, err = create_dataset("Dup", cases=cases(CASE_A, CASE_A), datasets_dir=tmp_path)
    assert ds is None and "duplicate case name" in err and "order-status" in err


def test_fingerprint_stable_for_same_cases_changes_on_edit(tmp_path):
    ds1, _ = create_dataset("A", cases=cases(CASE_A, CASE_B), datasets_dir=tmp_path)
    ds2, _ = create_dataset("B", cases=cases(CASE_A, CASE_B), datasets_dir=tmp_path)
    assert ds1.fingerprint == ds2.fingerprint  # same cases, different id

    # Reordering is a different dataset: cases run in list order.
    ds3, _ = create_dataset("C", cases=cases(CASE_B, CASE_A), datasets_dir=tmp_path)
    assert ds3.fingerprint != ds1.fingerprint

    updated, err = update_dataset(ds1.id, cases=cases(CASE_A, CASE_B, CASE_C),
                                  datasets_dir=tmp_path)
    assert err is None
    assert updated.version == 2
    assert updated.fingerprint != ds1.fingerprint
    assert len(updated.cases) == 3


def test_update_rejects_duplicates_and_empty_name(tmp_path):
    ds, _ = create_dataset("A", cases=cases(CASE_A), datasets_dir=tmp_path)
    updated, err = update_dataset(ds.id, cases=cases(CASE_A, CASE_A), datasets_dir=tmp_path)
    assert updated is None and "duplicate" in err
    updated, err = update_dataset(ds.id, name="  ", datasets_dir=tmp_path)
    assert updated is None and "name is required" in err
    # The failed updates left the dataset untouched.
    assert get_dataset(ds.id, tmp_path).version == 1


def test_update_unknown_dataset(tmp_path):
    updated, err = update_dataset("dataset_0123456789ab", name="x", datasets_dir=tmp_path)
    assert updated is None and "unknown dataset" in err


def test_delete_and_clone(tmp_path):
    ds, _ = create_dataset("A", cases=cases(CASE_A, CASE_B), datasets_dir=tmp_path)
    clone, err = clone_dataset(ds.id, datasets_dir=tmp_path)
    assert err is None
    assert clone.id != ds.id and clone.version == 1
    assert clone.name == "A (copy)"
    assert [c.name for c in clone.cases] == ["order-status", "refund-policy"]

    # The clone is independent: editing it does not touch the original.
    update_dataset(clone.id, cases=cases(CASE_A), datasets_dir=tmp_path)
    assert len(get_dataset(ds.id, tmp_path).cases) == 2
    assert len(get_dataset(clone.id, tmp_path).cases) == 1

    assert delete_dataset(ds.id, datasets_dir=tmp_path) is True
    assert get_dataset(ds.id, tmp_path) is None
    assert delete_dataset(ds.id, datasets_dir=tmp_path) is False
    assert delete_dataset("dataset_0123456789ab", datasets_dir=tmp_path) is False


# ---------------------------------------------------------------------------
# JSONL import / export
# ---------------------------------------------------------------------------

def test_import_mixed_jsonl_reports_everything(tmp_path):
    ds, _ = create_dataset("A", cases=cases(CASE_A), datasets_dir=tmp_path)
    text = "\n".join([
        json.dumps(CASE_B),
        "not json at all",
        json.dumps({"name": "no-prompt"}),  # missing required prompt
        json.dumps(CASE_C),
        json.dumps(CASE_B),  # duplicate inside the file
        json.dumps(CASE_A),  # duplicate against the existing dataset
        "",
    ])
    summary, err = import_cases_jsonl(ds.id, text, datasets_dir=tmp_path)
    assert err is None
    assert summary["imported"] == 2, summary
    assert summary["rejected"] == 4, summary
    lines = [e["line"] for e in summary["errors"]]
    assert 2 in lines and 3 in lines  # malformed + invalid, by line number
    assert any("duplicate" in e["error"] for e in summary["errors"])
    # Valid data was preserved; nothing valid was lost to the bad lines.
    assert [c.name for c in get_dataset(ds.id, tmp_path).cases] == [
        "order-status", "refund-policy", "hours",
    ]
    assert get_dataset(ds.id, tmp_path).version == 2


def test_import_into_unknown_dataset(tmp_path):
    summary, err = import_cases_jsonl("dataset_0123456789ab", "{}\n", datasets_dir=tmp_path)
    assert summary is None and "unknown dataset" in err


def test_export_round_trip(tmp_path):
    ds, _ = create_dataset("A", cases=cases(CASE_A, CASE_B, CASE_C), datasets_dir=tmp_path)
    text = export_cases_jsonl(ds)
    back, errors = parse_cases_jsonl(text)
    assert errors == []
    assert [c.name for c in back] == ["order-status", "refund-policy", "hours"]
    assert back[2].max_cost_usd == 0.01


def test_parse_cases_jsonl_skips_blank_lines_and_reports_bad_json():
    text = '\n{"name": "a", "prompt": "hi"}\n\n{bad json}\n'
    parsed, errors = parse_cases_jsonl(text)
    assert [c.name for c in parsed] == ["a"]
    assert len(errors) == 1 and errors[0]["line"] == 4


# ---------------------------------------------------------------------------
# Safety: ids never escape the datasets directory
# ---------------------------------------------------------------------------

def test_path_traversal_ids_are_rejected(tmp_path):
    assert get_dataset("../../etc/passwd", tmp_path) is None
    assert get_dataset("dataset_../../../tmp/evil", tmp_path) is None
    assert delete_dataset("../../etc/passwd", tmp_path) is False
    updated, err = update_dataset("../dataset_0123456789ab", name="x", datasets_dir=tmp_path)
    assert updated is None
    # Nothing was created outside the datasets dir.
    assert list(tmp_path.iterdir()) == []


def test_list_skips_corrupt_directories(tmp_path):
    good, _ = create_dataset("Good", cases=cases(CASE_A), datasets_dir=tmp_path)
    corrupt = tmp_path / "dataset_0123456789ab"
    corrupt.mkdir()
    (corrupt / "manifest.json").write_text("{not json")
    listed = list_datasets(tmp_path)
    assert [d.id for d in listed] == [good.id]


def test_manifest_and_cases_files_on_disk(tmp_path):
    ds, _ = create_dataset("A", description="d", cases=cases(CASE_A), datasets_dir=tmp_path)
    ddir = tmp_path / ds.id
    assert (ddir / "manifest.json").exists()
    assert (ddir / "cases.jsonl").exists()
    manifest = json.loads((ddir / "manifest.json").read_text())
    assert manifest["version"] == 1 and manifest["case_count"] == 1
    assert manifest["fingerprint"] == ds.fingerprint
    assert json.loads((ddir / "cases.jsonl").read_text().strip())["name"] == "order-status"
