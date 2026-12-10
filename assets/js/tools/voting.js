// Voting Lab (VA-V1 to VA-V7). Course conventions: Borda gives n points for first place; pairwise comparison is
// Copeland's method (1 point per head-to-head win, 1/2 per tie); majority means more than half. Ties are reported.
import { h, field, numInput, table, button, add } from '../lib/dom.js';
import { barChart } from '../lib/chart.js';
import { num, parseNum } from '../lib/format.js';
import * as V from '../math/voting.js';

const CRIT = [['majority', 'Majority criterion'], ['h2h', 'Head-to-head (Condorcet) criterion'], ['iia', 'Irrelevant alternatives criterion'], ['mono', 'Monotonicity criterion (needs a re-vote)']];

function parseBallots(rows) {
  const ballots = rows.map(r => ({ rank: String(r.rank).toUpperCase().replace(/[^A-Z]/g, '').split(''), count: Math.round(Number(r.count)) })).filter(b => b.rank.length);
  if (!ballots.length) throw new Error('Enter at least one ballot column.');
  const cands = [...ballots[0].rank].sort();
  for (const b of ballots) {
    if (!(b.count > 0)) throw new Error('Each ballot column needs a number of voters greater than 0.');
    if (b.rank.length !== cands.length || [...b.rank].sort().join('') !== cands.join('') || new Set(b.rank).size !== b.rank.length) throw new Error('Every ballot must rank the same candidates, each exactly once (for example ACDB).');
  }
  if (cands.length < 2 || cands.length > 6) throw new Error('Use 2 to 6 candidates.');
  return { ballots, cands };
}
const nm = (st, c) => (st.names && st.names[c] ? `${c} (${st.names[c]})` : c);

export const spec = {
  name: 'Voting Lab',
  blurb: 'Enter a preference schedule and compare plurality, Borda count, plurality with elimination, and pairwise comparison. Check fairness criteria.',
  presetTools: ['Voting Lab'],
  defaultState: () => ({ rows: [{ rank: 'ABC', count: 4 }, { rank: 'BCA', count: 3 }, { rank: 'CBA', count: 2 }], names: {}, revote: '' }),
  fromPreset(p) { return { rows: p.inputs.ballots.map(b => ({ ...b })), names: p.inputs.names || {}, revote: '' }; },
  renderInputs(el, st, set, rebuild) {
    add(el, h('p', { class: 'hint' }, 'Each column of the schedule: the ranking (first choice first, for example ACDB) and the number of voters.'));
    st.rows.forEach((r, k) => {
      const rk = h('input', { type: 'text', value: r.rank, 'aria-label': `Column ${k + 1} ranking` }), ct = numInput(r.count, { min: 1, step: 1 });
      ct.setAttribute('aria-label', `Column ${k + 1} number of voters`);
      rk.addEventListener('input', () => { st.rows[k].rank = rk.value; set({}); });
      ct.addEventListener('input', () => { st.rows[k].count = parseNum(ct.value); set({}); });
      add(el, h('div', { class: 'btn-row' }, h('span', null, `Column ${k + 1}`), rk, ct));
    });
    add(el, h('div', { class: 'btn-row' }, button('Add column', () => { st.rows.push({ rank: st.rows[0] ? st.rows[0].rank : 'AB', count: 1 }); rebuild(); }, { class: 'btn small secondary' }), st.rows.length > 1 ? button('Remove last column', () => { st.rows.pop(); rebuild(); }, { class: 'btn small secondary' }) : null));
    const rv = h('textarea', { rows: 3 }, st.revote);
    rv.addEventListener('input', () => set({ revote: rv.value }));
    add(el, field('Re-vote for monotonicity (optional)', rv, 'One column per line, "ranking count", for example "CDAB 9". Only move the winner higher.'));
  },
  compute(st) {
    const { ballots, cands } = parseBallots(st.rows);
    const V0 = V.total(ballots);
    const res = { cands, ballots, total: V0, majorityNeed: Math.floor(V0 / 2) + 1, plurality: V.plurality(ballots, cands), borda: V.borda(ballots, cands), pwe: V.pluralityWithElimination(ballots, cands), pairwise: V.pairwise(ballots, cands) };
    res.criteria = {};
    for (const m of Object.keys(V.METHODS)) {
      res.criteria[m] = { majority: V.checkMajority(ballots, cands, m), h2h: V.checkHeadToHead(ballots, cands, m), iia: V.checkIIA(ballots, cands, m) };
    }
    if (st.revote.trim()) {
      const rv = st.revote.trim().split('\n').map(l => l.trim().split(/\s+/)).map(([r, c]) => ({ rank: r, count: c }));
      try {
        const nb = parseBallots(rv);
        for (const m of Object.keys(V.METHODS)) res.criteria[m].mono = V.checkMonotonicity(ballots, nb.ballots, cands, m);
      } catch (e) { res.revoteError = e.message; }
    }
    return res;
  },
  summary(x, st) {
    const w = k => (x[k].winners.length === 1 ? nm(st, x[k].winners[0]) : x[k].winners.length ? 'tie: ' + x[k].winners.join(', ') : 'no winner (tie for fewest; choose a tie-breaking rule)');
    const viol = [];
    for (const [k, [name]] of Object.entries(V.METHODS)) for (const [c, cname] of CRIT) if (x.criteria[k][c] && x.criteria[k][c].violated) viol.push(`${name.replace(/ \(.*\)$/, '')} violates the ${cname.replace(/ \(.*\)$/, '').replace('criterion', '').trim().toLowerCase().replace('condorcet', 'Condorcet')} criterion`);
    return `${x.total} voters; a majority needs ${x.majorityNeed}. Plurality: ${w('plurality')}. Borda count: ${w('borda')}. Plurality with elimination: ${w('pwe')}. Pairwise comparison: ${w('pairwise')}.` +
      (viol.length ? ` In this election: ${viol.join('; ')}.` : ' No fairness-criterion violations were found in this election.');
  },
  visual(x, st) {
    return h('div', null, barChart({ labels: x.cands.map(c => nm(st, c)), series: [{ name: 'First-place votes', values: x.cands.map(c => x.plurality.counts[c]) }], title: 'First-place votes', desc: 'First-place votes for each candidate', fmtY: v => num(v, 0) }),
      this.criteriaTable(x, st));
  },
  criteriaTable(x, st) {
    const mark = r => (!r ? 'not checked' : r.violated === null ? 'does not apply here' : r.violated ? 'VIOLATED here' : 'not violated here');
    return h('div', null, table('Winners by method', ['Method', 'Winner'], Object.entries(V.METHODS).map(([k, [name]]) => [name, x[k].winners.map(c => nm(st, c)).join(', ') || 'tie for fewest: choose a rule'])),
      table('Fairness criteria in this election', ['Method', ...CRIT.map(c => c[1])], Object.entries(V.METHODS).map(([k, [name]]) => [name, mark(x.criteria[k].majority), mark(x.criteria[k].h2h), mark(x.criteria[k].iia), mark(x.criteria[k].mono)])),
      h('p', { class: 'hint' }, 'One election can show that a method violates a criterion. Satisfying a criterion means never violating it, which one example cannot show.'),
      x.revoteError ? h('p', { class: 'notice warn' }, 'Re-vote: ' + x.revoteError) : null);
  },
  table(x, st) {
    const head = ['Number of voters', ...x.ballots.map(b => String(b.count))];
    const rows = x.cands.map((_, i) => [`${i + 1}${['st', 'nd', 'rd'][i] || 'th'} choice`, ...x.ballots.map(b => b.rank[i])]);
    return h('div', null, table('Preference schedule', head, rows, { rowHeaders: true }),
      table('Borda points', ['Candidate', 'Points'], x.cands.map(c => [nm(st, c), x.borda.points[c]])),
      table('Head-to-head matchups', ['Matchup', 'Votes', 'Winner'], x.pairwise.matches.map(m => [`${m.x} vs ${m.y}`, `${m.a}–${m.b}`, m.winner || 'tie'])),
      this.criteriaTable(x, st));
  },
  explain(x, st) {
    const out = [`Majority: more than half of ${x.total} votes, so ${x.majorityNeed} or more.`,
      `Plurality: first-place votes ${x.cands.map(c => `${c} ${x.plurality.counts[c]}`).join(', ')}. ${x.plurality.majority ? 'The winner has a majority.' : 'No one has a majority.'}`,
      `Borda count (${x.cands.length} points for first place down to 1 for last): ${x.cands.map(c => `${c} ${x.borda.points[c]}`).join(', ')}.`];
    x.pwe.rounds.forEach((r, i) => out.push(`Plurality with elimination, round ${i + 1}: ${Object.entries(r.counts).map(([c, k]) => `${c} ${k}`).join(', ')}. ${r.eliminated ? `No majority; eliminate ${r.eliminated} and move its ballots to their next choice still in the race.` : r.tiedForFewest ? `Tie for fewest (${r.tiedForFewest.join(', ')}): choose a tie-breaking rule.` : 'A candidate has a majority.'}`));
    out.push(`Pairwise comparison: ${x.pairwise.matches.map(m => `${m.x} vs ${m.y} ${m.a}–${m.b}`).join('; ')}. Points: ${x.cands.map(c => `${c} ${x.pairwise.points[c]}`).join(', ')}.` + (x.pairwise.condorcet ? ` ${x.pairwise.condorcet} wins every matchup (head-to-head winner).` : ''));
    return out;
  },
};
