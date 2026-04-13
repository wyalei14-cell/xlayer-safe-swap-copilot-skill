function riskCheck(plan) {
  const warnings = [];
  let score = 100;

  if (plan.batches > 5) {
    warnings.push("Large batch count may increase execution drift.");
    score -= 10;
  }

  if (plan.amount > 10000) {
    warnings.push("Large notional size: consider manual confirmation.");
    score -= 20;
  }

  if (plan.tokenIn === plan.tokenOut) {
    warnings.push("Input and output token are identical.");
    score -= 50;
  }

  return {
    ok: score >= 60,
    score,
    warnings
  };
}

module.exports = { riskCheck };
