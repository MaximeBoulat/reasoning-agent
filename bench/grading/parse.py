import re


def parse(text):
    stack = ["ROOT"]
    nodes = {}
    edges = []
    labels = {}
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith(("%%", "stateDiagram", "classDef", "class ", "note", "direction")):
            continue
        match = re.match(r'state\s+"?([^"{]*?)"?\s+as\s+(\w+)\s*\{', line) or re.match(r"state\s+(\w+)\s*\{", line)
        if match:
            node = match.group(match.lastindex)
            nodes.setdefault(node, stack[-1])
            stack.append(node)
            continue
        if line == "}":
            stack.pop()
            continue
        match = re.match(r"([\w\[\]\*]+)\s*-->\s*([\w\[\]\*]+)\s*(?::\s*(.*))?$", line)
        if match:
            start, end, label = match.groups()
            for node in (start, end):
                if node != "[*]":
                    nodes.setdefault(node, stack[-1])
            edges.append((start, end, (label or "").strip(), stack[-1]))
            continue
        match = re.match(r"(\w+)\s*:\s*(.*)$", line)
        if match:
            nodes.setdefault(match.group(1), stack[-1])
            labels[match.group(1)] = labels.get(match.group(1), "") + match.group(2)
    return nodes, edges, labels
