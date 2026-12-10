// Tiny test harness (no dependencies). Run all suites with: node tests/run.mjs
export const results = { pass: 0, fail: 0, failures: [] };
let current = '';
export function suite(name) { current = name; }
export function ok(cond, msg) {
  if (cond) results.pass++;
  else { results.fail++; results.failures.push(`${current}: ${msg}`); }
}
const show = x => (typeof x === 'bigint' ? x.toString() + 'n' : JSON.stringify(x));
export function eq(a, b, msg) {
  ok(a === b, `${msg} — expected ${show(b)}, got ${show(a)}`);
}
export function near(a, b, tol, msg) {
  ok(Number.isFinite(a) && Math.abs(a - b) <= tol, `${msg} — expected ${b} ± ${tol}, got ${a}`);
}
