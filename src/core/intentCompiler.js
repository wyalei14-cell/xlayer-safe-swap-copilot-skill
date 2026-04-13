function normalize(text = "") {
  return text.toLowerCase().replace(/[,，]/g, " ").replace(/\s+/g, " ").trim();
}

function compileIntent(input) {
  const text = normalize(input);
  const m = text.match(/swap\s+([\d.]+)\s+([a-z0-9_]+)\s+to\s+([a-z0-9_]+)(?:\s+in\s+([\d]+)\s+batches?)?/i);
  if (!m) {
    throw new Error("Intent format unsupported. Example: swap 120 usdc to okb in 3 batches");
  }

  const amount = Number(m[1]);
  const tokenIn = m[2].toUpperCase();
  const tokenOut = m[3].toUpperCase();
  const batches = m[4] ? Number(m[4]) : 1;

  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Invalid amount");
  if (!Number.isInteger(batches) || batches <= 0 || batches > 12) throw new Error("Invalid batches (1-12)");

  return {
    intentId: `intent_${Date.now()}`,
    action: "swap",
    amount,
    tokenIn,
    tokenOut,
    batches,
    chunkAmount: Number((amount / batches).toFixed(8)),
    strategy: batches > 1 ? "TWAP_BATCHED" : "SINGLE_SHOT"
  };
}

module.exports = { compileIntent };
