// Runs every test suite. Usage: node tests/run.mjs
import { results } from './harness.mjs';

const suites = ['./data.test.mjs', './boundary.test.mjs', './math.test.mjs', './release.test.mjs'];
for (const s of suites) {
  try {
    const m = await import(s);
    await m.run();
    if (m.runPathways) await m.runPathways();
  } catch (e) {
    if (e.code === 'ERR_MODULE_NOT_FOUND' && e.message.includes(s.slice(2))) continue;
    results.fail++;
    results.failures.push(`${s}: crashed — ${e.message}`);
  }
}
console.log(`Passed: ${results.pass}  Failed: ${results.fail}`);
for (const f of results.failures) console.log('  FAIL ' + f);
process.exit(results.fail ? 1 : 0);
