import argparse
import subprocess
import sys

import config
from start import positive


MODELS = (
    "google/gemini-4-neon",
    "google/gemini-4-carbon",
    "google/gemini-4-argon",
    "google/gemini-4-hydrogen",
    "z-ai/glm-5.4",
    "moonshotai/kimi-k3.1-pro",
    "anthropic/claude-sonnet-5.5",
    "anthropic/claude-opus-5.5",
    "anthropic/claude-fable-5.2",
    "openai/gpt-6.2-sol",
    "openai/gpt-6.2-astra",
)


def main() -> int:
    parser = argparse.ArgumentParser(description="Run the architecture decomposition test once per model.")
    parser.add_argument("--source", default=str(config.SOURCE_DIR))
    parser.add_argument("--effort", choices=["low", "medium", "high", "xhigh", "max"], default=config.DEFAULT_EFFORT)
    parser.add_argument("--max-turns", type=positive, default=config.MAX_TURNS)
    parser.add_argument("--max-output-tokens", type=positive, default=config.MAX_OUTPUT_TOKENS)
    parser.add_argument("--timeout", type=positive, default=config.REQUEST_TIMEOUT)
    args = parser.parse_args()
    if not config.OPENROUTER_API_KEY:
        parser.error("Set OPENROUTER_API_KEY in the project's .env file or your environment")
    command = [sys.executable, str(config.PROJECT_DIR / "start.py")]
    for key, value in vars(args).items():
        command.extend(["--" + key.replace("_", "-"), str(value)])
    results = []
    try:
        for model in MODELS:
            print(f"\nRunning {model}", flush=True)
            result = subprocess.run([*command, "--model", model])
            results.append((model, result.returncode))
            if result.returncode in (130, -2):
                return 130
    except KeyboardInterrupt:
        return 130
    finally:
        if results:
            print("\nRun summary", flush=True)
            for model, code in results:
                status = "completed" if code == 0 else f"failed or interrupted (exit {code})"
                print(f"{model}: {status}", flush=True)
    return int(any(code != 0 for _, code in results))


if __name__ == "__main__":
    raise SystemExit(main())
