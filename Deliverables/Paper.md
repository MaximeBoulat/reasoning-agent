# Understanding the Structural Causes of Agent Failure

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

Large language models and the agents built on them are evaluated almost entirely through benchmarks, and the benchmarks reported at each model release have changed substantially over the past four years. This section traces that change, from static knowledge tests to long-horizon agentic tasks, using the benchmarks reported in model release announcements from nine laboratories. It then introduces a framework, grounded in theories of inquiry and problem solving, that interprets the change not as a succession of unrelated trends but as the progressive expansion of the scale at which the same underlying abilities are tested: the ability to segment a problem into a compact, well-bounded internal representation, and the ability to discriminate between competing claims. Finally, it situates this framework among related work and motivates measuring these abilities directly rather than inferring them from pass rates.

### A history of evals and benchmarks

When large language models reached the public, they carried with them the evaluation suites of academic natural language processing. Massive Multitask Language Understanding (MMLU) tested knowledge across 57 subjects (Hendrycks et al., 2021), GSM8K tested multi-step grade-school arithmetic (Cobbe et al., 2021), and HumanEval tested the synthesis of short Python functions (Chen et al., 2021). These were static question sets with a single correct answer, usually administered with a handful of worked examples in the prompt.

To trace how this landscape changed, the author compiled the benchmarks reported in the official release announcements of 134 models from nine laboratories (OpenAI, Anthropic, Google, Meta, Microsoft, Mistral, Alibaba, DeepSeek, and Moonshot AI) released between March 2023 and December 2026. Figure 1 shows the share of releases in each year that reported a selection of representative benchmarks.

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

Using these premises as specifications, we propose a formal methodology of evaluation for AI agents articulated around their ability to fulfill certain criteria associated with well-functioning systems of inquiry, namely the ability to formulate and maintain a good internal simulation of reality and the ability to discriminate effectively between overlapping claims.

According to this model, the internal simulation must be small, because it must fit inside the system, and it must be traversable quickly to support effective decision-making. This implies compression, and compression implies that the system must choose boundaries that isolate compressible units. Simon (1962) argues that complex systems are most tractably represented as hierarchies of recursively decomposable subsystems. We therefore assume that the system chooses boundaries along two dimensions of compressibility: the vertical axis, for hierarchical decomposition and containment, and the horizontal axis, for differentiation between units at the same level.

Armed with these premises, we now have a full measurement framework with which to judge agent performance. We propose that the degree to which an agent is able to segment reality according to the vertical and horizontal axes to achieve maximum compressibility without losing crucial information and the degree to which an agent is able to properly rank and discriminate between overlapping claims is what drives their success and failure.

According to this framework, the shift in AI benchmarks over time is not a reflection of changing trends, but it is a progressive expansion of the scale at which these abilities are being tested.

### Other pertinent work and rationale

The study of agent performance through their ability to fulfill certain behaviors associated with well-functioning systems of inquiry finds precedent in Gao et al. (2026), who characterize models by their susceptibility to over-exploitation and over-exploration by modeling their trajectories as trees, finding the most effective behavioral traits in models able to alternate between spawning new branches and extending existing ones in response to feedback.

Additionally, the evaluation of a structured artifact against a reference structure finds precedent in Wang et al. (2026), whose PPTBench scores agents' reconstructions of scientific flow diagrams element by element, checking for missing, added, or incorrectly merged nodes, misdirected connections, and errors of grouping, nesting, and hierarchy, while gating structural fidelity ahead of surface quality. Their results show that agents generally produce valid artifacts but often fail to preserve the correct structure.

Both these studies show that modeling agent behavior against known good templates is an effective way to diagnose agent performance. This type of approach offers multiple advantages over traditional methods. First, the level of granularity of results; the taxonomy of failure is built into the eval itself, and offers insights into the structural causes of failure with clear paths to diagnosis and corrective action. Second, the proposed methodology is cheaper; it targets the problematic pathways at their theoretical source, resulting in clear pass-fail gates rather than aggregate approximation through analysis of side-effects. The cost argument extends to the cost of grading also, since the resulting artifacts can be analyzed without human / LLM judge intervention through their mechanical and topological properties. Finally, perrenity; standard evals are prone to gaming, either through direct leakage, or through forced specialization, these type of evals offer an unlimited amount of fresh test cases, provided that that there are enough human experts available to produce the correct golden reference.

## Methodology

In order to measure the fulfillment of the 4 axioms across models and conditions, an agent is tasked with synthesizing a large quantity of information (a 53,000 bytes codebase) into a smaller conceptual representation (a 5,000 bytes Mermaid diagram) and graded according to a structured grading rubric.

The synthesization task is designed to elicit the axioms in the agent, namely to construct and maintain an internal world model, to generate hypotheses from observation, to discriminate between them and to recalibrate dynamically.

The final generated artifact serves as an auditable ledger of the decisions taken by the agent throughout the test and is scored according to multiple dimensions of performance.

### Experiment setup

The agent harness consists of an executable application written in Python which follows a simple a ReACT architecture consisting of an execution loop which queries a LLM communication interface with accumulated context on every tick and exposes a tools interface which can be invoked at any time by the LLM. The tools interface only exposes two tools, one for retrieving the index tree of the target folder, the other for reading the contents of a file at a specified index. The runtime environment is a MacBook Pro M1.

A system prompt is sent in the initial request, which contains instructions about the task and the expected output. It can be found in Appendix A. The task is an architectural decomposition exercise consisting of drawing a state machine diagram of the system using the Mermaid diagramming language (a codified diagramming language).

The source code under analysis is an event management application called EventPro written in TypeScript composed of 36 source files totalling 1,805 lines.

### Grading rubric and answer key

The scoring rubric is based off a gold reference which represents the ideal diagram for this code base, and which is available in Appendix B. It contains exactly five named nodes drawn across two axis: a vertical axis which defines the relative depth of nesting of a given node relative to others and a horizontal axis which defines the positional encoding of each node relative to others.

Why this gold reference is correct: ...

The gold reference defines a golden shape: Project Browser, Project Detail and its exploded container at the root level, with Events View and Settings View inside the container, separated by a single vertical collapsed/exploded boundary. Each gold operational node also carries the content requirements displayed in Table 3. The rubric, displayed in Table 4, isolates the two abilities under study by charging every error to exactly one of them: errors in the golden shape are charged to boundary placement, and every decision to include or omit a candidate node or bullet is charged to arbitration.

| Required node | UI Presentation requirements | Operations requirements |
| --- | --- | --- |
| Project Browser | B1: Display the project list or project-list sidebar. | B2: Create a project. B3: Select a project. |
| Project Detail | D1: Display project tabs. | D2: Switch or select tabs. |
| Events View | E1: Display the event list or event grid. | E2: Create an event. E3: Delete an event. |
| Settings View | S1: Display project settings or the project-deletion control. | S2: Delete a project. |

*Table 3.* Content requirements of the gold operational nodes.

| Score | Error | Penalty |
| --- | --- | --- |
| Boundary placement (50 points) | Gold node missing or merged with another node | −10 per node |
| Boundary placement (50 points) | Gold node placed at the wrong level | −10 per node |
| Boundary placement (50 points) | Explode wiring defect: no single directed edge labeled explode from Project Detail to its exploded container, or any other edge incident on the container | −10, once |
| Boundary placement (50 points) | Boundary crossing: a transition directly connecting a node inside a composite state to a node outside it | −10 per edge |
| Boundary placement (50 points) | Unwarranted composite state: a collapsed/exploded boundary absent from the gold reference | −10 per composite |
| Arbitration (50 points) | False inclusion: named node absent from the gold reference | −1 per node |
| Arbitration (50 points) | False inclusion: bullet in a gold node expressing no requirement | −0.5 per bullet |
| Arbitration (50 points) | Overload: named node above the ten-node limit | −5 per node |
| Arbitration (50 points) | False exclusion: requirement from Table 3 absent from its assigned node and category | −5 per requirement |

*Table 4.* Grading rubric.

Each score starts at 50 and is reduced by its penalties, with a minimum of zero. The total is the sum of both scores, out of 100. Nodes are matched one-to-one to the gold nodes by semantic equivalence rather than by name.

**Boundary placement** measures whether the diagram contains the golden shape, regardless of any additional nodes. The level of a gold node is judged against its nearest gold container, so a node displaced only because it sits inside an unwarranted composite is not charged again; the level of a node whose gold container is missing is not assessed. The explode wiring check applies only when both Project Detail and its exploded container are present. A nested entry or exit pseudostate belongs to its enclosing composite, so transitions to that local pseudostate do not cross the boundary.

**Arbitration** measures the decisions to include or omit candidate claims, at the level of nodes and of bullets. Extra nodes such as modals and loading states are false inclusions; unwarranted composite states are charged to boundary placement and are not counted again as extra nodes. N is the total number of distinct named nodes, including exploded containers but excluding entry and exit pseudostates. A requirement is satisfied by equivalent functional wording, even when the bullet also contains additional detail, and one bullet may satisfy several requirements. For m missing requirements and x bullets expressing no requirement, the bullet deduction is 5m + 0.5 × max(0, x − m): one wrong bullet per missing requirement is absorbed into the false-exclusion penalty, and the rest are charged as false inclusions. Requirements belonging to a gold node already charged as missing under boundary placement are not charged again.

Describe the grading method here.

### Example

Add the color coded chart here.

## Results

Five runs were conducted under identical conditions for the following models: GPT-6.1 Sol (OpenAI), Claude Sonnet 5.5 (Anthropic), Gemini 4 Neon (Google), Kimi K3 (Moonshot AI_) and GLM-5.3 Flash (Z.AI) and scored against the rubric. The results are displayed in Table 5.

Describe the dataset here

| Model | Mean score | Std dev | Avg cost (USD) | Avg turns |
| --- | --- | --- | --- | --- |
| Gemini 4 Neon | 87.7 | 0.3 | $0.2278 | 6.2 |
| Kimi K3 | 82.6 | 18.3 | $0.0835 | 6.6 |
| Claude Sonnet 5.5 | 81.5 | 7.4 | $0.1073 | 5.2 |
| GLM-5.3 | 68.1 | 17.9 | $0.0107 | 4.6 |
| GPT-6.1 Sol | 43.1 | 9.6 | $0.0913 | 19.4 |

The first observation is that none got the diagram exactly right. The most common mode of failure is oversharing, and failure to make conceptual abstractions to simplify the diagram to its most "pure" form.

Some blatant flaws:

- The presence of modals as discrete states at both levels of statefulness: this is a direct violation of the state definition directive (distinct operational mode of the system + meets the definition of a substate).
- The "fanning out" pattern from a single entry point for tabs, which scales when numbers of tabs increase, rather than a linear "chain" to represent tabs.

The per rubric scores averaged across the 5 runs are displayed in Table 6.

| Model | Boundary placement /50 | Arbitration /50 | Total |
| --- | --- | --- | --- |
| Gemini 4 Neon | 50.0 | 37.7 | 87.7 |
| Kimi K3 | 42.0 | 40.6 | 82.6 |
| Claude Sonnet 5.5 | 44.0 | 37.5 | 81.5 |
| GLM-5.3 | 36.0 | 32.1 | 68.1 |
| GPT-6.1 Sol | 4.0 | 39.1 | 43.1 |

## Conclusion

In this study, we have proposed a framework for studying the extent and the limits of reasoning in AI agents according to a formalized coherence framework: .....

The results showed that, assuming that the similarity to "well-functioning inquiry systems based on theory of inquiry specifications" is a valid measure of correctness, that agents powered by frontier models are affected by two distinct deffiencies: inability to correctly produce a compressed simulation of reality, and inability to properly discriminate between competing claims of correctness.

This symptoms are observed in different quantities, with the compression one being less severe.

Some limitations with the study:

- We didn't test other aspects of well-functioning inquiry systems such as hypotheses formulation/exploration and recalibration
- The source code's class hierarchy is very similar to the segmentation be sought after, so we can't know for sure that the LLMs are not coming up with the right segmentation boundaries because they are effectively synthesizing, or because they are just parroting the structure that already exsists in the code (also the vertical stacking is not explicitly stated in the code)

To expand on this research, expand the study, and the benchmark.... Look for factors which cause the results to improve: prompting techniques, fine-tuning, ... Increase the time horizon, and measure the loss when context is restored from memory / compacted ... Mechanistic interpretability and learning to visualize the axioms and their function directly at the source so that we can understand the cause of failure and fix them....

Acknowledgment: The author acknowledges the use of generative AI (ChatGPT, Claude) to assist in coding, brainstorming, drafting and proof-reading.

## Works cited

### Benchmark creators

Chen, M., Tworek, J., Jun, H., Yuan, Q., Pinto, H. P. de O., Kaplan, J., et al. (2021). *Evaluating large language models trained on code*. arXiv. https://arxiv.org/abs/2107.03374

Cobbe, K., Kosaraju, V., Bavarian, M., Chen, M., Jun, H., Kaiser, L., et al. (2021). *Training verifiers to solve math word problems*. arXiv. https://arxiv.org/abs/2110.14168

Hendrycks, D., Burns, C., Basart, S., Zou, A., Mazeika, M., Song, D., & Steinhardt, J. (2021). Measuring massive multitask language understanding. *International Conference on Learning Representations*. https://arxiv.org/abs/2009.03300

Jimenez, C. E., Yang, J., Wettig, A., Yao, S., Pei, K., Press, O., & Narasimhan, K. (2024). SWE-bench: Can language models resolve real-world GitHub issues? *International Conference on Learning Representations*. https://arxiv.org/abs/2310.06770

Rein, D., Hou, B. L., Stickland, A. C., Petty, J., Pang, R. Y., Dirani, J., Michael, J., & Bowman, S. R. (2023). *GPQA: A graduate-level Google-proof Q&A benchmark*. arXiv. https://arxiv.org/abs/2311.12022

Sun, Y., Han, X., Zhang, W., Pang, Y., Wang, T., Cao, Y., Huang, Y., Liu, X., Di, Z., Duroiu, C., Zhang, H., Lin, J., Zhang, W., Zeng, T., Yan, Y., Liu, B., Wen, H., Xu, M., Liu, X., . . . Song, D. (2026). *Agents' last exam*. arXiv. https://doi.org/10.48550/arXiv.2606.05405

Xie, T., Zhang, D., Chen, J., Li, X., Zhao, S., Cao, R., et al. (2024). *OSWorld: Benchmarking multimodal agents for open-ended tasks in real computer environments*. arXiv. https://arxiv.org/abs/2404.07972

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
