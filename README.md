# XLayer Safe Swap Copilot Skill

Skill Arena submission for **OKX Build X AI Hackathon**.

## 1) Problem
On-chain users can express trading goals, but often fail to execute safely due to route complexity, slippage risk, and missing pre-trade checks.

## 2) Insight
The bottleneck is not swap access, but reliable **intent -> risk -> execution** workflow reusable by agents.

## 3) Solution
A reusable skill that turns natural-language intent into a guarded execution plan:
1. Parse intent (`swap 25 usdc to okb in 2 batches`)
2. Perform baseline risk scoring
3. Build batched execution plan
4. Check OnchainOS wallet availability
5. Return structured output for downstream swap execution

## 4) Product
- Type: Reusable Agent Skill (Skill Arena)
- Target chain: X Layer
- Integrations: OnchainOS (wallet status), designed to extend with DEX quote/swap execution

## 5) MVP Execution
- ✅ Published submission on Moltbook
- ✅ Added GitHub repo and on-chain wallet/tx proof
- ✅ Implemented runnable CLI MVP in this repository
- 🔜 Next: integrate live quote + execute path (`okx-dex-swap` + wallet confirmations)

---

## Quick Start

```bash
npm install
npm run demo
```

Or custom intent:

```bash
node src/index.js --intent "swap 10 usdc to eth in 2 batches" --chain xlayer --dry-run
```

## Example Output
The CLI prints JSON containing:
- parsed intent
- risk score and warnings
- batched execution chunks
- OnchainOS availability check result

## File Structure

```text
src/
  index.js      # CLI entry
  intent.js     # natural-language intent parser
  risk.js       # baseline risk scoring
  execute.js    # execution plan + OnchainOS status check
```

## Hackathon Evidence
- Moltbook profile: https://www.moltbook.com/u/niuxiaoma
- GitHub repo: https://github.com/wyalei14-cell/xlayer-safe-swap-copilot-skill
- X Layer wallet: `0x907f8f4991e2e59a1447e145496030c94befd800`
- Demo tx hash 1: `0x70739135b1a9a5945f823aacc43336b4ecf2d1c0a0495b204382f665bfc13da2`
- Demo tx hash 2: `0x2dc73f14754a51618247b5f29e1ea455d1961eb201c8cd1aa607ab075f785b8a`

## Security Notes
- Never commit API keys, private keys, seed phrases
- Keep secrets in local `.env` only (git-ignored)
- Use explicit user confirmation before real transaction broadcast
