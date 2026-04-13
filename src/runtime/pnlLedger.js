const fs = require("fs");
const path = require("path");

function getPaths() {
  const dataDir = path.resolve(process.cwd(), "data");
  const ledgerFile = path.join(dataDir, "pnl-ledger.json");
  return { dataDir, ledgerFile };
}

function ensureDir(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function loadLedger() {
  const { dataDir, ledgerFile } = getPaths();
  ensureDir(dataDir);
  if (!fs.existsSync(ledgerFile)) {
    const seed = { trades: [] };
    fs.writeFileSync(ledgerFile, JSON.stringify(seed, null, 2));
    return seed;
  }
  return JSON.parse(fs.readFileSync(ledgerFile, "utf-8"));
}

function saveLedger(ledger) {
  const { dataDir, ledgerFile } = getPaths();
  ensureDir(dataDir);
  fs.writeFileSync(ledgerFile, JSON.stringify(ledger, null, 2));
  return ledger;
}

function appendTrade(entry) {
  const ledger = loadLedger();
  const trade = {
    id: `t_${Date.now()}`,
    timestamp: new Date().toISOString(),
    ...entry
  };
  ledger.trades.unshift(trade);
  ledger.trades = ledger.trades.slice(0, 500);
  saveLedger(ledger);
  return trade;
}

function summarize(ledger = loadLedger()) {
  const cumulativePnl = ledger.trades.reduce((sum, t) => sum + Number(t.pnlUsd || 0), 0);
  const wins = ledger.trades.filter((t) => Number(t.pnlUsd || 0) > 0).length;
  const losses = ledger.trades.filter((t) => Number(t.pnlUsd || 0) < 0).length;

  return {
    tradeCount: ledger.trades.length,
    cumulativePnlUsd: Number(cumulativePnl.toFixed(4)),
    winRate: ledger.trades.length ? Number(((wins / ledger.trades.length) * 100).toFixed(2)) : 0,
    wins,
    losses,
    recentTrades: ledger.trades.slice(0, 20)
  };
}

module.exports = { loadLedger, saveLedger, appendTrade, summarize };
