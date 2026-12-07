import os
from pathlib import Path


def _load_env(path: Path) -> None:
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, _, value = line.partition("=")
                value = value.strip()
                if len(value) >= 2 and value[0] == value[-1] and value[0] in {"'", '"'}:
                    value = value[1:-1]
                os.environ.setdefault(key.strip(), value)


PROJECT_DIR = Path(__file__).resolve().parent
_load_env(PROJECT_DIR / ".env")

SOURCE_DIR = PROJECT_DIR / "dropbox"
OUTPUT_DIR = PROJECT_DIR / "output"
RUNS_DIR = OUTPUT_DIR / "Runs"
DEFAULT_MODEL = "kimi-k3"
MODELS = {"kimi-k3": "moonshotai/kimi-k3", "qwen3.8-max": "qwen/qwen3.8-max-0902"}
OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY", "")
DEFAULT_EFFORT = "medium"
MAX_TURNS = 100
MAX_OUTPUT_TOKENS = 16384
REQUEST_TIMEOUT = 600
