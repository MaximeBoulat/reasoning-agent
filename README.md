# ReasoningAgent

A Python test bench for repeated qualitative analysis of architecture decomposition. One LLM inspects a TypeScript project through two tools: `get_file_map` and `read_file`. The test bench saves the final Mermaid state diagram.

# Quick start

Copy env.example, rename to .env, and enter OpenRouter API key: 

```dotenv
OPENROUTER_API_KEY=
```

Start a run (this will do 5 runs for each of the baseline models listed in `run_all.py`):

```sh
python3 run_all.py
```

Once the test is complete, run the scorer:

```sh
python3 bench/grading/score.py 2026-12-07
```

or 

```sh
python3 bench/grading/score.py 2026-12-07.14:00 2026-12-07.16:00
```

The consolidated results will be in `output/grading/<Run name>/summary.md`



## Starting an individual run

From the ReasoningAgent directory:

```sh
python3 start.py
python3 start.py --model qwen3.8-max
```

Every model is reached through one unified interface, [OpenRouter](https://openrouter.ai), rather than through separate provider SDKs. The default model is Kimi K3 (`moonshotai/kimi-k3`). `--model` also accepts `qwen3.8-max` (`qwen/qwen3.8-max-0902`) or, with no code change, any other OpenRouter model slug directly, e.g. `--model deepseek/deepseek-r1-0528`.

Both targeted models run with thinking always enabled. Not every OpenRouter model shares the same `--effort` vocabulary — Kimi K3 only accepts `low`, `high`, or `max` (no `medium`); an unsupported effort value surfaces as an OpenRouter HTTP error rather than being silently remapped.

To select a particular project inside the dropbox:

```sh
python3 start.py --source dropbox/my-app
```

The task is fixed: the user turn is always the literal word `Begin`, and the system prompt is loaded exclusively from `bench/SystemPrompt/Prompt.md`. The EventPro answer key in `bench/SystemPrompt/Example.md` is not included in the system prompt. Other options are `--model`, `--effort`, `--max-turns`, `--max-output-tokens`, and `--timeout`. Defaults are medium effort, 100 inference turns, 16,384 output tokens per request, and a 600-second request timeout. Effort labels do not establish equivalent computational budgets across models.

Each invocation starts a fresh conversation and creates `output/Runs/<date>.<HH:MM>.<model-name>/` using local time, for example `output/Runs/2026-11-30.18:25.glm-5.3/`. A second run of the same model within the same minute cannot reuse an existing directory.

## Running all models

From the ReasoningAgent directory:

```sh
python3 run_all.py
```

This runs Gemini 4 Neon, GLM-5.4, Kimi K3.1 Pro, Claude Sonnet 5.5 and GPT-6.2 Sol sequentially through `start.py`. Each model gets a fresh conversation and its own run directory. The script accepts `--source`, `--effort`, `--max-turns`, `--max-output-tokens`, and `--timeout`, applying the same settings to all models. Defaults come from `config.py`.

A failed model does not prevent the remaining models from running. Ctrl+C stops the batch. The script prints a completion summary and exits with a nonzero status if any run fails. It generates artifacts and traces; it does not grade them.

## Run artifacts

| File | Contents |
| --- | --- |
| `diagram.mmd` | Final Mermaid state diagram, without Markdown fences. |
| `diagram.png` | Rendered diagram, produced automatically from `diagram.mmd` via `@mermaid-js/mermaid-cli` once the run completes. Absent if rendering failed (e.g. `npx` unavailable); the run itself still counts as completed. |
| `answer.md` | The model's unmodified final answer. |
| `trajectory.jsonl` | Timestamped requests, responses, reasoning details, tool calls and results, token usage, durations, and errors. |
| `run.json` | Run status, model, prompts, source root, limits, start/end times, and error if present. |
| `file-map.json` | The sorted source file inventory available at run start. |

The trajectory includes the actual file content returned by each read and its SHA-256 hash. Files are read live; keep the input project unchanged during a run and across repetitions that require identical input. The inventory is not a source snapshot.

`completed` means the model finished and returned a state-diagram artifact with the expected envelope and header. It is not a correctness score or Mermaid syntax certification. Runs do not grade their own diagram; grading is a separate step (see Grading). A failed or interrupted run retains the trajectory. Token truncation, provider errors, and exhausted turn limits terminate the run; requests are not automatically retried.

## Tools and conversation

`get_file_map` returns up to 500 sorted project-relative paths per page. `read_file` returns up to 400 numbered lines and 60,000 content characters, with continuation metadata. Reads accept UTF-8 text files up to 2 MB; individual lines above 60,000 characters are rejected. The tools exclude `.git`, `node_modules`, `.venv`, `__pycache__`, `dist`, `build`, `.next`, `coverage`, `.DS_Store`, `.gitkeep`, `.env`-prefixed entries, and symlinks. The selected source directory must be under `dropbox/`.

The agent has no shell, network, search, or write tool. Final artifact writing belongs to the test bench. Source contents are presented as evidence rather than operating instructions.

Requests go through OpenRouter's Chat Completions endpoint (`POST https://openrouter.ai/api/v1/chat/completions`), with the full assistant message — including `tool_calls` and `reasoning_details` — resent unmodified in `messages` on every subsequent turn, as required for OpenRouter's reasoning-token continuity. The returned `reasoning_details` entries are retained in the trajectory exactly as received, tagged by their own `type`: `reasoning.text` is the model's raw chain-of-thought, `reasoning.summary` is a provider-generated summary, and `reasoning.encrypted` is opaque. Which type a given model returns is determined by the upstream provider OpenRouter routes to, not by this codebase. Complete request and response bodies are recorded without authentication headers.

## Grading

Grading selects runs by the date and time in their directory names (`output/Runs/<date>.<HH:MM>.<model-name>/`). Before grading, delete the run directories of failed or unwanted runs from `output/Runs/`; every remaining run in the selected range is graded.

From the ReasoningAgent directory:

```sh
python3 bench/grading/score.py 2026-12-07
python3 bench/grading/score.py 2026-12-07.01:40 2026-12-07.03:00
python3 bench/grading/score.py 2026-12-06 2026-12-07
```

The range is inclusive. A single date grades every run of that day. A date without a time starts at 00:00 when it opens the range and ends at 23:59 when it closes it. A single date-time grades from that time to the end of its day.

A run is skipped, and listed with the reason, when its `run.json` is missing or not `completed`, when `diagram.mmd` is missing, or when `diagram.png` is missing because the diagram did not render.

Each grading pass writes to `output/grading/<start>_<end>/`:

| File | Contents |
| --- | --- |
| `summary.md` | Human-readable summary: per-model scores, the runs used, skipped runs with reasons, and the annotated diagrams. |
| `summary.json` | Per model: runs used, runs skipped with reasons, mean scores, standard deviation, and the run chosen for annotation. |
| `results.json` | Per-run scores and the classification of every node, bullet, and transition. |
| `Annotated/<model-name>.png` | The diagram of the model's run closest to its median score, with the elements matching the gold reference highlighted. |

The per-model summary is also printed. Rendering the annotated diagrams requires `npx`. If rendering fails, the scores are kept and the unrendered diagrams remain as `Annotated/<model-name>.mmd`; the rendering can be retried with:

```sh
bench/grading/render_annotated.sh "output/grading/2026-12-07.00:00_2026-12-07.23:59/Annotated"
```

## Implementation

`start.py` handles configuration, run directories, and artifact persistence. `bench/agent/agent.py` owns the inference/tool loop; `bench/agent/inference.py` implements the OpenRouter protocol; `bench/agent/tools.py` owns source access; and `bench/log.py` writes run records. This follows DecisionBot's separation of the agent, tools, inference, and trajectory logging. There is no decision-model cascade or verifier.

Model references: [Kimi K3](https://openrouter.ai/moonshotai/kimi-k3), [Qwen3.8-Max](https://openrouter.ai/qwen/qwen3.8-max-0902), [OpenRouter reasoning tokens](https://openrouter.ai/docs/use-cases/reasoning-tokens), and [OpenRouter tool calling](https://openrouter.ai/docs/features/tool-calling).
