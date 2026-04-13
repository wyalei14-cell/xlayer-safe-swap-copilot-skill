const { swapQuote } = require("../adapters/onchainosAdapter");

const QUALITY_THRESHOLDS = {
  EXCELLENT: 85,
  GOOD: 70,
  ACCEPTABLE: 55
};

function detectUniswapSignal(quoteData) {
  const text = JSON.stringify(quoteData || {}).toLowerCase();
  return text.includes("uniswap") || text.includes("uni");
}

function toNumber(...values) {
  for (const v of values) {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function gradeFromScore(score) {
  if (score >= QUALITY_THRESHOLDS.EXCELLENT) return "EXCELLENT";
  if (score >= QUALITY_THRESHOLDS.GOOD) return "GOOD";
  if (score >= QUALITY_THRESHOLDS.ACCEPTABLE) return "ACCEPTABLE";
  return "POOR";
}

function scoreRouteQuality(quoteData, intent = {}) {
  const estimatedOut = toNumber(
    quoteData?.estimatedOut,
    quoteData?.outAmountReadable,
    quoteData?.toTokenAmountReadable,
    quoteData?.amountOut,
    quoteData?.toAmount
  );

  const inAmount = toNumber(intent.amount, quoteData?.inAmountReadable, quoteData?.fromAmountReadable);
  const priceImpact = toNumber(
    quoteData?.priceImpact,
    quoteData?.priceImpactPercent,
    quoteData?.metrics?.priceImpact,
    0
  );
  const gasUsd = toNumber(
    quoteData?.gasUsd,
    quoteData?.estimatedGasUsd,
    quoteData?.metrics?.gasUsd,
    0
  );
  const hops = toNumber(
    quoteData?.hopCount,
    quoteData?.routeHops,
    Array.isArray(quoteData?.routes) ? quoteData.routes.length : null,
    1
  );
  const latencyMs = toNumber(quoteData?.latencyMs, quoteData?.metrics?.latencyMs, 250);

  let score = 100;
  const breakdown = {};

  const impactPenalty = Math.min(40, Math.max(0, priceImpact) * 35);
  breakdown.priceImpactPenalty = Number(impactPenalty.toFixed(2));
  score -= impactPenalty;

  const gasRatio = inAmount && inAmount > 0 ? gasUsd / inAmount : 0;
  const gasPenalty = Math.min(20, Math.max(0, gasRatio) * 250);
  breakdown.gasPenalty = Number(gasPenalty.toFixed(2));
  score -= gasPenalty;

  const hopPenalty = Math.max(0, (hops - 1) * 4);
  breakdown.hopPenalty = Number(hopPenalty.toFixed(2));
  score -= hopPenalty;

  const latencyPenalty = Math.min(8, Math.max(0, (latencyMs - 250) / 250));
  breakdown.latencyPenalty = Number(latencyPenalty.toFixed(2));
  score -= latencyPenalty;

  const outputBonus = inAmount && estimatedOut ? Math.min(8, Math.max(0, (estimatedOut / inAmount - 0.99) * 100)) : 0;
  breakdown.outputBonus = Number(outputBonus.toFixed(2));
  score += outputBonus;

  score = Math.max(0, Math.min(100, Number(score.toFixed(2))));

  const reasons = [];
  if (priceImpact > 0.8) reasons.push(`High price impact (${priceImpact}%)`);
  if (gasRatio > 0.015) reasons.push(`High gas/load ratio (${(gasRatio * 100).toFixed(2)}%)`);
  if (hops >= 4) reasons.push(`Complex route (${hops} hops)`);
  if (latencyMs > 1200) reasons.push(`Quote latency elevated (${latencyMs} ms)`);

  return {
    score,
    grade: gradeFromScore(score),
    breakdown,
    reasons,
    observed: {
      estimatedOut,
      inAmount,
      priceImpact,
      gasUsd,
      hops,
      latencyMs
    }
  };
}

function buildExecutionChunks(intent, riskScore) {
  const slippage = riskScore >= 85 ? 0.5 : riskScore >= 70 ? 0.8 : 1.2;
  return Array.from({ length: intent.batches }).map((_, idx) => ({
    step: idx + 1,
    readableAmount: intent.chunkAmount,
    tokenIn: intent.tokenIn,
    tokenOut: intent.tokenOut,
    slippagePercent: slippage,
    strategy: intent.strategy
  }));
}

function buildFallbackQuote(intent) {
  return {
    route: "FallbackHeuristicRoute",
    estimatedOut: Number((intent.amount * 0.991).toFixed(8)),
    priceImpact: 0.9,
    gasUsd: Number((intent.amount * 0.005).toFixed(8)),
    hopCount: 3,
    latencyMs: 0,
    source: "fallback-model"
  };
}

function getRoutePlan({
  chain,
  tokenInAddress,
  tokenOutAddress,
  intent,
  mock = false,
  retry = { maxAttempts: 3, minAcceptableScore: QUALITY_THRESHOLDS.ACCEPTABLE },
  quoteFn = swapQuote
}) {
  if (mock) {
    const fakeQuote = {
      route: "UniswapV3->XLayer",
      estimatedOut: Number((intent.amount * 0.997).toFixed(8)),
      priceImpact: 0.2,
      gasUsd: Number((intent.amount * 0.0015).toFixed(8)),
      hopCount: 2,
      latencyMs: 160
    };
    return {
      quote: { ok: true, data: fakeQuote },
      uniswapSignal: true,
      routeQuality: scoreRouteQuality(fakeQuote, intent),
      attempts: [{ attempt: 1, ok: true, reason: "mock" }],
      usedFallback: false
    };
  }

  const attempts = [];
  let selected = null;

  for (let i = 1; i <= retry.maxAttempts; i += 1) {
    const quote = quoteFn({
      chain,
      from: tokenInAddress,
      to: tokenOutAddress,
      readableAmount: intent.amount
    });

    if (!quote?.ok || !quote?.data) {
      attempts.push({ attempt: i, ok: false, reason: quote?.stderr || "quote-failed" });
      continue;
    }

    const quality = scoreRouteQuality(quote.data, intent);
    const accepted = quality.score >= retry.minAcceptableScore;
    attempts.push({ attempt: i, ok: true, qualityScore: quality.score, accepted });

    selected = { quote, quality };
    if (accepted) break;
  }

  if (!selected) {
    const fallback = buildFallbackQuote(intent);
    return {
      quote: { ok: true, data: fallback },
      uniswapSignal: detectUniswapSignal(fallback),
      routeQuality: scoreRouteQuality(fallback, intent),
      attempts,
      usedFallback: true,
      fallbackReason: "All quote attempts failed"
    };
  }

  if (selected.quality.score < retry.minAcceptableScore) {
    const fallback = buildFallbackQuote(intent);
    return {
      quote: { ok: true, data: fallback },
      uniswapSignal: detectUniswapSignal(fallback),
      routeQuality: scoreRouteQuality(fallback, intent),
      attempts,
      usedFallback: true,
      fallbackReason: `Route quality below threshold (${selected.quality.score} < ${retry.minAcceptableScore})`
    };
  }

  return {
    quote: selected.quote,
    uniswapSignal: detectUniswapSignal(selected.quote.data),
    routeQuality: selected.quality,
    attempts,
    usedFallback: false
  };
}

module.exports = {
  buildExecutionChunks,
  getRoutePlan,
  scoreRouteQuality,
  QUALITY_THRESHOLDS
};
