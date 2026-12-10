// Release-step tests: the features added for the full lesson set, compared with values computed
// independently by the Python reference scripts (tests/expected.json, section "release").
import { readFileSync } from 'node:fs';
import { suite, ok, eq, near } from './harness.mjs';
import * as G from '../assets/js/math/growth.js';
import * as Fin from '../assets/js/math/finance.js';
import * as P from '../assets/js/math/prob.js';
import * as V from '../assets/js/math/voting.js';
import * as A from '../assets/js/math/apportion.js';
import { spec as probTool } from '../assets/js/tools/prob.js';
import { spec as fairTool } from '../assets/js/tools/fairdiv.js';
import { spec as gridTool, analyze } from '../assets/js/tools/districts.js';

const X = JSON.parse(readFileSync(new URL('./expected.json', import.meta.url))).release;
const frac = s => { const [a, b] = String(s).split('/').map(Number); return b ? a / b : a; };

export function run() {
  suite('simulation');
  const r = P.mulberry32(105);
  X.mulberry105.forEach((v, i) => near(r(), v, 1e-15, `mulberry32(105) value ${i + 1}`));
  [10, 100, 1000].forEach((n, i) => {
    const res = probTool.compute({ ...probTool.defaultState(), module: 'sim', space: 'dice2', rule: 'sum', k: 7, complement: false, trials: n, seed: 105 });
    eq(res.hits, X.simSum7[i], `two dice, sum 7: ${n} trials`);
  });
  eq(probTool.compute({ ...probTool.defaultState(), module: 'sim', space: 'coins1', rule: 'heads', k: 1, trials: 10, seed: 105 }).hits, X.simCoin10, 'coin: 10 flips');
  const same = probTool.compute({ ...probTool.defaultState(), module: 'sim', space: 'dice2', rule: 'sum', k: 7, trials: 1000, seed: 105 });
  eq(same.hits, X.simSum7[2], 'same seed repeats the same trials');
  const draws = probTool.compute({ ...probTool.defaultState(), module: 'draws', total: 14, group: 8, picks: 5, exact: 3 });
  eq(draws.p.toString(), '60/143', 'committee: exactly 3 of 5 from 8 of 14');

  suite('growth solving');
  near(G.solveLinear.t(1000, 240, 35), X.growth.linT, 1e-9, 'linear: solve for t');
  near(G.solveLinear.d(9600, 8400, 6), X.growth.linD, 1e-9, 'linear: solve for d');
  near(G.solveLinear.P0(410, 25, 12), X.growth.linP0, 1e-9, 'linear: solve for P_0');
  near(G.solveExpo.t(50000, 5000, 0.12), X.growth.expT, 1e-9, 'exponential: solve for t (logs)');
  near(G.solveExpo.r(12400, 9800, 6), X.growth.expR, 1e-12, 'exponential: solve for r (roots)');
  near(G.solveExpo.P0(30000, 0.025, 8), X.growth.expP0, 1e-6, 'exponential: solve for P_0');
  near(G.solveExpo.t(10000, 24000, -0.15), X.growth.decayT, 1e-9, 'decay: solve for t');

  suite('finance solving and credit cards');
  near(Fin.solveCompound.P0(10000, 0.042, 12, 6), X.finance.cP0, 1e-6, 'compound: solve for P_0');
  near(Fin.solveCompound.t(7500, 5000, 0.036, 12), X.finance.cT, 1e-9, 'compound: solve for t');
  near(Fin.solveCompound.r(9500, 8000, 4, 4), X.finance.cR, 1e-12, 'compound: solve for r');
  near(Fin.solveSimple.P0(5000, 0.035, 4), X.finance.sP0, 1e-6, 'simple: solve for P_0');
  near(Fin.solveSimple.r(1344, 1200, 3), X.finance.sR, 1e-12, 'simple: solve for r');
  near(Fin.solveSimple.t(5000, 4000, 0.05), X.finance.sT, 1e-12, 'simple: solve for t');
  const card = Fin.minimumPaymentPlan(3000, 0.22, 25, 0.02);
  eq(card.months, X.finance.cardMin[0], 'card: minimum-payment months');
  near(card.interestTotal, X.finance.cardMin[2], 0.005, 'card: minimum-payment interest');
  const fixed = Fin.minimumPaymentPlan(3000, 0.22, 0, 0, 150);
  eq(fixed.months, X.finance.cardFixed[0], 'card: fixed-payment months');
  near(fixed.interestTotal, X.finance.cardFixed[2], 0.005, 'card: fixed-payment interest');

  suite('apportionment: paradoxes and divisor methods');
  const H = (p, s) => A.hamilton(p, s).alloc;
  eq(JSON.stringify([H([1850, 1200, 500], 10), H([1850, 1200, 500], 11)]), JSON.stringify(X.hamilton.alabama), 'Alabama paradox example');
  eq(JSON.stringify([H([1930, 660, 890], 10), H([2200, 690, 1020], 10)]), JSON.stringify(X.hamilton.population), 'population paradox example');
  eq(JSON.stringify([H([1810, 300], 11), H([1810, 300, 880], 16)]), JSON.stringify(X.hamilton.newstates), 'New-States paradox example');
  for (const m of ['jefferson', 'adams', 'webster']) eq(JSON.stringify(A.apportion(m, [1820, 1520, 940, 780], 30).alloc), JSON.stringify(X.divisor.halls[m]), `halls: ${m}`);
  eq(JSON.stringify(A.apportion('webster', [2360, 1940, 360, 240], 20).alloc), JSON.stringify(X.divisor.council.webster), 'council: Webster');
  eq(JSON.stringify(A.apportion('hh', [2360, 1940, 360, 240], 20).alloc), JSON.stringify(X.divisor.council.hh), 'council: Huntington-Hill');

  suite('voting: fairness criteria');
  const crit = (sched, cands) => {
    const ballots = sched.map(([r, c]) => ({ rank: [...r], count: c }));
    const out = [];
    for (const m of ['plurality', 'borda', 'pwe', 'pairwise']) {
      if (V.checkMajority(ballots, cands, m).violated) out.push([m, 'majority']);
      if (V.checkHeadToHead(ballots, cands, m).violated) out.push([m, 'h2h']);
      if (V.checkIIA(ballots, cands, m).violated) out.push([m, 'iia']);
    }
    return JSON.stringify(out);
  };
  eq(crit([['ABC', 6], ['BCA', 2], ['CBA', 3]], ['A', 'B', 'C']), JSON.stringify(X.criteria.majorityBorda), 'majority example: violations');
  eq(crit([['ABCD', 18], ['BCDA', 12], ['CBDA', 10], ['DCBA', 4]], ['A', 'B', 'C', 'D']), JSON.stringify(X.criteria.mascot), 'mascot vote: violations');

  suite('district grid');
  const maps = { proportional: '12345'.repeat(5), cracked: '1111122222333334444455555', packed: '12333' + '12334' + '12444' + '12455' + '12555' };
  for (const [k, m] of Object.entries(maps)) {
    const a = analyze(5, 5, 'AAABB'.repeat(5), [...m].map(Number), 5);
    ok(a.valid, `${k} map follows the rules`);
    eq(`${a.seats.A}-${a.seats.B}`, `${X.districts[k].A}-${X.districts[k].B}`, `${k} map seats`);
  }
  const bad = analyze(5, 5, 'AAABB'.repeat(5), [...('11111' + '12222' + '33333' + '44444' + '55555')].map(Number), 5);
  ok(!bad.valid && bad.problems.some(p => p.includes('district 1 has 6')), 'rule check: unequal district reported');
  const split = analyze(5, 5, 'AAABB'.repeat(5), [...('11112' + '22221' + '33333' + '44444' + '55555')].map(Number), 5);
  ok(split.problems.some(p => p.includes('not connected')), 'rule check: disconnected district reported');
  ok(gridTool.summary(analyze(5, 5, 'AAABB'.repeat(5), [...maps.packed].map(Number), 5), gridTool.defaultState()).includes('Party A wins 2 of 5'), 'grid summary text');

  suite('fair division: Last Diminisher and Moving Knife');
  const ld = fairTool.compute({ ...fairTool.defaultState(), module: 'ld', values: { Ana: [6, 3, 3], Ben: [2, 2, 8], Cy: [4, 4, 4], Dee: [9, 0, 3] } });
  for (const [p, v] of Object.entries(X.fair.ld)) near(ld.shares[p].toNumber(), frac(v), 1e-12, `Last Diminisher: ${p}`);
  const kn = fairTool.compute({ ...fairTool.defaultState(), module: 'knife', values: { Dana: [4, 4, 10], Eli: [9, 3, 3], Fay: [3, 9, 6] } });
  for (const [p, v] of Object.entries(X.fair.knife)) near(kn.shares[p].toNumber(), frac(v), 1e-12, `Moving Knife: ${p}`);
}
