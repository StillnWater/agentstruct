"""Harness A/B Experiment: change one primitive, run the same evals, get a diff.

Not just pass/fail — the delta: success 6/10 -> 8/10, cost $0.42 -> $0.31,
which cases flipped and in which direction. Langfuse shows traces, Build A
Harness shows runs; neither answers "did my change actually help?"

The confidence note is honest about the sample: with 3 eval cases a 1-case
swing is directional, not significant. Dry-run mode compares the cost gate
only, not answer quality — the table says so.
"""
from __future__ import annotations

from dataclasses import dataclass

from .evals import EvalResult, run_all_evals
from .runtime import Harness


@dataclass
class ABRow:
    case: str
    a_passed: bool
    b_passed: bool
    a_cost: float
    b_cost: float

    @property
    def flipped(self) -> bool:
        return self.a_passed != self.b_passed

    @property
    def direction(self) -> str:
        if self.a_passed == self.b_passed:
            return "same"
        return "improved" if self.b_passed else "regressed"


@dataclass
class ABResult:
    a_name: str
    b_name: str
    rows: list[ABRow]
    dry_run: bool

    @property
    def a_passed(self) -> int:
        return sum(r.a_passed for r in self.rows)

    @property
    def b_passed(self) -> int:
        return sum(r.b_passed for r in self.rows)

    @property
    def total(self) -> int:
        return len(self.rows)

    @property
    def a_cost(self) -> float:
        return sum(r.a_cost for r in self.rows)

    @property
    def b_cost(self) -> float:
        return sum(r.b_cost for r in self.rows)

    @property
    def verdict(self) -> str:
        if self.b_passed > self.a_passed:
            return f"{self.b_name} is better: {self.a_passed}/{self.total} -> {self.b_passed}/{self.total} passed"
        if self.b_passed < self.a_passed:
            return f"{self.b_name} is worse: {self.a_passed}/{self.total} -> {self.b_passed}/{self.total} passed"
        if self.b_cost < self.a_cost:
            return f"Same pass rate, {self.b_name} is cheaper: ${self.a_cost:.4f} -> ${self.b_cost:.4f}"
        if self.b_cost > self.a_cost:
            return f"Same pass rate, {self.b_name} costs more: ${self.a_cost:.4f} -> ${self.b_cost:.4f}"
        return "No difference."

    @property
    def confidence_note(self) -> str:
        n = self.total
        if n < 5:
            base = f"Small sample (n={n}) — a 1-case swing is directional, not significant. Add more eval cases before trusting this."
        elif n < 10:
            base = f"Modest sample (n={n}) — treat the delta as a signal, confirm with a second run."
        else:
            base = f"Sample n={n} — the delta is worth trusting if the cases cover real usage."
        if self.dry_run:
            base += " Dry-run compares the cost gate only, not answer quality."
        return base

    def table(self) -> str:
        lines = [
            f"{'case':<32} {'A':<6} {'B':<6} {'cost A':>9} {'cost B':>9}  delta",
            "-" * 78,
        ]
        for r in self.rows:
            a = "PASS" if r.a_passed else "FAIL"
            b = "PASS" if r.b_passed else "FAIL"
            mark = {"improved": "↑", "regressed": "↓", "same": " "}[r.direction]
            lines.append(f"{r.case:<32} {a:<6} {b:<6} ${r.a_cost:>8.4f} ${r.b_cost:>8.4f}  {mark} {r.direction}")
        lines.append("-" * 78)
        lines.append(f"{'TOTAL':<32} {self.a_passed}/{self.total:<4} {self.b_passed}/{self.total:<4} "
                     f"${self.a_cost:>8.4f} ${self.b_cost:>8.4f}")
        lines.append(self.verdict + ".")
        lines.append(self.confidence_note)
        return "\n".join(lines)


def run_ab(harness_a: Harness, harness_b: Harness,
           dry_run: bool = False) -> ABResult:
    """Run the same eval cases on two harnesses and diff the results.

    Both harnesses must carry the same eval cases (same names); the cases come
    from harness A, so run B against A's list to guarantee comparability.
    """
    results_a = run_all_evals(harness_a, dry_run=dry_run)
    results_b = run_all_evals(harness_b, dry_run=dry_run)
    by_name_b: dict[str, EvalResult] = {r.name: r for r in results_b}
    rows = [
        ABRow(case=r.name, a_passed=r.passed, b_passed=by_name_b[r.name].passed,
              a_cost=r.cost_usd, b_cost=by_name_b[r.name].cost_usd)
        for r in results_a if r.name in by_name_b
    ]
    return ABResult(a_name=harness_a.spec.name, b_name=harness_b.spec.name,
                    rows=rows, dry_run=dry_run)
