# Real AI features — no mock AI, ever

User order Dec 21: sab AI based, real AI feature lazmi, mock AI claim nahi.

## The two real AI features (both must run in the official 6h run)
1. **Omega AI triage (real model agent on Omega)** — reads each surviving
   mutant with its surrounding code + test context and returns, per mutant:
   business-risk rank (money/security/boundary first), likely-equivalent
   flag with a written reason, and the exact assertion idea that would kill
   it. Batched (~20 mutants/batch). Output is logged per batch
   (`ai_triage_batch` with model name + verdicts) so judges can audit it.
   Deterministic risk pre-sort in `src/runner.mjs` is only queue ordering
   before triage — it is NOT AI and is never claimed as AI.
2. **Tirion AI killer (Tirion + its configured model)** — for each triaged
   survivor, Omega invokes `tirion --prompt` with the mutant diff + triage
   assertion idea; Tirion writes a killing test. Hard constraint enforced
   in code (`src/gate.mjs`): only `*.test.mjs` files may change. Verifier
   then re-runs the mutant (must die), full suite 3x, SonarQube gate —
   any red, nothing merges (`mergeDecision`).

Supporting real-AI use: Reporter narrative in the morning report is written
by an Omega agent from the log numbers only (numbers never invented by the
model; template in `morning-report-template.md`).

## What is NOT AI (labelled honestly everywhere)
- Scout mutant generation, per-unit test execution, hash-chained log,
  checkpoint/resume, allowlist/budget/merge gates: deterministic code.
- The Dec 18 smoke run and Dec 21 baseline run: deterministic only,
  `ai_triage_blocked_no_omega` + `killer_blocked_no_tirion` in the log.
  Neither is an AI run, neither is the official 6h run.

## Evidence rule for the official run
Real AI evidence = log entries with model name, prompt hash, per-unit
verdict, changed test files, verifier + Sonar gate results, inside the
hash-chained >=6h log. If Tirion/Omega cannot be wired Dec 22, the honest
outcome is NO-GO/skip — never a mocked AI demo (faked/staged = DQ, Rule 9).
