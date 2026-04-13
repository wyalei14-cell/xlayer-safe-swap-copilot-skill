const fs = require("node:fs");
const path = require("node:path");
const { buildChampionReport } = require("../src/app");

const outDir = path.join(process.cwd(), "artifacts", "judge-pack");
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const scenarios = [
  { name: "en-mock-strict", lang: "en-US", strictMode: true, mock: true, intent: "swap 120 usdc to okb in 3 batches" },
  { name: "zh-mock-strict", lang: "zh-CN", strictMode: true, mock: true, intent: "swap 120 usdc to okb in 3 batches" },
  { name: "es-mock-strict", lang: "es-ES", strictMode: true, mock: true, intent: "swap 120 usdc to okb in 3 batches" },
  { name: "en-mock-relaxed", lang: "en-US", strictMode: false, mock: true, intent: "swap 120 usdc to okb in 3 batches" }
];

const index = [];
for (const s of scenarios) {
  const report = buildChampionReport({ intentText: s.intent, chain: "xlayer", mock: s.mock, lang: s.lang, strictMode: s.strictMode });
  const compact = {
    scenario: s,
    summary: report.summary,
    readiness: report.readiness,
    routeQuality: report.route?.routeQuality,
    routeDiagnostics: report.route?.routeDiagnostics,
    risk: { score: report.risk?.score, safe: report.risk?.safe, scanHealth: report.risk?.scanHealth },
    policy: report.policy,
    executionState: report.executionState
  };

  const p = path.join(outDir, `${s.name}.json`);
  fs.writeFileSync(p, JSON.stringify(compact, null, 2));
  index.push({ name: s.name, file: p });
}

const readme = [
  "# Judge Demo Pack (Reproducible)",
  "",
  "Generated with:",
  "```bash",
  "npm run benchmark",
  "npm run demo:pack",
  "```",
  "",
  "Contains deterministic scenario outputs (multi-language + strict/relaxed policy).",
  "",
  ...index.map((r) => `- ${r.name}: ${path.relative(process.cwd(), r.file).replace(/\\/g, "/")}`)
].join("\n");

fs.writeFileSync(path.join(outDir, "README.md"), readme);
console.log(JSON.stringify({ outDir, files: index }, null, 2));