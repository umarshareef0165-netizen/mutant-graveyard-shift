# SonarQube Cloud status — Dec 22, 2026

## Done without a browser (this step)
- Public GitHub repo created and code uploaded (see README status line).
- `sonar-project.properties` added at repo root as analysis prep
  (sources/tests/exclusions set; organization + project key are TODO
  placeholders until the SonarQube Cloud project exists).
- Checked locally: no `sonar-scanner` installed on this VM, and no
  Sonar token exists in this workspace (none was created or invented).

## Cannot be done without a browser / Umar's account
SonarQube Cloud (sonarcloud.io) account creation requires signing in
through a browser (GitHub OAuth is the natural route here), and the
analysis token is generated inside that signed-in account
(My Account → Security → Generate Token). There is no headless/API-only
way to create the account or mint the first token, and a token must
never be pasted into chat or committed to the repo.

## Exact parent/browser steps (in order)
1. Browser: open https://sonarcloud.io → Log in → **Log in with GitHub**
   as `umarshareef0165-netizen`; authorize the SonarCloud GitHub App and
   grant it access to the `mutant-graveyard-shift` repository.
2. Create/import project: **+ → Analyze new project → Import from
   GitHub → `mutant-graveyard-shift`** (free for public projects).
   Note the organization key and project key it assigns.
3. Do NOT weaken or edit the event quality gate (Rule 5 — gate stays
   as provided).
4. If automatic analysis is offered for the public repo, enable it and
   wait for the first analysis; screenshot the gate result on `main`
   and record the project URL in this file.
5. If CI/manual analysis is needed instead: generate a token in
   My Account → Security, store it ONLY as a GitHub Actions secret
   (`SONAR_TOKEN`) or via the secure vault — never in chat/repo — then
   install the scanner (`npm i -D @sonar/scan` or the standalone
   sonar-scanner CLI) and run it with `SONAR_TOKEN` in the environment.
6. Fill the real `sonar.organization` / `sonar.projectKey` values into
   `sonar-project.properties`, commit, and wire `SONAR_GATE_CMD` to poll
   the gate status for `main` (exit non-zero unless green); test it red
   and green once in rehearsal.
7. Tirion Vortex: connect Tirion to this SonarQube project
   (`/config vortex` inside Tirion) once the project exists.
8. One real Sonar issue → fixed via Tirion → issue closed; record
   before/after counts with real numbers in `docs/sonar-before-after.md`.

## Honest state right now
No SonarQube Cloud account/project/analysis exists yet, no gate result
exists, and nothing in this repo claims otherwise. Steps 1–4 above are
the unblock; everything after them can be finished from the terminal.
