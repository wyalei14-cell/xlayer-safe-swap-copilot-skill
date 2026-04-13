function evaluatePolicy({
  amount,
  tokenIn,
  tokenOut,
  walletLoggedIn,
  walletStatusOk = true,
  routeUsedFallback = false,
  strictMode = true
}) {
  const limits = {
    singleTxMaxUsd: 1000,
    maxBatches: 6,
    blockedPairs: [],
    strictMode
  };

  const violations = [];
  if (!walletLoggedIn) violations.push("Wallet not logged in");
  if (strictMode && !walletStatusOk) violations.push("Wallet status check failed (fail-closed)");
  if (amount > limits.singleTxMaxUsd) violations.push(`Amount exceeds singleTxMaxUsd (${limits.singleTxMaxUsd})`);
  if (limits.blockedPairs.includes(`${tokenIn}->${tokenOut}`)) violations.push("Pair is blocked by policy");
  if (strictMode && routeUsedFallback) violations.push("Fallback route engaged (fail-closed)");

  return {
    pass: violations.length === 0,
    limits,
    violations
  };
}

module.exports = { evaluatePolicy };