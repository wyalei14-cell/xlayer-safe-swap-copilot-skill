const { compileIntent } = require("./core/intentCompiler");
const { walletStatus } = require("./adapters/onchainosAdapter");
const { resolveTokenAddress } = require("./core/tokenResolver");
const { runRiskEngine } = require("./core/riskEngine");
const { getRoutePlan, buildExecutionChunks } = require("./core/router");
const { evaluatePolicy } = require("./core/policy");
const { writeProof } = require("./core/proof");
const { buildExecutionStateMachine } = require("./core/executionStateMachine");
const { t, normalizeLang } = require("./i18n/messages");

function redactSecrets(value) {
  const blocked = new Set(["apiKey", "secretKey", "passphrase", "accessToken", "refreshToken"]);
  if (Array.isArray(value)) return value.map(redactSecrets);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = blocked.has(k) ? "***REDACTED***" : redactSecrets(v);
    return out;
  }
  return value;
}

function buildChampionReport({ intentText, chain = "xlayer", mock = false, lang = "en-US", strictMode = true }) {
  const locale = normalizeLang(lang);
  const msg = t(locale);
  const compiled = compileIntent(intentText);
  const wallet = walletStatus();

  const inResolved = resolveTokenAddress(chain, compiled.tokenIn);
  const outResolved = resolveTokenAddress(chain, compiled.tokenOut);

  const tokenInAddress = inResolved.address;
  const tokenOutAddress = outResolved.address;

  const risk = runRiskEngine({
    chainId: chain === "xlayer" ? "196" : chain,
    tokenInAddress,
    tokenOutAddress,
    amount: compiled.amount,
    batches: compiled.batches,
    failClosedOnScanError: strictMode
  });

  const route = getRoutePlan({
    chain,
    tokenInAddress,
    tokenOutAddress,
    intent: compiled,
    mock,
    requireEstimatedOut: strictMode
  });

  const policy = evaluatePolicy({
    amount: compiled.amount,
    tokenIn: compiled.tokenIn,
    tokenOut: compiled.tokenOut,
    walletLoggedIn: Boolean(wallet?.data?.data?.loggedIn),
    walletStatusOk: Boolean(wallet?.ok),
    routeUsedFallback: route.usedFallback,
    strictMode
  });

  const execution = buildExecutionChunks(compiled, risk.score);

  const executionState = buildExecutionStateMachine({
    risk,
    policy,
    route,
    executionChunks: execution
  });

  const report = {
    product: "XLayer Intent Guardian",
    version: "2.3.0",
    locale,
    chain,
    strictMode,
    intent: {
      raw: intentText,
      compiled
    },
    walletLoggedIn: Boolean(wallet?.data?.data?.loggedIn),
    walletStatus: redactSecrets(wallet.data),
    tokenResolution: {
      tokenIn: { symbol: compiled.tokenIn, address: tokenInAddress },
      tokenOut: { symbol: compiled.tokenOut, address: tokenOutAddress }
    },
    risk,
    policy,
    route,
    execution,
    innovation: {
      uniswapIntegrationSignal: route.uniswapSignal,
      uniswapEvidence: route.routeDiagnostics?.uniswapEvidence,
      highlights: [
        "Intent compiler with deterministic output",
        "Pre-trade risk scoring with token scan hooks",
        "Batched execution strategy (TWAP-like)",
        "Fail-closed policy controls with strict mode",
        "Proof artifacts for judging"
      ]
    }
  };

  report.executionState = executionState;

  report.readiness = {
    canProceedToExecution: executionState.canExecute,
    blockers: [
      ...(risk.safe ? [] : ["Risk threshold not met"]),
      ...(policy.pass ? [] : policy.violations),
      ...(route.usedFallback ? [route.fallbackReason || "Route fallback engaged"] : [])
    ]
  };

  report.summary = {
    title: msg.summaryTitle,
    status: report.readiness.canProceedToExecution ? msg.ready : msg.blocked,
    recommendationLabel: msg.recommendation,
    recommendation: report.readiness.canProceedToExecution
      ? msg.proceedAdvice
      : `${msg.blockedPrefix}: ${report.readiness.blockers.join("; ") || "unknown blocker"}`
  };

  report.artifacts = writeProof(report);
  return report;
}

module.exports = { buildChampionReport };