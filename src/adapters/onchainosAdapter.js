const { spawnSync } = require("child_process");

const BIN_CANDIDATES = [
  "onchainos",
  `${process.env.USERPROFILE || ""}\\.local\\bin\\onchainos.exe`
];

function runJson(args, { allowFailure = false } = {}) {
  let last = null;
  for (const bin of BIN_CANDIDATES) {
    const res = spawnSync(bin, args, { encoding: "utf8" });
    if (res.error) {
      last = res.error.message;
      continue;
    }
    const out = (res.stdout || "").trim();
    const err = (res.stderr || "").trim();
    if (!out && !allowFailure) throw new Error(err || "Empty output from onchainos");
    try {
      return { ok: true, data: out ? JSON.parse(out) : null, stderr: err, command: `${bin} ${args.join(" ")}` };
    } catch {
      if (allowFailure) return { ok: false, data: null, stderr: err || out };
      throw new Error(`Non-JSON output: ${out || err}`);
    }
  }
  return { ok: false, data: null, stderr: last || "onchainos not found" };
}

function walletStatus() {
  return runJson(["wallet", "status"], { allowFailure: true });
}

function tokenSearch(chain, query) {
  return runJson(["token", "search", "--chain", chain, "--query", query], { allowFailure: true });
}

function swapQuote({ chain, from, to, readableAmount }) {
  return runJson([
    "swap", "quote",
    "--chain", chain,
    "--from", from,
    "--to", to,
    "--readable-amount", String(readableAmount)
  ], { allowFailure: true });
}

function securityTokenScan(chainId, tokenAddress) {
  const tokensArg = `${chainId}:${tokenAddress}`;
  return runJson(["security", "token-scan", "--tokens", tokensArg], { allowFailure: true });
}

module.exports = { walletStatus, tokenSearch, swapQuote, securityTokenScan };
