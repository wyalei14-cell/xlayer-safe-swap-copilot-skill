const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");

const { startServer } = require("../src/server");

async function withServer(run) {
  const prev = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "api-test-"));
  process.chdir(dir);
  const server = startServer(0);
  const port = server.address().port;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    process.chdir(prev);
  }
}

test("runtime + login + pnl summary flow", async () => {
  await withServer(async (base) => {
    let res = await fetch(`${base}/api/runtime-state`);
    let body = await res.json();
    assert.equal(body.data.mode, "paper");

    res = await fetch(`${base}/api/wallet/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ address: "0x123" })
    });
    body = await res.json();
    assert.equal(body.ok, true);

    res = await fetch(`${base}/api/runtime-state`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "live", autopilotEnabled: true, scheduleIntervalMs: 120000 })
    });
    body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.data.mode, "live");

    await fetch(`${base}/api/autopilot/tick`, { method: "POST" });

    res = await fetch(`${base}/api/pnl/summary`);
    body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.data.tradeCount > 0, true);
  });
});
