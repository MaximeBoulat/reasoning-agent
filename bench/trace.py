import json
import re
from pathlib import Path


def write_reasoning_trace(directory: Path) -> None:
    events = load_events(directory)
    run = {}
    run_path = directory / "run.json"
    if run_path.exists():
        run = json.loads(run_path.read_text(encoding="utf-8"))
    (directory / "ReasoningTrace.md").write_text(render(run, events), encoding="utf-8")


def load_events(directory: Path) -> list[dict]:
    jsonl = directory / "trajectory.jsonl"
    if jsonl.exists():
        return [json.loads(line) for line in jsonl.read_text(encoding="utf-8").splitlines() if line.strip()]
    raw = directory / "trajectory.json"
    if not raw.exists():
        return []
    text = raw.read_text(encoding="utf-8")
    decoder = json.JSONDecoder()
    index = 0
    events = []
    while index < len(text):
        while index < len(text) and text[index].isspace():
            index += 1
        if index >= len(text):
            break
        event, index = decoder.raw_decode(text, index)
        events.append(event)
    return events


def render(run: dict, events: list[dict]) -> str:
    turns = [event for event in events if event.get("event") == "assistant_turn"]
    lines = [f"{run.get('model') or 'unknown'} · {run.get('status') or 'unknown'}", ""]
    final = ""
    if not turns:
        lines.append("No step was recorded.")
    for turn in turns:
        action = turn_action(step_calls(events, turn.get("step")))
        if not action and turn.get("finished"):
            action = "final answer"
        lines.append(f"#### Step {int(turn.get('step')):02d}")
        lines.append("")
        if action:
            lines.append(action)
            lines.append("")
        account = reasoning_text(turn)
        if account:
            lines.append(account)
            lines.append("")
        if turn.get("finished"):
            final = (turn.get("text") or "").strip()
    if final:
        lines.append("Final response:")
        lines.append("")
        lines.append(final)
        lines.append("")
    failure = failure_note(run, bool(turns))
    if failure:
        lines.append(failure)
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def step_calls(events: list[dict], step: object) -> list[tuple[str, dict, dict]]:
    calls = [event for event in events if event.get("event") == "tool_call" and event.get("step") == step]
    results = {
        event.get("id"): event.get("result")
        for event in events
        if event.get("event") == "tool_result" and event.get("step") == step
    }
    paired = []
    for call in calls:
        result = results.get(call.get("id"))
        if not isinstance(result, dict):
            result = {}
        paired.append((call.get("name") or "unknown", parse_args(call.get("arguments")), result))
    return paired


def parse_args(value: object) -> dict:
    if isinstance(value, str):
        try:
            value = json.loads(value)
        except json.JSONDecodeError:
            return {}
    return value if isinstance(value, dict) else {}


def turn_action(calls: list[tuple[str, dict, dict]]) -> str:
    parts = []
    reads = []

    def flush() -> None:
        if reads:
            parts.append("read " + ", ".join(reads))
            reads.clear()

    for name, args, result in calls:
        if name == "read_file":
            path = result.get("path") or args.get("path") or "file"
            label = Path(path).name
            if "error" in result and "lines" not in result:
                label += " failed"
            reads.append(label)
            continue
        flush()
        if name == "get_file_map":
            parts.append("file map")
        elif "error" in result:
            parts.append(f"{name} failed")
        else:
            parts.append(name)
    flush()
    return "; ".join(parts)


def reasoning_text(turn: dict) -> str:
    parts = []
    for detail in turn.get("reasoning_details") or []:
        if not isinstance(detail, dict) or detail.get("type") == "reasoning.encrypted":
            continue
        text = detail.get("text") or detail.get("summary") or ""
        if isinstance(text, str) and text.strip():
            parts.append(text.strip())
    for summary in turn.get("reasoning_summaries") or []:
        if isinstance(summary, str) and summary.strip():
            parts.append(summary.strip())
    spoken = (turn.get("text") or "").strip()
    if spoken and not turn.get("finished"):
        parts.append(spoken)
    unique = []
    for part in parts:
        if part not in unique:
            unique.append(part)
    return "\n\n".join(unique)


def failure_note(run: dict, has_steps: bool) -> str:
    status = run.get("status")
    if status in {None, "completed", "running"}:
        return ""
    reason = public_error(str(run.get("error") or ""))
    if not has_steps:
        return f"Failed before a step. {reason}".rstrip()
    return f"Ended {status}. {reason}".rstrip()


def public_error(error: str) -> str:
    if not error:
        return ""
    if re.search(r"sk-[A-Za-z0-9]", error) or "invalid_api_key" in error or "Incorrect API key" in error:
        return "API key was invalid."
    if "finished with length" in error:
        return "Next response hit the length limit and was not kept."
    start = error.find("{")
    if start != -1:
        try:
            payload = json.loads(error[start:])
        except json.JSONDecodeError:
            payload = None
        detail = payload.get("error") if isinstance(payload, dict) else None
        message = detail.get("message") if isinstance(detail, dict) else None
        if isinstance(message, str) and message.strip():
            return short(message.strip())
    return short(error.split("\n", 1)[0])


def short(text: str) -> str:
    text = " ".join(text.split())
    if len(text) <= 120:
        return text
    return text[:117] + "..."
