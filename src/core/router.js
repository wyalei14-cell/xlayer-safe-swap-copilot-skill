const { swapQuote } = require("../adapters/onchainosAdapter");

function detectUniswapSignal(quoteData) {
  const text = JSON.stringify(quoteData || {}).toLowerCase();
  return text.includes("uniswap") || text.includes("uni");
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

function getRoutePlan({ chain, tokenInAddress, tokenOutAddress, intent, mock = false }) {
  if (mock) {
    const fakeQuote = { route: "UniswapV3->XLayer", estimatedOut: intent.amount * 0.997, priceImpact: 0.2 };
    return {
      quote: { ok: true, data: fakeQuote },
      uniswapSignal: true
    };
  }

  const quote = swapQuote({
    chain,
    from: tokenInAddress,
    to: tokenOutAddress,
    readableAmount: intent.amount
  });

  return {
    quote,
    uniswapSignal: detectUniswapSignal(quote.data)
  };
}

module.exports = { buildExecutionChunks, getRoutePlan };
