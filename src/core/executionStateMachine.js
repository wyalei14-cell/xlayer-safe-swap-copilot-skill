const STATES = {
  INIT: "INIT",
  RISK_CHECKED: "RISK_CHECKED",
  POLICY_EVALUATED: "POLICY_EVALUATED",
  ROUTE_DISCOVERED: "ROUTE_DISCOVERED",
  ROUTE_CONFIRMED: "ROUTE_CONFIRMED",
  EXECUTION_PLANNED: "EXECUTION_PLANNED",
  READY_TO_EXECUTE: "READY_TO_EXECUTE",
  BLOCKED: "BLOCKED"
};

function transition(log, from, to, reason) {
  log.push({ from, to, reason, at: new Date().toISOString() });
  return to;
}

function buildExecutionStateMachine({ risk, policy, route, executionChunks }) {
  let state = STATES.INIT;
  const transitions = [];

  state = transition(transitions, state, STATES.RISK_CHECKED, `Risk score ${risk.score}`);
  state = transition(transitions, state, STATES.POLICY_EVALUATED, policy.pass ? "Policy passed" : "Policy violations");

  if (!risk.safe || !policy.pass) {
    state = transition(transitions, state, STATES.BLOCKED, !risk.safe ? "Risk threshold not met" : "Policy violations present");
    return { state, transitions, canExecute: false };
  }

  state = transition(transitions, state, STATES.ROUTE_DISCOVERED, `Quote attempts ${route.attempts?.length || 0}`);

  if (route.usedFallback) {
    state = transition(transitions, state, STATES.BLOCKED, `Fallback route selected: ${route.fallbackReason || "no acceptable quote"}`);
    return { state, transitions, canExecute: false };
  }

  state = transition(transitions, state, STATES.ROUTE_CONFIRMED, `Route quality ${route.routeQuality?.score || "n/a"}`);
  state = transition(transitions, state, STATES.EXECUTION_PLANNED, `${executionChunks?.length || 0} execution chunks`);
  state = transition(transitions, state, STATES.READY_TO_EXECUTE, "All pre-trade checks passed");

  return { state, transitions, canExecute: true };
}

module.exports = { STATES, buildExecutionStateMachine };
