// Crew stages: Triager / Killer / Verifier — real execution wiring.
// Deterministic parts (risk pre-rank, snapshot diff, allowlist, suite runs,
// merge decision) are NOT AI and never claimed as AI. The AI work happens
// only inside the external commands: OMEGA_TRIAGE_CMD (Omega agent running a
// real model) and TIRION_CMD (Tirion + its configured model). If a command
// is not configured, the stage reports blocked — nothing is simulated.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, basename, relative } from "node:path";
import { checkChangedFiles, mergeDecision } from "./gate.mjs";

const sha = (s) => createHash("sha256").update(s).digest("hex");

/** Triager (deterministic pre-rank; Omega AI triage refines it when wired).
 *  Money/security/boundary first; Sonar hotspot files get a boost. */
export function triageRank(units, { sonarHotspotFiles = [] } = {}) {
  const hot = new Set(sonarHotspotFiles);
  const money = /pricing|refunds|shipping|loyalty/;
  return [...units]
    .map((u) => ({ ...u, triageScore:
      u.risk * 10 + (money.test(u.file) ? 5 : 0) + (hot.has(u.file) ? 8 : 0)
      + (u.mutator.startsWith("boundary") ? 4 : 0)
      - (u.mutator === "literal-bump" ? 6 : 0) }))
    .sort((a, b) => b.triageScore - a.triageScore);
}

/** Snapshot every file under dir (relative path -> sha256) for change diff. */
export function snapshotTree(dir) {
  const out = {};
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out[relative(dir, p)] = sha(readFileSync(p));
    }
  };
  if (existsSync(dir)) walk(dir);
  return out;
}

export function diffSnapshots(before, after) {
  const changed = [];
  for (const k of new Set([...Object.keys(before), ...Object.keys(after)]))
    if (before[k] !== after[k]) changed.push(k);
  return changed.sort();
}

/** Run a configured external command with a prompt file. The command is an
 *  argv template: {promptFile} and {unitFile} placeholders are substituted.
 *  Returns {ok, stdout, durationMs} — never throws. */
export function runExternal(cmdTemplate, { promptFile, unitFile, cwd, timeoutMs = 900_000 }) {
  const argv = cmdTemplate.split(/\s+/).filter(Boolean)
    .map((a) => a.replaceAll("{promptFile}", promptFile).replaceAll("{unitFile}", unitFile));
  const t0 = Date.now();
  try {
    const stdout = execFileSync(argv[0], argv.slice(1),
      { cwd, timeout: timeoutMs, stdio: "pipe", env: process.env }).toString();
    return { ok: true, stdout: stdout.slice(-4000), durationMs: Date.now() - t0 };
  } catch (e) {
    return { ok: false, stdout: String(e.stdout ?? "").slice(-2000),
             stderr: String(e.stderr ?? e.message).slice(-2000),
             durationMs: Date.now() - t0 };
  }
}

export function killerPrompt(unit, triageNote = "") {
  return [
    "You are the Killer on a mutation-testing night crew.",
    `A mutant survived in ${unit.file} line ${unit.line} (${unit.mutator}):`,
    `  original: ${unit.original}`,
    `  mutated:  ${unit.replacement}`,
    triageNote ? `Triager note: ${triageNote}` : "",
    "Write ONE focused test that fails on the mutated code and passes on the",
    "original. You may ONLY create or edit *.test.mjs files. Do not edit any",
    "production/source file. Keep the test deterministic, no network, no timers.",
  ].filter(Boolean).join("\n");
}

/** Killer stage for one survivor. Snapshots target/ before+after, runs the
 *  configured Tirion command, enforces test-files-only allowlist, and
 *  restores any non-test file the model touched (rejection, not silent fix). */
export function runKiller({ unit, root, runDir, tirionCmd, triageNote }) {
  if (!tirionCmd) return { status: "blocked_no_tirion" };
  const targetDir = join(root, "target");
  const work = join(runDir, "killer", unit.id);
  mkdirSync(work, { recursive: true });
  const promptFile = join(work, "prompt.txt");
  const unitFile = join(work, "unit.json");
  const prompt = killerPrompt(unit, triageNote);
  writeFileSync(promptFile, prompt);
  writeFileSync(unitFile, JSON.stringify(unit, null, 2));
  const before = snapshotTree(targetDir);
  const beforeContent = {};
  for (const f of Object.keys(before)) beforeContent[f] = readFileSync(join(targetDir, f));
  const res = runExternal(tirionCmd, { promptFile, unitFile, cwd: root });
  const changed = diffSnapshots(before, snapshotTree(targetDir))
    .map((f) => `target/${f}`);
  const gate = checkChangedFiles(changed);
  if (!gate.ok) { // restore rejected files byte-for-byte, then reject unit
    for (const f of gate.rejected) {
      const rel = f.replace(/^target\//, "");
      if (beforeContent[rel]) writeFileSync(join(targetDir, rel), beforeContent[rel]);
    }
    return { status: "rejected_allowlist", changedFiles: changed,
             rejected: gate.rejected, promptHash: sha(prompt), ...res };
  }
  return { status: res.ok ? "test_written" : "killer_failed",
           changedFiles: changed, promptHash: sha(prompt), ...res };
}

/** Verifier: (1) mutant must now die under the (possibly new) tests,
 *  (2) full suite 3x on original code, (3) Sonar gate command if configured.
 *  Merge only via mergeDecision — missing Sonar green = rejection. */
export function runVerifier({ unit, root, runDir, sonarCmd, suiteRuns = 3 }) {
  const mod = basename(unit.file);
  const testMod = mod.replace(/\.mjs$/, ".test.mjs");
  const work = join(runDir, "verify", unit.id);
  mkdirSync(work, { recursive: true });
  const source = readFileSync(join(root, unit.file), "utf8");
  const lines = source.split("\n"); lines[unit.line - 1] = unit.mutatedLine;
  writeFileSync(join(work, mod), lines.join("\n"));
  writeFileSync(join(work, testMod), readFileSync(join(root, "target", testMod), "utf8"));
  let mutantKilled = false;
  try {
    execFileSync(process.execPath, ["--test", join(work, testMod)],
      { timeout: 60_000, stdio: "pipe" });
  } catch { mutantKilled = true; }
  let suitePassed = true; const suiteResults = [];
  for (let i = 0; i < suiteRuns; i++) {
    try {
      execFileSync(process.execPath,
        ["--test", ...readdirSync(join(root, "target"))
          .filter((f) => f.endsWith(".test.mjs")).map((f) => join(root, "target", f))],
        { timeout: 120_000, stdio: "pipe" });
      suiteResults.push("pass");
    } catch { suitePassed = false; suiteResults.push("fail"); break; }
  }
  let sonarGate = "not-run";
  if (sonarCmd) {
    const r = runExternal(sonarCmd, { promptFile: "", unitFile: "", cwd: root, timeoutMs: 600_000 });
    sonarGate = r.ok ? "green" : "red";
  }
  return { mutantKilled, suitePassed, suiteResults, sonarGate };
}

export function decideMerge(verifier, changedFiles) {
  return mergeDecision({ mutantKilled: verifier.mutantKilled,
    suitePassed: verifier.suitePassed, sonarGate: verifier.sonarGate, changedFiles });
}
