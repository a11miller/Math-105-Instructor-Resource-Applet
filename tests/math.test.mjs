// Math engine tests: every value is compared with expected values produced independently by the
// Gate 3 Python reference scripts (tests/expected.json), including worked examples from the course notes.
import { readFileSync } from 'node:fs';
import { suite, ok, eq, near } from './harness.mjs';
import * as G from '../assets/js/math/growth.js';
import * as Fin from '../assets/js/math/finance.js';
import * as S from '../assets/js/math/stats.js';
import * as P from '../assets/js/math/prob.js';
import * as V from '../assets/js/math/voting.js';
import * as A from '../assets/js/math/apportion.js';
import * as FD from '../assets/js/math/fairdiv.js';
import { F, Frac } from '../assets/js/math/frac.js';

const E = JSON.parse(readFileSync(new URL('./expected.json', import.meta.url), 'utf8'));
const cent = 0.005;

export function run() {
  suite('frac');
  eq(F(6, 8).toString(), '3/4', 'reduces');
  eq(Frac.of(0.065).toString(), '13/200', 'exact decimal input');
  eq(F(-7, 2).floor(), -4n, 'floor of negative');

  suite('growth');
  for (const [P0, r, t, v] of E.growth.expo) near(G.expo(P0, r, t), v, 1e-6, `expo t=${t}`);
  for (const [P0, d, t, v] of E.growth.linear) near(G.linear(P0, d, t), v, 1e-9, `linear t=${t}`);
  near(G.crossing(20000, 800, 20000, 0.03), E.growth.crossing, 1e-6, 'crossing time');
  eq(G.firstWholeExpoAbove(20000, 800, 20000, 0.03), E.growth.firstWhole, 'first whole year');
  near(G.expo(24000, -0.15, 3), E.growth.decay, 1e-6, 'decay');
  near(G.solveExpo.r(36122.22, 20000, 20), E.growth.solveR, 1e-12, 'solve r');
  near(G.solveExpo.t(2, 1, 0.03), E.growth.solveT, 1e-12, 'doubling time');
  const tb = G.expoTable(20000, 0.03, 3);
  near(tb[3].P, 20000 * 1.03 ** 3, 1e-6, 'recursive table matches explicit');

  suite('finance');
  for (const [P0, r, n, t, v] of E.finance.compound) near(Fin.compound(P0, r, n, t), v, 1e-6, `compound ${P0} ${r}`);
  for (const [d, r, n, t, v] of E.finance.annuity) near(Fin.annuityFV(d, r, n, t), v, 1e-6, `annuity ${d} ${r} ${t}`);
  for (const [g, r, n, t, v] of E.finance.deposit) near(Fin.annuityDepositFor(g, r, n, t), v, 1e-9, 'deposit for goal');
  for (const [P0, r, n, t, v] of E.finance.pmt) near(Fin.loanPMT(P0, r, n, t), v, 1e-9, `PMT ${P0} ${r} ${t}`);
  for (const [pm, r, n, t, v] of E.finance.principal) near(Fin.loanPrincipal(pm, r, n, t), v, 1e-9, `principal ${pm}`);
  for (const [P0, r, n, t, tot, int] of E.finance.totals) {
    const x = Fin.loanTotals(P0, r, n, t);
    near(x.total, tot, cent, `total paid ${P0} ${r}`);
    near(x.interest, int, cent, `interest ${P0} ${r}`);
  }
  near(Fin.studentLoanSemesters(3000, 0.065, 8).at(-1).total, E.finance.studentTotal, cent, 'student-loan tally');
  const am = Fin.amortization(24000, 0.064, 12, 5);
  eq(am.length, 60, 'amortization has 60 rows');
  near(am.at(-1).balance, 0, cent, 'amortization ends at zero');
  const ee = Fin.entryErrors(5000, 4.2, 12, 6);
  for (const k of ['correct', 'rNotDivided', 'tNotNt', 'missingParens', 'roundedEarly']) near(ee[k], E.finance.entry[k], 1e-6, `entry error ${k}`);
  near(Fin.annuityFV(100, 0, 12, 10), 12000, 1e-9, 'annuity at r = 0');
  near(Fin.loanPMT(12000, 0, 12, 10), 100, 1e-9, 'loan at r = 0');

  suite('stats');
  let tableMismatch = 0;
  for (const [z, a] of E.stats.table) if (S.tableArea(z).area !== a) tableMismatch++;
  eq(tableMismatch, 0, 'standard normal table: all 699 entries from −3.49 to 3.49 match');
  for (const key of ['odd', 'even']) {
    const x = E.stats[key];
    const d = S.describe(x.data);
    near(d.mean, x.mean, 1e-12, `${key} mean`);
    near(d.median, x.median, 1e-12, `${key} median`);
    near(d.q1, x.q1, 1e-12, `${key} Q1 (PreTeXt method)`);
    near(d.q3, x.q3, 1e-12, `${key} Q3 (PreTeXt method)`);
    near(d.sampleSD, x.sampleSD, 1e-12, `${key} sample SD`);
    near(d.popSD, x.popSD, 1e-12, `${key} population SD`);
    eq(JSON.stringify(d.modes), JSON.stringify(x.modes), `${key} modes`);
    near(d.range, x.range, 0, `${key} range`);
    near(d.midrange, x.midrange, 1e-12, `${key} midrange`);
  }
  for (const [a, b, mu, s, v] of E.stats.between) near(S.areaBetween(a, b, mu, s, true), v, 1e-9, `area between ${a} and ${b}`);
  eq(S.zForArea(0.9), E.stats.z90, 'table z for the 90th percentile');
  const ft = S.frequencyTable([1, 2, 2, 3, 5, 9, 10], 0, 5);
  eq(ft.map(r => r.f).join(','), '4,2,1', 'frequency classes include lower limit, exclude upper');

  suite('probability');
  for (const [n, r, v] of E.prob.nCr) eq(P.nCr(n, r), BigInt(v), `C(${n},${r})`);
  for (const [n, r, v] of E.prob.nPr) eq(P.nPr(n, r), BigInt(v), `P(${n},${r})`);
  eq(P.allFromGroup(150, 400, 2).toString(), E.prob.bothLate.join('/'), 'both late without replacement');
  const ct = P.contingency(E.prob.table.rows.map((c, i) => ({ label: 'r' + i, cells: c })), ['Late', 'Not late']);
  eq(ct.pColGivenRow(0, 1).toString(), E.prob.lateGivenTransit.join('/'), 'P(late | transit)');
  eq(ct.pRowGivenCol(1, 0).toString(), E.prob.transitGivenLate.join('/'), 'P(transit | late)');
  eq(ct.pColGivenRow(0, 0).toString(), E.prob.lateGivenDrive.join('/'), 'P(late | drive)');
  eq(ct.pOr(1, 0).toString(), E.prob.orTL.join('/'), 'P(transit or late)');
  ok(ct.independent(0, 0), 'driving and lateness independent');
  ok(!ct.independent(1, 0), 'transit and lateness dependent');
  eq(P.deck().length, 52, 'deck has 52 cards');
  eq(P.dice(2).length, 36, 'two dice: 36 outcomes');
  near(P.expectedValue([{ value: 5, prob: F(1, 6) }, { value: -1, prob: F(5, 6) }]).ev, 0, 1e-12, 'fair game EV 0');

  suite('voting');
  const C = ['A', 'B', 'C', 'D'];
  const B = E.voting.ballots.map(([r, k]) => ({ rank: [...r], count: k }));
  const pl = V.plurality(B, C);
  eq(JSON.stringify(pl.counts), JSON.stringify(E.voting.plurality), 'plurality counts');
  ok(!pl.majority, 'no majority');
  eq(JSON.stringify(V.borda(B, C).points), JSON.stringify(E.voting.borda), 'Borda points');
  const pw = V.pluralityWithElimination(B, C);
  eq(JSON.stringify(pw.rounds.map(r => r.counts)), JSON.stringify(E.voting.pweRounds), 'elimination rounds');
  eq(pw.winners[0], E.voting.pweWinner, 'elimination winner');
  const pc = V.pairwise(B, C);
  eq(JSON.stringify(pc.points), JSON.stringify(E.voting.pairwise), 'pairwise points');
  eq(pc.condorcet, E.voting.condorcet, 'head-to-head winner');
  const w = V.allWinners(B, C);
  eq([w.plurality, w.borda, w.pwe, w.pairwise].map(x => x[0]).join(''), 'BDCA', 'four methods, four winners');
  eq(V.checkHeadToHead(B, C, 'plurality').violated, true, 'plurality violates head-to-head here');
  const XB = E.voting.exit.ballots.map(([r, k]) => ({ rank: [...r], count: k }));
  eq(V.pluralityWithElimination(XB, ['X', 'Y', 'Z']).winners[0], E.voting.exit.pwe, 'exit elimination winner');
  eq(V.pairwise(XB, ['X', 'Y', 'Z']).winners[0], E.voting.exit.pairwiseWinner, 'exit pairwise winner');
  // tie reporting
  const tieB = [{ rank: ['A', 'B', 'C'], count: 3 }, { rank: ['B', 'C', 'A'], count: 2 }, { rank: ['C', 'A', 'B'], count: 2 }];
  eq(V.pluralityWithElimination(tieB, ['A', 'B', 'C']).tie, 'fewest', 'tie for fewest is reported');

  suite('apportionment');
  const X = E.apportion;
  eq(A.hamilton(X.pops, X.seats).alloc.join(','), X.hamilton.join(','), 'Hamilton');
  for (const [m, key] of [['jefferson', 'jefferson'], ['webster', 'webster'], ['hh', 'hh'], ['adams', 'adams']]) {
    const res = A.divisorMethod(m, X.pops, X.seats);
    eq(res.alloc.join(','), X[key].join(','), `${m} allocation`);
    const d = res.interval.suggest;
    eq(A.roundWithDivisor(m, X.pops, d).join(','), X[key].join(','), `${m} suggested divisor reproduces the allocation`);
  }
  eq(X.jefferson.join(','), X.jeffersonCheck.join(','), 'reference Jefferson agrees with divisor search');
  eq(X.hh.join(','), X.hhCheck.join(','), 'reference Huntington-Hill agrees with divisor search');
  eq(A.quotaRule(X.pops, X.seats, X.jefferson)[0], false, 'Jefferson breaks the quota rule for the largest course');
  ok(A.quotaRule(X.pops, X.seats, X.hamilton).every(Boolean), 'Hamilton satisfies the quota rule');
  eq(A.hamilton([125, 205, 70], 12).alloc.join(','), X.dorm.join(','), 'dorm check');
  eq(A.hamilton([1230, 2470, 1300], 10).alloc.join(','), X.exit.join(','), 'exit ticket');
  eq(A.quotas(X.pops, X.seats).sd.toString(), '33', 'standard divisor 33');

  suite('fair division');
  const fdv = E.fairdiv;
  const seg = fdv.segments;
  const c1 = FD.cutForValue(seg, fdv.values.Dana, 0, 6), c2 = FD.cutForValue(seg, fdv.values.Dana, c1, 6);
  eq([c1.toString(), c2.toString()].join(','), fdv.cuts.join(','), 'divider cuts');
  const ld = FD.loneDivider3(seg, { Dana: fdv.values.Dana, Eli: fdv.values.Eli, Gia: fdv.values.Gia }, 'Dana', ['Eli', 'Gia'], { piece: 0, divider: 1 });
  ok(ld.conflict, 'scenario B is a conflict');
  eq(ld.second.cut.toString(), fdv.gcut, 'Gia cut in the combined pieces');
  eq(FD.piecesValue(seg, fdv.values.Eli, ld.assignment.Eli).toString(), fdv.eliX, 'Eli value of his part');
  const ldA = FD.loneDivider3(seg, { Dana: fdv.values.Dana, Eli: fdv.values.Eli, Fay: fdv.values.Fay }, 'Dana', ['Eli', 'Fay']);
  ok(!ldA.conflict, 'scenario A has no conflict');
  const dc = FD.dividerChooser(seg, { Fay: fdv.values.Fay, Eli: fdv.values.Eli }, 'Fay', 'Eli');
  eq(dc.cut.toString(), fdv.fayCut, 'Divider-Chooser cut');
  eq(dc.chooserValues[0].toString(), fdv.eliLeft, 'Eli values the left part');
  for (const p of ['Dana', 'Eli', 'Gia']) ok(FD.piecesValue(seg, fdv.values[p], ld.assignment[p]).ge(FD.totalValue(fdv.values[p]).div(3)), `${p} gets at least a fair share`);
  const sb = fdv.sealed;
  const r = FD.sealedBids(sb.bids, sb.players, sb.items);
  for (const p of sb.players) {
    eq(r.fs[p].toString(), sb.fs[p], `${p} fair share`);
    eq(r.finalCash[p].toString(), sb.finalCash[p], `${p} final cash`);
  }
  eq(r.surplus.toString(), sb.surplus, 'surplus');
  const b93 = JSON.parse(JSON.stringify(sb.bids)); b93.Ben.Boat = 9300;
  eq(FD.trueOutcome(FD.sealedBids(b93, sb.players, sb.items), sb.bids, 'Ben', sb.items).toString(), '3500', 'Ben overbids and loses');
  const aw = FD.adjustedWinner(fdv.adjusted.points, fdv.adjusted.items, ['P1', 'P2']);
  eq(aw.final.P1.toString(), fdv.adjusted.result[0], 'Adjusted Winner P1 total');
  eq(aw.final.P2.toString(), fdv.adjusted.result[1], 'Adjusted Winner P2 total');
  eq(aw.shareA.House.toString(), fdv.adjusted.result[2].House, 'Adjusted Winner split item');
  ok(FD.adjustedWinner({ P1: { a: 50, b: 50 }, P2: { a: 50, b: 50 } }, ['a', 'b'], ['P1', 'P2']).needsTieRule, 'ties are reported');
  const lds = FD.lastDiminisher(seg, fdv.values, ['Dana', 'Eli', 'Fay', 'Gia']);
  const all = [...lds.rounds.map(x => [x.gets, [[x.from, x.to]]]), ...Object.entries(lds.final.result)];
  for (const [p, pieces] of all) ok(FD.piecesValue(seg, fdv.values[p], pieces).ge(FD.totalValue(fdv.values[p]).div(4)), `Last Diminisher: ${p} gets a fair share`);
  const mk = FD.movingKnife(seg, fdv.values, ['Dana', 'Eli', 'Fay', 'Gia']);
  for (const st of mk) ok(FD.pieceValue(seg, fdv.values[st.gets], st.from, st.to).ge(FD.totalValue(fdv.values[st.gets]).div(4)), `Moving knife: ${st.gets} gets a fair share`);
}

// Pathway capacity: reproduces the approved table in SEMESTER_PATHWAYS.md, section 2.
import * as PW from '../assets/js/math/pathway.js';
export function runPathways() {
  suite('pathways');
  const units = JSON.parse(readFileSync(new URL('../data/units.json', import.meta.url), 'utf8')).units;
  const pw = JSON.parse(readFileSync(new URL('../data/pathways.json', import.meta.url), 'utf8'));
  const unitData = new Map(units.map(u => [u.code, u]));
  const sw = [...pw.switchable.optional, ...pw.switchable.encouraged];
  const table = [
    ['GF,ST,PR', 22, 33, 'Fits', 'Fits'], ['GF,ST,VA', 24, 36, 'Fits', 'Tight'], ['GF,ST,FD', 21, 32, 'Fits', 'Fits'], ['GF,PR,VA', 24, 36, 'Fits', 'Tight'], ['GF,PR,FD', 21, 32, 'Fits', 'Fits'],
    ['GF,ST,PR,VA', 30, 45, 'Tight', 'Tight', 24], ['GF,ST,PR,FD', 27, 41, 'Tight', 'Tight', 22], ['GF,ST,VA,FD', 29, 44, 'Tight', 'Tight', 23], ['GF,PR,VA,FD', 29, 44, 'Tight', 'Tight', 23]];
  for (const [u, lessons, std, s50, s75, compact] of table) {
    const us = u.split(',');
    const c50 = PW.capacity({ length: 50, units: us, unitData, lessonsOff: new Set(), pairs: pw.compactPairs, meetings: pw.defaults.meetings50, switchable: sw });
    const c75 = PW.capacity({ length: 75, units: us, unitData, lessonsOff: new Set(), pairs: pw.compactPairs, meetings: pw.defaults.meetings75, switchable: sw });
    eq(c50.lessonCount, lessons, `${u} core lessons`);
    eq(c50.standard, std, `${u} 50-minute standard need`);
    eq(c50.state, s50, `${u} 50-minute state`);
    eq(c75.state, s75, `${u} 75-minute state`);
    if (compact) eq(c75.compactNeed, compact, `${u} 75-minute compact need`);
  }
  const five = PW.capacity({ length: 75, units: ['GF', 'ST', 'PR', 'VA', 'FD'], unitData, lessonsOff: new Set(), pairs: pw.compactPairs, meetings: 28, switchable: sw });
  eq(five.compactNeed, 28, 'five units need 28 compact meetings');
  eq(five.state, 'Over', 'five units do not fit');
  const dates = PW.meetingDates('2027-01-18', '2027-01-31', [1, 3, 5], ['2027-01-18']);
  eq(dates.join(','), '2027-01-20,2027-01-22,2027-01-25,2027-01-27,2027-01-29', 'meeting dates skip holidays');
  const seq = PW.buildSequence({ length: 50, units: ['GF', 'ST', 'PR'], unitData, lessonsOff: new Set(), compact: false, pairs: pw.compactPairs, midtermAfter: 1, practiceMode: 'standard' });
  eq(seq.length, 1 + 33 + 2 + 1, 'three-unit 50-minute sequence length (intro + 33 + midterm review and exam + final review)');
  const seq75 = PW.buildSequence({ length: 75, units: ['GF', 'ST', 'PR', 'VA'], unitData, lessonsOff: new Set(['GF-10', 'VA-08']), compact: true, pairs: pw.compactPairs, midtermAfter: 2 });
  eq(seq75.filter(x => x.kind === 'lesson').length, 24, 'compact four-unit 75-minute plan has 24 lesson meetings');
  ok(PW.toICS([{ date: '2027-01-20', label: 'GF-01' }], 'MATH 105').includes('DTSTART;VALUE=DATE:20270120'), 'ICS export');
}
