const test = require("node:test");
const assert = require("node:assert/strict");

const { runRiskEngine } = require("../src/core/riskEngine");
const { evaluatePolicy } = require("../src/core/policy");

test("risk engine penalizes unavailable token scan in fail-closed mode", () => {
  const risk = runRiskEngine({
    tokenInAddress: "0x111",
    tokenOutAddress: "0x222",
    amount: 100,
    batches: 1,
    failClosedOnScanError: true,
    scanFn: () => ({ ok: false, stderr: "timeout" })
  });

  assert.equal(risk.safe, false);
  assert.equal(risk.scanHealth.allScansAvailable, false);
  assert.ok(risk.reasons.some((x) => x.includes("Token scan unavailable")));
});

test("policy blocks fallback route in strict mode", () => {
  const policy = evaluatePolicy({
    amount: 100,
    tokenIn: "USDC",
    tokenOut: "OKB",
    walletLoggedIn: true,
    walletStatusOk: true,
    routeUsedFallback: true,
    strictMode: true
  });

  assert.equal(policy.pass, false);
  assert.ok(policy.violations.some((x) => x.includes("Fallback route engaged")));
});