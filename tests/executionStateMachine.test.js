const test = require("node:test");
const assert = require("node:assert/strict");

const { STATES, buildExecutionStateMachine } = require("../src/core/executionStateMachine");

test("state machine reaches READY_TO_EXECUTE when checks pass", () => {
  const out = buildExecutionStateMachine({
    risk: { safe: true, score: 88 },
    policy: { pass: true, violations: [] },
    route: { attempts: [{ attempt: 1 }], usedFallback: false, routeQuality: { score: 82 } },
    executionChunks: [{ step: 1 }, { step: 2 }]
  });

  assert.equal(out.canExecute, true);
  assert.equal(out.state, STATES.READY_TO_EXECUTE);
  assert.equal(out.transitions.at(-1).to, STATES.READY_TO_EXECUTE);
});

test("state machine blocks when fallback route is selected", () => {
  const out = buildExecutionStateMachine({
    risk: { safe: true, score: 88 },
    policy: { pass: true, violations: [] },
    route: { attempts: [{ attempt: 1 }], usedFallback: true, fallbackReason: "No reliable quote", routeQuality: { score: 30 } },
    executionChunks: [{ step: 1 }]
  });

  assert.equal(out.canExecute, false);
  assert.equal(out.state, STATES.BLOCKED);
  assert.match(out.transitions.at(-1).reason, /Fallback route selected/i);
});
