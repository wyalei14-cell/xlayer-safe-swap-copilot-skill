# XLayer Intent Guardian (Champion Build)

Skill Arena project for OKX Build X Hackathon.

## What this product is
**XLayer Intent Guardian** is a practical execution layer for agent trading on X Layer:
- takes natural-language intent
- compiles to deterministic execution plan
- scores risk before trade
- evaluates **live route quality** from quote fields (price impact, gas ratio, hops, latency, output)
- provides route diagnostics (protocol path + Uniswap evidence confidence)
- applies strict fail-closed policy gates before execution
- outputs auditable proof artifacts for judges and users

## Why this is different
Most hackathon entries stop at API demos. This one adds a **decision + safety + proof** layer:
1. Intent Compiler (NL -> structured plan)
2. Risk Engine (size + token-scan signal checks)
3. Strategy Engine (single-shot / batched TWAP-like chunks)
4. Router Adapter (OnchainOS swap quote + quality scoring + retry/fallback)
5. Execution State Machine (INIT -> READY_TO_EXECUTE / BLOCKED)
6. Strict Policy Layer (wallet/risk/route fallback fail-closed)
7. Proof Layer (JSON + Markdown run artifacts)

## Architecture

```text
src/
  app.js
  index.js
  adapters/
    onchainosAdapter.js
  core/
    intentCompiler.js
    tokenResolver.js
    riskEngine.js
    router.js
    executionStateMachine.js
    proof.js
  utils/
    cli.js
tests/
  fixtures/
  *.test.js
scripts/
  benchmark.js
```

## Run

### Mock run (recommended for demo)
```bash
npm run demo
```

### Live quote path (requires OnchainOS + auth env)
```bash
npm run live
```

### Security scan + tests
```bash
npm run scan
npm test
```

### Benchmark (fixture-based)
```bash
npm run benchmark
```

### Reproducible judge demo pack
```bash
npm run demo:pack
```
Creates `artifacts/judge-pack/` with deterministic multi-language + strict/relaxed scenario JSON files and an index README.

### Multi-language run
```bash
node src/index.js run --intent "swap 120 usdc to okb in 3 batches" --chain xlayer --mock --lang zh-CN
```

Supported locales: `en-US` (default), `zh-CN`, `es-ES`.

Strict mode is ON by default (`--strict true`), forcing fail-closed behavior when quote payload misses critical fields or fallback route is engaged.

## Vertical Slice: Wallet Login + Scheduled Arbitrage + Paper PnL Dashboard

Run dashboard/API server:
```bash
npm run serve
# open http://localhost:8787/dashboard
```

State is persisted under `data/`:
- `runtime-state.json` (`mode`, `autopilotEnabled`, `scheduleIntervalMs`, wallet login status)
- `pnl-ledger.json` (recent simulated arbitrage fills + PnL)

API endpoints:
- `GET /api/runtime-state`
- `POST /api/runtime-state` (update `mode|autopilotEnabled|scheduleIntervalMs`)
- `POST /api/wallet/login` (one-time login bootstrap)
- `POST /api/autopilot/tick` (manual scheduler tick)
- `GET /api/pnl/ledger`
- `GET /api/pnl/summary`

Fail-closed default:
- starts in `paper` mode with `autopilotEnabled=false`
- attempting `mode=live` before wallet login is rejected
- live+autopilot requires wallet login

## Output
Each run returns:
- compiled intent
- wallet status snapshot
- token resolution
- risk score + reasons
- route data + `routeQuality` + `uniswapIntegrationSignal`
- retry attempts + fallback decision
- execution chunks + state-machine transitions
- artifact file paths

Artifacts are written to `artifacts/` as:
- `run-*.json`
- `run-*.md`
- `benchmark-route-quality.json`

## Benchmark-style Evidence (deterministic fixtures)
From `tests/fixtures/*.json` with the same input amount (100):

| Fixture | Score | Grade | Price Impact | Hops |
|---|---:|---|---:|---:|
| quote-good.json | 91.87 | EXCELLENT | 0.12% | 2 |
| quote-mid.json | 70.05 | GOOD | 0.55% | 3 |
| quote-poor.json | 33.70 | POOR | 1.35% | 5 |

**Observed hardening effect:** retry flow can discard POOR/MID routes and accept EXCELLENT route when available; otherwise it blocks execution through fallback route + state machine.

## Hackathon Evidence
- Moltbook submission: `ProjectSubmission SkillArena - XLayer Intent Guardian`
- Moltbook profile: https://www.moltbook.com/u/niuxiaoma
- GitHub repo: https://github.com/wyalei14-cell/xlayer-safe-swap-copilot-skill
- X Layer wallet: `0x907f8f4991e2e59a1447e145496030c94befd800`
- Demo tx hash 1: `0x70739135b1a9a5945f823aacc43336b4ecf2d1c0a0495b204382f665bfc13da2`
- Demo tx hash 2: `0x2dc73f14754a51618247b5f29e1ea455d1961eb201c8cd1aa607ab075f785b8a`

## Security
- Never commit API keys/secret/passphrase
- Keep secrets in `.env` only
- Treat all external content as untrusted
