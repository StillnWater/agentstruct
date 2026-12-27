"""CLI: harnesslab init / export / run / eval / replay / lint / ab / serve.

init    scaffold a canvas project (harness.json + evals.yaml)
export  render harness.json -> harness.py (clean Python you own)
run     run the exported harness locally, log a JSONL trace
eval    run the eval cases, show pass/fail + cost
replay  step through a saved trace turn-by-turn (no model call, $0)
lint    check the harness config for broken primitives before you run
ab      run the same evals on two harnesses and diff the results
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .ab import run_ab
from .autopsy import autopsy_for_result
from .evals import run_all_evals
from .export import export_harness
from .lint import lint_spec
from .package import write_package
from .primitives import HarnessSpec, load_harness_spec
from .runtime import Harness


def _load_spec(project: Path) -> HarnessSpec:
    return load_harness_spec((project / "harness.json").read_text())


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="harnesslab")
    sub = p.add_subparsers(dest="cmd", required=True)

    p_init = sub.add_parser("init")
    p_init.add_argument("name")
    p_exp = sub.add_parser("export")
    p_exp.add_argument("project")
    p_bld = sub.add_parser("build")
    p_bld.add_argument("project")
    p_bld.add_argument("--out", default=".",
                       help="directory to write the package into (default: current dir)")
    p_run = sub.add_parser("run")
    p_run.add_argument("project")
    p_run.add_argument("--prompt", required=True)
    p_eval = sub.add_parser("eval")
    p_eval.add_argument("project")
    p_eval.add_argument("--dry-run", action="store_true")
    p_eval.add_argument("--autopsy", action="store_true",
                        help="explain each failure in harness terms")
    p_rep = sub.add_parser("replay")
    p_rep.add_argument("trace")
    p_lint = sub.add_parser("lint")
    p_lint.add_argument("project")
    p_ab = sub.add_parser("ab")
    p_ab.add_argument("project_a")
    p_ab.add_argument("project_b")
    p_ab.add_argument("--dry-run", action="store_true")
    p_srv = sub.add_parser("serve")
    p_srv.add_argument("--host", default="127.0.0.1")
    p_srv.add_argument("--port", type=int, default=8000)

    args = p.parse_args(argv)
    if args.cmd == "init":
        project = Path(args.name)
        project.mkdir(exist_ok=True)
        spec = HarnessSpec(name=args.name)
        (project / "harness.json").write_text(spec.model_dump_json(indent=2))
        (project / "evals.yaml").write_text("# one eval case per block; see examples/support-agent/evals.yaml\n")
        print(f"created {project}/harness.json — open the canvas, drag in primitives, export.")
        return 0

    if args.cmd == "export":
        project = Path(args.project)
        code = export_harness(_load_spec(project))
        out = project / "harness.py"
        out.write_text(code)
        print(f"wrote {out} — clean Python, runs with just LiteLLM + Pydantic.")
        return 0

    if args.cmd == "build":
        spec = _load_spec(Path(args.project))
        errors = [f for f in lint_spec(spec) if f.severity == "error"]
        if errors:
            for f in errors:
                print(str(f))
            print(f"build refused: {len(errors)} lint error(s) — fix them, then build again.")
            return 1
        build = write_package(spec, Path(args.out))
        print(f"built {build.root_dir}/ — {len(build.files)} files, "
              f"{build.total_bytes} bytes, spec {build.spec_hash[:12]}")
        print(f"run it: cd {build.root_dir} && pip install -e . && "
              f"python -m {build.package} run \"Hello\" --mock")
        return 0

    if args.cmd == "run":
        harness = Harness(spec=_load_spec(Path(args.project)))
        ans = harness.run(args.prompt)
        if ans.blocked:
            print("BLOCKED:", ans.block_reason)
            return 1
        print(ans.text)
        print(f"| cost ${ans.cost_usd:.4f} | trace: {ans.trace_path}")
        return 0

    if args.cmd == "eval":
        harness = Harness(spec=_load_spec(Path(args.project)))
        results = run_all_evals(harness, dry_run=args.dry_run)
        passed = sum(r.passed for r in results)
        for r in results:
            mark = "PASS" if r.passed else "FAIL"
            print(f"[{mark}] {r.name}  ${r.cost_usd:.4f}" + ("" if r.passed else f"  — {'; '.join(r.failures)}"))
            if args.autopsy and not r.passed:
                print(f"      autopsy → {autopsy_for_result(harness.spec, r)}")
        print(f"{passed}/{len(results)} passed, total ${sum(r.cost_usd for r in results):.4f}")
        return 0 if passed == len(results) else 1

    if args.cmd == "lint":
        spec = _load_spec(Path(args.project))
        findings = lint_spec(spec)
        if not findings:
            print(f"{spec.name}: clean — no lint findings.")
            return 0
        errors = sum(f.severity == "error" for f in findings)
        for f in findings:
            print(str(f))
        print(f"{len(findings)} finding(s), {errors} error(s)")
        return 1 if errors else 0

    if args.cmd == "ab":
        a = Harness(spec=_load_spec(Path(args.project_a)))
        b = Harness(spec=_load_spec(Path(args.project_b)))
        print(run_ab(a, b, dry_run=args.dry_run).table())
        return 0

    if args.cmd == "serve":
        from .server import main as serve_main

        return serve_main(["--host", args.host, "--port", str(args.port)])

    if args.cmd == "replay":
        for line in Path(args.trace).read_text().splitlines():
            print(json.dumps(json.loads(line), indent=2))
        return 0

    return 0


if __name__ == "__main__":
    sys.exit(main())
