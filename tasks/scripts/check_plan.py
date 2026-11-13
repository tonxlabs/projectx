#!/usr/bin/env python3
"""Validate task metadata, dependencies, phase ordering and local file links.

Canonical task cards live in tasks/NN-*.md. This checker does not execute their
acceptance tests or certify implementation readiness. --write-index refreshes
the derived task-index.json; review that artifact with the Markdown sources.
"""
from __future__ import annotations

import argparse
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TASKS = ROOT / "tasks"
HEADER = re.compile(r"^## ([A-Z]{3}-\d{3}) — (.+)$", re.M)


def parse_cards() -> tuple[dict, list[str]]:
    cards, errors = {}, []
    for path in sorted(TASKS.glob("[0-9][0-9]-*.md")):
        source = path.read_text(encoding="utf-8")
        matches = list(HEADER.finditer(source))
        if not matches:
            errors.append(f"{path.name}: no task cards")
        for n, match in enumerate(matches):
            task_id, title = match.groups()
            body = source[match.end():matches[n + 1].start() if n + 1 < len(matches) else len(source)]
            fields = dict(re.findall(r"^- (Status|Gate|Owner|Size|Depends on):\s*(.+)$", body, re.M))
            for field in ("Status", "Gate", "Owner", "Size", "Depends on"):
                if not fields.get(field):
                    errors.append(f"{task_id}: missing {field}")
            for required in ("Scope", "Acceptance", "Evidence"):
                if not re.search(rf"(?:\*\*{required}:?\*\*:?|^- {required}:)\s*\S", body, re.M):
                    errors.append(f"{task_id}: missing {required}")
            if fields.get("Gate") not in {"P0", "P1", "P2"}:
                errors.append(f"{task_id}: invalid Gate")
            if fields.get("Size") not in {"S", "M"}:
                errors.append(f"{task_id}: invalid Size")
            if fields.get("Status") not in {"Not started", "In progress", "Blocked", "Done", "Deferred"}:
                errors.append(f"{task_id}: invalid Status")
            raw_deps = fields.get("Depends on", "")
            dependencies = [] if raw_deps == "none" else [x.strip() for x in raw_deps.split(",")]
            if any(not re.fullmatch(r"[A-Z]{3}-\d{3}", dep) for dep in dependencies):
                errors.append(f"{task_id}: unresolved dependency expression {raw_deps!r}")
            if task_id in cards:
                errors.append(f"Duplicate task ID {task_id}")
            cards[task_id] = {
                "id": task_id, "title": title, "file": str(path.relative_to(ROOT)),
                "line": source[:match.start()].count("\n") + 1,
                "status": fields.get("Status"), "gate": fields.get("Gate"),
                "owner_role": fields.get("Owner"), "size": fields.get("Size"),
                "dependencies": dependencies,
            }
    return cards, errors


def validate_graph(cards: dict) -> tuple[list[str], list[str]]:
    errors, order, colors = [], [], {}
    levels = {"P0": 0, "P1": 1, "P2": 2}
    for task_id, card in cards.items():
        for dep in card["dependencies"]:
            if dep not in cards:
                errors.append(f"{task_id}: missing dependency {dep}")
            elif levels.get(card["gate"], -1) < levels.get(cards[dep]["gate"], -1):
                errors.append(f"{task_id}: stage inversion {card['gate']} depends on {dep} {cards[dep]['gate']}")
    def visit(task_id: str, stack: list[str]) -> None:
        if colors.get(task_id) == 1:
            errors.append("Cycle: " + " -> ".join(stack + [task_id]))
            return
        if colors.get(task_id) == 2:
            return
        colors[task_id] = 1
        for dep in cards[task_id]["dependencies"]:
            if dep in cards:
                visit(dep, stack + [task_id])
        colors[task_id] = 2
        order.append(task_id)
    for task_id in sorted(cards):
        visit(task_id, [])
    order.sort(key=lambda task_id: levels.get(cards[task_id]["gate"], 99))
    return errors, order


def validate_documents() -> tuple[list[str], int]:
    errors, links = [], 0
    for directory in (ROOT / "docs", TASKS):
        for path in sorted(directory.rglob("*.md")):
            text = path.read_text(encoding="utf-8")
            if sum(line.startswith("```") for line in text.splitlines()) % 2:
                errors.append(f"{path.relative_to(ROOT)}: unbalanced code fences")
            for target in re.findall(r"\]\(([^)]+)\)", text):
                if target.startswith(("https://", "http://", "mailto:", "#")):
                    continue
                links += 1
                if not (path.parent / target.split("#")[0]).resolve().exists():
                    errors.append(f"{path.relative_to(ROOT)}: missing local link {target}")
    return errors, links


def self_test() -> None:
    def card(gate, deps): return {"gate": gate, "dependencies": deps}
    assert not validate_graph({"A": card("P0", []), "B": card("P1", ["A"])})[0]
    assert any("missing dependency" in e for e in validate_graph({"A": card("P0", ["X"])})[0])
    assert any("Cycle" in e for e in validate_graph({"A": card("P0", ["B"]), "B": card("P0", ["A"])})[0])
    assert any("stage inversion" in e for e in validate_graph({"A": card("P0", ["B"]), "B": card("P2", [])})[0])


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write-index", action="store_true")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        print("PASS: checker detects missing dependencies, cycles and phase inversions")
    cards, errors = parse_cards()
    graph_errors, order = validate_graph(cards)
    doc_errors, links = validate_documents()
    errors += graph_errors + doc_errors
    if errors:
        print("\n".join(errors))
        return 1
    counts = dict(sorted(Counter(card["gate"] for card in cards.values()).items()))
    artifact = {
        "schema_version": 1,
        "scope": "Implementation plan only; task completion requires recorded runtime evidence per cell/capability.",
        "canonical_source": "tasks/NN-*.md",
        "counts": counts,
        "topological_order": order,
        "tasks": [cards[key] for key in sorted(cards)],
    }
    if args.write_index:
        (TASKS / "task-index.json").write_text(json.dumps(artifact, indent=2) + "\n")
    print(f"PASS: {len(cards)} tasks; gates {counts}; {links} local links; required fields, DAG, phase order and Markdown fences")
    print("No application, cloud, security, provider or performance acceptance test was run by this checker.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
