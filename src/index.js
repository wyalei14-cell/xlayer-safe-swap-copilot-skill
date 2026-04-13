#!/usr/bin/env node
const { parseArgs } = require("./utils/cli");
const { buildChampionReport } = require("./app");
const { t, normalizeLang } = require("./i18n/messages");

function usage(lang) {
  const msg = t(lang);
  console.log(`${msg.usageTitle}\n\n${msg.usage}\n`);
}

function toBool(v, fallback = false) {
  if (v === undefined) return fallback;
  if (typeof v === "boolean") return v;
  const s = String(v).toLowerCase();
  if (["1", "true", "yes", "on"].includes(s)) return true;
  if (["0", "false", "no", "off"].includes(s)) return false;
  return fallback;
}

function main() {
  const args = parseArgs(process.argv);
  const cmd = args._[0];
  const lang = normalizeLang(args.lang || process.env.LANG);
  const msg = t(lang);

  if (!cmd || cmd === "help") {
    usage(lang);
    return;
  }

  if (cmd !== "run") {
    console.error(msg.unknownCommand(cmd));
    usage(lang);
    process.exit(1);
  }

  const intent = args.intent;
  if (!intent) {
    console.error(msg.missingIntent);
    process.exit(1);
  }

  const chain = args.chain || "xlayer";
  const mock = toBool(args.mock, false);
  const strictMode = toBool(args.strict, true);

  const report = buildChampionReport({ intentText: intent, chain, mock, lang, strictMode });
  console.log(JSON.stringify(report, null, 2));
}

main();