import { test } from "node:test";
import assert from "node:assert/strict";
import { isTestPathAllowed, checkChangedFiles, budgetCheck, mergeDecision } from "../src/gate.mjs";
import { scoutAll } from "../src/runner.mjs";

test("allowlist: Tirion AI may only touch test files", () => {
  assert.equal(isTestPathAllowed("target/pricing.test.mjs"), true);
  assert.equal(isTestPathAllowed("target/pricing.mjs"), false);
  assert.equal(isTestPathAllowed("src/runner.mjs"), false);
  assert.equal(isTestPathAllowed("../target/pricing.test.mjs"), false);
  assert.deepEqual(checkChangedFiles(["target/a.test.mjs"]).ok, true);
  assert.deepEqual(checkChangedFiles(["target/a.test.mjs", "src/x.mjs"]).rejected, ["src/x.mjs"]);
});

test("merge gate: missing Sonar green is a rejection, never a pass", () => {
  const base = { mutantKilled: true, suitePassed: true, changedFiles: ["target/a.test.mjs"] };
  assert.equal(mergeDecision({ ...base, sonarGate: "green" }).merge, true);
  assert.equal(mergeDecision({ ...base, sonarGate: "not-run" }).merge, false);
  assert.equal(mergeDecision({ ...base, sonarGate: "red" }).merge, false);
  assert.equal(mergeDecision({ ...base, sonarGate: "green", mutantKilled: false }).merge, false);
});

test("budget kill-switch stops before the next unit", () => {
  const ok = { unitsDone: 1, maxUnits: 10, elapsedMs: 100, maxMs: 1000, killSwitchPresent: false };
  assert.equal(budgetCheck(ok).ok, true);
  assert.equal(budgetCheck({ ...ok, killSwitchPresent: true }).ok, false);
  assert.equal(budgetCheck({ ...ok, unitsDone: 10 }).ok, false);
});

test("scoutAll: expanded target yields 300+ unique mutants", () => {
  const units = scoutAll();
  assert.ok(units.length >= 300, `got ${units.length}`);
  assert.equal(new Set(units.map((u) => u.id)).size, units.length);
});
