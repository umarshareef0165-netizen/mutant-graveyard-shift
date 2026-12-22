# Morning report template (official run — fill ONLY from the real log)

> Numbers come from `verify-log` + log entries, never from the model.
> Omega Reporter agent writes the narrative around these exact numbers.

# Morning Report — Mutant Graveyard Shift, night of <DATE>
- Run window: <firstTs PKT> -> <lastTs PKT> (<elapsedHours> h, untouched)
- Log integrity: hash chain <verifies/FAILS> · <entries> entries ·
  verify: `node src/runner.mjs --verify runs/official-<date>/run-log.jsonl`
- Models used (real): Omega triage <model>, Tirion killer <model>
- Mutants: <total> evaluated · baseline score <before>% -> after <after>%
- AI triage: <n> survivors ranked · <n> flagged likely-equivalent (reasons in log)
- Tirion killer: <n> attempted · <n> killed+merged · <n> rejected by
  verifier (mutant survived / suite red / Sonar gate red / allowlist)
- SonarQube: gate on main <green/red> · issues <before> -> <after> · <URL>
- Resumes/pull-the-plug: <n> (completed units skipped, never redone)
- Backlog honestly remaining: <n> survivors queued for next night
- Honest failures: <each failure, one line, with unit id>
- Evidence: per-unit packs in `runs/official-<date>/units/<id>/`
