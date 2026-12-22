# Submission draft — Night Shift (WeMakeDevs), deadline Dec 23, 11:29 PM PKT
Status: DRAFT. User GO given; submit only with real 6h AI-run evidence.
Placeholders <...> fill from the official log/repo — never invent.

## Title
Mutant Graveyard Shift — Tirion writes, Omega remembers, SonarQube decides

## One-liner
Your coverage is lying. Our night crew breaks your code on purpose, finds
the tests that did not notice, and only merges fixes that prove themselves.

## What it does
Mutation testing is the honest measure of a test suite, but full runs take
hours, so teams skip them. Mutant Graveyard Shift runs it overnight:
Scout generates mutants in shards; **Omega AI triage** (real model agent)
ranks surviving mutants by business risk and flags likely-equivalent ones
with reasons; **Tirion AI** writes a killing test per survivor (test files
only, enforced by a path allowlist in code); Verifier re-runs the mutant,
the full suite 3x, and the SonarQube quality gate — any red, nothing
merges. Progress is checkpointed per unit (pull-the-plug safe) and the run
log is append-only and hash-chained, so the morning report is auditable.

## Real numbers (from evidence, fill after official run)
- Target: <sample modules / repo>, <n> mutants, baseline score <x>%
- Official unattended run: <start PKT> -> <end PKT> (<h> h), log in repo,
  hash chain verifies with one command
- AI triage: <n> survivors ranked by <model>; <n> equivalent-flagged
- Tirion killer: <n> tests written by <model>; <n> merged after verifier +
  Sonar gate; <n> rejected honestly
- Mutation score after: <y>% · Sonar gate on main: green · <Sonar URL>

## Links
- Repo (public, MIT): <URL>
- SonarQube Cloud project: <URL>
- Demo video (<=3:00, real footage): <URL>
- Morning report: <repo path/link>

## Built with
Tirion (main build tool + runtime killer, Vortex-connected to SonarQube),
Omega (@future-agi/omega-*, pinned) agent crew with durable runs,
SonarQube Cloud quality gate, Node.js. Other AI tools used: <list honestly>.

## Feedback form (specific, honest — finalize after real use)
- Tirion: <what worked / broke / missing, from real sessions>
- Omega: <what worked / broke / missing, from real crew runs>
