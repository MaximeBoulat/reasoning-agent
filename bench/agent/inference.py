import json
import urllib.error
import urllib.request
from dataclasses import dataclass


API_URL = "https://openrouter.ai/api/v1/chat/completions"


@dataclass
class Turn:
    calls: list[dict]
    text: str
    reasoning: list[dict]
    finished: bool


class Inference:
    def __init__(self, model: str, api_key: str, effort: str, max_tokens: int, timeout: int) -> None:
        self.model = model
        self.api_key = api_key
        self.effort = effort
        self.max_tokens = max_tokens
        self.timeout = timeout
        self.history = []

    def begin(self, task: str) -> None:
        self.history = [{"role": "user", "content": task}]

    def payload(self, system: str, schemas: list[dict]) -> dict:
        return {
            "model": self.model,
            "messages": [{"role": "system", "content": system}, *self.history],
            "tools": [{"type": "function", "function": schema} for schema in schemas],
            "tool_choice": "auto",
            "parallel_tool_calls": False,
            "reasoning": {"effort": self.effort},
            "max_completion_tokens": self.max_tokens,
        }

    def request(self, payload: dict) -> dict:
        request = urllib.request.Request(
            API_URL, data=json.dumps(payload).encode("utf-8"),
            headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                return json.load(response)
        except urllib.error.HTTPError as exc:
            detail = exc.read().decode("utf-8", errors="replace").replace(self.api_key, "[redacted]")
            raise RuntimeError(f"openrouter HTTP {exc.code}: {detail}") from None

    def accept(self, body: dict) -> Turn:
        choice = body["choices"][0]
        reason = choice["finish_reason"]
        if reason not in {"tool_calls", "stop"}:
            raise RuntimeError(f"OpenRouter response finished with {reason}: {json.dumps(choice)}")
        message = choice["message"]
        self.history.append(message)
        calls = [
            {"id": call["id"], "name": call["function"]["name"], "arguments": json.loads(call["function"]["arguments"])}
            for call in message.get("tool_calls") or []
        ]
        reasoning = message.get("reasoning_details") or []
        finished = reason == "stop" and not calls
        return Turn(calls, message.get("content") or "", reasoning, finished)

    def add_results(self, results: list[dict]) -> None:
        self.history.extend(
            {"role": "tool", "tool_call_id": item["id"], "content": json.dumps(item["result"])}
            for item in results
        )
