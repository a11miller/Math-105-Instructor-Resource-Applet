// Probability Workbench (PR-C1 to PR-C3, PR-P1 to PR-P8). Exact fractions throughout.
import { h, field, numInput, table, add, button } from '../lib/dom.js';
import { barChart, lineChart } from '../lib/chart.js';
import { num, parseNum } from '../lib/format.js';
import * as P from '../math/prob.js';
import { mulberry32 } from '../math/prob.js';
import { F } from '../math/frac.js';

const MODS = [['counting', 'Counting'], ['space', 'Sample spaces and events'], ['table', 'Contingency table and conditional probability'], ['draws', 'Choosing without replacement'], ['ev', 'Expected value (encouraged)'], ['sim', 'Simulation: empirical vs theoretical']];
const fmt3 = f => `${f.toString()} = ${num(f.toNumber(), 4)} = ${num(f.toNumber() * 100, 2)}%`;

export const spec = {
  name: 'Probability Workbench',
  blurb: 'Counting, sample spaces, contingency tables, conditional probability, independence, and expected value. Probabilities are shown as fractions, decimals, and percents.',
  presetTools: ['Probability Workbench'],
  defaultState: () => ({ module: 'table', n: 10, r: 3, stages: '3, 4, 2', space: 'dice2', rule: 'sum', k: 7, complement: false,
    cols: ['Late at least once', 'Not late'], rows: [{ label: 'Drive', cells: [90, 150] }, { label: 'Public transit', cells: [45, 55] }, { label: 'Walk or bike', cells: [15, 45] }], ri: 1, cj: 0,
    total: 400, group: 150, picks: 2, exact: null, ev: '5, 1/6\n-1, 5/6', trials: 100, seed: 105 }),
  fromPreset(p) {
    const i = p.inputs, d = this.defaultState();
    if (p.id === 'both-late') return { ...d, module: 'draws', total: i.total, group: i.late, picks: i.picks };
    if (i.rows) {
      const body = i.rows.filter(r => r[0] !== 'Total');
      return { ...d, module: 'table', cols: i.columns.filter(c => c !== 'Total'), rows: body.map(r => ({ label: r[0], cells: r.slice(1, -1).map(Number) })), ri: p.id === 'coffee-exam' ? 0 : 1, cj: 0 };
    }
    return d;
  },
  renderInputs(el, st, set, rebuild) {
    const n = (k, label, hint) => { const i = numInput(st[k]); i.addEventListener('input', () => set({ [k]: parseNum(i.value) })); return field(label, i, hint); };
    const sel = (k, label, opts, rb = true) => { const x = h('select', null, opts.map(([v, t]) => h('option', { value: String(v), selected: String(st[k]) === String(v) }, t))); x.addEventListener('change', () => { st[k] = isNaN(Number(x.value)) ? x.value : Number(x.value); if (rb) rebuild(); else set({}); }); return field(label, x); };
    add(el, sel('module', 'Module', MODS));
    if (st.module === 'counting') {
      const t = h('input', { type: 'text', value: st.stages });
      t.addEventListener('input', () => set({ stages: t.value }));
      add(el, field('Counting principle: choices at each stage', t, 'Example: 3, 4, 2'), n('n', 'n (items to choose from)'), n('r', 'r (items chosen)'));
    }
    if (st.module === 'space' || st.module === 'sim') {
      add(el, sel('space', 'Experiment', [['coins1', 'Flip 1 coin'], ['coins2', 'Flip 2 coins'], ['coins3', 'Flip 3 coins'], ['dice1', 'Roll 1 die'], ['dice2', 'Roll 2 dice'], ['deck', 'Draw 1 card from a standard deck']]));
      const rules = st.space.startsWith('coins') ? [['heads', 'Exactly k heads'], ['atleast', 'At least k heads']] : st.space.startsWith('dice') ? [['sum', 'Sum equals k'], ['sumatleast', 'Sum at least k'], ['doubles', 'Doubles (two dice)'], ['has', 'At least one die shows k']] : [['face', 'Face card (J, Q, K)'], ['red', 'Red card'], ['rank', 'Rank equals k (1 = ace, 11–13 = J, Q, K)'], ['hearts', 'Heart']];
      if (!rules.some(r => r[0] === st.rule)) st.rule = rules[0][0];
      const cb = h('input', { type: 'checkbox', checked: st.complement });
      cb.addEventListener('change', () => set({ complement: cb.checked }));
      add(el, sel('rule', 'Event', rules), n('k', 'k'), h('label', { class: 'check' }, cb, 'Use the complement (NOT the event)'));
      if (st.module === 'sim') {
        add(el, sel('trials', 'Number of simulated trials', [[10, '10'], [100, '100'], [1000, '1,000'], [10000, '10,000']]), n('seed', 'Seed (the same seed repeats the same trials)'),
          h('div', { class: 'btn-row' }, button('Run new trials', () => { st.seed = (Number(st.seed) || 0) + 1; rebuild(); }, { class: 'btn small secondary' })));
      }
    }
    if (st.module === 'table') {
      const grid = h('table', { class: 'data' }, h('caption', null, 'Edit the counts'), h('thead', null, h('tr', null, h('th', null, ''), st.cols.map(c => h('th', { scope: 'col' }, c)))),
        h('tbody', null, st.rows.map((r, i) => h('tr', null, h('th', { scope: 'row' }, r.label), r.cells.map((c, j) => { const x = numInput(c, { min: 0, step: 1 }); x.setAttribute('aria-label', `${r.label}, ${st.cols[j]}`); x.classList.add('small'); x.addEventListener('input', () => { st.rows[i].cells[j] = Math.max(0, Math.round(parseNum(x.value) || 0)); set({}); }); return h('td', null, x); })))));
      add(el, h('div', { class: 'table-wrap' }, grid), sel('ri', 'Event A (row)', st.rows.map((r, i) => [i, r.label]), false), sel('cj', 'Event B (column)', st.cols.map((c, j) => [j, c]), false));
    }
    if (st.module === 'draws') add(el, n('total', 'People in the group'), n('group', 'How many have the feature'), n('picks', 'How many are chosen'), n('exact', 'Exactly how many of those chosen have the feature (leave blank for all of them)'));
    if (st.module === 'ev') {
      const t = h('textarea', { rows: 5 }, st.ev);
      t.addEventListener('input', () => set({ ev: t.value }));
      add(el, field('Outcomes: one per line, "value, probability"', t, 'Probabilities may be fractions (1/6) or decimals. Values are net amounts.'));
    }
  },
  compute(st) {
    if (st.module === 'counting') {
      const stages = String(st.stages).split(/[,\s]+/).filter(Boolean).map(Number);
      if (stages.some(x => !Number.isInteger(x) || x < 0)) throw new Error('Stages must be whole numbers.');
      if (!Number.isInteger(st.n) || !Number.isInteger(st.r) || st.n < 0 || st.r < 0 || st.n > 170) throw new Error('n and r must be whole numbers (n at most 170).');
      return { m: 'counting', stages, fcp: P.fcp(stages), perm: P.nPr(st.n, st.r), comb: P.nCr(st.n, st.r), fact: st.n <= 20 ? P.factorial(st.n) : null };
    }
    if (st.module === 'space' || st.module === 'sim') {
      const ev = this.eventOf(st);
      if (st.module === 'space') return { m: 'space', ...ev };
      const trials = [10, 100, 1000, 10000].includes(Number(st.trials)) ? Number(st.trials) : 100, seed = Math.trunc(Number(st.seed) || 0);
      const rng = mulberry32(seed), checks = [];
      let hits = 0;
      for (let t = 1; t <= trials; t++) {
        if (ev.inEvent[Math.floor(rng() * ev.total)]) hits++;
        if (t <= 10 || (t <= 100 && t % 10 === 0) || (t <= 1000 && t % 100 === 0) || t % 1000 === 0) checks.push([t, hits]);
      }
      return { m: 'sim', ...ev, trials, seed, hits, emp: hits / trials, checks };
    }
    return this.computeRest(st);
  },
  eventOf(st) {
    {
      let outs, label;
      const k = st.k;
      if (st.space.startsWith('coins')) { outs = P.coins(Number(st.space.slice(-1))).map(o => ({ o, s: o })); }
      else if (st.space.startsWith('dice')) { outs = P.dice(Number(st.space.slice(-1))).map(o => ({ o, s: o.join('-') })); }
      else outs = P.deck().map(c => ({ o: c, s: `${c.rank}${c.sym}` }));
      const pred = {
        heads: o => [...o].filter(c => c === 'H').length === k, atleast: o => [...o].filter(c => c === 'H').length >= k,
        sum: o => o.reduce((a, b) => a + b, 0) === k, sumatleast: o => o.reduce((a, b) => a + b, 0) >= k, doubles: o => o.length === 2 && o[0] === o[1], has: o => o.includes(k),
        face: c => c.face, red: c => c.color === 'red', rank: c => ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'].indexOf(c.rank) + 1 === k, hearts: c => c.suit === 'hearts',
      }[st.rule];
      if (!pred) throw new Error('Choose an event for this experiment.');
      const inEvent = outs.map(x => (st.complement ? !pred(x.o) : pred(x.o)));
      label = `${st.complement ? 'NOT ' : ''}${st.rule}`;
      const fav = inEvent.filter(Boolean).length;
      return { outs, inEvent, fav, total: outs.length, p: P.prob(fav, outs.length), label };
    }
  },
  computeRest(st) {
    if (st.module === 'table') {
      if (st.rows.some(r => r.cells.some(c => !Number.isInteger(c) || c < 0))) throw new Error('Counts must be whole numbers.');
      const ct = P.contingency(st.rows, st.cols);
      if (!ct.N) throw new Error('The table is empty.');
      const i = Number(st.ri), j = Number(st.cj);
      if (!ct.rowTot[i] || !ct.colTot[j]) throw new Error('The chosen row and column must each have at least one count.');
      return { m: 'table', ct, i, j, pA: ct.pRow(i), pB: ct.pCol(j), and: ct.pAnd(i, j), or: ct.pOr(i, j), bGivenA: ct.pColGivenRow(j, i), aGivenB: ct.pRowGivenCol(i, j), indep: ct.independent(i, j), mutex: ct.mutuallyExclusive(i, j), notA: F(1).sub(ct.pRow(i)) };
    }
    if (st.module === 'draws') {
      if (!(st.group <= st.total) || st.picks > st.total || [st.total, st.group, st.picks].some(v => !Number.isInteger(v) || v < 0)) throw new Error('Use whole numbers with the feature group no larger than the whole group.');
      if (st.exact !== null && st.exact !== undefined && Number.isFinite(st.exact)) {
        const j = st.exact;
        if (!Number.isInteger(j) || j < 0 || j > st.picks || j > st.group || st.picks - j > st.total - st.group) throw new Error('"Exactly" must be a whole number that fits the group sizes.');
        const num_ = P.nCr(st.group, j) * P.nCr(st.total - st.group, st.picks - j), den = P.nCr(st.total, st.picks);
        return { m: 'draws', exactly: j, p: F(Number(num_), Number(den)), parts: [P.nCr(st.group, j), P.nCr(st.total - st.group, st.picks - j), den] };
      }
      const without = P.allFromGroup(st.group, st.total, st.picks), withR = F(st.group, st.total);
      let w = F(1); for (let k = 0; k < st.picks; k++) w = w.mul(withR);
      return { m: 'draws', without, withR: w, comb: [P.nCr(st.group, st.picks), P.nCr(st.total, st.picks)] };
    }
    if (st.module === 'ev') {
      const outs = String(st.ev).split('\n').map(l => l.trim()).filter(Boolean).map(l => {
        const [v, p] = l.split(',').map(x => x.trim());
        const prob = /\//.test(p) ? F(...p.split('/').map(Number)) : Number(p);
        return { value: parseNum(v), prob };
      });
      if (!outs.length || outs.some(o => !Number.isFinite(o.value))) throw new Error('Enter each outcome as "value, probability".');
      return { m: 'ev', outs, ...P.expectedValue(outs) };
    }
    throw new Error('Choose a module.');
  },
  summary(x, st) {
    if (x.m === 'counting') return `Counting principle: ${x.stages.join(' × ')} = ${x.fcp}. Permutations P(${st.n}, ${st.r}) = ${x.perm}; combinations C(${st.n}, ${st.r}) = ${x.comb}.`;
    if (x.m === 'space') return `${x.fav} of ${x.total} equally likely outcomes are in the event, so P = ${fmt3(x.p)}.`;
    if (x.m === 'table') { const A = st.rows[x.i].label, B = st.cols[x.j]; return `P(${B} given ${A}) = ${fmt3(x.bGivenA)}; P(${A} given ${B}) = ${fmt3(x.aGivenB)}. ${x.indep ? 'The events are independent.' : 'The events are dependent.'} P(${A} or ${B}) = ${fmt3(x.or)}; P(NOT ${A}) = ${fmt3(x.notA)}; ${x.mutex ? 'mutually exclusive' : 'not mutually exclusive'}.`; }
    if (x.m === 'sim') return `${num(x.trials, 0)} simulated trials (seed ${x.seed}): the event happened ${num(x.hits, 0)} times, an empirical probability of ${num(x.emp, 4)}. Theoretical probability: ${fmt3(x.p)}.`;
    if (x.m === 'draws' && x.exactly !== undefined) return `Exactly ${x.exactly} of the ${st.picks} chosen have the feature: P = ${fmt3(x.p)}.`;
    if (x.m === 'draws') return `All ${st.picks} chosen have the feature: without replacement ${fmt3(x.without)}; with replacement ${fmt3(x.withR)}.`;
    if (x.m === 'ev') return x.valid ? `Expected value = ${num(x.ev, 4)} per play.` + (x.ev < 0 ? ' On average a player loses this much each play.' : '') : `The probabilities add to ${num(x.totalProb, 4)}, not 1. Check the outcomes.`;
    return '';
  },
  visual(x, st) {
    if (x.m === 'space') return h('div', null, h('p', null, 'Outcomes in the event are marked with ✓.'), h('ul', { class: 'outcome-grid', 'aria-label': 'Sample space' }, x.outs.map((o, k) => h('li', { class: 'chip' }, (x.inEvent[k] ? '✓ ' : '') + o.s))));
    if (x.m === 'table') return this.table(x, st);
    if (x.m === 'sim') return lineChart({ title: 'Empirical probability as trials increase', desc: this.summary(x, st), xLabel: 'trials', yLabel: 'proportion of trials in the event', fmtY: v => num(v, 2), fmtX: v => num(v, 0),
      series: [{ name: 'Empirical', points: x.checks.map(([t, k]) => [t, k / t]) }, { name: 'Theoretical', points: [[1, x.p.toNumber()], [x.trials, x.p.toNumber()]] }] });
    if (x.m === 'draws' && x.exactly !== undefined) return this.table(x, st);
    if (x.m === 'draws') return barChart({ labels: ['Without replacement', 'With replacement'], series: [{ name: 'Probability', values: [x.without.toNumber(), x.withR.toNumber()] }], title: 'Choosing without and with replacement', desc: this.summary(x, st), fmtY: v => num(v, 4) });
    return this.table(x, st);
  },
  table(x, st) {
    if (x.m === 'counting') return table('Counting', ['Quantity', 'Value'], [['Counting principle', `${x.stages.join(' × ')} = ${x.fcp}`], [`${st.n}!`, x.fact === null ? 'too large to show' : String(x.fact)], [`P(${st.n}, ${st.r}) = n!/(n − r)! (order matters)`, String(x.perm)], [`C(${st.n}, ${st.r}) = n!/(r!(n − r)!) (order does not matter)`, String(x.comb)]]);
    if (x.m === 'space') return table('Event', ['Quantity', 'Value'], [['Outcomes in the event', x.fav], ['Total outcomes', x.total], ['Probability', fmt3(x.p)]]);
    if (x.m === 'table') {
      const A = st.rows[x.i].label, B = st.cols[x.j], ct = x.ct;
      const head = ['', ...st.cols, 'Total'];
      const rows = st.rows.map((r, i) => [i === x.i ? `${r.label} (given group A)` : r.label, ...r.cells.map((c, j) => (i === x.i && j === x.j ? `${c} (A and B)` : String(c))), String(ct.rowTot[i])]);
      rows.push(['Total', ...ct.colTot.map((c, j) => (j === x.j ? `${c} (given group B)` : String(c))), String(ct.N)]);
      return h('div', null, table('Contingency table', head, rows, { rowHeaders: true }), table('Probabilities', ['Probability', 'Value'], [
        [`P(A) = P(${A})`, fmt3(x.pA)], [`P(B) = P(${B})`, fmt3(x.pB)], [`P(NOT A)`, fmt3(x.notA)], [`P(A and B)`, fmt3(x.and)], [`P(A or B)`, fmt3(x.or)],
        [`P(B given A) = P(${B} given ${A})`, fmt3(x.bGivenA)], [`P(A given B) = P(${A} given ${B})`, fmt3(x.aGivenB)],
        ['Independent? (P(B given A) = P(B))', x.indep ? 'Yes' : 'No'], ['Mutually exclusive? (P(A and B) = 0)', x.mutex ? 'Yes' : 'No']]));
    }
    if (x.m === 'sim') return table('Simulation checkpoints', ['Trials', 'Times in the event', 'Empirical probability', 'Theoretical probability'], x.checks.filter(([t]) => [10, 100, 1000, 10000].includes(t) || t === x.trials).map(([t, k]) => [num(t, 0), num(k, 0), num(k / t, 4), num(x.p.toNumber(), 4)]));
    if (x.m === 'draws' && x.exactly !== undefined) return table('Choosing a group with counting', ['Part', 'Value'], [[`Ways to choose ${x.exactly} with the feature: C(${st.group}, ${x.exactly})`, String(x.parts[0])], [`Ways to choose the other ${st.picks - x.exactly}: C(${st.total - st.group}, ${st.picks - x.exactly})`, String(x.parts[1])], [`All ways to choose ${st.picks}: C(${st.total}, ${st.picks})`, String(x.parts[2])], ['Probability', fmt3(x.p)]]);
    if (x.m === 'draws') return table('Choosing without replacement', ['Method', 'Probability'], [['Multiplication rule (without replacement)', fmt3(x.without)], [`Combinations: C(${st.group}, ${st.picks}) / C(${st.total}, ${st.picks})`, `${x.comb[0]}/${x.comb[1]}`], ['With replacement', fmt3(x.withR)]]);
    if (x.m === 'ev') return table('Expected value', ['Value', 'Probability', 'Value × probability'], [...x.outs.map(o => [num(o.value, 2), String(o.prob), num(o.value * (o.prob.toNumber ? o.prob.toNumber() : o.prob), 4)]), ['Total', num(x.totalProb, 4), num(x.ev, 4)]]);
    return h('p');
  },
  explain(x, st) {
    if (x.m === 'counting') return ['Counting principle: multiply the number of choices at each stage.', `Does order matter? If yes, permutations: P(n, r) = n!/(n − r)! = ${x.perm}.`, `If no, combinations: C(n, r) = n!/(r!(n − r)!) = ${x.comb}.`];
    if (x.m === 'space') return ['List the sample space: every equally likely outcome.', 'Mark the outcomes in the event.', `P(event) = favorable ÷ total = ${x.fav}/${x.total} = ${fmt3(x.p)}.`, st.complement ? 'Complement: P(NOT E) = 1 − P(E).' : 'For the complement, use P(NOT E) = 1 − P(E).'];
    if (x.m === 'table') {
      const A = st.rows[x.i].label, B = st.cols[x.j], ct = x.ct;
      return [`"Given ${A}" shrinks the sample space to the ${ct.rowTot[x.i]} people in that row.`, `P(${B} given ${A}) = ${st.rows[x.i].cells[x.j]} ÷ ${ct.rowTot[x.i]} = ${fmt3(x.bGivenA)}.`,
        `"Given ${B}" uses the column total ${ct.colTot[x.j]}: P(${A} given ${B}) = ${st.rows[x.i].cells[x.j]} ÷ ${ct.colTot[x.j]} = ${fmt3(x.aGivenB)}.`,
        `Formula check: P(B given A) = P(A and B) ÷ P(A) = ${x.and} ÷ ${x.pA} = ${x.bGivenA}.`, `Multiplication rule: P(A and B) = P(A) × P(B given A) = ${x.pA} × ${x.bGivenA} = ${x.and}.`,
        `Independence: compare P(B given A) = ${x.bGivenA} with P(B) = ${x.pB}: ${x.indep ? 'equal, so independent' : 'different, so dependent'}.`, `OR: P(A or B) = P(A) + P(B) − P(A and B) = ${x.or}.`];
    }
    if (x.m === 'sim') return ['Each trial picks one outcome from the sample space at random; all outcomes are equally likely.', 'The seed makes the trials repeatable: the same seed gives the same results, and "Run new trials" changes it.', `Empirical probability = times in the event ÷ trials = ${num(x.hits, 0)}/${num(x.trials, 0)} = ${num(x.emp, 4)}.`, `Theoretical probability = favorable ÷ total = ${x.fav}/${x.total} = ${fmt3(x.p)}.`, 'With more trials, the empirical probability tends to get closer to the theoretical one, but any single run can differ.'];
    if (x.m === 'draws' && x.exactly !== undefined) return ['Order does not matter when choosing a group, so count with combinations.', `Favorable groups: C(${st.group}, ${x.exactly}) × C(${st.total - st.group}, ${st.picks - x.exactly}) = ${x.parts[0]} × ${x.parts[1]}.`, `All groups: C(${st.total}, ${st.picks}) = ${x.parts[2]}.`, `P = favorable ÷ total = ${fmt3(x.p)}.`];
    if (x.m === 'draws') return [`First pick: ${st.group}/${st.total}. Each later pick has one fewer of both.`, `Without replacement: ${Array.from({ length: st.picks }, (_, k) => `${st.group - k}/${st.total - k}`).join(' × ')} = ${fmt3(x.without)}.`, `With replacement: (${st.group}/${st.total})^${st.picks} = ${fmt3(x.withR)}.`];
    if (x.m === 'ev') return ['Multiply each value by its probability.', 'Add the products: EV = Σ value × probability.', `EV = ${num(x.ev, 4)}.`, 'A negative expected value means a player loses money on average over many plays.'];
    return [];
  },
};

