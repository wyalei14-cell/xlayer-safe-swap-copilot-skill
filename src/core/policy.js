function evaluatePolicy({ amount, tokenIn, tokenOut, walletLoggedIn }) {
  const limits = {
    singleTxMaxUsd: 1000,
    maxBatches: 6,
    blockedPairs: []
  };

  const violations = [];
  if (!walletLoggedIn) violations.push("Wallet not logged in");
  if (amount > limits.singleTxMaxUsd) violations.push(`Amount exceeds singleTxMaxUsd (${limits.singleTxMaxUsd})`);
  if (limits.blockedPairs.includes(`${tokenIn}->${tokenOut}`)) violations.push("Pair is blocked by policy");

  return {
    pass: violations.length === 0,
    limits,
    violations
  };
}

module.exports = { evaluatePolicy };
