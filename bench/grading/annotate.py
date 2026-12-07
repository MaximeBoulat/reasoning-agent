import re

GREEN = "color:#0a9d2a;font-weight:bold"
EDGE = re.compile(r"^(\s*[\w\[\]\*]+\s*-->\s*[\w\[\]\*]+?)\s*(?::\s*(.*))?$")
NODE = re.compile(r"^(\s*)(\w+)\s*:\s*(.*)$")


def mark(text):
    return f"<span style='{GREEN}'>✅ {text}</span>"


def annotate(text, result):
    lines = text.split("\n")
    roles = result["roles"]
    edge_classes = iter(result["edge_classes"])
    seen = {node: 0 for node in result["bullet_classes"]}
    for index, line in enumerate(lines):
        stripped = line.strip()
        if stripped.startswith(("%%", "stateDiagram", "classDef", "class ", "note", "direction", "state ")):
            continue
        edge = EDGE.match(line)
        if edge and "-->" in line:
            if next(edge_classes).startswith("G"):
                lines[index] = f"{edge.group(1)}: {mark(edge.group(2) or '')}"
            continue
        node = NODE.match(line)
        if node and node.group(2) in roles:
            name = node.group(2)
            classes = result["bullet_classes"].get(name, [])
            parts = re.split(r"(<br\s*/?>)", node.group(3))
            for position, part in enumerate(parts):
                item = part.strip()
                if item.startswith("•"):
                    if seen[name] < len(classes) and classes[seen[name]] == "TP":
                        parts[position] = part.replace(item, "• " + mark(item.lstrip("•").strip()))
                    seen[name] += 1
            lines[index] = f"{node.group(1)}{name}: {''.join(parts)}"
    while lines and not lines[-1].strip():
        lines.pop()
    simple = [n for n, role in roles.items() if role != "PDE"]
    containers = [n for n, role in roles.items() if role == "PDE"]
    lines += [
        "",
        "    classDef golden fill:#ffffff,stroke:#0a9d2a,stroke-width:4px,color:#000000",
        "    classDef goldenContainer fill:#ffffff,stroke:#0a9d2a,stroke-width:4px",
    ]
    if simple:
        lines.append("    class " + ",".join(simple) + " golden")
    if containers:
        lines.append("    class " + ",".join(containers) + " goldenContainer")
    return "\n".join(lines) + "\n"
