# Real work queue expansion — Dec 22, 2026 (measured, no padding)

Problem: 620 mutants / 434 survivors, deterministic eval ~2.5 min. The 6h
official run depended entirely on unmeasured Tirion latency at a 150-unit
cap. Fix: expand real work so 6h holds even at fast model latency. There is
NO sleep/pacing anywhere in `src/` (grep-verified); pacing exists only as
real subprocess/model work. If the queue ever exhausts early the harness
still logs `work_exhausted_before_min_runtime` instead of padding.

## What was added

1. **8 new target modules** with real business logic + happy-path tests
   (same labelled-sample style as the original 6): `tax` (brackets/VAT/
   withholding), `promotions` (stacking/BOGO/bundles), `pagination`
   (clamp/window/cursor), `calendar` (leap/business-days/grace), `auth`
   (password/lockout/session/roles/MFA), `cart` (totals/tips/checkout),
   `subscriptions` (proration/seats/dunning/churn), `ratelimit`
   (quota/burst/abuse). 14 modules total.
2. **11 new mutator classes** in scout: conditional negation
   (`negate>=/<=/>/<`, distinct from boundary shifts), `unary-not`,
   `boolean-false`, `arithmetic*-div`, `arithmetic%`, `math-min-max`,
   `math-max-min`, `math-floor-ceil`, `math-ceil-floor`.
3. **Runner queue restructure** (`src/runner.mjs`): Phase A evaluate all
   mutants → Phase B Omega AI triage in batches of 20 survivors (only when
   `OMEGA_TRIAGE_CMD` wired, logged per batch) + one Tirion killer unit per
   survivor (**uncapped by default**; `MAX_KILLER_UNITS` only lowers it)
   + verifier (mutant re-run + full suite 3x + Sonar gate) → Phase C
   **second/third-wave re-mutation** of modules whose tests the killer
   changed (`MAX_WAVES`, default 3): wave-2 survivors get their own killer
   units. Killer stage has its own checkpoint (`killerCompleted`), so a
   crash/resume never re-runs a finished killer unit and never loses a
   blocked one. Cap hit = `killer_budget_reached` with backlog count.
4. **`--estimate` CLI** (`npm run estimate`): measured inputs + labelled
   model-latency assumption, gap-to-6h reported, no padding term.

## Measured (Dec 22, this machine)

- Scout: **1,816 unique mutants** (1,149 excluding literal-bump), 14 files.
  By file: pricing 186, tax 178, inventory 154, promotions 147, loyalty 137,
  cart 136, subscriptions 134, refunds 133, shipping 133, calendar 120,
  scheduling 103, ratelimit 89, auth 86, pagination 80.
- Stratified sample eval (123 units, ~8/module, real subprocesses):
  **41 killed / 82 survived = 66.7% survivor rate**, mean **266 ms/unit**.
  => ~1,211 expected survivors; full deterministic eval ≈ 8.1 min.
  (Sample, not a full baseline — full run would re-measure exactly.)
- Verifier per killer unit (mutant re-run + target suite 3x, no Sonar):
  **5.31 s measured**. Target suite alone: 47 tests, ~1.6 s wall.
- Tests: `npm test` **65/65 pass** (was 37/37), incl. new tests for queue
  size/mutators, estimate gap reporting, and wave-2 + killer checkpoint +
  triage batch mechanics (local test doubles, labelled not-AI).

## Estimate: units × measured + killer × labelled assumption

`node src/runner.mjs --estimate --eval-ms 266 --survivor-rate 0.667 --verifier-seconds 5.31`
Assumptions inside: triage 2 min/batch × 61 batches, wave-2 = 50% of
mutants re-mutated at 40% survivor rate. Sonar gate time excluded (unknown,
only adds). Killer latency is an **assumption until rehearsal measures
Tirion** — scenarios:

| Tirion min/survivor (assumed) | Killer min (1,211) | Total queue |
|---|---|---|
| 0.5 | 606 | **17.7 h** |
| 1.0 | 1,211 | 30.8 h |
| 2.0 | 2,422 | 57.0 h |
| 3.0 | 3,633 | 83.3 h |

Gap analysis: non-killer fixed work alone (eval 8 + triage 122 + verifier
107 + wave-2 eval/verifier ~36 min) ≈ 4.6 h. Break-even Tirion latency for
exactly 6h ≈ **3.3 s per killing test** (≈8 s if triage is not wired) —
implausibly fast for an agentic test-writing tool. **No 6h gap** under any
realistic latency; the queue is now oversized, which is the safe direction.

## Official-run cap guidance (set from rehearsal, not guessed)

Queue >> one night, so cap total killer units to land ~7 h and report the
rest as honest backlog: `cap ≈ (420 − 16 − triageMinutes) / (L + 0.09)`
where L = rehearsal-measured Tirion minutes/unit. Examples with triage
capped to top-400 survivors (~40 min): L=0.5 → cap ~620; L=1 → ~335;
L=2 → ~175; L=3 → ~120. Wave-2 eval still runs after the cap (score-climb
evidence); wave-2 killer units draw from the same cap, so leave headroom
if wave-2 kills matter more than wave-1 volume.

## Risks / honest limits

- Survivor rate is a 123-unit stratified sample, not a full 1,816 baseline.
- Many literal-bump survivors may be equivalent mutants; Omega triage is
  supposed to flag those — queue size is real work either way, but kill
  rate will look worse than a curated Stryker run. Scout is still not
  StrykerJS (unchanged caveat from expansion-300 doc).
- `/tmp` tmpfs was 100% full during this work (490 MB ollama tarball):
  measurement crashed with ENOSPC until run-dir moved under `workspace/`.
  Official run-dir must stay on the workspace disk, and `/tmp` should be
  cleared before the run (tests use tmpdir).
- Triage batches cover all pending survivors by default (61 batches);
  use a top-N triage cap at rehearsal if batch latency is high.
