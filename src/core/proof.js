const fs = require("fs");
const path = require("path");

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function writeProof(report) {
  const outDir = path.join(process.cwd(), "artifacts");
  ensureDir(outDir);
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const jsonPath = path.join(outDir, `run-${ts}.json`);
  const mdPath = path.join(outDir, `run-${ts}.md`);

  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2));

  const protocols = report.route?.routeDiagnostics?.protocols || [];
  const md = [
    `# XLayer Intent Guardian Run Report`,
    `- time: ${new Date().toISOString()}`,
    `- intent: ${report.intent.raw}`,
    `- locale: ${report.locale}`,
    `- chain: ${report.chain}`,
    `- strict mode: ${report.strictMode}`,
    `- risk score: ${report.risk.score}`,
    `- risk safe: ${report.risk.safe}`,
    `- scan health: ${report.risk?.scanHealth?.allScansAvailable}`,
    `- uniswap signal: ${report.route.uniswapSignal}`,
    `- uniswap confidence: ${report.route?.routeDiagnostics?.uniswapEvidence?.confidence || "n/a"}`,
    `- route protocols: ${protocols.length ? protocols.join(", ") : "n/a"}`,
    `- route grade: ${report.route?.routeQuality?.grade || "n/a"}`,
    `- wallet logged in: ${report.walletLoggedIn}`,
    `- policy pass: ${report.policy.pass}`,
    `- execution chunks: ${report.execution.length}`,
    `- can proceed: ${report.readiness.canProceedToExecution}`,
    `- summary status: ${report.summary?.status || "n/a"}`
  ].join("\n");

  fs.writeFileSync(mdPath, md);
  return { jsonPath, mdPath };
}

module.exports = { writeProof };