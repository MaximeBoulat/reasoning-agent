import argparse
import json
import re
import statistics
import subprocess
import sys
from collections import defaultdict
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from annotate import annotate
from parse import parse

PROJECT_DIR = Path(__file__).resolve().parents[2]
OUTPUT_DIR = PROJECT_DIR / "output"
RUNS_DIR = OUTPUT_DIR / "Runs"
GRADING_DIR = OUTPUT_DIR / "grading"
RUN_NAME = re.compile(r"^(\d{4}-\d{2}-\d{2})\.(\d{2}:\d{2})\.(.+)$")

ROLE_NAMES = {
    "PB": ["ProjectBrowser", "Browser", "Browse", "ProjectBrowserHome", "ProjectBrowserReady"],
    "PD": ["ProjectDetail"],
    "PDE": ["ProjectDetailExploded"],
    "EV": ["EventsView", "EventsTab", "EventManagement", "Events", "EventsManagement"],
    "SV": ["SettingsView", "SettingsTab", "Settings", "ProjectSettings"],
}
GOLD_PLACEMENT = {("PB", "ROOT"), ("PD", "ROOT"), ("PDE", "ROOT"), ("EV", "PDE"), ("SV", "PDE")}
GOLD_CONNECTORS = ("G1", "G2", "G3", "G4", "G5")
ASSIGNMENT = {
    "B1": ("PB", "UI"), "B2": ("PB", "OP"), "B3": ("PB", "OP"),
    "D1": ("PD", "UI"), "D2": ("PD", "OP"),
    "E1": ("EV", "UI"), "E2": ("EV", "OP"), "E3": ("EV", "OP"),
    "S1": ("SV", "UI"), "S2": ("SV", "OP"),
}
GOLD_CONTENT = {(requirement, node) for requirement, (node, _) in ASSIGNMENT.items()}
PATTERNS = {
    "B1": r"project (list|cells?|rows?|names)|projects? (list|sidebar)|project sidebar|list pane|projects header|scrollable project",
    "B2": r"(add|create|new)\b.{0,25}project|click add\b|add button|^add\b|create project|add a project|add or select|select or add|or add\b|click add|, click add|add project",
    "B3": r"select.{0,30}project|project (cell|row)|click a project|select or add|add or select|choose a project",
    "D1": r"\btabs?\b|tab bar",
    "D2": r"switch between|switch.{0,20}tab|(click|select|activate|open) (the )?(event management|project settings)( tab)?|return to event management|tabs? .{0,25}(click|arrow)|click a tab|arrow.{0,20}tab|switch tabs|tab switching|select tabs",
    "E1": r"event-card|event (cards?|grid|list)|events? grid|grid of (event|named)|event-name cards|named event|event name cards|event cards",
    "E2": r"(create|add)\b.{0,25}event|add tile|add-event tile|plus tile|create-event tile|create event|\+ tile|create tile|add event",
    "E3": r"delete.{0,25}event|trash|card delete|delete (on|from) (an |its |a )?(event )?card|delete control|request deletion|delete an event|card.{0,10}delete",
    "S1": r"actions section|settings (panel|section)|delete project (button|control)|delete-project button|destructive",
    "S2": r"delete.{0,12}project|project deletion|deletion confirmation|request deletion of the selected project",
}


def bullets(label):
    category = None
    found = []
    for part in re.split(r"<br\s*/?>", label):
        text = part.strip()
        if not text:
            continue
        if "UI Presentation" in text:
            category = "UI"
            continue
        if "Operations" in text:
            category = "OP"
            continue
        if "Misc" in text and text.startswith("**"):
            category = "MISC"
            continue
        if text.startswith("**"):
            continue
        if text.startswith("•"):
            found.append((category, text.lstrip("•").strip()))
    return found


def requirements(category, text, role):
    lowered = text.lower()
    found = {key for key, (_, required) in ASSIGNMENT.items() if required == category and re.search(PATTERNS[key], lowered)}
    if category == "OP" and role == "SV":
        found.discard("E3")
    if category == "OP" and role == "EV":
        found.discard("S2")
    if "E3" in found and "project" in lowered and "event" not in lowered:
        found.discard("E3")
    if "S2" in found and "event" in lowered and "project" not in lowered:
        found.discard("S2")
    if "B2" in found and "event" in lowered and "project" not in lowered and "add or select" not in lowered:
        found.discard("B2")
    return found


def f1(tp, fp, fn):
    return 2 * tp / (2 * tp + fp + fn) if tp + fp + fn else 1.0


def precision(tp, fp):
    return tp / (tp + fp) if tp + fp else 0.0


def analyze(text):
    nodes, edges, labels = parse(text)
    roles = {}
    for role, names in ROLE_NAMES.items():
        for name in names:
            if name in nodes and role not in roles.values():
                roles[name] = role
                break
    composites = {parent for parent in nodes.values() if parent != "ROOT"}
    unwarranted = sorted(c for c in composites if roles.get(c) != "PDE")

    def gold_parent(node):
        parent = nodes.get(node, "ROOT")
        while parent != "ROOT" and roles.get(parent) != "PDE":
            parent = nodes.get(parent, "ROOT")
        return "ROOT" if parent == "ROOT" else "PDE"

    placement = {(roles[node], gold_parent(node)) for node in roles}
    placement_counts = (len(placement & GOLD_PLACEMENT), len(placement - GOLD_PLACEMENT) + len(unwarranted), len(GOLD_PLACEMENT - placement))

    asserted = {}
    for node in nodes:
        items = []
        for category, item in bullets(labels.get(node, "")):
            if node in roles and roles[node] != "PDE":
                items.append({(key, roles[node]) for key in requirements(category, item, roles[node])})
            else:
                items.append(None)
        asserted[node] = items
    present = {fact for items in asserted.values() for facts in items if facts for fact in facts & GOLD_CONTENT}
    represented = {key for key, _ in present}

    content = set(present)
    bullet_classes = {}
    bullet_tp = bullet_fp = misplaced = 0
    counted = set()
    for node, items in asserted.items():
        classes = []
        for facts in items:
            wrong = {fact for fact in facts - GOLD_CONTENT if fact[0] not in represented} if facts else set()
            content |= wrong
            new = (facts & GOLD_CONTENT) - counted if facts else set()
            if new:
                counted |= new
                bullet_tp += len(new)
                classes.append("TP")
            elif facts and facts & GOLD_CONTENT:
                bullet_fp += 1
                classes.append("REDUNDANT")
            elif wrong:
                misplaced += 1
                classes.append("MISPLACED")
            elif facts:
                bullet_fp += 1
                classes.append("DUPLICATE")
            else:
                bullet_fp += 1
                classes.append("FP")
        bullet_classes[node] = classes
    content_counts = (len(content & GOLD_CONTENT), len(content - GOLD_CONTENT), len(GOLD_CONTENT - content))

    def scope(node, container):
        return container if node == "[*]" else nodes.get(node, container)

    def gold_endpoint(node, container):
        return (node == "[*]" and (container == "ROOT" or roles.get(container) == "PDE")) or node in roles

    found_connectors = set()
    edge_classes = []
    connector_fp = edge_tp = edge_fp = 0
    for start, end, _, container in edges:
        if start == "[*]":
            start_role = "INIT@" + ("ROOT" if container == "ROOT" else roles.get(container, "X"))
        else:
            start_role = roles.get(start)
        end_role = roles.get(end)
        key = {
            ("INIT@ROOT", "PB"): "G1", ("PB", "PD"): "G2", ("PD", "PDE"): "G3",
            ("INIT@PDE", "EV"): "G4", ("INIT@PDE", "SV"): "G5",
        }.get((start_role, end_role))
        crossing = scope(start, container) != scope(end, container)
        on_composite = (start in composites or end in composites) and key != "G3"
        if key and key not in found_connectors and not crossing:
            found_connectors.add(key)
            edge_tp += 1
            edge_classes.append(key)
        elif crossing or on_composite or (gold_endpoint(start, container) and gold_endpoint(end, container)):
            connector_fp += 1
            edge_classes.append("BOUNDARY_FP")
        else:
            edge_fp += 1
            edge_classes.append("FP")
    connector_counts = (len(found_connectors), connector_fp, len(GOLD_CONNECTORS) - len(found_connectors))

    f1_scores = {
        "placement": f1(*placement_counts),
        "connectors": f1(*connector_counts),
        "content": f1(*content_counts),
    }
    node_counts = (len(roles), len(nodes) - len(roles) - len(unwarranted))
    precisions = {
        "nodes": precision(*node_counts),
        "bullets": precision(bullet_tp, bullet_fp),
        "edges": precision(edge_tp, edge_fp),
    }
    boundary = 50 * statistics.mean(f1_scores.values())
    arbitration = 50 * statistics.mean(precisions.values())
    return {
        "boundary": boundary,
        "arbitration": arbitration,
        "total": boundary + arbitration,
        "f1": f1_scores,
        "precision": precisions,
        "counts": {
            "placement_tp_fp_fn": placement_counts,
            "connectors_tp_fp_fn": connector_counts,
            "content_tp_fp_fn": content_counts,
            "nodes_tp_fp": node_counts,
            "bullets_tp_fp_misplaced": (bullet_tp, bullet_fp, misplaced),
            "edges_tp_fp": (edge_tp, edge_fp),
        },
        "roles": roles,
        "unwarranted_composites": unwarranted,
        "gold_connectors": sorted(found_connectors),
        "missing_content": sorted(key for key, _ in GOLD_CONTENT - content),
        "misplaced_content": sorted(content - GOLD_CONTENT),
        "bullet_classes": bullet_classes,
        "edge_classes": edge_classes,
    }


def bound(value, end):
    for pattern in ("%Y-%m-%d.%H:%M", "%Y-%m-%d"):
        try:
            moment = datetime.strptime(value, pattern)
        except ValueError:
            continue
        if pattern == "%Y-%m-%d" and end:
            moment = moment.replace(hour=23, minute=59)
        return moment
    raise argparse.ArgumentTypeError(f"{value!r} is not YYYY-MM-DD or YYYY-MM-DD.HH:MM")


def skip_reason(run_dir):
    run_file = run_dir / "run.json"
    if not run_file.is_file():
        return "run.json missing"
    try:
        status = json.loads(run_file.read_text(encoding="utf-8")).get("status")
    except (OSError, ValueError):
        return "run.json unreadable"
    if status != "completed":
        return f"status {status}"
    if not (run_dir / "diagram.mmd").is_file():
        return "diagram.mmd missing"
    if not (run_dir / "diagram.png").is_file():
        return "diagram.png missing (diagram did not render)"
    return None


def discover(start, end):
    runs, skipped = [], []
    if not RUNS_DIR.is_dir():
        return runs, skipped
    for run_dir in sorted(RUNS_DIR.iterdir()):
        match = RUN_NAME.match(run_dir.name)
        if not run_dir.is_dir() or not match:
            continue
        moment = datetime.strptime(f"{match.group(1)}.{match.group(2)}", "%Y-%m-%d.%H:%M")
        if not start <= moment <= end:
            continue
        reason = skip_reason(run_dir)
        if reason:
            skipped.append({"run": run_dir.name, "model": match.group(3), "reason": reason})
        else:
            runs.append((run_dir, match.group(3)))
    return runs, skipped


def summary_markdown(summary):
    models = summary["models"]
    graded = sorted((m for m, e in models.items() if e["runs_used"]), key=lambda m: -models[m]["total_mean"])
    lines = [
        f"# Grading summary: {summary['start']} to {summary['end']}",
        "",
        "| Model | Runs used | Runs skipped | Boundary /50 | Arbitration /50 | Total /100 | Std dev |",
        "| --- | --- | --- | --- | --- | --- | --- |",
    ]
    for model in graded:
        e = models[model]
        lines.append(
            f"| {model} | {e['runs_used']} | {e['runs_skipped']} | {e['boundary_mean']:.1f} | "
            f"{e['arbitration_mean']:.1f} | {e['total_mean']:.1f} | {e['total_sd']:.1f} |"
        )
    for model in sorted(m for m, e in models.items() if not e["runs_used"]):
        lines.append(f"| {model} | 0 | {models[model]['runs_skipped']} | | | | |")
    lines += ["", "## Runs", ""]
    for model in graded:
        e = models[model]
        lines.append(f"**{model}**: {', '.join(e['runs'])}. Annotated: {e['annotated_run']}.")
        lines.append("")
    skipped = [(m, s) for m, e in sorted(models.items()) for s in e["skipped"]]
    if skipped:
        lines += ["## Skipped runs", "", "| Run | Reason |", "| --- | --- |"]
        lines += [f"| {s['run']} | {s['reason']} |" for _, s in skipped]
        lines.append("")
    lines += ["## Annotated diagrams", ""]
    for model in graded:
        lines += [f"### {model}", "", f"![{model}](Annotated/{model}.png)", ""]
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description="Grade every run in a date or date-time range against the gold reference.")
    parser.add_argument("start", help="YYYY-MM-DD or YYYY-MM-DD.HH:MM")
    parser.add_argument("end", nargs="?", help="YYYY-MM-DD or YYYY-MM-DD.HH:MM; defaults to the end of the start date")
    args = parser.parse_args()
    try:
        start = bound(args.start, end=False)
        end = bound(args.end, end=True) if args.end else bound(args.start[:10], end=True)
    except argparse.ArgumentTypeError as error:
        parser.error(str(error))
    if end < start:
        parser.error("end precedes start")

    runs, skipped = discover(start, end)
    if not runs:
        parser.error(f"no gradable runs between {start:%Y-%m-%d.%H:%M} and {end:%Y-%m-%d.%H:%M}")
    pass_dir = GRADING_DIR / f"{start:%Y-%m-%d.%H:%M}_{end:%Y-%m-%d.%H:%M}"
    annotated_dir = pass_dir / "Annotated"
    annotated_dir.mkdir(parents=True, exist_ok=True)

    results = []
    sources = {}
    for run_dir, model in runs:
        try:
            text = (run_dir / "diagram.mmd").read_text(encoding="utf-8")
            result = analyze(text)
        except Exception as error:
            skipped.append({"run": run_dir.name, "model": model, "reason": f"grading failed: {error}"})
            continue
        result["run"] = run_dir.name
        result["model"] = model
        results.append(result)
        sources[run_dir.name] = text

    by_model = defaultdict(list)
    for result in results:
        by_model[result["model"]].append(result)
    skipped_by_model = defaultdict(list)
    for entry in skipped:
        skipped_by_model[entry["model"]].append(entry)

    summary = {"start": f"{start:%Y-%m-%d.%H:%M}", "end": f"{end:%Y-%m-%d.%H:%M}", "models": {}}
    for model in sorted(set(by_model) | set(skipped_by_model)):
        group = by_model.get(model, [])
        entry = {"runs_used": len(group), "runs_skipped": len(skipped_by_model.get(model, [])), "skipped": skipped_by_model.get(model, [])}
        if group:
            totals = [r["total"] for r in group]
            median = statistics.median(totals)
            canon = min(group, key=lambda r: (abs(r["total"] - median), r["run"]))
            entry.update({
                "runs": [r["run"] for r in group],
                "boundary_mean": statistics.mean(r["boundary"] for r in group),
                "arbitration_mean": statistics.mean(r["arbitration"] for r in group),
                "total_mean": statistics.mean(totals),
                "total_sd": statistics.stdev(totals) if len(totals) > 1 else 0.0,
                "annotated_run": canon["run"],
            })
            (annotated_dir / f"{model}.mmd").write_text(annotate(sources[canon["run"]], canon), encoding="utf-8")
        summary["models"][model] = entry

    (pass_dir / "results.json").write_text(json.dumps(results, indent=1), encoding="utf-8")
    (pass_dir / "summary.json").write_text(json.dumps(summary, indent=1), encoding="utf-8")
    (pass_dir / "summary.md").write_text(summary_markdown(summary), encoding="utf-8")

    print(f"Grading pass: {pass_dir}")
    for model, entry in summary["models"].items():
        if entry["runs_used"]:
            print(
                f"{model:20s} runs {entry['runs_used']} (skipped {entry['runs_skipped']})"
                f"  boundary {entry['boundary_mean']:5.1f}  arbitration {entry['arbitration_mean']:5.1f}"
                f"  total {entry['total_mean']:5.1f}  sd {entry['total_sd']:4.1f}"
            )
        else:
            print(f"{model:20s} runs 0 (skipped {entry['runs_skipped']})")

    renderer = Path(__file__).resolve().parent / "render_annotated.sh"
    try:
        rendered = subprocess.run([str(renderer), str(annotated_dir)]).returncode == 0
    except OSError:
        rendered = False
    if not rendered:
        print(f"Rendering failed; annotated sources remain in {annotated_dir}")


if __name__ == "__main__":
    main()
