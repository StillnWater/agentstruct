"""Evaluation datasets (Milestone 5A, PRD §5.18, F17).

A dataset is a reusable, versioned collection of EvalCase records that a
harness can be measured against. Datasets are owned by the Python core —
the frontend never keeps its own copy of the truth — and live on disk
under ``~/.agenstruct/datasets/`` (``AGENSTRUCT_DATASETS_DIR`` overrides
it, used by the tests):

    datasets/
    └── dataset_<12 hex>/
        ├── manifest.json    id, name, description, version, fingerprint,
        │                    timestamps, case count
        └── cases.jsonl      one EvalCase JSON object per line

Immutability rule: an evaluation record embeds the exact cases it ran
(see evaluations.py), so editing a dataset never rewrites history.
Editing a dataset bumps its ``version`` and recomputes its
``fingerprint`` (sha256 of the canonical case list), so a later
evaluation can prove it ran a different dataset version.

No database, no cloud. Writes are atomic (temp file + os.replace).
Dataset ids are generated server-side and matched against a strict
pattern on every read, so a crafted id can never escape the datasets
directory (path traversal). Names are free text; they never touch the
filesystem.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path

from pydantic import ValidationError

from .primitives import EvalCase

DATASET_ID_RE = re.compile(r"^dataset_[0-9a-f]{12}$")


def get_datasets_dir() -> Path:
    """Local dataset directory (PRD §5.18: local-first persistence)."""
    override = os.environ.get("AGENSTRUCT_DATASETS_DIR")
    if override:
        return Path(override)
    return Path.home() / ".agenstruct" / "datasets"


def dataset_fingerprint(cases: list[EvalCase]) -> str:
    """Deterministic fingerprint: sha256 of the canonical case list.

    The case *order* is part of the fingerprint — evaluation runs cases
    in list order, so a reordered dataset is a different dataset.
    """
    canonical = json.dumps(
        [json.loads(c.model_dump_json()) for c in cases],
        sort_keys=True,
    )
    return hashlib.sha256(canonical.encode()).hexdigest()


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _check_duplicate_names(cases: list[EvalCase]) -> str | None:
    """The first duplicated case name, or None. Names are the case id."""
    seen: set[str] = set()
    for case in cases:
        if case.name in seen:
            return case.name
        seen.add(case.name)
    return None


def _atomic_write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(text)
    os.replace(tmp, path)


@dataclass
class Dataset:
    id: str
    name: str
    description: str = ""
    created_at: str = ""
    updated_at: str = ""
    version: int = 1
    cases: list[EvalCase] = field(default_factory=list)

    @property
    def fingerprint(self) -> str:
        return dataset_fingerprint(self.cases)

    def manifest(self) -> dict:
        """Metadata only (no cases) — what list endpoints return."""
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
            "version": self.version,
            "case_count": len(self.cases),
            "fingerprint": self.fingerprint,
        }

    def to_dict(self) -> dict:
        """Full dataset, cases included — what the detail endpoint returns."""
        return {
            **self.manifest(),
            "cases": [json.loads(c.model_dump_json()) for c in self.cases],
        }


def _dataset_dir(datasets_dir: Path, dataset_id: str) -> Path:
    return datasets_dir / dataset_id


def _read_dataset(datasets_dir: Path, dataset_id: str) -> Dataset | None:
    """Read one dataset from disk, or None when it does not exist or
    its id fails the pattern check (never trust a path from a caller)."""
    if not DATASET_ID_RE.match(dataset_id):
        return None
    manifest_path = _dataset_dir(datasets_dir, dataset_id) / "manifest.json"
    cases_path = _dataset_dir(datasets_dir, dataset_id) / "cases.jsonl"
    try:
        manifest = json.loads(manifest_path.read_text())
        cases = [
            EvalCase.model_validate_json(line)
            for line in cases_path.read_text().splitlines()
            if line.strip()
        ]
    except (FileNotFoundError, json.JSONDecodeError, ValidationError, OSError):
        return None
    return Dataset(
        id=manifest.get("id", dataset_id),
        name=manifest.get("name", ""),
        description=manifest.get("description", ""),
        created_at=manifest.get("created_at", ""),
        updated_at=manifest.get("updated_at", ""),
        version=int(manifest.get("version", 1)),
        cases=cases,
    )


def _write_dataset(datasets_dir: Path, dataset: Dataset) -> None:
    """Persist a dataset atomically (manifest + cases file)."""
    ddir = _dataset_dir(datasets_dir, dataset.id)
    _atomic_write(
        ddir / "manifest.json",
        json.dumps(dataset.manifest(), indent=2, sort_keys=True),
    )
    cases_text = "".join(
        json.dumps(json.loads(c.model_dump_json()), sort_keys=True) + "\n"
        for c in dataset.cases
    )
    _atomic_write(ddir / "cases.jsonl", cases_text)


def list_datasets(datasets_dir: Path | None = None) -> list[Dataset]:
    """All datasets, newest first. Unreadable directories are skipped,
    never fatal — one corrupt folder must not hide the rest."""
    base = datasets_dir or get_datasets_dir()
    if not base.is_dir():
        return []
    out: list[Dataset] = []
    for child in sorted(base.iterdir(), key=lambda p: p.name):
        if not child.is_dir():
            continue
        ds = _read_dataset(base, child.name)
        if ds is not None:
            out.append(ds)
    out.sort(key=lambda d: d.created_at, reverse=True)
    return out


def get_dataset(dataset_id: str, datasets_dir: Path | None = None) -> Dataset | None:
    return _read_dataset(datasets_dir or get_datasets_dir(), dataset_id)


def create_dataset(
    name: str,
    description: str = "",
    cases: list[EvalCase] | None = None,
    datasets_dir: Path | None = None,
) -> tuple[Dataset | None, str | None]:
    """Create a dataset. Returns (dataset, None) or (None, error)."""
    if not name.strip():
        return None, "a dataset name is required."
    case_list = list(cases or [])
    dup = _check_duplicate_names(case_list)
    if dup is not None:
        return None, f"duplicate case name in dataset: {dup!r} — case names must be unique."
    now = _now()
    dataset = Dataset(
        id=f"dataset_{uuid.uuid4().hex[:12]}",
        name=name.strip(),
        description=description.strip(),
        created_at=now,
        updated_at=now,
        version=1,
        cases=case_list,
    )
    _write_dataset(datasets_dir or get_datasets_dir(), dataset)
    return dataset, None


def update_dataset(
    dataset_id: str,
    name: str | None = None,
    description: str | None = None,
    cases: list[EvalCase] | None = None,
    datasets_dir: Path | None = None,
) -> tuple[Dataset | None, str | None]:
    """Edit a dataset. Bumps ``version`` and recomputes the fingerprint,
    so evaluations that ran the old version stay provably different.
    Returns (dataset, None) or (None, error)."""
    base = datasets_dir or get_datasets_dir()
    dataset = _read_dataset(base, dataset_id)
    if dataset is None:
        return None, f"unknown dataset: {dataset_id}"
    if name is not None:
        if not name.strip():
            return None, "a dataset name is required."
        dataset.name = name.strip()
    if description is not None:
        dataset.description = description.strip()
    if cases is not None:
        dup = _check_duplicate_names(cases)
        if dup is not None:
            return None, f"duplicate case name in dataset: {dup!r} — case names must be unique."
        dataset.cases = list(cases)
    dataset.version += 1
    dataset.updated_at = _now()
    _write_dataset(base, dataset)
    return dataset, None


def delete_dataset(dataset_id: str, datasets_dir: Path | None = None) -> bool:
    """Delete a dataset directory. Returns False when it did not exist."""
    import shutil

    base = datasets_dir or get_datasets_dir()
    if not DATASET_ID_RE.match(dataset_id):
        return False
    target = _dataset_dir(base, dataset_id)
    if not target.is_dir():
        return False
    shutil.rmtree(target, ignore_errors=True)
    return True


def clone_dataset(
    dataset_id: str, datasets_dir: Path | None = None
) -> tuple[Dataset | None, str | None]:
    """Copy a dataset under a new id (version 1). The clone is an
    independent dataset — later edits to either do not affect the other."""
    base = datasets_dir or get_datasets_dir()
    source = _read_dataset(base, dataset_id)
    if source is None:
        return None, f"unknown dataset: {dataset_id}"
    return create_dataset(
        name=f"{source.name} (copy)",
        description=source.description,
        cases=[EvalCase.model_validate(c.model_dump()) for c in source.cases],
        datasets_dir=base,
    )


def parse_cases_jsonl(text: str) -> tuple[list[EvalCase], list[dict]]:
    """Validate JSONL text: one EvalCase JSON object per line.

    Returns (valid_cases, errors) where each error names its line and
    the Pydantic failure. Valid lines are never discarded because a
    later line is bad — the caller reports the summary (imported /
    rejected) instead of silently dropping records.
    """
    cases: list[EvalCase] = []
    errors: list[dict] = []
    seen: set[str] = set()
    for lineno, line in enumerate(text.splitlines(), start=1):
        if not line.strip():
            continue
        try:
            case = EvalCase.model_validate_json(line)
        except (ValidationError, json.JSONDecodeError) as exc:
            errors.append({"line": lineno, "error": str(exc)})
            continue
        if case.name in seen:
            errors.append({
                "line": lineno,
                "error": f"duplicate case name: {case.name!r}",
            })
            continue
        seen.add(case.name)
        cases.append(case)
    return cases, errors


def import_cases_jsonl(
    dataset_id: str, text: str, datasets_dir: Path | None = None
) -> tuple[dict | None, str | None]:
    """Append the valid records from JSONL text to a dataset.

    Returns (summary, None) or (None, error). The summary reports how
    many records were imported and rejected, with per-line errors for
    every rejected record — nothing is silently discarded. Records that
    duplicate a name already in the dataset are rejected, not merged.
    """
    base = datasets_dir or get_datasets_dir()
    dataset = _read_dataset(base, dataset_id)
    if dataset is None:
        return None, f"unknown dataset: {dataset_id}"
    new_cases, errors = parse_cases_jsonl(text)
    existing = {c.name for c in dataset.cases}
    imported: list[EvalCase] = []
    for case in new_cases:
        if case.name in existing:
            errors.append({
                "line": None,
                "error": f"duplicate case name (already in dataset): {case.name!r}",
            })
            continue
        existing.add(case.name)
        imported.append(case)
    if imported:
        dataset.cases.extend(imported)
        dataset.version += 1
        dataset.updated_at = _now()
        _write_dataset(base, dataset)
    return {
        "imported": len(imported),
        "rejected": len(errors),
        "errors": errors,
        "dataset": dataset.to_dict(),
    }, None


def export_cases_jsonl(dataset: Dataset) -> str:
    """The dataset's cases as JSONL (the import format, round-trippable)."""
    return "".join(
        json.dumps(json.loads(c.model_dump_json()), sort_keys=True) + "\n"
        for c in dataset.cases
    )
