# Target expansion — 300+ mutants (done Dec 21, measured)

## What was built
6 sample target modules (mutation victim codebase, labelled sample):
`pricing, inventory, scheduling, loyalty, refunds, shipping`
(~351 LOC source + happy-path tests). Scout mutators expanded in
`src/runner.mjs`: boundary >=/<=, conditional >/<, equality ===/!==,
negate &&/||, arithmetic */+-/, boolean, literal-bump. String contents are
masked so operators inside strings are never mutated.

## Measured (real, Dec 21 — `node src/runner.mjs --scout-only`)
- **620 unique mutants** total; **314 even excluding literal-bump** (300+ bar
  met without literal inflation).
- By file: pricing 138, inventory 107, shipping 105, loyalty 102,
  refunds 94, scheduling 74.
- Baseline evaluation (`runs/baseline-2026-12-21/`, deterministic, NOT the
  official/AI run): **186 killed / 434 survived = 30% mutation score**,
  2,301-entry hash chain verifies, eval avg 241 ms/unit.
- Boundary+conditional survivors: **114/116** — classic blind spots, top of
  the Omega AI triage queue. Literal-bump survivors 234 (many in untested
  branches; AI triage flags likely-equivalent ones honestly).
- Real pull-the-plug evidence: baseline was interrupted at 425 completed
  units (service restart), resume skipped all 425 and finished the rest.

## Why this fills >=6h with real work (no padding)
Deterministic scout+eval is minutes. The night is AI work per survivor:
- Wave 1: scout + baseline eval (~3 min measured).
- Wave 2: Omega AI triage of 434 survivors, batches of ~20
  (22 batches; rehearsal measures real batch latency).
- Wave 3: Tirion AI killer on triage-ranked survivors, budget-capped
  (start cap 150 units/night): prompt -> test write -> allowlist ->
  mutant re-run -> suite 3x -> SonarQube gate poll, per unit.
  At a rehearsal-measured 2-2.5 min/unit, 150 units = 5-6.25h alone;
  cap is set from measured latency so total real work >=6h, queue
  remainder reported honestly as next-night backlog.
- Wave 4: second-wave re-mutation of touched modules (score climb),
  equivalent-mutant review, morning report.
If the queue ever exhausts early, harness logs
`work_exhausted_before_min_runtime` — idle padding is DQ, never done.

## Honest limits
- Sample target, not production code (rules allow sample; README labels it).
  If Umar's real TS repo with tests is chosen instead, re-run scout-only +
  baseline there Dec 22 and keep whichever gives >=300 mutants + >=100
  survivors. Do not mix numbers from both.
- Our scout is not StrykerJS. Official run may shard via Stryker for the
  Scout stage; mutant counts then come from Stryker's report, and the
  620/30% baseline must be re-measured, not carried over.
