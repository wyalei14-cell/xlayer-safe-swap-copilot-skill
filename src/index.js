#!/usr/bin/env node
const { parseIntent } = require("./intent");
const { riskCheck } = require("./risk");
const { buildExecutionPlan, runOnchainosCheck } = require("./execute");

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 ? process.argv[idx + 1] : fallback;
}

function hasFlag(flag) {
  return process.argv.includes(flag);
}

function main() {
  const intentText = getArg("--intent");
  const chain = getArg("--chain", "xlayer");
  const dryRun = hasFlag("--dry-run");

  if (!intentText) {
    console.error("Usage: node src/index.js --intent \"swap 25 usdc to okb in 2 batches\" --chain xlayer [--dry-run]");
    process.exit(1);
  }

  const intent = parseIntent(intentText);
  const risk = riskCheck(intent);
  const plan = buildExecutionPlan({ chain, intent });
  const onchainos = runOnchainosCheck();

  const output = {
    product: "XLayer Safe Swap Copilot Skill",
    chain,
    intent,
    risk,
    execution: plan,
    onchainos,
    next: dryRun
      ? "Dry run only. To execute real swaps, wire DEX quote + swap modules with Agentic Wallet confirmation."
      : "Execution mode placeholder: integrate with okx-dex-swap + wallet send/contract-call flow."
  };

  console.log(JSON.stringify(output, null, 2));
}

main();
