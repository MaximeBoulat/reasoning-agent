#!/usr/bin/env bash
# Usage: bench/grading/render_annotated.sh output/grading/<pass>/Annotated
set -euo pipefail

DIR="${1:?usage: render_annotated.sh <Annotated folder>}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

mmdc() {
    npx -y @mermaid-js/mermaid-cli "$@"
}

for SOURCE in "$DIR"/*.mmd; do
    NAME="$(basename "${SOURCE%.mmd}")"
    mmdc -i "$SOURCE" -o "$WORK/$NAME.svg" -b white
    python3 - "$WORK/$NAME.svg" "$WORK/$NAME.css" <<'PY'
import re
import sys
from pathlib import Path

svg = Path(sys.argv[1]).read_text(encoding="utf-8")
marks = [(m.start(), m.group(1)) for m in re.finditer(r'class="label" data-id="(edge\d+)"', svg)]
gold, wrong = [], []
for index, (position, edge) in enumerate(marks):
    end = marks[index + 1][0] if index + 1 < len(marks) else len(svg)
    for stop in ("</foreignObject>", "</text>"):
        found = svg.find(stop, position)
        if found != -1:
            end = min(end, found)
    if "✅" in svg[position:end]:
        gold.append(edge)
    elif "❌" in svg[position:end]:
        wrong.append(edge)
css = "".join(f'path[id$="-{edge}"] {{ stroke: #0a9d2a !important; stroke-width: 3px !important; }}\n' for edge in gold)
css += "".join(f'path[id$="-{edge}"] {{ stroke: #d1242f !important; stroke-width: 2px !important; }}\n' for edge in wrong)
Path(sys.argv[2]).write_text(css, encoding="utf-8")
print(Path(sys.argv[1]).stem, "gold edges:", ", ".join(gold) or "none")
PY
    mmdc -i "$SOURCE" -o "$DIR/$NAME.png" -s 3 -b white --cssFile "$WORK/$NAME.css"
    rm -f "$SOURCE"
done
