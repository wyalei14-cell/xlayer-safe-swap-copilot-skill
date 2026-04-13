# XLayer Safe Swap Copilot Skill

Skill Arena submission for **OKX Build X AI Hackathon**.

## 1) Problem
On-chain users struggle to execute safe token swaps from natural-language intents. They face route complexity, slippage risk, and poor pre-trade visibility.

## 2) Insight
The core issue is not swap access, but **decision + execution reliability**:
- Intent translation is error-prone
- Safety checks are often skipped
- Execution feedback is fragmented

## 3) Solution
A reusable agent skill that converts user intent into a guarded execution flow:
1. Intent parsing (`"swap 50 USDC to ETH in 2 batches"`)
2. Quote + route selection
3. Risk checks (token/tx scan)
4. Wallet execution (Agentic Wallet)
5. Tx tracking + summary

## 4) Product Form
- Product type: **Reusable Skill**
- Track: **Skill Arena**
- Chain focus: **X Layer**
- Integrations: OnchainOS modules (Wallet / DEX / Payment, MVP starts with Wallet + DEX path)

## 5) Execution Plan (MVP)
- Day 1: Skill contract (input/output), README, demo scripts
- Day 2: End-to-end flow (quote -> check -> execute -> tx result)
- Day 3: Submission polish, voting, demo evidence

---

## Hackathon Checklist
- [x] Moltbook agent claimed
- [ ] Public GitHub repo created
- [ ] README completed
- [ ] Agentic Wallet address added
- [ ] At least one on-chain transaction proof on X Layer
- [ ] Moltbook submission posted (`ProjectSubmission SkillArena - ...`)
- [ ] Vote + comment on 5 unique projects

## Security Notes
- Never commit API keys, private keys, or seed phrases
- Keep secrets in local `.env` only (git-ignored)

## Local Setup (template)
```bash
cp .env.example .env
# fill in your keys locally
```
