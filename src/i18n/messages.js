const DICT = {
  "en-US": {
    usageTitle: "XLayer Intent Guardian",
    usage: 'Usage:\n  node src/index.js run --intent "swap 120 usdc to okb in 3 batches" --chain xlayer [--mock] [--strict true|false] [--lang zh-CN]',
    unknownCommand: (cmd) => `Unknown command: ${cmd}`,
    missingIntent: "Missing --intent",
    summaryTitle: "Execution Readiness Summary",
    ready: "Ready to execute",
    blocked: "Execution blocked",
    recommendation: "Recommendation",
    proceedAdvice: "Proceed with guarded execution and monitor route quality in real time.",
    blockedPrefix: "Resolve blockers first"
  },
  "zh-CN": {
    usageTitle: "XLayer 意图守护者",
    usage: '用法:\n  node src/index.js run --intent "swap 120 usdc to okb in 3 batches" --chain xlayer [--mock] [--strict true|false] [--lang zh-CN]',
    unknownCommand: (cmd) => `未知命令: ${cmd}`,
    missingIntent: "缺少 --intent 参数",
    summaryTitle: "执行就绪摘要",
    ready: "可执行",
    blocked: "已阻断执行",
    recommendation: "建议",
    proceedAdvice: "可在保护策略下执行，并持续监控路由质量。",
    blockedPrefix: "请先解决阻断项"
  },
  "es-ES": {
    usageTitle: "XLayer Intent Guardian",
    usage: 'Uso:\n  node src/index.js run --intent "swap 120 usdc to okb in 3 batches" --chain xlayer [--mock] [--strict true|false] [--lang es-ES]',
    unknownCommand: (cmd) => `Comando desconocido: ${cmd}`,
    missingIntent: "Falta el parámetro --intent",
    summaryTitle: "Resumen de ejecución",
    ready: "Listo para ejecutar",
    blocked: "Ejecución bloqueada",
    recommendation: "Recomendación",
    proceedAdvice: "Continúa con ejecución protegida y monitorea la calidad de ruta en tiempo real.",
    blockedPrefix: "Primero resuelve los bloqueadores"
  }
};

function normalizeLang(lang) {
  if (!lang) return "en-US";
  const low = String(lang).toLowerCase();
  if (low.startsWith("zh")) return "zh-CN";
  if (low.startsWith("es")) return "es-ES";
  return "en-US";
}

function t(lang) {
  const key = normalizeLang(lang || process.env.LANG);
  return DICT[key] || DICT["en-US"];
}

module.exports = { t, normalizeLang };