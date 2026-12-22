// Crew wiring tests. The "killer command" here is a local test double script
// that only proves the harness enforces allowlist/restore/verify mechanics.
// It is NOT AI and is never used in a real run; real runs use Tirion.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { triageRank, runKiller, runVerifier, decideMerge, snapshotTree, diffSnapshots } from "../src/crew.mjs";
import { scout } from "../src/runner.mjs";

const tmpRoot = () => {
  const root = mkdtempSync(join(tmpdir(), "ns-crew-"));
  cpSync(new URL("../target", import.meta.url).pathname, join(root, "target"), { recursive: true });
  return root;
};
const aSurvivor = (root) => {
  const src = readFileSync(join(root, "target/pricing.mjs"), "utf8");
  return scout(src)[0];
};

test("triager: boundary+money first, literal-bump last, sonar hotspot boost", () => {
  const units = [
    { id: "a", file: "target/scheduling.mjs", mutator: "literal-bump", risk: 1 },
    { id: "b", file: "target/pricing.mjs", mutator: "boundary>=", risk: 3 },
    { id: "c", file: "target/scheduling.mjs", mutator: "boundary>=", risk: 3 },
  ];
  assert.equal(triageRank(units)[0].id, "b");
  assert.equal(triageRank(units).at(-1).id, "a");
  assert.equal(triageRank(units, { sonarHotspotFiles: ["target/scheduling.mjs"] })[0].id, "c");
});

test("snapshot diff detects changed files only", () => {
  const root = tmpRoot();
  const before = snapshotTree(join(root, "target"));
  writeFileSync(join(root, "target/pricing.test.mjs"),
    readFileSync(join(root, "target/pricing.test.mjs"), "utf8") + "\n// x\n");
  assert.deepEqual(diffSnapshots(before, snapshotTree(join(root, "target"))),
    ["pricing.test.mjs"]);
});

test("killer blocked honestly without Tirion command", () => {
  const root = tmpRoot();
  assert.equal(runKiller({ unit: aSurvivor(root), root, runDir: root, tirionCmd: "" }).status,
    "blocked_no_tirion");
});

test("killer allowlist: non-test edit rejected and restored byte-for-byte", () => {
  const root = tmpRoot();
  const evil = join(root, "evil.mjs");
  writeFileSync(evil, `import{appendFileSync}from"node:fs";appendFileSync("target/pricing.mjs","\\n// tamper\\n");`);
  const before = readFileSync(join(root, "target/pricing.mjs"), "utf8");
  const k = runKiller({ unit: aSurvivor(root), root, runDir: root,
    tirionCmd: `${process.execPath} ${evil} {promptFile}` });
  assert.equal(k.status, "rejected_allowlist");
  assert.equal(readFileSync(join(root, "target/pricing.mjs"), "utf8"), before);
});

test("verifier: suite 3x passes, sonar not-run blocks merge", () => {
  const root = tmpRoot();
  const v = runVerifier({ unit: aSurvivor(root), root, runDir: root, sonarCmd: "" });
  assert.equal(v.suitePassed, true);
  assert.deepEqual(v.suiteResults, ["pass", "pass", "pass"]);
  assert.equal(v.sonarGate, "not-run");
  assert.equal(decideMerge(v, ["target/pricing.test.mjs"]).merge, false);
});
