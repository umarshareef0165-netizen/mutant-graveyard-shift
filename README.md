# Mutant Graveyard Shift

> Your coverage is lying. Our night crew breaks your code on purpose, finds the tests that didn't notice, and only merges fixes that prove themselves.
> **Tirion writes, Omega remembers, SonarQube decides.**

Built for **Night Shift** (WeMakeDevs × Sonar × Future AGI), Dec 17–23, 2026.
Status Dec 22: **public submission repo created Dec 22, 2026 (during the hackathon window). Deterministic core + crew wiring ready (620 mutants); Tirion 0.6.0.998 + Omega 1.9.0 installed & verified locally. Model providers for Tirion/Omega are still pending/connecting — no real AI run has happened yet, no mock AI, and nothing here claims otherwise.** Evidence: `docs/install-evidence-2026-12-21.md`. The official >=6h untouched run starts Dec 22, 10-11 PM PKT; its log and morning report will be committed under `runs/` when it finishes — until then, the only runs in this repo are the Dec 18 smoke run and the Dec 21 deterministic baseline, neither of which is the official run. SonarQube Cloud project setup status: `docs/sonar-status-2026-12-22.md`. Full plan: `winner-plan.md` in this folder.

## The chore

Mutation testing is the honest measure of a test suite: introduce a small deliberate bug (a mutant), run the tests, and see if anything fails. A surviving mutant is a blind spot — code that can break without a single test noticing. Full mutation runs take hours, so teams skip them. That makes it a perfect night shift.

## The crew (Omega)

| Agent | Job |
|---|---|
| Scout | Runs StrykerJS mutation testing in shards, emits surviving mutants as work units |
| Triager | Ranks survivors by risk; flags likely-equivalent mutants honestly |
| Killer | Hands each survivor to Tirion (`tirion --prompt`) to write a killing test — test files only, enforced by path allowlist |
| Verifier | Re-runs the mutant (must now die), full test suite, and SonarQube quality gate — any failure, nothing merges |
| Reporter | Writes the morning report: score before → after, killed / survived / equivalent / rejected, with evidence |

Progress is checkpointed per unit in a durable store: kill the process mid-job, restart, and completed units are never repeated (the pull-the-plug test). The run log is append-only and hash-chained; `verify-log` recomputes the chain.

## Built with / runs on

- **Tirion** (Sonar) — main build tool for this project, and the only code-writing worker at runtime; connected to SonarQube via Vortex
- **Omega** (Future AGI) — `@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory` (pinned)
- **SonarQube Cloud** — quality gate on `main` is the merge authority
- Node.js 22.18+, TypeScript, StrykerJS, Vitest, local model via Ollama (free)
- Other AI tools used: _to be listed honestly here at submission time, per rules_

## Run it

```bash
npm test          # unit + target test suites (Node >= 22.18, no install needed for core)
npm run scout     # scout-only: enumerate mutants without a full run
npm run smoke     # short deterministic smoke run into runs/smoke-local/
npm run baseline  # deterministic baseline run into runs/baseline-local/
node src/runner.mjs --verify runs/baseline-2026-12-21/run-log.jsonl  # verify hash chain
```

The AI crew stages activate only when `TIRION_CMD` / `SONAR_GATE_CMD` are
wired to real, signed-in tools; without them the runner logs the blocked
stage honestly instead of faking it.

## Morning report

The latest report and per-unit evidence packs live under `runs/` in the submission repo.

## License

MIT — see `LICENSE`.

## Local scaffold (Dec 18, 2026)
- `src/harness.mjs`: append-only hash-chained run log (real timestamps), atomic checkpoint (temp+rename), resume skips completed units, `verifyLog` tamper detection.
- `src/runner.mjs`: Scout mutant generation + Triager risk rank + real per-unit test execution in subprocesses + morning report from the log. Killer/SonarQube stages log `killer_blocked_no_tirion`/not-configured honestly until `TIRION_CMD`/`SONAR_GATE_CMD` are wired — nothing is faked. `--min-runtime-hours 6` logs `work_exhausted_before_min_runtime` instead of padding.
- Smoke run `runs/smoke-2026-12-18/`: 12 mutants, 7 killed / 5 survived (58%), 43 log entries, chain verifies, 0.001h — a smoke test, NOT the official 6h run.
- Tests: `npm test` — 10/10 pass. Day-by-day plan: `docs/checklist.md`.

## Local scaffold update (Dec 21, 2026)
- Target expanded to 6 sample modules; scout finds **620 unique mutants**
  (314 excluding literal-bump). Baseline (deterministic, NOT official/AI):
  `runs/baseline-2026-12-21/` 186 killed / 434 survived = 30%, hash chain
  verifies, real interruption+resume skipped 425 completed units.
- `src/gate.mjs`: test-files-only allowlist, budget kill-switch, merge
  decision (Sonar not-green = rejection). Tests: `npm test` — 32/32.
- Real AI spec: `docs/ai-features-real-not-mock.md`. Checklists:
  `docs/repo-sonarqube-checklist.md`, `docs/rehearsal-plan.md`,
  `docs/expansion-300-mutants.md`, `docs/submission-draft.md`.
- Dec 21 evening: Omega 1.9.0 + Tirion 0.6.0.998 installed/verified in
  `tools/` (gitignored); provider sign-in for both + SonarQube project are
  the remaining blockers. `src/crew.mjs`: triage rank, killer snapshot/
  allowlist/restore, verifier mutant+suite3x+Sonar, merge decision —
  wired into runner via TIRION_CMD/SONAR_GATE_CMD/MAX_KILLER_UNITS/KILL file.
