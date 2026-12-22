// Deterministic trust gates. This is NOT AI: it is the hard enforcement layer
// around the real AI workers (Tirion killer, Omega AI triage). A model can
// propose; only these checks + tests + SonarQube decide what merges.

/** Killer may only create/edit test files. Anything else is rejected. */
export function isTestPathAllowed(path) {
  const p = String(path).replaceAll("\\", "/");
  if (p.includes("..")) return false;
  return /(^|\/)(target|tests?)\/[^/]+\.test\.mjs$/.test(p) || /(^|\/)[^/]+\.test\.mjs$/.test(p);
}

export function checkChangedFiles(changedFiles) {
  const rejected = changedFiles.filter((f) => !isTestPathAllowed(f));
  return { ok: rejected.length === 0, rejected };
}

/** Budget / kill-switch: stop conditions checked before every unit. */
export function budgetCheck({ unitsDone, maxUnits, elapsedMs, maxMs, killSwitchPresent }) {
  if (killSwitchPresent) return { ok: false, reason: "kill-switch file present" };
  if (unitsDone >= maxUnits) return { ok: false, reason: `unit budget reached (${maxUnits})` };
  if (elapsedMs >= maxMs) return { ok: false, reason: "time budget reached" };
  return { ok: true, reason: null };
}

/**
 * Merge decision. All three must be true; a missing check is a rejection,
 * never a pass. sonarGate: "green" | "red" | "not-run".
 */
export function mergeDecision({ mutantKilled, suitePassed, sonarGate, changedFiles }) {
  const reasons = [];
  if (!mutantKilled) reasons.push("mutant still survives");
  if (!suitePassed) reasons.push("full suite failed");
  if (sonarGate !== "green") reasons.push(`SonarQube gate is ${sonarGate}, not green`);
  const files = checkChangedFiles(changedFiles ?? []);
  if (!files.ok) reasons.push(`non-test files changed: ${files.rejected.join(", ")}`);
  return { merge: reasons.length === 0, reasons };
}
