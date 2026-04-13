const fs = require("node:fs");
const path = require("node:path");
const { scoreRouteQuality, buildRouteDiagnostics } = require("../src/core/router");

const fixturesDir = path.join(__dirname, "..", "tests", "fixtures");
const files = fs.readdirSync(fixturesDir).filter((f) => f.endsWith(".json")).sort();

const intent = { amount: 100 };
const rows = files.map((file) => {
  const data = JSON.parse(fs.readFileSync(path.join(fixturesDir, file), "utf8"));
  const r = scoreRouteQuality(data, intent);
  const d = buildRouteDiagnostics(data);
  return { file, score: r.score, grade: r.grade, observed: r.observed, protocols: d.protocols, uniswapConfidence: d.uniswapEvidence.confidence };
});

const avg = rows.reduce((s, x) => s + x.score, 0) / rows.length;

const out = {
  benchmarkAt: new Date().toISOString(),
  sampleCount: rows.length,
  averageScore: Number(avg.toFixed(2)),
  rows
};

const outDir = path.join(__dirname, "..", "artifacts");
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "benchmark-route-quality.json");
fs.writeFileSync(outFile, JSON.stringify(out, null, 2));

console.log(JSON.stringify(out, null, 2));