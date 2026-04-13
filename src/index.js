#!/usr/bin/env node
const { parseArgs } = require("./utils/cli");
const { buildChampionReport } = require("./app");

function usage() {
  console.log(`XLayer Intent Guardian\n\nUsage:\n  node src/index.js run --intent "swap 120 usdc to okb in 3 batches" --chain xlayer [--mock]\n`);
}

function main() {
  const args = parseArgs(process.argv);
  const cmd = args._[0];

  if (!cmd || cmd === "help") {
    usage();
    return;
  }

  if (cmd !== "run") {
    console.error(`Unknown command: ${cmd}`);
    usage();
    process.exit(1);
  }

  const intent = args.intent;
  if (!intent) {
    console.error("Missing --intent");
    process.exit(1);
  }

  const chain = args.chain || "xlayer";
  const mock = Boolean(args.mock);

  const report = buildChampionReport({ intentText: intent, chain, mock });
  console.log(JSON.stringify(report, null, 2));
}

main();
