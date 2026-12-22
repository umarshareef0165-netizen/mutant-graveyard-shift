# Night Shift — Winner Plan (research only, nothing submitted/joined)

Prepared 2026-12-16. **Registration NOT confirmed** (sign-in pending per parent handoff) — that is Umar's step; no joining, submission, payment, or browser action was taken for this plan. Planning beforehand is explicitly allowed; code, agents, and the SonarQube project must be created during the hackathon window, so this folder is planning only, not the submission repo.

## 1. Verified facts (official sources)

- Event: Night Shift, WeMakeDevs × Sonar × Future AGI, online, Dec 17–23, 2026. Hacking starts Thu Dec 17, 12:01 AM IST = **Wed Dec 16, 11:31 PM PKT**; submissions close Wed Dec 23, 11:59 PM IST = **Wed Dec 23, 11:29 PM PKT** (converted, verified with `date`). Official: https://www.wemakedevs.org/hackathons/nightshift
- Brief in one line: pick a boring developer chore, build a small team of AI agents that does it overnight unattended, and make the work trustworthy in the morning. The hard part named by the brief is *trusting what agents did while nobody watched*.
- Cash prizes (verified on official page): **$1,500 Best use of both tools, $1,000 Best use of Tirion, $1,000 Best use of Omega = $3,500 cash**. Bonuses: AirPods 5 per member for Best Morning Report, Keychron keyboard for Best social media post (X + LinkedIn, tag Sonar/Future AGI/WeMakeDevs, links added at submission, posts before close), Apple HomeView draw for starring Omega on GitHub. Site markets "$5,000 in prizes" including hardware value — do not report $5,000 as cash. Each team can win only one cash prize; bonuses can stack. If a prize can't ship to the winner's country, cash value is paid instead.
- Eligibility: open to everyone worldwide, solo or teams up to 4, one team per person. Solo is fine for Umar. Free: Tirion free in beta, Omega open source, SonarQube Cloud free for public projects; you pay only your own model usage, or run a free local model (Ollama/LM Studio) — fits the free-tools-only constraint.
- Rules: https://www.wemakedevs.org/hackathons/nightshift/rules — (1) open to all, solo–4; (2) code/agents/SonarQube project created during Dec 17 12:01 AM IST–Dec 23 11:59 PM IST, planning beforehand allowed; (3) must be built with Tirion AND agents must run on Omega; (4) public repo, open-source license, README, no secrets; (5) `main` must pass the event SonarQube quality gate, gate may not be changed/weakened; (6) agents run unattended ≥6 hours during the hackathon with a log; (7) demo video ≤3 min showing Tirion, agents running, and the pull-the-plug test + feedback form at submission; (8) no employer code/data/secrets; (9) faked logs, staged demos, or recycled projects = disqualification.
- FAQ clarifications: 6 hours = start them and don't touch them for ≥6 hours in a row; if agents ask a question, answering counts as touching. Pull-the-plug = stop mid-job (as if crashed), restart, agents carry on from last saved step without redoing finished work; **for top finalists, judges run this test themselves**. Other AI coding tools allowed but Tirion must be the main build tool and others must be listed in README. Target must be a real repo you're allowed to use (own project, OSS fork, or sample app); production code not required.
- Submission package: public GitHub repo started during the hackathon + README; SonarQube Cloud project link with quality gate passing on `main`; ≥6-hour unattended run log; ≤3-min demo video (Tirion + SonarQube checks, agents at work, pull-the-plug); Tirion/Omega feedback form; optional X/LinkedIn post links for the social bonus.
- Resources: https://www.wemakedevs.org/hackathons/nightshift/resources — Omega GitHub/docs/cookbook (60 recipes), specifically Recipe 39 crash-safe workflow, 41 nightly scheduled agent, 45 triage desk handoffs, 46 planner/solver/verifier, 52 run a coding agent's CLI as a worker; WeMakeDevs Discord with Tirion/Omega help channels; Tirion GitHub Discussions; Sonar Community.

### What Tirion and Omega actually are (verified)

- **Tirion** = Sonar's free (beta) coding agent, desktop + CLI, bring-your-own model (API key, ChatGPT/GitHub Copilot sign-in, or local Ollama). Connect the repo to SonarQube via Vortex (`/config vortex` in CLI, Config → Vortex in desktop); Tirion then checks code it writes for bugs/security issues and fixes findings, and trims model context (Sonar claims 10–33% cost cut per attempt). Headless mode: `tirion --prompt`, so Omega agents can invoke it as a worker command. Install (macOS/Linux): `curl -fsSL https://raw.githubusercontent.com/tirioncode/tirion/main/install.sh | sh`; Windows via PowerShell command in Tirion docs. Repo/docs: https://github.com/tirioncode/tirion
- **Omega** = Future AGI's open-source (Apache-2.0) TypeScript framework for long-running agent teams (Node.js 22.18+). Core pieces: `defineCrew` (specialist agents, tasks chained via `context`, shared budgets/tracing), `DurableRunController` + `FileDurableRunStore` + `DurableRunWorker` (submit a goal once, workers claim/resume across crashes — the pull-the-plug mechanism), Omega Memory, schedules/webhook triggers, approval gates, spend budgets. Packages: `@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory` (official starter prompt warns: never install from the `@omega` scope). CLI: `npm i -g @future-agi/omega`, `omega setup`, `omega init`. Repo: https://github.com/future-agi/omega — note it is very new (created Dec 10, 2026; rapid releases, v1.4.x by Dec 15) and its headline benchmark numbers are sealed internal runs, not independent results; treat API surface as moving and pin versions. Runs on macOS/Linux; Windows support is the weak spot (see Risks).
- Official starter prompt (on the event page) scaffolds a Node.js Omega team from Recipes 39 + 41 with disk checkpointing and a timestamped `runs/` log — use it as the skeleton, not the idea.
- WeMakeDevs walkthrough "How to Build Agents That Pick Up After a Crash" (https://www.wemakedevs.org/blogs/how-to-build-agents-that-pick-up-after-a-crash) shows the expected shape: two Omega agents (inspector → reviewer), checkpoint file written atomically (temp file + rename) on `workflow.checkpointed`, resume following Recipe 39, SonarQube Cloud import, Tirion Vortex connection, local Qwen 2.5 3B used for both agents in their example (proof a free local model path is sanctioned).

## 2. Judging (official scorecard, 100 points) → proof mapping

Stages: (1) WeMakeDevs qualification check on every submission (public repo, passing gate, Omega agents, 6-hour log, pull-the-plug, demo, feedback form); (2) shortlist; (3) finalists scored /100 by Sonar + Future AGI + WeMakeDevs. Highest total = Best use of both; Sonar picks Best Tirion from Tirion scores; Future AGI picks Best Omega from Omega scores. Tie-break: higher "work together" score. Morning Report and social post judged separately by WeMakeDevs (report: clear, useful, honest about failures, fun).

| Criterion (pts, judge) | What they look for | Our proof artifact (must be visible in repo/demo) |
|---|---|---|
| Tirion + SonarQube use (25, Sonar) | Tirion central to building; SonarQube issues found **and fixed visibly**; gate passes on real code, not a near-empty repo | Tirion session evidence in demo; commit history where Tirion-authored fixes close named SonarQube issues; SonarQube Cloud link, gate green on `main`; a `docs/sonar-before-after.md` with issue counts before/after (real numbers only); substantive codebase (agents + target modules + tests), not a shell |
| Omega use (25, Future AGI) | Clear agent roles handing work to each other; progress saved properly, **no finished work repeated after restart**; long unattended run with readable log | 5 named agents with handoff contracts; durable store + per-unit checkpoint files; restart log lines showing `resume: skipped N completed units`; ≥6h timestamped `runs/` log; readable morning report generated from the log |
| Tools working together (20, Sonar + Future AGI) — tie-breaker | Good = built with Tirion, runs on Omega. Better = Omega agents read SonarQube results and act. **Best = Omega hands every code change to Tirion; nothing merges until SonarQube passes** | Architecture where the *only* code-writing path is `tirion --prompt` invoked by an Omega agent; merge gate script that refuses unless tests pass + mutant killed + SonarQube gate green; demo shows a rejected change (gate red → not merged) as well as accepted ones |
| Would a real team leave this running? (20, WeMakeDevs) | Real chore; work can be trusted | Chore with objective verifier (mutation score), evidence pack per unit, honest survivors/failures in report, spend/time budgets, path allowlist so agents can only touch test files, one PR/branch per unit for partial accept |
| Demo video (10, WeMakeDevs) | Clear in ≤3 min, both tools + pull-the-plug | Timed script in §7; real footage, no staging (Rule 9) |

Strategy consequence: aim at **Best use of both ($1,500)** by maxing the 20-point integration criterion (also the tie-breaker), while keeping Tirion-only and Omega-only evidence strong enough to be competitive for either $1,000 if the both-tools winner is someone else. Morning Report bonus is a free parallel target: the report is already a core feature.

## 3. Winner study (past WeMakeDevs / agent hackathons)

Sources: WeMakeDevs TrueForge case study https://www.wemakedevs.org/case-studies/trueforge ; Graph Hacks projects https://www.wemakedevs.org/hackathons/falkordb/projects ; Into the Scrape-Verse projects https://www.wemakedevs.org/hackathons/scrape-verse/projects

- **Agent Harness (TrueForge)**: Best Use winner ONCALL — four subagents investigate a production incident in parallel, *every fix waits for approval*. Best Code Quality: CapyGuard — runs untrusted agent skills/MCP servers in a sandbox and reports what they actually did. Pattern: **parallel specialists + approval/evidence gate** wins sponsor tracks; "what it actually did" reporting wins quality tracks.
- **Graph Hacks**: winners were sharply-scoped, memorable theses (Precedent Graph — is this Supreme Court judgment still good law; Pathaway memory/coordination; KT Brain — never lose knowledge when someone leaves). Pattern: one-sentence problem a judge repeats to another judge; sponsor tech is load-bearing, not decorative.
- **Into the Scrape-Verse**: Grand prize Research Factory (watches new papers, scores, turns into running code); Best UI / Clean Code / sponsor-use split across different projects. Pattern: an *ongoing pipeline* that keeps producing value beats a one-shot demo; clean code is separately rewarded (here: SonarQube gate + visible issue fixes).
- **Flip the Switch** (from WeMakeDevs announcements): Dibs won by deciding which tickets agents should *leave for juniors* and coaching instead — a counterintuitive trust/human angle beat generic automation.
- Cross-cutting winner patterns for Night Shift: (a) sponsor tools integrated at the "Best" level, not bolted on; (b) trust mechanism is the headline (approval, sandbox evidence, verifier), matching this brief's stated hard part; (c) a real recurring chore with a measurable before/after; (d) honest failure handling shown, not hidden; (e) demo tells one story in 3 minutes; (f) morning-report/social artifacts treated as first-class.

## 4. Novelty / demand / problem evidence

The event page itself suggests nine starter ideas (tech-debt crew, dependency watch, flaky-test hunter, issue triage, incident watcher, docs drift, PR babysitter, alert triage, config drift). Building any of those straight is competing against every other entrant who read the same list — and against mature incumbents: Dependabot/Renovate (dependency PRs), Sonar's own Remediation Agent (fixes SonarQube backlog in parallel, re-scans, opens PRs — https://www.sonarsource.com/products/sonarqube/remediation-agent/), Pixee/Mobb (fix scanner findings incl. Sonar), Detail (dead-code removal PRs). A generic "fix Sonar issues overnight" entry is literally the sponsor's own product demo.

Demand/problem evidence for the chosen angle (mutation testing):
- Coverage lies: a test that calls a function and asserts nothing gives 100% line coverage and 0% mutation score; mutation testing is the direct measure of whether tests catch bugs (https://www.mervcodes.com/blog/ai-unit-tests-mutation-testing-stryker/).
- AI-written tests are especially prone to mirror-assertion gaps, and mutation testing is positioned as the objective trust check that doesn't require reading every assertion — exactly this hackathon's trust theme, applied to the AI era's new problem.
- Full mutation runs take hours on real codebases; guidance is explicit that full runs belong in nightly jobs (http://mcpbeat.com/skills/pramoddutta/mutation%20testing/) — a natural, honest justification for a ≥6-hour unattended run instead of padded idling.
- Novelty check: existing material covers Stryker setup, AI-assisted survivor fixing as a manual loop, and agent skills for running mutation tests — but no found product/hackathon entry combines a durable multi-agent night crew (checkpointed per mutant, crash-resume), Tirion-as-only-writer, SonarQube-gated merging, and an evidence morning report. The combination + trust ledger is the novel claim; do not claim mutation testing itself is new.

## 5. Three ideas, scored

Scoring: Novelty / Demand / Problem-solving / Both-tools integration / Solo-7-day feasibility / Trust-story, each /5.

### A. Mutant Graveyard Shift — overnight mutation-testing crew (CHOSEN)
Omega crew runs StrykerJS mutation testing in shards overnight on a real TS repo, ranks surviving mutants by risk, hands each survivor to Tirion (headless) to write a killing test, verifies the mutant now dies + full tests pass + SonarQube gate green before anything merges, and leaves an evidence morning report (killed / survived / equivalent / failed, honestly).
Scores: 5 / 5 / 5 / 5 / 4 / 5 = **29/30**. Objective verifier (mutant killed or not) is the strongest possible trust story; slow mutation runs justify 6h honestly; per-mutant units checkpoint naturally for pull-the-plug.

### B. Zombie Reaper — dead-code removal with proof-of-non-use
Agents gather evidence (imports, routes, git history, coverage, string/dynamic references), Tirion removes one candidate per branch, tests + Sonar gate decide, report includes resurrection instructions.
Scores: 3 / 4 / 4 / 4 / 3 / 4 = 22/30. Real demand, but incumbents exist (Detail), deletion trust is harder to prove in a demo, and a wrong deletion during judging re-runs is catastrophic.

### C. PR Babysitter+ / tech-debt night crew (event-suggested)
Omega watches PRs/SonarQube issues, Tirion fixes, gate decides.
Scores: 2 / 5 / 4 / 5 / 5 / 3 = 24/30. Easiest and most integrated, but it is the suggested idea and mirrors Sonar's Remediation Agent; novelty criterion and judge memory work against it. Keep as fallback if Stryker integration fails by Dec 19.

## 6. Chosen idea — Mutant Graveyard Shift

**One-liner for judges:** "Your coverage is lying. Our night crew breaks your code on purpose, finds the tests that didn't notice, and only merges fixes that prove themselves — Tirion writes, Omega remembers, SonarQube decides."

### Agent crew (Omega, `defineCrew` + durable runs)
1. **Scout** — shards target modules, runs StrykerJS per shard, emits surviving mutants as work units (file, line, mutator, original → mutated). Deterministic tool work, minimal model dependence.
2. **Triager** — ranks survivors by risk: boundary/conditional mutators first, recently changed files, files with open SonarQube issues, business-logic modules over glue. Marks likely-equivalent mutants for honest reporting instead of fake fixes.
3. **Killer (Tirion worker)** — for each unit, Omega invokes `tirion --prompt` (Recipe 52 pattern) with the exact mutant diff and a hard constraint: only test files may change (enforced by a path-allowlist check in code, not just prompt). One unit = one branch/commit.
4. **Verifier** — re-runs the targeted mutant (must now be killed), full test suite (must pass), and checks SonarQube quality gate / new issues (must be green). Any failure → unit rejected, reason logged, nothing merged. This is the "Best" integration level: every code change comes from Tirion, nothing merges until SonarQube passes.
5. **Reporter** — builds the morning report from the run log: mutation score before → after, units killed/survived/equivalent/rejected with evidence links, what needs human attention, one honest failure story. Targets the AirPods bonus.

### Trust / proof layer (the differentiator)
- Per-unit evidence pack in `runs/<run-id>/units/<unit-id>/`: mutant diff, Tirion prompt + summary, test diff, targeted re-run output, gate result, verdict. Judges verify claims, not prose.
- Append-only, hash-chained run log (each entry includes previous entry's hash) so the 6-hour log is tamper-evident; a `verify-log` script recomputes the chain in seconds. (Prior art exists for signed agent logs — claim tamper-evidence as a feature, not world-first novelty.)
- Idempotent units: unit ID = hash of (file, line, mutator, replacement); completed units are never re-done after restart — the pull-the-plug proof.
- Budgets: max units/night, max model spend (free local model default), per-unit timeout, kill switch file.

### MVP (must work) vs stretch
MVP: Stryker shard run → survivor queue → Tirion test-writing for ≥10 real survivors on a real target repo → verifier (mutant killed + tests + Sonar gate) → checkpoint/resume → 6h log → morning report (Markdown/HTML) → demo.
Stretch (only if MVP verified): SonarQube-issue-aware triage via API, second target repo, Discord/email report delivery, mutation-score ratchet gate in CI, social-post assets.

### Stack (Umar's real skills only: React/Next/TS/Node/Python; free tools)
Node.js 22.18+ + TypeScript; Omega packages pinned (`@future-agi/omega-core/sdk/memory`); Tirion CLI + SonarQube Cloud (free, public repo); StrykerJS (`@stryker-mutator/core` + vitest runner — pin Vitest version compatibly, verify on day 1); Vitest; Git/GitHub; local model via Ollama (e.g. Qwen-class small model, as in the official walkthrough) so model cost = $0; simple static HTML morning report (no Next.js needed; keep the repo focused — a small report page is enough). Target repo: one of Umar's own real TS projects with existing tests, chosen Dec 17 after checking test health; fallback is a transparently-labelled sample service with real logic (pricing/discount/date rules) created during the window. No invented skills claimed anywhere in README/demo.

## 7. Schedule Dec 17–23 (PKT; deadline Dec 23, 11:29 PM PKT)

Note other live deadlines in this window from memory (Adaptive Dec 17, Gnome/OpenGame/Mozilla Dec 18, Fireworks/Klymb Dec 20) — this plan assumes Night Shift gets focused blocks, and the 6-hour run is scheduled early so it never collides with submission day.

- **Dec 16 night (from 11:31 PM PKT, window opens) / Dec 17:** Umar confirms registration (his step). Install Tirion + Omega in WSL2/Linux first (see Risks), Node 22.18+ check, Ollama model pull. Create public repo + license, import to SonarQube Cloud, connect Tirion Vortex, first Tirion-authored commit, gate green on `main`. Pick target repo, baseline: tests pass, Stryker smoke run on one file, record baseline mutation score.
- **Dec 18:** Scout + Triager + durable queue + checkpoint/resume working end-to-end on echo/local model with 3 units. Pull-the-plug test locally (kill mid-unit, resume, zero repeats) — fix until boring.
- **Dec 19:** Killer via `tirion --prompt` + path allowlist + Verifier (mutant re-run, tests, Sonar gate check) + evidence packs + hash-chained log. **Go/no-go checkpoint:** if Tirion headless or Stryker integration is broken beyond repair, pivot to Idea C reusing the same crew skeleton.
- **Dec 20:** Morning report generator + README draft + first full dress rehearsal run (2–3h) while other deadlines land; fix log readability.
- **Dec 21:** **The official ≥6-hour unattended run** (start evening, don't touch it; enough shards/units queued that work is real for the full window — second wave = incremental mutation run + equivalent-mutant review, never sleep-padding). Morning report from this run is the submission artifact.
- **Dec 22:** Buffer/second 6h run if Dec 21 run failed for any reason. Record demo video (script below), social posts drafted (post only on Umar's GO — LinkedIn hold rule: this is an explicit-order case), feedback form drafted.
- **Dec 23:** Final verification pass (checklist §8), submit **hours before** 11:29 PM PKT on Umar's explicit GO, verify submission receipt, keep repo/gate untouched after.

### Timed demo script (≤3:00, real footage only)
- 0:00–0:20 Hook: "Coverage said 94%. We broke the code 200 ways overnight — 41 breaks nobody noticed." Show baseline report.
- 0:20–0:50 Tirion building the crew + SonarQube checks fixing a real issue; gate green on `main`.
- 0:50–1:40 Night run: crew roles handing off, a survivor mutant, Tirion writing the killing test, Verifier rejecting one bad fix (gate/test failure → not merged), then accepting a good one.
- 1:40–2:20 Pull-the-plug: kill the process mid-unit on camera, restart, log shows resume skipping completed units, work continues.
- 2:20–3:00 Morning report: score before → after, honest survivors/equivalents, evidence pack opened, hash-chain verify in one command. End line: "Tirion writes, Omega remembers, SonarQube decides."

## 8. Submission checklist (verify each, in order)

- [ ] Registration confirmed on WeMakeDevs (Umar) — currently NOT confirmed
- [ ] Repo public, created during window, open-source license, README (what/how to run, other AI tools disclosed, Tirion as main tool), no secrets (scan before submit)
- [ ] SonarQube Cloud project created during window; quality gate passing on `main`; link ready; gate not modified
- [ ] Agents demonstrably on Omega (pinned packages in `package.json`, crew + durable store in code)
- [ ] ≥6-hour unattended run log in `runs/` with timestamps, hash chain verifies, no human-touch gaps explained honestly
- [ ] Pull-the-plug works from a clean clone (judges may run it) — README gives exact commands; no local-only state required
- [ ] Demo video ≤3:00 showing Tirion + SonarQube, agents running, pull-the-plug; uploaded and link tested in private window
- [ ] Morning report artifact linked from README/demo
- [ ] Feedback form filled (specific, honest: what worked/broke/missing in Tirion + Omega)
- [ ] Optional: Omega starred (HomeView draw, Umar's click), X + LinkedIn posts live before close with tags + links added (only on Umar's GO)
- [ ] Submit on WeMakeDevs project page well before Dec 23, 11:29 PM PKT, on Umar's explicit per-item GO; screenshot/verify receipt

## 9. Risks + mitigations

- **Registration unconfirmed** → Umar registers first; nothing else counts without it. Surface immediately, not Dec 23.
- **Windows vs Omega** (Omega targets macOS/Linux; Umar is on Windows 11) → build/run inside WSL2 Ubuntu from hour one; Tirion Windows install exists but keep the whole pipeline in one Linux environment to avoid path/process surprises during the 6h run and judges' re-run.
- **Omega is days old, API moving** → pin exact versions, build on documented Recipes 39/41/46/52 patterns, keep deterministic core (Stryker, git, verifier) outside the model so framework quirks can't fake results.
- **Free local model too weak to write killing tests** → mutant diffs are precise, mechanical targets (boundary assertions); Triager picks killable mutators first; Verifier rejects bad tests objectively, so weak model = fewer kills, never false claims. If Umar already has a provider sign-in Tirion supports, that's his choice; no paid usage assumed.
- **6-hour run fails / laptop sleep, power, internet** → run Dec 21 with Dec 22 as full retry buffer; disable sleep, wired power, checkpoint per unit so even a crash is recoverable and honestly logged (a crash + resume inside the 6h is evidence, not failure — but don't touch/answer it).
- **Not enough real work for 6 hours** → shard across modules, queue second-wave incremental run + equivalent-mutant review; never idle-pad (Rule 9, faked logs = DQ).
- **SonarQube gate red on `main` at deadline** → gate checked after every merge by Verifier; freeze merges Dec 23; keep `main` green from day 1, experiments on branches.
- **Stryker/Vitest version incompatibility** → smoke-test exact pinned versions Dec 17 before building on them.
- **Target repo tests too weak/strong** → baseline Dec 17; if survivors <10, widen shard scope or switch target same day.
- **Competing deadlines Dec 17–20** → front-load setup Dec 17, keep Dec 21–22 protected for run + demo; pivot checkpoint Dec 19 prevents sunk-cost stall.
- **Overclaiming** → every number in README/demo/report comes from a log/evidence pack; equivalent mutants and failures reported, not hidden.

## 10. Weak-points audit (honest)

1. Registration not confirmed — single point of failure, Umar's step, do first.
2. Tirion headless (`--prompt`) behavior inside WSL2 + Vortex connection is unverified until Dec 17 setup; Idea C fallback shares the same dependency, so setup day is the real gate.
3. Local-model test quality unknown; mitigation is objective verification + mutator selection, but kill count could be modest — report must sell honesty + mechanism, not inflated counts.
4. Omega durability claims are vendor-documented, days-old software; our own pull-the-plug rehearsal Dec 18 is the only proof that counts.
5. Judges re-running pull-the-plug need a clean-clone path with free model — README setup must be tested from scratch Dec 22.
6. Mutation testing needs a target with meaningful logic + tests; a toy target would weaken the "real team" criterion — target choice Dec 17 matters.
7. Social bonus conflicts with LinkedIn hold rule unless Umar explicitly orders the post; treat as optional, never auto-post.
8. No win is promised; this plan maximizes scorecard coverage, especially the 20-point integration tie-breaker and the trust story the brief itself names.

## Sources
- https://www.wemakedevs.org/hackathons/nightshift
- https://www.wemakedevs.org/hackathons/nightshift/rules
- https://www.wemakedevs.org/hackathons/nightshift/resources
- https://www.wemakedevs.org/blogs/how-to-build-agents-that-pick-up-after-a-crash
- https://github.com/future-agi/omega
- https://github.com/tirioncode/tirion
- https://www.wemakedevs.org/case-studies/trueforge
- https://www.wemakedevs.org/hackathons/falkordb/projects
- https://www.wemakedevs.org/hackathons/scrape-verse/projects
- https://www.mervcodes.com/blog/ai-unit-tests-mutation-testing-stryker/
- http://mcpbeat.com/skills/pramoddutta/mutation%20testing/
- https://www.sonarsource.com/products/sonarqube/remediation-agent/
