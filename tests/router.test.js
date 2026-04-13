const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { scoreRouteQuality, getRoutePlan, buildRouteDiagnostics } = require("../src/core/router");

function loadFixture(name) {
  const p = path.join(__dirname, "fixtures", name);
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

test("route quality scoring ranks good quote above poor quote", () => {
  const intent = { amount: 100 };
  const good = scoreRouteQuality(loadFixture("quote-good.json"), intent);
  const poor = scoreRouteQuality(loadFixture("quote-poor.json"), intent);

  assert.ok(good.score > poor.score);
  assert.equal(good.grade, "EXCELLENT");
  assert.equal(poor.grade, "POOR");
});

test("route planner retries until acceptable quality", () => {
  const quotes = [loadFixture("quote-poor.json"), loadFixture("quote-mid.json"), loadFixture("quote-good.json")];
  let cursor = 0;

  const plan = getRoutePlan({
    chain: "xlayer",
    tokenInAddress: "0x1111111111111111111111111111111111111111",
    tokenOutAddress: "0x2222222222222222222222222222222222222222",
    intent: { amount: 100, batches: 1, tokenIn: "USDC", tokenOut: "OKB", chunkAmount: 100, strategy: "SINGLE_SHOT" },
    retry: { maxAttempts: 3, minAcceptableScore: 70 },
    quoteFn: () => ({ ok: true, data: quotes[cursor++] })
  });

  assert.equal(plan.usedFallback, false);
  assert.equal(plan.attempts.length, 2);
  assert.equal(plan.routeQuality.grade, "GOOD");
});

test("route planner falls back when all retries fail", () => {
  const plan = getRoutePlan({
    chain: "xlayer",
    tokenInAddress: "0x1111111111111111111111111111111111111111",
    tokenOutAddress: "0x2222222222222222222222222222222222222222",
    intent: { amount: 100, batches: 1, tokenIn: "USDC", tokenOut: "OKB", chunkAmount: 100, strategy: "SINGLE_SHOT" },
    retry: { maxAttempts: 2, minAcceptableScore: 70 },
    quoteFn: () => ({ ok: false, stderr: "network-error" })
  });

  assert.equal(plan.usedFallback, true);
  assert.equal(plan.attempts.length, 2);
  assert.match(plan.fallbackReason, /failed/i);
});

test("route planner fail-closes missing estimatedOut when strict", () => {
  const badShapeQuote = { priceImpact: 0.1, gasUsd: 0.2, hopCount: 2, latencyMs: 120 };
  const plan = getRoutePlan({
    chain: "xlayer",
    tokenInAddress: "0x1111111111111111111111111111111111111111",
    tokenOutAddress: "0x2222222222222222222222222222222222222222",
    intent: { amount: 100, batches: 1, tokenIn: "USDC", tokenOut: "OKB", chunkAmount: 100, strategy: "SINGLE_SHOT" },
    retry: { maxAttempts: 1, minAcceptableScore: 55 },
    requireEstimatedOut: true,
    quoteFn: () => ({ ok: true, data: badShapeQuote })
  });

  assert.equal(plan.usedFallback, true);
  assert.equal(plan.attempts[0].reason, "missing-estimated-out");
});

test("route diagnostics extracts uniswap evidence", () => {
  const diag = buildRouteDiagnostics({ route: "UniswapV3 > XLayer", protocols: ["UniswapV3", "XLayer"] });
  assert.equal(diag.uniswapEvidence.signal, true);
  assert.equal(diag.uniswapEvidence.confidence, "HIGH");
  assert.ok(diag.protocols.length >= 1);
});