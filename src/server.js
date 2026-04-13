const http = require("http");
const fs = require("fs");
const path = require("path");
const { loadState, updateRuntimeState, setWalletLogin } = require("./runtime/stateStore");
const { loadLedger, summarize } = require("./runtime/pnlLedger");
const { startAutopilot, stopAutopilot, tick } = require("./runtime/autopilot");

function json(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch { resolve({}); }
    });
  });
}

function createServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "GET" && url.pathname === "/health") {
      return json(res, 200, { ok: true });
    }

    if (req.method === "GET" && url.pathname === "/api/runtime-state") {
      return json(res, 200, { ok: true, data: loadState() });
    }

    if (req.method === "POST" && url.pathname === "/api/runtime-state") {
      const body = await parseBody(req);
      try {
        const next = updateRuntimeState(body);
        if (next.autopilotEnabled) startAutopilot(); else stopAutopilot();
        return json(res, 200, { ok: true, data: next });
      } catch (error) {
        return json(res, 400, { ok: false, error: error.message });
      }
    }

    if (req.method === "POST" && url.pathname === "/api/wallet/login") {
      const body = await parseBody(req);
      if (!body.address) return json(res, 400, { ok: false, error: "address is required" });
      const next = setWalletLogin(body.address);
      return json(res, 200, { ok: true, data: next.wallet });
    }

    if (req.method === "GET" && url.pathname === "/api/pnl/ledger") {
      return json(res, 200, { ok: true, data: loadLedger() });
    }

    if (req.method === "GET" && url.pathname === "/api/pnl/summary") {
      return json(res, 200, { ok: true, data: summarize() });
    }

    if (req.method === "POST" && url.pathname === "/api/autopilot/tick") {
      tick();
      return json(res, 200, { ok: true });
    }

    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/dashboard")) {
      const html = fs.readFileSync(path.join(__dirname, "public", "dashboard.html"), "utf-8");
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(html);
    }

    return json(res, 404, { ok: false, error: "Not found" });
  });
}

function startServer(port = Number(process.env.PORT || 8787)) {
  const server = createServer();
  server.listen(port);
  return server;
}

if (require.main === module) {
  const server = startServer();
  console.log(`dashboard server listening on http://localhost:${server.address().port}`);
}

module.exports = { createServer, startServer };
