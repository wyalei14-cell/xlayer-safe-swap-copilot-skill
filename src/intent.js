function normalize(text = "") {
  return text.toLowerCase().replace(/[,，]/g, " ").replace(/\s+/g, " ").trim();
}

function parseIntent(input) {
  const text = normalize(input);
  const match = text.match(/swap\s+([\d.]+)\s+([a-z0-9_]+)\s+to\s+([a-z0-9_]+)(?:\s+in\s+([\d]+)\s+batches?)?/i);

  if (!match) {
    throw new Error("Unsupported intent format. Use: 'swap <amount> <tokenIn> to <tokenOut> [in N batches]'");
  }

  const amount = Number(match[1]);
  const tokenIn = match[2].toUpperCase();
  const tokenOut = match[3].toUpperCase();
  const batches = match[4] ? Number(match[4]) : 1;

  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Invalid amount");
  if (!Number.isInteger(batches) || batches <= 0) throw new Error("Invalid batch count");

  return {
    action: "swap",
    amount,
    tokenIn,
    tokenOut,
    batches,
    perBatchAmount: amount / batches
  };
}

module.exports = { parseIntent };
