# XLayer Intent Guardian (Champion Build)

Skill Arena project for OKX Build X Hackathon.

## What this product is
**XLayer Intent Guardian** is a practical execution layer for agent trading on X Layer:
- takes natural-language intent
- compiles to deterministic execution plan
- scores risk before trade
- checks routing quality (with Uniswap signal detection)
- outputs auditable proof artifacts for judges and users

## Why this is different
Most hackathon entries stop at API demos. This one adds a **decision + safety + proof** layer:
1. Intent Compiler (NL -> structured plan)
2. Risk Engine (size + token-scan signal checks)
3. Strategy Engine (single-shot / batched TWAP-like chunks)
4. Router Adapter (OnchainOS swap quote + Uniswap route signal)
5. Proof Layer (JSON + Markdown run artifacts)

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
    proof.js
  utils/
    cli.js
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

### Custom
```bash
node src/index.js run --intent "swap 120 usdc to okb in 3 batches" --chain xlayer --mock
```

## Output
Each run returns:
- compiled intent
- wallet status snapshot
- token resolution
- risk score + reasons
- route data + `uniswapIntegrationSignal`
- execution chunk plan
- artifact file paths

Artifacts are written to `artifacts/` as:
- `run-*.json`
- `run-*.md`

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
