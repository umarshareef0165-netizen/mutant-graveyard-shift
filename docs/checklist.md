# Night Shift — Day-by-Day Checklist (Dec 18–23, PKT; closes Dec 23, 11:29 PM PKT)

Status Dec 18: registered (per parent brief), local scaffold + honest harness built & tested.
NOT yet: Tirion installed, Omega crew wired, SonarQube project, public repo, real ≥6h run, demo, submission.
Faked logs / staged demo = DQ. The harness refuses to pad; a short run is reported short.

## Dec 18 (today) — setup gate
- [ ] USER/PARENT: install Tirion (WSL2/Linux preferred) + sign in (BYO model / local Ollama); verify `tirion --prompt` headless works
- [ ] USER/PARENT: `npm i -g @future-agi/omega`, `omega setup/init`; pin `@future-agi/omega-*` versions (never `@omega` scope)
- [ ] Create public GitHub repo (during window) + MIT license; import to SonarQube Cloud; connect Tirion Vortex; gate green on `main`
- [ ] Pick target: Umar's real TS repo with tests (preferred) or keep `target/pricing.mjs` sample, labelled as sample
- [ ] Baseline: tests pass, scout mutant count + baseline mutation score recorded from a real short run

## Dec 19 — integration (go/no-go)
- [ ] Omega `defineCrew`: Scout→Triager→Killer→Verifier→Reporter invoking this deterministic core; durable store on disk
- [ ] Killer: real `TIRION_CMD` invocation, test-files-only path allowlist enforced in code, one unit = one branch/commit
- [ ] Verifier: mutant re-run killed + full tests + SonarQube gate (`SONAR_GATE_CMD`) — any red, nothing merges
- [ ] Pull-the-plug rehearsal on camera-ready setup: kill mid-unit, restart, log shows resume skipping completed
- [ ] GO/NO-GO: Tirion headless or Omega broken beyond repair → pivot to Idea C (tech-debt crew, winner-plan §5) reusing harness

## Dec 20 — report + dress rehearsal
- [ ] Morning report polish (HTML optional); README draft incl. other-AI-tools disclosure
- [ ] 2–3h dress-rehearsal run with enough real shards queued; fix log readability
- [ ] Confirm queue depth for 6h of REAL work (shards × units × per-unit time measured, not guessed)

## Dec 21 — official ≥6h unattended run
- [ ] Start evening PKT, wired power, sleep disabled; **do not touch/answer it for ≥6h** (answering = touching)
- [ ] Command shape: `node src/runner.mjs --run-dir runs/official-2026-12-21 --min-runtime-hours 6` (via Omega crew once wired)
- [ ] Crash inside the window is evidence, not failure — checkpoint resume handles it; still don't touch

## Dec 22 — buffer + demo
- [ ] If Dec 21 run failed/short: second full 6h run today (last safe slot)
- [ ] Demo video ≤3:00, real footage only: Tirion+SonarQube, agents running, pull-the-plug, morning report
- [ ] Clean-clone test of README commands; social posts drafted (post only on Umar's explicit GO)

## Dec 23 — submit (his GO, hours before 11:29 PM PKT)
- [ ] Public repo, gate green on `main`, ≥6h log + `verify-log` passes, video link private-window tested
- [ ] Feedback form (specific/honest), optional Omega star + X/LinkedIn links
- [ ] Submit on WeMakeDevs only on explicit GO; screenshot receipt; freeze repo/gate after

## Start the real run ASAP — exact steps for parent/user
1. User: Tirion install + sign-in and Omega install (accounts/keys are his; no paid model needed — local Ollama).
2. Parent: create public repo + SonarQube Cloud project, connect Vortex, first Tirion-authored commit, gate green.
3. Parent: wire Omega crew + `TIRION_CMD`/`SONAR_GATE_CMD` into runner, dress-rehearsal, measure unit throughput.
4. Both: queue enough real shards for 6h, start Dec 21 evening untouched; Dec 22 is the only retry buffer.

## Update Dec 21 — GO given, run moved to Dec 22 night
- User GO for submit given. Official >=6h run: start Dec 22, 10:00-11:00 PM
  PKT, untouched >=6h. No fake log; baseline/smoke are labelled non-official.
- DONE Dec 21: target expanded (620 mutants), gate/allowlist code, tests
  32/32, baseline measured (30%), AI spec + repo/Sonar checklist + rehearsal
  plan + morning template + submission draft in docs/.
- BLOCKED Dec 21 (local evidence): tirion/omega/sonar-scanner not installed
  on this VM, no git repo, no SonarQube project. Dec 22 morning installs +
  sign-ins (Umar/parent) are the critical path; rehearsal midday sets the
  night budget cap. If real AI cannot be wired, honest NO-GO — no mock AI.
