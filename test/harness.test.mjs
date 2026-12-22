import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { RunLog, Checkpoint, verifyLog } from "../src/harness.mjs";
import { scout, runNight, morningReport } from "../src/runner.mjs";

const tmp = () => mkdtempSync(join(tmpdir(), "ns-"));

test("hash chain verifies; tampering is detected", () => {
  const d = tmp(); const log = new RunLog(d);
  log.append("run_started", {}); log.append("unit_evaluated", { verdict: "killed" });
  assert.equal(verifyLog(log.path).ok, true);
  const lines = readFileSync(log.path, "utf8").replace("killed", "survived");
  writeFileSync(log.path, lines);
  assert.equal(verifyLog(log.path).ok, false);
});

test("checkpoint resume: completed units never redone (pull-the-plug)", () => {
  const d = tmp();
  const first = runNight({ runDir: d, maxUnits: 3 });
  assert.equal(first.processedThisRun, 3);
  const second = runNight({ runDir: d, maxUnits: 3 }); // same queue, all done
  assert.equal(second.processedThisRun, 0);
  assert.equal(second.totalCompleted, 3);
  const entries = readFileSync(join(d, "run-log.jsonl"), "utf8");
  assert.match(entries, /run_resumed/);
  assert.match(entries, /resume_skip/);
  assert.equal(verifyLog(join(d, "run-log.jsonl")).ok, true);
});

test("scout finds real mutants, boundary first", () => {
  const src = readFileSync(new URL("../target/pricing.mjs", import.meta.url), "utf8");
  const units = scout(src);
  assert.ok(units.length >= 10, `got ${units.length}`);
  assert.equal(units[0].risk, 3);
  assert.equal(new Set(units.map((u) => u.id)).size, units.length);
});

test("min-runtime honesty: exhausted queue logs it, never pads", () => {
  const d = tmp();
  const s = runNight({ runDir: d, maxUnits: 2, minRuntimeHours: 6 });
  assert.equal(s.status, "work-exhausted");
  assert.ok(s.elapsedHours < 6);
  assert.match(readFileSync(join(d, "run-log.jsonl"), "utf8"), /work_exhausted_before_min_runtime/);
});

test("morning report is generated from the real log", () => {
  const d = tmp(); runNight({ runDir: d, maxUnits: 4 });
  const md = morningReport(d);
  assert.match(md, /hash chain verifies/);
  assert.match(md, /never rounded up to 6h/);
});

test("checkpoint file survives re-instantiation", () => {
  const d = tmp(); const cp = new Checkpoint(d);
  cp.markDone("abc", "killed");
  assert.equal(new Checkpoint(d).isDone("abc"), true);
});
