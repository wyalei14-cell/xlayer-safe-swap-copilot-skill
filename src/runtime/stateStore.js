const fs = require("fs");
const path = require("path");

function getPaths() {
  const dataDir = path.resolve(process.cwd(), "data");
  const stateFile = path.join(dataDir, "runtime-state.json");
  return { dataDir, stateFile };
}

const DEFAULT_STATE = {
  mode: "paper",
  autopilotEnabled: false,
  scheduleIntervalMs: 300000,
  wallet: {
    loggedIn: false,
    address: null,
    lastLoginAt: null
  },
  lastRunAt: null
};

function ensureDir(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function loadState() {
  const { dataDir, stateFile } = getPaths();
  ensureDir(dataDir);
  if (!fs.existsSync(stateFile)) {
    fs.writeFileSync(stateFile, JSON.stringify(DEFAULT_STATE, null, 2));
    return { ...DEFAULT_STATE };
  }
  const parsed = JSON.parse(fs.readFileSync(stateFile, "utf-8"));
  return {
    ...DEFAULT_STATE,
    ...parsed,
    wallet: { ...DEFAULT_STATE.wallet, ...(parsed.wallet || {}) }
  };
}

function saveState(state) {
  const { dataDir, stateFile } = getPaths();
  ensureDir(dataDir);
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));
  return state;
}

function setWalletLogin(address) {
  const state = loadState();
  state.wallet = {
    loggedIn: true,
    address,
    lastLoginAt: new Date().toISOString()
  };
  return saveState(state);
}

function updateRuntimeState(patch) {
  const state = loadState();
  const next = {
    ...state,
    ...patch,
    wallet: { ...state.wallet, ...(patch.wallet || {}) }
  };

  if (!["paper", "live"].includes(next.mode)) {
    throw new Error("Invalid mode. Allowed: paper, live");
  }

  if (!Number.isInteger(next.scheduleIntervalMs) || next.scheduleIntervalMs < 60000) {
    throw new Error("scheduleIntervalMs must be an integer >= 60000");
  }

  if (next.mode === "live" && !next.wallet.loggedIn) {
    next.mode = "paper";
    next.autopilotEnabled = false;
    throw new Error("Live mode is fail-closed until wallet is logged in");
  }

  if (next.mode === "live" && next.autopilotEnabled && !next.wallet.loggedIn) {
    next.autopilotEnabled = false;
    throw new Error("Cannot enable autopilot in live mode without wallet login");
  }

  return saveState(next);
}

module.exports = {
  loadState,
  saveState,
  setWalletLogin,
  updateRuntimeState,
  DEFAULT_STATE
};
