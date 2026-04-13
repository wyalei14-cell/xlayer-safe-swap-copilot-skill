const { loadState, updateRuntimeState } = require("./stateStore");
const { appendTrade } = require("./pnlLedger");

let timer = null;

function simulateArbitrageTrade(state) {
  const seed = Date.now() % 13;
  const spreadBps = 8 + seed;
  const gross = (spreadBps / 10000) * 1000;
  const fees = state.mode === "paper" ? 0.2 : 0.8;
  const pnlUsd = Number((gross - fees).toFixed(4));

  return appendTrade({
    mode: state.mode,
    pair: "USDC/OKB",
    notionalUsd: 1000,
    spreadBps,
    feesUsd: fees,
    pnlUsd,
    status: "filled",
    paper: state.mode === "paper"
  });
}

function tick() {
  const state = loadState();
  if (!state.autopilotEnabled) return;

  if (state.mode === "live" && !state.wallet.loggedIn) {
    updateRuntimeState({ autopilotEnabled: false, mode: "paper" });
    return;
  }

  simulateArbitrageTrade(state);
  updateRuntimeState({ lastRunAt: new Date().toISOString() });
}

function startAutopilot() {
  const state = loadState();
  stopAutopilot();
  if (!state.autopilotEnabled) return false;
  timer = setInterval(tick, state.scheduleIntervalMs);
  if (typeof timer.unref === "function") timer.unref();
  return true;
}

function stopAutopilot() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

module.exports = { startAutopilot, stopAutopilot, tick, simulateArbitrageTrade };
