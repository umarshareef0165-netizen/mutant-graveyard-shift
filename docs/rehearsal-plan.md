# Rehearsal plan — Dec 22 (PKT), official run starts 10-11 PM PKT

Deadline: Dec 23, 11:29 PM PKT. User GO for submit already given.
Official >=6h run: start Dec 22 between 10:00-11:00 PM PKT, untouched
(no touching/answering) until >=6h elapsed (ends 4:00-5:00 AM PKT Dec 23),
leaving Dec 23 daytime for report, video, submission.

## Timeline Dec 22
- Morning: installs verified (repo-sonarqube-checklist.md), repo + Sonar
  gate green, Omega crew + Tirion killer wired. GO/NO-GO gate: if Tirion
  headless or Omega triage cannot run a real model, stop and report —
  no mock AI fallback.
- Midday: 30-45 min rehearsal on ~15 survivors end-to-end (AI triage batch
  -> Tirion test -> allowlist -> mutant re-run -> suite 3x -> Sonar gate).
  Measure: triage batch latency, Tirion per-unit latency, gate poll time,
  kill rate, rejection reasons. Set night budget cap from these numbers
  (target: real queued work >=6.5h so >=6h survives failures).
- Afternoon: pull-the-plug rehearsal on camera-ready setup (kill mid-unit,
  restart, log shows resume skipping completed); clean-clone README test;
  demo video shot list ready (real footage from rehearsal + night run).
- Evening: freeze code, fresh `runs/official-2026-12-22/`, wired power,
  sleep disabled, notifications off, kill-switch documented.
- 10:00-11:00 PM PKT: start official run. Do not touch for >=6h.
  A crash + checkpoint resume inside the window is evidence, not failure —
  still do not touch/answer.

## Rehearsal pass criteria (all real, logged)
- [ ] >=1 Omega AI triage batch with model name + per-mutant reasons.
- [ ] >=5 Tirion-written killing tests; >=1 verifier rejection shown
      (survivor/gate red -> not merged) if one naturally occurs.
- [ ] Allowlist rejects a non-test change (test in rehearsal branch only).
- [ ] Sonar gate green on main after rehearsal merges.
- [ ] Throughput math written down; night cap set; queue >=6h real work.
