const { securityTokenScan } = require("../adapters/onchainosAdapter");

function extractTrueRiskFlags(scanData) {
  const rows = scanData?.data?.data?.data;
  if (!Array.isArray(rows) || !rows.length) return { highHits: [], mediumHits: [] };

  const row = rows[0];
  const highKeys = ["isHoneypot", "isRiskToken", "isCounterfeit", "isFakeLiquidity", "isLiquidityRemoval"];
  const medKeys = ["isMintable", "isVeryHighLpHolderProp", "isPump", "isWash", "isNotRenounced"];

  const highHits = highKeys.filter((k) => row[k] === true);
  const mediumHits = medKeys.filter((k) => row[k] === true);
  return { highHits, mediumHits };
}

function runRiskEngine({
  chainId = "196",
  tokenInAddress,
  tokenOutAddress,
  amount,
  batches,
  failClosedOnScanError = true,
  scanFn = securityTokenScan
}) {
  const reasons = [];
  let score = 100;

  if (amount > 5000) {
    score -= 15;
    reasons.push("Large notional size");
  }
  if (batches > 4) {
    score -= 8;
    reasons.push("Too many batches may increase execution drift");
  }

  const scans = [];
  for (const addr of [tokenInAddress, tokenOutAddress].filter(Boolean)) {
    const scan = scanFn(chainId, addr);
    scans.push({ address: addr, scan });

    if (!scan?.ok || !scan?.data) {
      const why = scan?.stderr || "token-scan-failed";
      reasons.push(`Token scan unavailable for ${addr}: ${why}`);
      score -= failClosedOnScanError ? 35 : 10;
      continue;
    }

    const kw = extractTrueRiskFlags(scan.data);
    if (kw.highHits.length) {
      score -= 35;
      reasons.push(`High-risk signals on ${addr}: ${kw.highHits.join(", ")}`);
    }
    if (kw.mediumHits.length) {
      score -= 10;
      reasons.push(`Medium-risk signals on ${addr}: ${kw.mediumHits.join(", ")}`);
    }
  }

  score = Math.max(0, Math.min(100, score));
  return {
    safe: score >= 70,
    score,
    reasons,
    scanHealth: {
      allScansAvailable: scans.every((s) => s.scan?.ok && s.scan?.data),
      failClosedOnScanError
    },
    scans
  };
}

module.exports = { runRiskEngine };