const { execSync } = require("child_process");

function buildExecutionPlan({ chain, intent }) {
  const chunks = Array.from({ length: intent.batches }).map((_, i) => ({
    step: i + 1,
    amount: Number(intent.perBatchAmount.toFixed(8)),
    tokenIn: intent.tokenIn,
    tokenOut: intent.tokenOut,
    chain
  }));

  return { chunks };
}

function redact(value) {
  const blocked = new Set([
    "apiKey",
    "secretKey",
    "passphrase",
    "accessToken",
    "refreshToken"
  ]);

  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = blocked.has(k) ? "***REDACTED***" : redact(v);
    }
    return out;
  }
  return value;
}

function runOnchainosCheck() {
  const candidates = [
    "onchainos wallet status",
    `${process.env.USERPROFILE}\\.local\\bin\\onchainos.exe wallet status`
  ];

  for (const cmd of candidates) {
    try {
      const out = execSync(cmd, { stdio: ["ignore", "pipe", "pipe"] }).toString();
      return { available: true, status: redact(JSON.parse(out)), command: cmd };
    } catch {
      // try next
    }
  }

  return { available: false, status: null };
}

module.exports = { buildExecutionPlan, runOnchainosCheck };
