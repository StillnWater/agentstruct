# HarnessSpec Schema Versioning Design

Status: implemented 2026-12-27 (`harnesslab/src/harnesslab/primitives.py`,
tests `harnesslab/tests/test_spec_versioning.py`). Closes issue #8.
Required by PRD §5.5: typed, versioned spec; migrations; unknown fields
must not be silently misinterpreted; deterministic serialization.

## Version scheme

- `schema_version: "MAJOR.MINOR"`, current `"1.0"`
  (`CURRENT_SCHEMA_VERSION`).
- Specs written before versioning have no field: treated as legacy
  `"0.0"` and migrated on load. Existing specs, examples, frontend
  payloads and generated packages keep working unchanged.
- A spec newer than the current version (any higher MAJOR or MINOR)
  is rejected with `UnsupportedSchemaVersionError` naming both
  versions. Malformed versions are rejected the same way.

## Loading contract

- `load_harness_spec(dict | json_str)` is the supported entry point
  for external spec data: migrate, then validate. Server payloads,
  CLI project files and generated-package `load_spec()` all route
  through it.
- Direct `HarnessSpec(...)` construction is strict: only the current
  version. Migration is explicit, never silent.
- Unknown fields are forbidden at every level (`extra="forbid"` on
  all spec models). A typo'd field is now a validation error naming
  the field, not silently dropped configuration.

## Migrations

`MIGRATIONS` maps `(from_version, to_version)` to a dict transform;
`migrate_spec_dict` walks the chain to the current version and fails
clearly if no path exists. First step: legacy `0.0 -> 1.0` stamps the
version; defaults are filled by validation, so legacy specs load
exactly as before.

Future schema changes (e.g. the Runtime Verification primitive) must:
1. Bump `CURRENT_SCHEMA_VERSION` (MINOR for additive, MAJOR for
   breaking).
2. Add one migration step from the previous version.
3. Add tests: old spec loads, new spec round-trips, invalid version
   fails, generated package still runs.

## Deterministic serialization

`spec_to_json(spec)` emits sorted keys with stable formatting and a
trailing newline: same spec, same bytes. Fingerprints and Git diffs
stay stable across machines.

## Compatibility notes

- Generated packages vendor `primitives.py` verbatim, so they inherit
  versioning/migration automatically; packages generated before this
  change carry a legacy spec and still load under new core code, and
  vice versa the new `schema_version` field is ignored by old
  vendored code (pydantic default) — no flag day.
- The Studio frontend does not send `schema_version` yet; the server
  migrates its payloads. Adding the field to frontend types/snapshot
  is a follow-up, not a blocker.
- Spec fingerprints change once (the version field is now part of the
  spec). This is expected and one-time.
