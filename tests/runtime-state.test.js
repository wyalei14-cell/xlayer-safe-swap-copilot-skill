const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");

const { loadState, updateRuntimeState, setWalletLogin } = require("../src/runtime/stateStore");

function withTempCwd(fn) {
  const prev = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "state-test-"));
  process.chdir(dir);
  try { fn(dir); } finally { process.chdir(prev); }
}

test("defaults are fail-closed and paper mode", () => {
  withTempCwd(() => {
    const state = loadState();
    assert.equal(state.mode, "paper");
    assert.equal(state.autopilotEnabled, false);
    assert.equal(state.wallet.loggedIn, false);
  });
});

test("cannot switch to live before wallet login", () => {
  withTempCwd(() => {
    assert.throws(() => updateRuntimeState({ mode: "live" }), /fail-closed/);
    const state = loadState();
    assert.equal(state.mode, "paper");
  });
});

test("wallet login allows live mode afterwards", () => {
  withTempCwd(() => {
    setWalletLogin("0xabc");
    const updated = updateRuntimeState({ mode: "live", scheduleIntervalMs: 120000 });
    assert.equal(updated.mode, "live");
    assert.equal(updated.wallet.loggedIn, true);
  });
});
