#!/usr/bin/env node
// Mutant Graveyard Shift — deterministic core runner (honest, real work only).
//
// What is REAL here (deterministic, NOT AI): mutant generation from target
// source, per-unit test execution in a subprocess, hash-chained timestamped
// log, atomic checkpoint, resume that skips completed units (pull-the-plug),
// morning report from the log, test-files-only allowlist + merge gate.
//
// What is AI (real model work, wired only after install — never mocked):
//  - Omega AI triage: a model agent ranks surviving mutants by business risk
//    and flags likely-equivalent mutants with reasons (OMEGA_TRIAGE_CMD).
//  - Tirion killer: Tirion (its configured model) writes the killing test
//    for each survivor (TIRION_CMD). Only test files may change (gate.mjs).
// Without those commands, stages log *_blocked_* honestly. This scaffold is
// NOT an AI run and must never be claimed as one. The official >=6h run is
// only the Dec 22 night run with Tirion + Omega actually wired, evidenced
// by its real hash-chained log.
//
// Usage:
//   node src/runner.mjs --scout-only                 # mutant counts, no run
//   node src/runner.mjs --run-dir runs/<id> [--max-units N] [--min-runtime-hours 6]
//   node src/runner.mjs --verify runs/<id>/run-log.jsonl
//   node src/runner.mjs --report runs/<id>
// Kill it mid-run (pull-the-plug), re-run with same --run-dir: completed units are skipped.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { RunLog, Checkpoint, verifyLog, unitId } from "./harness.mjs";
import { existsSync } from "node:fs";
import { triageRank, runKiller, runVerifier, decideMerge } from "./crew.mjs";
import { budgetCheck } from "./gate.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TARGET_DIR = join(ROOT, "target");

// --- Scout: deterministic mutant generation (operator/boundary/literal swaps) ---
// Deterministic pre-sort only. Real risk ranking of survivors is the Omega
// AI triage agent's job; this sort never claims to be AI.
const MUTATORS = [
  { name: "boundary>=", re: />=/g, to: () => ">", risk: 3 },
  { name: "boundary<=", re: /<=/g, to: () => "<", risk: 3 },
  { name: "conditional>", re: /(?<![>=])>(?![=>])/g, to: () => ">=", risk: 2 },
  { name: "conditional<", re: /(?<![<=])<(?!=)/g, to: () => "<=", risk: 2 },
  { name: "equality===", re: /===/g, to: () => "!==", risk: 2 },
  { name: "equality!==", re: /!==/g, to: () => "===", risk: 2 },
  { name: "negate&&", re: /&&/g, to: () => "||", risk: 2 },
  { name: "negate||", re: /\|\|/g, to: () => "&&", risk: 2 },
  { name: "arithmetic*", re: / \* /g, to: () => " + ", risk: 1 },
  { name: "arithmetic/", re: / \/ /g, to: () => " * ", risk: 1 },
  { name: "arithmetic+", re: / \+ /g, to: () => " - ", risk: 1 },
  { name: "arithmetic-", re: / - /g, to: () => " + ", risk: 1 },
  { name: "boolean-true", re: /\btrue\b/g, to: () => "false", risk: 1 },
  { name: "literal-bump", re: /\b\d+(?:\.\d+)?\b/g, risk: 1,
    to: (hit) => { const v = Number(hit); return String(v < 1 ? +(v + 0.05).toFixed(4) : v + 1); } },
];

// Blank out string contents (same length) so operators inside strings
// (e.g. "store-credit") are never mutated.
const maskStrings = (line) =>
  line.replace(/"[^"]*"|'[^']*'/g, (s) => s[0] + " ".repeat(Math.max(0, s.length - 2)) + s.at(-1));

export function scout(source, file = "target/pricing.mjs") {
  const units = [];
  source.split("\n").forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("import")) return;
    const masked = maskStrings(line);
    for (const m of MUTATORS) {
      for (const hit of masked.matchAll(m.re)) {
        const replacement = m.to(hit[0]);
        const mutated = line.slice(0, hit.index) + replacement + line.slice(hit.index + hit[0].length);
        const u = { file, line: i + 1, mutator: m.name, original: trimmed,
                    replacement: mutated.trim(), mutatedLine: mutated, risk: m.risk };
        u.id = unitId(u);
        units.push(u);
      }
    }
  });
  return units.sort((a, b) => b.risk - a.risk);
}

export function targetModules() {
  return readdirSync(TARGET_DIR)
    .filter((f) => f.endsWith(".mjs") && !f.endsWith(".test.mjs"))
    .sort();
}

export function scoutAll() {
  const units = [];
  for (const mod of targetModules()) {
    units.push(...scout(readFileSync(join(TARGET_DIR, mod), "utf8"), `target/${mod}`));
  }
  return units.sort((a, b) => b.risk - a.risk);
}

// --- Verifier core: run the module's tests against a mutated copy, for real ---
function evaluateMutant(runDir, unit) {
  const mod = basename(unit.file);
  const testMod = mod.replace(/\.mjs$/, ".test.mjs");
  const source = readFileSync(join(TARGET_DIR, mod), "utf8");
  const work = join(runDir, "units", unit.id);
  mkdirSync(work, { recursive: true });
  const lines = source.split("\n");
  lines[unit.line - 1] = unit.mutatedLine;
  writeFileSync(join(work, mod), lines.join("\n"));
  writeFileSync(join(work, testMod), readFileSync(join(TARGET_DIR, testMod), "utf8"));
  writeFileSync(join(work, "mutant.json"), JSON.stringify(unit, null, 2));
  const t0 = Date.now();
  try {
    execFileSync(process.execPath, ["--test", join(work, testMod)],
      { timeout: 60_000, stdio: "pipe" });
    return { verdict: "survived", durationMs: Date.now() - t0 }; // tests passed despite bug = blind spot
  } catch {
    return { verdict: "killed", durationMs: Date.now() - t0 };   // tests caught the mutant
  }
}

export function runNight({ runDir, maxUnits = Infinity, minRuntimeHours = 0 }) {
  mkdirSync(runDir, { recursive: true });
  const log = new RunLog(runDir);
  const cp = new Checkpoint(runDir);
  const units = triageRank(scoutAll()).slice(0, maxUnits);
  const resumed = Object.keys(cp.state.completed).length;
  log.append(resumed ? "run_resumed" : "run_started",
    { runId: cp.state.runId, unitsQueued: units.length, alreadyCompleted: resumed,
      targetModules: targetModules(),
      omegaAiTriageConfigured: !!process.env.OMEGA_TRIAGE_CMD,
      tirionConfigured: !!process.env.TIRION_CMD,
      sonarConfigured: !!process.env.SONAR_GATE_CMD,
      note: "Deterministic core only; AI stages (Omega triage, Tirion killer) log blocked until really wired. No mock AI." });
  if (resumed) log.append("resume_skip", { skippedCompletedUnits: resumed });
  if (!process.env.OMEGA_TRIAGE_CMD) {
    log.append("ai_triage_blocked_no_omega",
      { note: "Survivor risk ranking is Omega AI triage (real model). Not configured in this run; deterministic pre-sort only, not AI." });
  }

  let done = 0; const runStart = Date.now();
  const maxKiller = +(process.env.MAX_KILLER_UNITS ?? 0);
  let killerDone = 0;
  for (const unit of units) {
    if (cp.isDone(unit.id)) continue; // pull-the-plug: never redo finished work
    const budget = budgetCheck({ unitsDone: done, maxUnits: units.length,
      elapsedMs: Date.now() - runStart,
      maxMs: +(process.env.MAX_RUNTIME_MS ?? Infinity),
      killSwitchPresent: existsSync(join(runDir, "KILL")) });
    if (!budget.ok) { log.append("budget_stop", { reason: budget.reason }); break; }
    log.append("unit_started", { unitId: unit.id, file: unit.file, line: unit.line, mutator: unit.mutator, risk: unit.risk });
    const { verdict, durationMs } = evaluateMutant(runDir, unit);
    log.append("unit_evaluated", { unitId: unit.id, verdict, durationMs });
    if (verdict === "survived") {
      if (process.env.TIRION_CMD && killerDone < maxKiller) {
        killerDone++;
        log.append("killer_invoked", { unitId: unit.id, via: "TIRION_CMD", triageScore: unit.triageScore });
        const k = runKiller({ unit, root: ROOT, runDir, tirionCmd: process.env.TIRION_CMD });
        log.append("killer_result", { unitId: unit.id, status: k.status,
          changedFiles: k.changedFiles ?? [], promptHash: k.promptHash ?? null, durationMs: k.durationMs ?? null });
        if (k.status === "test_written") {
          const v = runVerifier({ unit, root: ROOT, runDir, sonarCmd: process.env.SONAR_GATE_CMD });
          const d = decideMerge(v, k.changedFiles);
          log.append("verifier_result", { unitId: unit.id, ...v });
          log.append(d.merge ? "merge_approved" : "merge_rejected",
            { unitId: unit.id, reasons: d.reasons, changedFiles: k.changedFiles });
        }
      } else if (process.env.TIRION_CMD) {
        log.append("killer_budget_reached", { unitId: unit.id, maxKillerUnits: maxKiller });
      } else {
        log.append("killer_blocked_no_tirion", { unitId: unit.id,
          note: "Survivor needs a killing test from Tirion AI; not installed/configured in this run." });
      }
    }
    cp.markDone(unit.id, verdict);
    log.append("unit_checkpointed", { unitId: unit.id, verdict });
    done++;
  }

  const check = verifyLog(log.path);
  const verdicts = Object.values(cp.state.verdicts);
  const summary = { processedThisRun: done, totalCompleted: verdicts.length,
    killed: verdicts.filter((v) => v === "killed").length,
    survived: verdicts.filter((v) => v === "survived").length,
    elapsedHours: check.elapsedHours };
  if (minRuntimeHours > 0 && check.elapsedHours < minRuntimeHours) {
    // Honest stop: real work is exhausted. Do NOT idle-pad to fake the duration.
    log.append("work_exhausted_before_min_runtime", { ...summary, minRuntimeHours,
      note: "Queue more real work (AI triage + Tirion killer per survivor, verifier 3x + Sonar gate, second-wave re-mutation). Never pad." });
    summary.status = "work-exhausted";
  } else {
    log.append("run_completed", summary);
    summary.status = "completed";
  }
  return summary;
}

export function morningReport(runDir) {
  const logPath = join(runDir, "run-log.jsonl");
  const check = verifyLog(logPath);
  const entries = readFileSync(logPath, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const verdicts = entries.filter((e) => e.type === "unit_evaluated");
  const killed = verdicts.filter((e) => e.verdict === "killed").length;
  const survived = verdicts.filter((e) => e.verdict === "survived").length;
  const blocked = entries.filter((e) => e.type === "killer_blocked_no_tirion").length;
  const triageBlocked = entries.some((e) => e.type === "ai_triage_blocked_no_omega");
  const md = `# Morning Report — Mutant Graveyard Shift
Generated ${new Date().toISOString()} from ${logPath} (real log only; nothing reconstructed).

- Log integrity: ${check.ok ? "✅ hash chain verifies" : "❌ " + check.reason} · ${check.entries} entries
- Wall-clock span: ${check.firstTs} → ${check.lastTs} (${check.elapsedHours} h) — reported as-is, never rounded up to 6h
- Mutants evaluated: ${verdicts.length} · killed ${killed} · survived ${survived}
- Mutation score (this run): ${verdicts.length ? Math.round((killed / verdicts.length) * 100) : 0}%
- Survivors awaiting Tirion AI killing tests: ${blocked}
- Omega AI triage: ${triageBlocked ? "NOT run in this run (not configured) — deterministic pre-sort only, no AI claim" : "see ai_triage entries in log"}
- Resumes: ${entries.filter((e) => e.type === "run_resumed").length} (completed units skipped, never redone)
- Tirion killer: ${entries.filter((e) => e.type === "killer_result").length} invoked · ${entries.filter((e) => e.type === "killer_result" && e.status === "test_written").length} tests written · ${entries.filter((e) => e.type === "killer_result" && e.status === "rejected_allowlist").length} allowlist-rejected
- Verifier: ${entries.filter((e) => e.type === "verifier_result").length} checked (mutant re-run + suite 3x + Sonar gate)
- Merges: ${entries.filter((e) => e.type === "merge_approved").length} approved · ${entries.filter((e) => e.type === "merge_rejected").length} rejected (reasons in log)

## Honest failures / limits
${blocked ? `- ${blocked} survivor(s) not yet fixed: Tirion AI not configured in this run.` : "- None recorded in this run."}
${entries.some((e) => e.type === "work_exhausted_before_min_runtime") ? "- Work queue exhausted before the required duration; more real shards/AI units needed. No padding was done." : ""}
`;
  writeFileSync(join(runDir, "morning-report.md"), md);
  return md;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2);
  const get = (k, d) => { const i = a.indexOf(k); return i === -1 ? d : a[i + 1]; };
  if (a.includes("--scout-only")) {
    const units = scoutAll();
    const byFile = {}, byMutator = {};
    for (const u of units) {
      byFile[u.file] = (byFile[u.file] ?? 0) + 1;
      byMutator[u.mutator] = (byMutator[u.mutator] ?? 0) + 1;
    }
    console.log(JSON.stringify({ totalMutants: units.length, byFile, byMutator,
      uniqueIds: new Set(units.map((u) => u.id)).size }, null, 2));
  }
  else if (a.includes("--verify")) console.log(JSON.stringify(verifyLog(get("--verify")), null, 2));
  else if (a.includes("--report")) console.log(morningReport(get("--report")));
  else {
    const runDir = get("--run-dir", join(ROOT, "runs", new Date().toISOString().slice(0, 10)));
    const s = runNight({ runDir, maxUnits: +get("--max-units", Infinity),
                         minRuntimeHours: +get("--min-runtime-hours", 0) });
    console.log(JSON.stringify({ runDir, ...s }, null, 2));
    console.log(morningReport(runDir));
  }
}
