"""HarnessSpec schema versioning + migrations (PRD §5.5)."""
import json

import pytest
from pydantic import ValidationError

from harnesslab.primitives import (
    CURRENT_SCHEMA_VERSION,
    HarnessSpec,
    UnsupportedSchemaVersionError,
    load_harness_spec,
    migrate_spec_dict,
    spec_to_json,
)

LEGACY = {"name": "support-agent", "model": "gpt-4o-mini",
          "guardrails": {"blocked": ["delete_account"]}}


def test_new_spec_carries_current_version():
    assert HarnessSpec(name="x").schema_version == CURRENT_SCHEMA_VERSION == "1.0"


def test_legacy_spec_without_version_migrates():
    spec = load_harness_spec(dict(LEGACY))
    assert spec.schema_version == "1.0"
    assert spec.guardrails.blocked == ["delete_account"]
    assert spec.cost.max_usd_per_run == 0.50  # defaults filled


def test_legacy_json_string_migrates():
    spec = load_harness_spec(json.dumps(LEGACY))
    assert spec.name == "support-agent"


def test_current_version_loads_unchanged():
    data = HarnessSpec(name="x").model_dump()
    assert load_harness_spec(data).model_dump() == data


def test_future_version_rejected_clearly():
    with pytest.raises(UnsupportedSchemaVersionError, match="newer"):
        load_harness_spec({"name": "x", "schema_version": "2.0"})
    with pytest.raises(UnsupportedSchemaVersionError, match="newer"):
        load_harness_spec({"name": "x", "schema_version": "1.1"})


def test_malformed_version_rejected():
    for bad in ["v1", "1", "one.point.oh", ""]:
        if bad == "":
            continue  # empty treated as legacy/absent
        with pytest.raises(UnsupportedSchemaVersionError):
            load_harness_spec({"name": "x", "schema_version": bad})


def test_direct_construction_is_strict():
    with pytest.raises(ValidationError):
        HarnessSpec(name="x", schema_version="0.9")


def test_unknown_top_level_field_rejected():
    with pytest.raises(ValidationError, match="surprise"):
        load_harness_spec({"name": "x", "surprise": True})


def test_unknown_nested_field_rejected():
    with pytest.raises(ValidationError, match="surprise"):
        load_harness_spec({"name": "x", "guardrails": {"surprise": []}})


def test_migrate_is_idempotent():
    once = migrate_spec_dict(dict(LEGACY))
    assert migrate_spec_dict(once) == once


def test_deterministic_serialization():
    spec = load_harness_spec(dict(LEGACY))
    a, b = spec_to_json(spec), spec_to_json(load_harness_spec(spec_to_json(spec)))
    assert a == b
    assert list(json.loads(a).keys()) == sorted(json.loads(a).keys())
    assert json.loads(a)["schema_version"] == "1.0"


def test_round_trip_preserves_spec():
    spec = HarnessSpec(name="x", model="mock")
    assert load_harness_spec(spec_to_json(spec)) == spec
