# Provider connect evidence — Dec 22, 2026 (free local model, no payment, no API key)

Result: **both Omega and Tirion are connected to a real local Ollama model and
verified end-to-end.** Model (exact): `qwen2.5-coder:1.5b`
(Q4_K_M, 986 MB on disk, digest `d7372fd82851…`, capabilities
completion/tools/insert). No payment, no API key anywhere.

All timestamps PKT (Asia/Karachi). VM RAM 7.8 GiB total; during tests
available RAM was only ~0.5–1.1 GiB (parallel agents), swap 1 GiB — the
model still ran; see latency notes.

## 1. Ollama install (binary tarball into tools/ollama)

- Source: `https://ollama.com/download/ollama-linux-amd64.tar.zst`
  (redirects to GitHub release **v0.40.25**, 1,756,992,961 bytes).
- First attempt to `/tmp` failed: `/tmp` is a 512 MiB tmpfs and filled up
  (`curl: (23) Failure writing output to destination`, 17:29 PKT).
  Partial files deleted (also freed RAM).
- Re-downloaded to workspace disk in 8 parallel byte-range chunks
  (17:29–17:41:57 PKT, 748.8 s, all chunks rc=0, exact sizes), assembled,
  `zstd -t` OK, extracted with `tar --zstd -xf … -C tools/ollama`
  (17:43:44–17:45:01 PKT). Tarball + chunks deleted after extract.
- `tools/ollama/bin/ollama --version` → client version **0.40.25**.
  Installed size `tools/ollama` = 2.6 GB (includes GPU libs; CPU-only use).
- Models dir: `tools/ollama-models` (941 MB). `tools/` is gitignored.

## 2. Server

Start script saved as `tools/start-ollama.sh`; server currently running
(pid 17120 at 18:03 PKT, log `tools/ollama-serve.log`):

```sh
setsid nohup tools/start-ollama.sh > tools/ollama-serve.log 2>&1 < /dev/null &
# script env: OLLAMA_MODELS=$PWD/tools/ollama-models
#   OLLAMA_HOST=127.0.0.1:11434 OLLAMA_CONTEXT_LENGTH=16384
#   OLLAMA_NUM_PARALLEL=1 OLLAMA_MAX_LOADED_MODELS=1
#   OLLAMA_KEEP_ALIVE=30m CUDA_VISIBLE_DEVICES=-1
curl -s http://127.0.0.1:11434/api/version   # {"version":"0.40.25"}
```

Why 16384 ctx: Tirion refuses 4096 (its own prompt is 9,369+ tokens, see §4)
and Omega's chat system prompt alone was 2,894 tokens. Loaded model size at
16384 ctx = 1,625,617,858 bytes (`/api/ps`), CPU only (`size_vram: 0`).

## 3. Model pull + direct inference

```sh
OLLAMA_HOST=127.0.0.1:11434 tools/ollama/bin/ollama pull qwen2.5-coder:1.5b
# PULL START 17:46:44 PKT → success, PULL END 17:53:48 PKT, exit=0
# ollama list: qwen2.5-coder:1.5b  d7372fd82851  986 MB
```

Direct test 17:54:01 PKT, `POST /api/generate` "Reply with exactly: ok"
(num_ctx 4096): response `"ok"`, total 23.9 s (load 22.9 s under swap
pressure). Warm re-test after server restart 18:03:24 PKT: `"ok"`,
total 9.2 s, load 8.3 s, ctx 16384.

## 4. Omega — CONNECTED + VERIFIED

- `omega login ollama` (17:31 PKT) → exit 1,
  `No API key provided. Pass --key <value> or run interactively.`
  Despite the help text ("Local model servers, no key needed"), the login
  path demands a key; the keyless route is `chat --backend ollama` directly.
  No key was entered; `omega auth status` still shows ollama not configured,
  which does not block the local backend.
- Omega's built-in ollama default model is `llama3.3` (far too big here) —
  always pass `--model qwen2.5-coder:1.5b` (or env `OMEGA_OLLAMA_MODEL`).

```sh
tools/omega/node_modules/.bin/omega chat --backend ollama \
  --model qwen2.5-coder:1.5b --lean --no-tui --json "Reply with exactly: ok"
# 17:54:27–17:55:43 PKT (76.7 s), exit 0
# JSON record: "content":"ok", providerId "qwen2.5-coder:1.5b",
# usage prompt_tokens 2894, completion_tokens 2
# (warning: directory REDUCED trust — tools ask before running; the
#  one-shot text turn still completed. `omega permissions
#  trust-directory trusted` would lift it; not done here.)
```

- `omega.agent.json` model changed `echo` → `ollama/qwen2.5-coder:1.5b`;
  `omega validate --spec omega.agent.json` → `AgentSpec valid`.
- Spec run 18:02:32–18:03:07 PKT (35.4 s), exit 0:

```sh
tools/omega/node_modules/.bin/omega run --spec omega.agent.json \
  --backend ollama --model qwen2.5-coder:1.5b --input '<one mutant m1 …>'
# returned the requested JSON array (id m1, riskRank 1, businessRisk
# "logic", likelyEquivalent false, reason + killingAssertion filled)
# footer: ran mutant-triager (omega.agent.json, model qwen2.5-coder:1.5b)
```

## 5. Tirion — CONNECTED + VERIFIED

Config (user settings; identical copy in
`tools/tirion-home/config/user-settings.toml`):

```toml
[provider_profiles.ollama]
num_ctx = 16384
keep_alive = "30m"
[provider_profiles.ollama.authentication.primary]
source = "none"
[model_profiles.local-coder]
provider_profile = "ollama"
base_model = "qwen2.5-coder:1.5b"
max_output_tokens = 1024
[roles]
build = "local-coder"
plan = "local-coder"
ask = "local-coder"
utility = "local-coder"
```

- `tirion config validate` → `config OK`. `tirion providers show ollama`
  → status `+ ok`, base url `http://localhost:11434/api`,
  auth `No authentication`. `config dump` head: provider resolved `ollama`,
  model `qwen2.5-coder:1.5b`.
- A workspace `tirion-settings.toml` with the same content is **ignored**
  until trusted interactively (`/trust`, exact-content hash pin) — so the
  config lives in user settings, not the repo. The temporary workspace
  file was removed to avoid warning noise.
- Blocker found: headless run refuses group-writable parent dirs
  (`other accounts can rename or replace ~/.tirion/workspaces … run
  chmod go-w /home/hatch`, exit 1, 17:55:45 PKT). Home/workspace perms were
  NOT changed (parallel agents); instead `TIRION_HOME=/root/tirion-night-shift`
  (private, config copied there) is used. `/root` may not survive a VM
  replacement — the config copy in `tools/tirion-home/` is the durable one;
  to use it, `chmod go-w` the parent chain or copy it to a private dir.
- First headless attempt at num_ctx 4096 (17:56:00 PKT, exit 1):
  `The window Ollama loaded this model with, 4,096 tokens, is smaller than
  the 9,369 tokens Tirion sends … raise num_ctx to 32768 or more`.
  Raised to 16384 (fits RAM; 32768 would add ~0.45 GB more KV).
- Cold run at 16384 hit my 280 s test timeout (17:56:07–18:00:50 PKT,
  exit 124): prompt processing ~34–40 tok/s, 9,216/10,057 tokens done.
  **Cold Tirion prompt ≈ 5 min on this CPU** — runner external-command
  timeout is 900 s (`src/crew.mjs`), which covers it.
- Warm run 18:01:34–18:02:21 PKT, exit 0 (prompt cache hit):

```sh
TIRION_HOME=/root/tirion-night-shift tools/tirion-bin/tirion \
  --prompt "Reply with exactly: ok" --prompt-permission-mode fail-on-ask
# ok
# tirion: completed in 42s, no tool calls, qwen2.5-coder:1.5b,
# 10,057 input and 2 output tokens, $0.00, session sess_b84d0571a60b2113
```

## 6. Exact wiring for the official run

Runner contract verified in `src/crew.mjs`: argv template split on
whitespace, `{promptFile}` / `{unitFile}` substituted, 900 s timeout.
Omega `--input` takes text (not a file), so a wrapper expands the prompt
file: `tools/omega-triage.sh` (tested 18:04 PKT, 15.5 s, returned triage
JSON for a sample mutant). Tirion `--prompt @path` expands files natively.

```sh
# 1) model server (if not already up; check /api/version first)
setsid nohup tools/start-ollama.sh > tools/ollama-serve.log 2>&1 < /dev/null &
# 2) crew commands (exact argv templates for src/crew.mjs)
export OMEGA_TRIAGE_CMD='tools/omega-triage.sh {promptFile}'
export TIRION_CMD='env TIRION_HOME=/root/tirion-night-shift tools/tirion-bin/tirion --prompt @{promptFile} --prompt-permission-mode fail-on-ask'
```

## 7. Honest limits

- 1.5B model quality is modest: fine for triage ranking + simple killing
  tests, not a frontier coder. Tirion turns are slow cold (~5 min first
  prompt, ~42 s warm-cache for a trivial prompt; real killer turns with
  tool calls will take longer). Omega chat turn 77 s, spec triage 35 s.
- RAM: model 1.63 GB loaded at 16k ctx on a 7.8 GiB VM that was already
  swapping. Keep `OLLAMA_NUM_PARALLEL=1`; do not run a second model.
- Model unloads after 30 min idle (`OLLAMA_KEEP_ALIVE=30m`); first call
  after that pays reload + cold prompt again.
- Nothing here is faked: every output above is from the real local model
  on this VM, $0.00, no key, no payment.
