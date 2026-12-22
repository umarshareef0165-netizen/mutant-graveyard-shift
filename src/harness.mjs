// Honest run-log harness: append-only hash-chained log + atomic checkpoints + resume.
// It records only what actually happens, with real wall-clock timestamps.
// It NEVER fabricates elapsed time: if work runs out before a required duration,
// it logs work_exhausted and exits — padding/idling to fake 6h would be DQ (Rule 9).
import { createHash, randomUUID } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const sha256 = (s) => createHash("sha256").update(s).digest("hex");
export const unitId = (u) => sha256(`${u.file}|${u.line}|${u.mutator}|${u.original}->${u.replacement}`).slice(0, 16);

export class RunLog {
  constructor(dir) {
    mkdirSync(dir, { recursive: true });
    this.path = join(dir, "run-log.jsonl");
    this.seq = 0; this.prevHash = "GENESIS";
    if (existsSync(this.path)) { // resume: continue the same chain
      for (const line of readFileSync(this.path, "utf8").split("\n").filter(Boolean)) {
        const e = JSON.parse(line); this.seq = e.seq + 1; this.prevHash = e.hash;
      }
    }
  }
  append(type, data = {}) {
    const entry = { seq: this.seq, ts: new Date().toISOString(), type, ...data, prevHash: this.prevHash };
    entry.hash = sha256(JSON.stringify(entry));
    appendFileSync(this.path, JSON.stringify(entry) + "\n");
    this.prevHash = entry.hash; this.seq++;
    return entry;
  }
}

export function verifyLog(path) {
  const lines = readFileSync(path, "utf8").split("\n").filter(Boolean);
  let prev = "GENESIS";
  for (let i = 0; i < lines.length; i++) {
    const e = JSON.parse(lines[i]);
    if (e.seq !== i) return { ok: false, at: i, reason: `seq ${e.seq} != ${i}` };
    if (e.prevHash !== prev) return { ok: false, at: i, reason: "prevHash mismatch (tamper/gap)" };
    const { hash, ...rest } = e;
    if (sha256(JSON.stringify(rest)) !== hash) return { ok: false, at: i, reason: "hash mismatch (tampered entry)" };
    prev = hash;
  }
  const first = lines.length ? JSON.parse(lines[0]) : null;
  const last = lines.length ? JSON.parse(lines.at(-1)) : null;
  const elapsedMs = first && last ? Date.parse(last.ts) - Date.parse(first.ts) : 0;
  return { ok: true, entries: lines.length, elapsedMs, elapsedHours: +(elapsedMs / 3.6e6).toFixed(3),
           firstTs: first?.ts ?? null, lastTs: last?.ts ?? null };
}

/** Atomic checkpoint: temp file + rename (Recipe-39 style). */
export class Checkpoint {
  constructor(dir) {
    mkdirSync(dir, { recursive: true });
    this.path = join(dir, "checkpoint.json");
    this.state = existsSync(this.path)
      ? JSON.parse(readFileSync(this.path, "utf8"))
      : { runId: randomUUID(), startedAt: new Date().toISOString(), completed: {}, verdicts: {} };
  }
  save() {
    const tmp = this.path + ".tmp";
    writeFileSync(tmp, JSON.stringify(this.state, null, 2));
    renameSync(tmp, this.path);
  }
  isDone(id) { return id in this.state.completed; }
  markDone(id, verdict) {
    this.state.completed[id] = new Date().toISOString();
    this.state.verdicts[id] = verdict;
    this.save();
  }
}
