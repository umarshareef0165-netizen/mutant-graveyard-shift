# Install evidence — Dec 21, 2026 (this VM, local, no payment)

## Omega (Future AGI) — INSTALLED + VERIFIED
- `npm install --prefix tools/omega @future-agi/omega@1.9.0 @future-agi/omega-core@1.9.0 @future-agi/omega-sdk@1.9.0 @future-agi/omega-memory@1.9.0` (7 packages)
- `tools/omega/node_modules/.bin/omega --version` -> `1.9.0`
- `omega doctor --json` -> ok:true, 10 ok / 2 warn / 0 fail.
  Warns: (1) AI connection: none connected (`omega login` needed);
  (2) chat shell sandbox without filesystem isolation (no user namespaces).
- `omega auth status` -> No model providers configured (35 not configured).
- `omega validate --spec omega.agent.json` -> AgentSpec valid.
  Spec model is `echo` (offline stub, NOT AI) until a real provider connects.

## Tirion (Sonar) — INSTALLED + VERIFIED
- Official installer inspected first, then run with
  `TIRION_INSTALL_DIR=tools/tirion-bin sh install.sh --no-app --no-shell-update`
- Downloaded tirion-x86_64-unknown-linux-musl.tar.gz 286 MiB,
  release signature verified, installed Tirion 0.6.0.998.
- `tools/tirion-bin/tirion --version` -> `tirion 0.6.0.998+810b44006d6a`
- `tirion doctor` -> 6 warnings; key one: provider openai not configured
  ("Choose primary credentials..."). Others: browser, automations wake,
  idle sleep, session bus, session network. Config/git/sandbox ok.

## EXACT BLOCKER (both tools)
No model provider is connected to either tool, and no payment was made.
Real AI (Omega triage + Tirion killer) cannot run until Umar/parent connects
ONE provider to each (his account/API key or local Ollama — ollama not
installed on this VM; check RAM before pulling a model). Commands:
- Omega: `tools/omega/node_modules/.bin/omega login <vendor> --api-key`
  (or `omega setup`), then set real model in omega.agent.json (not echo).
- Tirion: `tools/tirion-bin/tirion auth login` (or `tirion auth set <provider>`),
  then verify `tirion --prompt "say ok" --prompt-permission-mode fail-on-ask`.
- SonarQube: no project yet; needs public GitHub repo import + Vortex
  (`/config vortex` in Tirion) + SONAR_GATE_CMD. sonar-scanner not installed.

## Wiring ready for Dec 22 rehearsal (env vars)
- `OMEGA_TRIAGE_CMD` — Omega agent batch triage command (promptFile/unitFile placeholders)
- `TIRION_CMD="tools/tirion-bin/tirion --prompt @{promptFile} --prompt-permission-mode fail-on-ask"`
  (verify exact headless flags in rehearsal before the official run)
- `MAX_KILLER_UNITS=<n from rehearsal latency>` (default 0 = killer off)
- `SONAR_GATE_CMD=<gate poll script, exit 0 only if green>`
- Kill-switch: create `runs/<id>/KILL` file; budget stop is logged.
- Official run Dec 22 10-11 PM PKT:
  `node src/runner.mjs --run-dir runs/official-2026-12-22 --min-runtime-hours 6`
  Untouched >=6h. No fake/padded log — queue exhaustion is logged honestly.

Note: tools/ is gitignored (Tirion binary ~640MB); submission repo installs
fresh via documented commands, binaries are never committed.
