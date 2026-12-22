# Repo + SonarQube checklist (Dec 22, before rehearsal)

Blocker today (Dec 21, local evidence): this VM has no `tirion`, no `omega`,
no `sonar-scanner`, no `ollama`, no git repo, no node_modules. Installs and
account sign-ins are Umar/parent steps (his accounts/keys; free local model
path per rules). Nothing below is done until checked with evidence.

## Install + verify (exact evidence to capture)
- [ ] Tirion installed; `tirion --version` output saved; sign-in done;
      `tirion --prompt "say ok"` headless reply saved (real model named).
- [ ] Omega: `npm i -g @future-agi/omega`, `omega setup` + `omega init`;
      pin `@future-agi/omega-core/sdk/memory` exact versions in package.json
      (never the `@omega` scope); `omega --version` saved.
- [ ] Model path decided: local Ollama model pulled OR Umar's existing
      provider sign-in inside Tirion. No paid usage without his GO.
- [ ] Node >=22.18 confirmed on the run machine (this VM: v24.22.1 OK).

## Public repo (created during window Dec 17-23)
- [ ] New public GitHub repo; MIT LICENSE; README with run commands,
      other-AI-tools disclosure, sample-target label, no secrets (scan).
- [ ] Tirion is the main build tool in the official repo: crew wiring +
      fixes authored via Tirion sessions (evidence in demo/commits).
      Scaffold code copied in must be disclosed as prior planning scaffold
      refined with Tirion — never claim Tirion wrote what it did not.
- [ ] `.gitignore`: node_modules, secrets; `runs/` evidence committed
      (baseline + official), unit dirs pruned if repo size balloons
      (baseline run dir is 8 MB).

## SonarQube Cloud
- [ ] Project imported from the public repo (free for public projects);
      event quality gate untouched (not weakened — Rule 5).
- [ ] Tirion Vortex connected to the project (`/config vortex`).
- [ ] First analysis done; gate **green on main**; screenshot + project URL.
- [ ] One real Sonar issue found -> fixed via Tirion -> issue closed
      (before/after counts in `docs/sonar-before-after.md`, real numbers).
- [ ] `SONAR_GATE_CMD` wired: script polls gate status for main and exits
      non-zero unless green; tested red and green once in rehearsal.

## Wiring (code ready, commands pending install)
- [ ] `OMEGA_TRIAGE_CMD`: Omega crew (Scout->AI Triage->Killer->Verifier->
      Reporter) invoking this deterministic core; durable store on disk.
- [ ] `TIRION_CMD`: per-survivor `tirion --prompt` with mutant diff +
      triage assertion idea; `gate.mjs` allowlist checked before merge.
- [ ] Budget: max killer units/night set from rehearsal latency;
      kill-switch file path documented in README.
