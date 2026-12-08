# Beyond the Benchmarks: Evaluating AI Agents as Autonomous Systems of Inquiry

Maxime Boulat  
Master of Science in Applied Artificial Intelligence  
Shiley Marcos School of Engineering / University of San Diego  
email@sandiego.edu

## ABSTRACT

TBD

## KEYWORDS

TBD

## Introduction

AI agents are applications that use large language models’ (LLMs) reasoning capabilities and integration with preprogrammed tools to automate multi-step workflows. They offer the prospect of lowering operational costs, reducing human error, decreasing execution time, enabling parallel processing, and freeing up humans to perform more meaningful work. Realizing these benefits requires agents to maintain a coherent understanding of their objectives and revise their decisions as new information becomes available.

Benchmarks such as SWE-bench Verified, SWE Refactor Bench, Terminal-Bench 4.0, DevOps-Gym, and DABstep measure agents’ performance on software engineering, terminal operation, and data-analysis tasks. These benchmarks give a sense of magnitude (Claude Opus 5.5 sits at 64.8% and GPT 6.1 at 58.2% on Terminal-Bench), but they do not say anything about the underlying causes of success or failure.

The author has observed through the course of his own experiments working with agents as a software engineer and a data scientist that agents often miss the mark when it comes to following the most promising leads and taking them to their logical conclusions. This points to a systematic flaw in LLM-based reasoning at the epistemologic level.

This capstone proposes to shed some light on this phenomenon by offering a novel framework of analysis for benchmarking and debugging agents.

## Background


### A history of evals and benchmarks

Large language models and the agents built on them are evaluated almost entirely through benchmarks. Over the past few years, these benchmarks have evolved to reflect the evolving nature of LLMs and their testing methodology. To trace how this landscape changed, Figure 1 shows the share of releases in each year that reported a selection of representative benchmarks based on a compiled list of results from the official release announcements of 134 models from nine laboratories (OpenAI, Anthropic, Google, Meta, Microsoft, Mistral, Alibaba, DeepSeek, and Moonshot AI) between March 2023 and December 2026. 

![Share of model releases reporting each benchmark, by year of release](Resources/BenchmarkTrendsBarGradient.png)

*Figure 1.* Share of model releases reporting each benchmark, by year of release (n = 5, 24, 35, and 67 releases with reported scores).

Four successive eras are visible, each displacing the previous one within twelve to eighteen months:

1. **Academic knowledge and skill tests (2023 to early 2024):** MMLU, HellaSwag, GSM8K, HumanEval, MATH, and DROP were reported by nearly every lab under comparable few-shot settings.
2. **Harder reasoning tests (2024 to 2025):** GPQA Diamond (Rein et al., 2023), AIME, and LiveCodeBench rose alongside reasoning models, which required problems where extended deliberation makes a measurable difference.
3. **Agentic software engineering (2025):** SWE-bench (Jimenez et al., 2024) shifted the unit of evaluation from a single answer to a multi-step task carried out with tools inside a real codebase.
4. **Long-horizon agents and economic work (2026):** Terminal-Bench, OSWorld (Xie et al., 2024), GDPval, and tool-protocol suites now dominate, and evaluation increasingly targets complete work products rather than isolated skills.

To capture the current state of the landscape, Table 2 takes the most recent release cycle of each laboratory and records which benchmarks it reported: GPT-6.2 Astra and Sol (OpenAI), Claude Fable 5.2 and Mythos 5.2 (Anthropic), the Gemini 4 family (Google), Qwen4-Max and Qwen4-35B-A3B (Alibaba), DeepSeek-V4-Pro and V4.1-Flash (DeepSeek), Kimi K3.1 Pro (Moonshot AI), Muse Ember (Meta), Mistral Large 4 (Mistral), and MAI Code 2 (Microsoft). The table lists every benchmark reported by at least four of the nine laboratories, with GPQA Diamond included for contrast.

| Benchmark | OpenAI | Anthropic | Google | Alibaba | DeepSeek | Moonshot | Meta | Mistral | Microsoft | Labs |
| --- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| AutomationBench |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | 7 |
| Terminal-Bench |  |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | 7 |
| Agents' Last Exam | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ |  |  | 6 |
| DeepSWE |  |  | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | 6 |
| Humanity's Last Exam |  | ✓ | ✓ | ✓ | ✓ | ✓ |  |  |  | 5 |
| FrontierCode |  | ✓ | ✓ | ✓ |  |  | ✓ | ✓ |  | 5 |
| Chartography |  | ✓ | ✓ | ✓ | ✓ | ✓ |  |  |  | 5 |
| OSWorld |  | ✓ | ✓ |  |  | ✓ | ✓ |  |  | 4 |
| Terminal-Bench-Science | ✓ | ✓ | ✓ |  |  | ✓ |  |  |  | 4 |
| AA-Briefcase |  | ✓ |  | ✓ |  | ✓ |  | ✓ |  | 4 |
| Harvey LAB (legal) | ✓ |  | ✓ | ✓ |  | ✓ |  |  |  | 4 |
| GPQA Diamond | ✓ |  |  | ✓ |  | ✓ |  |  |  | 3 |

*Table 2.* Benchmarks reported in each laboratory's most recent release cycle, as of December 2026.

Three observations follow from the snapshot. First, the benchmarks that are widely shared form a coherent cluster of long-horizon agentic tasks, such as cross-application business workflows (AutomationBench), terminal work (Terminal-Bench), repository-scale software engineering (DeepSWE, FrontierCode), and computer use (OSWorld), each completed over many steps and graded on the final state. Knowledge and short-form reasoning tests have nearly disappeared: GPQA Diamond is reported by three laboratories and MMLU by none. Second, evaluation has moved into professional domains, including law (Harvey LAB), finance, health, and office work (AA-Briefcase). Third, the long tail is large: 75 benchmarks appear in only one laboratory's release, and at the leading laboratories much of it consists of dangerous-capability evaluations, in areas such as biology, cybersecurity, and the automation of AI research, published alongside or in place of conventional capability tables.

### Theory of inquiry and introduction of the model

Dewey (1938) describes inquiry as the controlled transformation of an indeterminate situation into one whose distinctions and relationships are sufficiently well defined to support action. Newell and Simon (1972) similarly model problem solving in terms of representations, intermediate states, operators, and heuristic search. Doyle (1979) adds that such systems must maintain traceability between conclusions and assumptions to maintain integrity under changing conditions through dependency-directed backtracking.

Using these premises as specifications, we propose a formal methodology of evaluation for AI agents as autonomous systems of inquiry. We postulate that their performance revolves around two abilities that characterize well-functioning systems of inquiry: the ability to formulate and maintain a good internal simulation of reality and the ability to discriminate effectively between overlapping claims.

According to this model, the internal simulation must be small, because it must fit inside the system, and it must be traversable quickly to support effective decision-making. This implies compression, and compression implies that the system must choose boundaries that isolate compressible units. Simon (1962) argues that complex systems are most tractably represented as hierarchies of recursively decomposable subsystems. We therefore assume that the system chooses boundaries along two dimensions of compressibility: the vertical axis, for hierarchical decomposition and containment, and the horizontal axis, for differentiation between units at the same level.

Armed with these premises, we now have a full measurement framework with which to judge agent performance. We propose that the degree to which an agent is able to segment reality according to the vertical and horizontal axes to achieve maximum compressibility without losing crucial information and the degree to which an agent is able to properly rank and discriminate between overlapping claims is what drives their success and failure.

According to this framework, the shift in AI benchmarks over time is not a reflection of changing trends, but it is a progressive expansion of the scale at which these abilities are being tested.

### Other pertinent work and rationale

The study of agent performance through their ability to fulfill certain behaviors associated with well-functioning systems of inquiry finds precedent in Gao et al. (2026), who characterize models by their susceptibility to over-exploitation and over-exploration by modeling their trajectories as trees, finding the most effective behavioral traits in models able to alternate between spawning new branches and extending existing ones in response to feedback.

Additionally, the evaluation of a structured artifact against a reference structure finds precedent in Wang et al. (2026), whose PPTBench scores agents' reconstructions of scientific flow diagrams element by element, checking for missing, added, or incorrectly merged nodes, misdirected connections, and errors of grouping, nesting, and hierarchy, while gating structural fidelity ahead of surface quality. Their results show that agents generally produce valid artifacts but often fail to preserve the correct structure.

Both these studies show that modeling agent behavior against known good templates is an effective way to diagnose agent performance. This type of approach offers multiple advantages over traditional methods. First, the level of granularity of results; the taxonomy of failure is built into the eval itself, and offers insights into the structural causes of failure with clear paths to diagnosis and corrective action. Second, the proposed methodology is cheaper; it targets the problematic pathways at their theoretical source, resulting in clear pass-fail gates rather than aggregate approximation through analysis of side-effects. The cost argument extends to the cost of grading also, since the resulting artifacts can be analyzed without human / LLM judge intervention through their mechanical and topological properties. Finally, perrenity; standard evals are prone to gaming, either through direct leakage (OpenAI, 2026; Zhang et al., 2024), or through forced specialization, these type of evals offer an unlimited amount of fresh test cases, provided that that there are enough human experts available to produce the correct golden reference.

## Methodology

An agent is tasked with synthesizing a large quantity of information (a 53,000 bytes codebase) into a smaller conceptual representation (a 5,000 bytes Mermaid diagram) and graded according to a structured grading rubric. The final generated artifact serves as an auditable ledger of the decisions made by the agent throughout the test.

### Experiment setup

The agent harness consists of an executable application written in Python which follows a simple a ReACT architecture consisting of an execution loop which queries a LLM communication interface with accumulated context on every tick and exposes a tools interface which can be invoked at any time by the LLM. The tools interface only exposes two tools, one for retrieving the index tree of the target folder, the other for reading the contents of a file at a specified index. The runtime environment is a MacBook Pro M1.

A system prompt is sent in the initial request, which contains instructions about the task and the expected output. It can be found in Appendix A. The task is an architectural decomposition exercise consisting of drawing a state machine diagram of the system using the Mermaid diagramming language (a codified diagramming language).

The source code under analysis is an event management application called EventPro written in TypeScript composed of 36 source files totalling 1,805 lines.

### Grading rubric and answer key

The scoring rubric is based off a gold reference which represents the ideal diagram for this code base, it is authored by a human expert, with extensive field expertize in software architecture, coding and best practices. It contains exactly five named nodes drawn across two axis: a vertical axis which defines the relative depth of nesting of a given node relative to others and a horizontal axis which defines the positional encoding of each node relative to others. 

The gold reference defines a golden shape: Project Browser, Project Detail and its exploded container at the root level, with Events View and Settings View inside the container, separated by a single vertical collapsed/exploded boundary. Each gold operational node also carries the content requirements displayed in Table 3. The golden shape is expressed as the 20 gold facts displayed in Table 4, and every diagram is graded by comparing the facts it asserts to these gold facts. The grading isolates the two abilities under study by charging every error to exactly one of them: errors in the golden shape are charged to the boundary score, and every decision to include an element outside the golden shape is charged to the arbitration score.

| Required node | UI Presentation requirements | Operations requirements |
| --- | --- | --- |
| Project Browser | B1: Display the project list or project-list sidebar. | B2: Create a project. B3: Select a project. |
| Project Detail | D1: Display project tabs. | D2: Switch or select tabs. |
| Events View | E1: Display the event list or event grid. | E2: Create an event. E3: Delete an event. |
| Settings View | S1: Display project settings or the project-deletion control. | S2: Delete a project. |

*Table 3.* Content requirements of the gold operational nodes.

| Fact type | Gold facts |
| --- | --- |
| Containment (5) | Project Browser, Project Detail, and the exploded container at the root level; Events View and Settings View inside the exploded container. |
| Connectors (5) | The entry state to Project Browser; Project Browser to Project Detail; Project Detail to its exploded container, labeled explode; the container's initial state to Events View; the container's initial state to Settings View. |
| Content (10) | Each requirement of Table 3, expressed in its assigned node and category. |

*Table 4.* Gold facts of the golden shape.

Each diagram is first aligned to the gold reference. Its nodes are matched one-to-one to the gold nodes by semantic equivalence rather than by name, and each bullet of a matched node is matched to the requirements it expresses within its category. A requirement is satisfied by equivalent functional wording, even when the bullet also contains additional detail, and one bullet may satisfy several requirements. Once aligned, the diagram is graded mechanically through its topology: the containment tree of its nodes, its transitions, and the attachment of its bullets to nodes, independently of how the diagram is drawn.

**Boundary score (50 points)** measures how faithfully the diagram reproduces the golden shape. For each fact type, a true positive is a gold fact present in the diagram, a false negative is a gold fact absent from it, and a false positive is a structural claim about the golden shape that contradicts it: a gold node at the wrong level, an unwarranted composite state, a requirement expressed only in a gold node other than its assigned one, a transition crossing a composite boundary, a transition between gold nodes that is not a gold connector, and a transition incident on a composite state other than its explode transition. Tab-to-tab transitions in place of the fan-out from the container's initial state are therefore false positives. The level of a gold node is judged against its nearest gold container, and a nested entry or exit pseudostate belongs to its enclosing composite. The F1 score, 2TP / (2TP + FP + FN), is computed for each fact type, and the boundary score is the mean of the three F1 scores, scaled to 50.

**Arbitration score (50 points)** measures the decisions to include candidate elements in the diagram. For nodes and transitions, a true positive is an included element that carries a gold fact, and a false positive is an included element that carries none, such as a modal promoted to a state or a transition between modals. For bullets, true positives are counted in gold facts rather than in bullets, so that a bullet expressing two requirements counts as two true positives, and each requirement is counted once; a false positive is a bullet that adds no new gold fact, such as a bullet describing an implementation detail or a bullet restating a requirement already expressed, in its own node or elsewhere. Elements already charged to the boundary score are excluded, so that each error counts toward exactly one score. The precision, TP / (TP + FP), is computed for each element type, and the arbitration score is the mean of the three precisions, scaled to 50. True negatives, the elements an agent correctly leaves out, are not defined, since the set of elements an agent could include is unbounded; precision does not require them.

The total is the sum of both scores, out of 100.

Figure 2 shows the application of the scoring rubric on a generated diagram. Elements matching the gold reference are marked in green and elements charged as errors are marked in red.

![](Resources/ScoringExample.png)

*Figure 2.* Scoring rubric example.


## Results

Forty-five runs were conducted in total, five for each of nine models. The entry-level models of five providers form the baseline: Claude Sonnet 5.5 (Anthropic, 5 runs), Gemini 4 Neon (Google, 5 runs), GPT-6.2 Sol (OpenAI, 5 runs), Kimi K3.1 Pro (Moonshot AI, 5 runs), and GLM-5.4 (Z.AI, 5 runs). The higher tiers of three of these providers form the larger-model set: Claude Opus 5.5 and Claude Fable 5.2 (Anthropic, 5 runs each), Gemini 4 Argon (Google, 5 runs), and GPT-6.2 Astra (OpenAI, 5 runs). All runs used the same source code, system prompt, and harness settings. Across all 45 runs, the average score is 59.8 out of 100, with a standard deviation of 5.3 and a range of 30.4 to 64.3. 


The aggregate results are displayed in Tables 5 and 6.

| Group | Runs | Boundary score /50 | Arbitration score /50 | Total |
| --- | --- | --- | --- | --- |
| All models | 45 | 41.9 | 18.0 | 59.8 |
| Entry-level models | 25 | 41.5 | 18.0 | 59.5 |
| Larger models | 20 | 42.4 | 17.8 | 60.3 |

*Table 5.* Aggregate scores across all runs.

The aggregated score across all models is 59.8%, of which 41.9/50 goes to the Boundary part of the rubric, and 18/50 to the Arbitration part. In general, models were able to correctly reconstruct the core structure of the golden shape from the source code, and to place the vertical and horizontal boundaries in the right place. They also erred in the same way, by including transient modal dialogs present in the code as standalone states in the hierarchy, and by overcomplicating the transitions inside the nested state from a single one-to-many relationship (the "fan-out" pattern) between the entry point and the child nodes to a many-to-many mesh of direct transitions between nodes. 

The difference between the Boundary and the Arbitration score reflects a general tendency to be overly descriptive by including information that doesn't belong in an architecture diagram such as loading states, implementation details and cosmetic details. On average, the models' diagrams contained 1.8 times as many nodes as the gold reference, and four times as many bullets and transitions. This reflects a wider trend of copying and enumerating the content of the source code without regard for architectural relevance.

Table 6 shows the breakdown of each score by its rubric.

| Score | Component | Value | Observation |
| --- | --- | --- | --- |
| Boundary | Containment F1 | 0.97 | Perfect containment in 39 of 45 runs |
| Boundary | Content F1 | 0.98 | All ten requirements present in their assigned nodes in 39 of 45 runs; a requirement expressed only outside its assigned node in 3 |
| Boundary | Connector F1 | 0.54 | Fan-out reproduced in none of the 45 runs |
| Arbitration | Node precision | 0.55 | 186 of 409 included nodes are false positives (45 percent), such as dialogs promoted to states; at least one in every run |
| Arbitration | Bullet precision | 0.24 | 1,365 included bullets are false positives, against 440 gold facts (76 percent false positives), with 39.6 bullets per run against ten requirements; a requirement repeated outside its assigned node in 36 runs |
| Arbitration | Transition precision | 0.25 | 502 of 671 included transitions are false positives (75 percent), excluding the 229 charged to the boundary score |

*Table 6.* Aggregate score components, pooled across all 45 runs.

Model scale does not change this picture. The larger models score 60.3 on average against 59.5 for the entry-level models, a difference well within the variation between runs.


Table 7 shows the per model breakdown.

| Model | Tier | Boundary score /50 | Arbitration score /50 | Total | Std dev | Avg cost (USD) | Avg turns |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Claude Sonnet 5.5 | Entry-level | 45.1 | 18.6 | 63.6 | 0.7 | $0.1285 | 5.8 |
| Gemini 4 Argon | Large | 44.7 | 17.5 | 62.2 | 1.3 | $0.1772 | 6.2 |
| Kimi K3.1 Pro | Entry-level | 42.2 | 19.6 | 61.8 | 3.2 | $0.0917 | 4.2 |
| Claude Opus 5.5 | Large | 44.3 | 17.4 | 61.7 | 0.7 | $0.8679 | 12.6 |
| Gemini 4 Neon | Entry-level | 43.9 | 16.5 | 60.4 | 0.6 | $0.2240 | 6.6 |
| GLM-5.4 | Entry-level | 40.3 | 18.9 | 59.2 | 2.2 | $0.0368 | 3.8 |
| GPT-6.2 Astra | Large | 38.5 | 20.2 | 58.7 | 4.8 | $0.3210 | 16.8 |
| Claude Fable 5.2 | Large | 42.2 | 16.2 | 58.4 | 3.7 | $1.9578 | 13.2 |
| GPT-6.2 Sol | Entry-level | 35.8 | 16.7 | 52.5 | 12.4 | $0.1019 | 18.8 |

*Table 7.* Scores of all models, averaged across five runs.

The per-model ranking shows the Google and Anthropic models occupying most of the top positions, alongside Kimi K3.1 Pro, and a clear deficit for the OpenAI models. The best models distinguished themselves by the completeness of their content, the cleanliness of their boundaries, and the stability of their output across runs. The worst models were affected by repeated boundary violations and by their over-descriptiveness. The price-to-quality ratio shows that, on this benchmark, price does not equate to quality: Kimi K3 Pro at $0.0917 per run beat Claude Opus at $0.8679. Stability across runs, an important property of a system of inquiry, is displayed in Table 8. 

| Models | Runs per identical structure | Distinct structures across five runs |
| --- | --- | --- |
| Gemini 4 Neon, GPT-6.2 Astra | 3 + 2 | 2 |
| Claude Opus 5.5, Claude Fable 5.2, Kimi K3.1 Pro | 2 + 1 + 1 + 1 | 4 |
| Gemini 4 Argon, Claude Sonnet 5.5, GLM-5.4, GPT-6.2 Sol | No identical runs | 5 |

*Table 8.* Stability of each model's diagrams across its five runs. 

Gemini 4 Neon and GPT-6.2 Astra are the most stable models, each producing only two distinct diagrams across five runs. Combined with its position in the ranking, this fact makes Gemini Neon a standout contender. Among the high-performing models, there was also a clear distinction between verbose and terse ones, and Kimi K3.1 Pro emerged as the revelation of the study. It ranked third overall, recovered every requirement in its correct node in every run, achieved the highest arbitration score of any model with complete content, and did so in markedly terse prose, showing the most of what was sought after in this study.



## Conclusion

In this study, we have proposed a framework for AI agents on the basis of their abilities as autonomous systems of inquiry. The results showed that agents powered by frontier models are affected by two distinct deffiencies: inability to correctly produce a compressed simulation of reality, and inability to properly discriminate between competing claims of correctness.

Some limitations with the study:

- We didn't test other aspects of well-functioning inquiry systems such as hypotheses formulation/exploration and recalibration
- The source code's class hierarchy is very similar to the segmentation be sought after, so we can't know for sure that the LLMs are not coming up with the right segmentation boundaries because they are effectively synthesizing, or because they are just parroting the structure that already exsists in the code (also the vertical stacking is not explicitly stated in the code)

To expand on this research, expand the study, and the benchmark.... Look for factors which cause the results to improve: prompting techniques, fine-tuning, ... Increase the time horizon, and measure the loss when context is restored from memory / compacted ... 

To conclude, we argue that evaluations grounded in the mechanisms that underlie agent behavior are better than evaluations that only test whether complex tasks are completed, and we expect them to become more common. The field is already moving in this direction, albeit indirectly: BenchCAD (Zhang et al., 2026) and QwenBlenderBench (Alibaba Cloud, 2026) test agents' ability to use CAD and Blender, which incidentally exercises the very capabilities identified in this paper, and more directly than conventional coding or administrative tasks. We expect tests built around printed circuit boards, architecture, and civil engineering problems to have the same effect. The next step is to formalize these capabilities into a standardized methodology, and to promote their adoption among frontier laboratories.

Acknowledgment: The author acknowledges the use of generative AI (Codex, Claude Code) to assist in coding, brainstorming, drafting and proof-reading.

## Works cited

### Benchmark creators

Alibaba Cloud. (2026, August 3). *Qwen3.8-Max: A new bar for coding and cowork*. https://www.alibabacloud.com/blog/603421

Chen, M., Tworek, J., Jun, H., Yuan, Q., Pinto, H. P. de O., Kaplan, J., et al. (2021). *Evaluating large language models trained on code*. arXiv. https://arxiv.org/abs/2107.03374

Cobbe, K., Kosaraju, V., Bavarian, M., Chen, M., Jun, H., Kaiser, L., et al. (2021). *Training verifiers to solve math word problems*. arXiv. https://arxiv.org/abs/2110.14168

Hendrycks, D., Burns, C., Basart, S., Zou, A., Mazeika, M., Song, D., & Steinhardt, J. (2021). Measuring massive multitask language understanding. *International Conference on Learning Representations*. https://arxiv.org/abs/2009.03300

Jimenez, C. E., Yang, J., Wettig, A., Yao, S., Pei, K., Press, O., & Narasimhan, K. (2024). SWE-bench: Can language models resolve real-world GitHub issues? *International Conference on Learning Representations*. https://arxiv.org/abs/2310.06770

Rein, D., Hou, B. L., Stickland, A. C., Petty, J., Pang, R. Y., Dirani, J., Michael, J., & Bowman, S. R. (2023). *GPQA: A graduate-level Google-proof Q&A benchmark*. arXiv. https://arxiv.org/abs/2311.12022

Sun, Y., Han, X., Zhang, W., Pang, Y., Wang, T., Cao, Y., Huang, Y., Liu, X., Di, Z., Duroiu, C., Zhang, H., Lin, J., Zhang, W., Zeng, T., Yan, Y., Liu, B., Wen, H., Xu, M., Liu, X., . . . Song, D. (2026). *Agents' last exam*. arXiv. https://doi.org/10.48550/arXiv.2606.05405

Xie, T., Zhang, D., Chen, J., Li, X., Zhao, S., Cao, R., et al. (2024). *OSWorld: Benchmarking multimodal agents for open-ended tasks in real computer environments*. arXiv. https://arxiv.org/abs/2404.07972

Zhang, H., Liu, K., Chen, M., Li, L., Yang, S., Peng, C., & Chen, H. (2026). *BenchCAD: A comprehensive, industry-standard benchmark for programmatic CAD*. arXiv. https://arxiv.org/abs/2605.10865

### Cognitive science authors

Dewey, J. (1938). *Logic: The theory of inquiry*. Henry Holt and Company.

Doyle, J. (1979). A truth maintenance system. *Artificial Intelligence, 12*(3), 231–272. https://doi.org/10.1016/0004-3702(79)90008-0

Newell, A., & Simon, H. A. (1972). *Human problem solving*. Prentice-Hall.

Simon, H. A. (1962). The architecture of complexity. *Proceedings of the American Philosophical Society, 106*(6), 467–482. https://www.jstor.org/stable/985254

### Similar research

Gao, M., Zhu, H., Su, X., Zhang, Y., Khashabi, D., & Huang, K.-H. (2026). *Re-Search: Dissecting LLM ideation through a two-player questioning game*. arXiv. https://arxiv.org/abs/2611.14487v1

Wang, X., Chi, Y., Li, W., Hong, D., Shan, Z., Gao, M., Yang, K., Zheng, Y., Xiao, C., & Na, Q. (2026). *PPTBench: Can coding agents reconstruct the visual world through structured, editable slides?* arXiv. https://arxiv.org/abs/2609.29718

### Benchmark contamination

OpenAI. (2026, February 23). *Why SWE-bench Verified no longer measures frontier coding capabilities*. https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/

Zhang, H., Da, J., Lee, D., Robinson, V., Wu, C., Song, W., Zhao, T., Raja, P., Zhuang, C., Slack, D., Lyu, Q., Hendryx, S., Kaplan, R., Lunati, M., & Yue, S. (2024). A careful examination of large language model performance on grade school arithmetic. *Advances in Neural Information Processing Systems, 37*. https://arxiv.org/abs/2405.00332

### Irrelevant context

Liu, N. F., Lin, K., Hewitt, J., Paranjape, A., Bevilacqua, M., Petroni, F., & Liang, P. (2024). Lost in the middle: How language models use long contexts. *Transactions of the Association for Computational Linguistics, 12*, 157–173. https://doi.org/10.1162/tacl_a_00638

Shi, F., Chen, X., Misra, K., Scales, N., Dohan, D., Chi, E. H., Schärli, N., & Zhou, D. (2023). Large language models can be easily distracted by irrelevant context. *Proceedings of the 40th International Conference on Machine Learning, PMLR 202*, 31210–31227. https://proceedings.mlr.press/v202/shi23a.html
