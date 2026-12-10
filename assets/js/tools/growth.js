// Growth Explorer: linear and exponential models (GF-L1 to GF-L3, GF-E1 to GF-E4).
import { h, field, numInput, table, add } from '../lib/dom.js';
import { lineChart } from '../lib/chart.js';
import { num, parseNum } from '../lib/format.js';
import * as G from '../math/growth.js';

const isWhole = v => Math.abs(v - Math.round(v)) < 1e-9;
const fmtP = v => num(v, isWhole(v) || Math.abs(v) >= 1000 ? 0 : 2);
const nn = v => num(v, isWhole(v) ? 0 : 2);
const MODES = [['single', 'One model: build it or solve it'], ['compare', 'Compare linear and exponential'], ['solve', 'Compare: when does each model reach a target?'], ['classify', 'Linear or exponential? (tables)']];
const UNKNOWNS = { linear: [['none', 'Nothing (build the model)'], ['P0', 'Initial amount P_0'], ['rate', 'Growth amount d'], ['t', 'Time t']], exponential: [['none', 'Nothing (build the model)'], ['P0', 'Initial amount P_0'], ['rate', 'Growth rate r'], ['t', 'Time t']] };

export const spec = {
  name: 'Growth Explorer',
  blurb: 'Build a linear model (adds the same amount each step) or an exponential model (multiplies by the same factor), solve it for an unknown, or compare the two.',
  presetTools: ['Growth Explorer'],
  defaultState: () => ({ mode: 'compare', P0L: 20000, d: 800, P0E: 20000, r: 3, steps: 30, label: 'people', unit: 'year', tables: null, solveFor: 't', target: 40000,
    model: 'linear', P0: 240, knownPt: 500, knownT: 6 }),
  fromPreset(p) {
    const i = p.inputs;
    if (i.tables) return { ...this.defaultState(), mode: 'classify', tables: i.tables.map(t => t.join(', ')) };
    return { ...this.defaultState(), P0L: i.P0, P0E: i.P0, d: i.d, r: i.r * 100, steps: i.steps };
  },
  renderInputs(el, st, set, rebuild) {
    const mode = h('select', null, MODES.map(([v, t]) => h('option', { value: v, selected: st.mode === v }, t)));
    mode.addEventListener('change', () => { st.mode = mode.value; rebuild(); });
    add(el, field('What to do', mode));
    const n = (k, label, hint, step) => { const i = numInput(st[k], { step }); i.addEventListener('input', () => set({ [k]: parseNum(i.value) })); return field(label, i, hint); };
    if (st.mode === 'classify') {
      (st.tables || ['50, 60, 72, 86.4', '50, 60, 70, 80']).forEach((tx, k) => {
        const i = h('input', { type: 'text', value: tx });
        i.addEventListener('input', () => { const t = [...(st.tables || ['', ''])]; t[k] = i.value; set({ tables: t }); });
        add(el, field(`Table ${k + 1} values (comma-separated)`, i));
      });
      return;
    }
    if (st.mode === 'single') {
      const model = h('select', null, [['linear', 'Linear: add d each step'], ['exponential', 'Exponential: multiply by (1 + r) each step']].map(([v, t]) => h('option', { value: v, selected: st.model === v }, t)));
      model.addEventListener('change', () => { st.model = model.value; rebuild(); });
      add(el, field('Model', model));
      const unk = h('select', null, UNKNOWNS[st.model].map(([v, t]) => h('option', { value: v, selected: st.solveFor === v }, t)));
      unk.addEventListener('change', () => { st.solveFor = unk.value; rebuild(); });
      add(el, field('Solve for', unk));
      const sf = UNKNOWNS[st.model].some(u => u[0] === st.solveFor) ? st.solveFor : 'none';
      if (sf !== 'P0') add(el, n('P0', 'Initial amount P_0'));
      if (sf !== 'rate') add(el, st.model === 'linear' ? n('d', 'Amount added each step d', 'Negative for a decreasing model') : n('r', 'Growth rate r (percent per step)', 'Negative for decay, for example −15'));
      if (sf !== 'none') add(el, n('knownPt', 'Known amount P_t'));
      if (sf === 'P0' || sf === 'rate') add(el, n('knownT', 'Known time t (steps)'));
      add(el, n('steps', 'Steps to show in the table and graph', 'Up to 60', 1));
      return;
    }
    add(el, h('fieldset', null, h('legend', null, 'Linear model'), n('P0L', 'Starting amount P_0'), n('d', 'Amount added each step d')),
      h('fieldset', null, h('legend', null, 'Exponential model'), n('P0E', 'Starting amount P_0'), n('r', 'Growth rate r (percent per step)', 'Negative for decay, for example −15')),
      n('steps', 'Number of steps', 'Up to 60', 1));
    if (st.mode === 'solve') {
      const which = h('select', null, [['t', 'time t when each model reaches a target'], ['r', 'rate r that reaches the target in the given steps']].map(([v, t]) => h('option', { value: v, selected: st.solveFor === v }, t)));
      which.addEventListener('change', () => { st.solveFor = which.value; rebuild(); });
      add(el, field('Solve for', which), n('target', 'Target amount P_t'));
    }
  },
  compute(st) {
    if (st.mode === 'classify') {
      return { mode: 'classify', tables: (st.tables || []).map(tx => {
        const v = String(tx).split(/[,\s]+/).filter(Boolean).map(Number);
        if (v.length < 3 || v.some(x => !Number.isFinite(x))) return { v, kind: 'Enter at least three numbers' };
        const diffs = v.slice(1).map((x, i) => x - v[i]), ratios = v.slice(1).map((x, i) => x / v[i]);
        const same = a => a.every(x => Math.abs(x - a[0]) < 1e-9 * Math.max(1, Math.abs(a[0])));
        return { v, diffs, ratios, kind: same(diffs) ? 'Linear: constant difference ' + num(diffs[0], 2) : same(ratios) ? `Exponential: constant ratio ${num(ratios[0], 4)}, so r = ${num((ratios[0] - 1) * 100, 2)}%` : 'Neither: no constant difference or ratio' };
      }) };
    }
    const steps = Math.max(1, Math.min(60, Math.round(st.steps || 1)));
    if (st.mode === 'single') return this.single(st, steps);
    const r = st.r / 100;
    if (!Number.isFinite(st.P0L) || !Number.isFinite(st.P0E) || !Number.isFinite(r) || r <= -1) throw new Error('Enter starting amounts and a growth rate greater than −100%.');
    const lin = G.linearTable(st.P0L, st.d, steps), exp = G.expoTable(st.P0E, r, steps);
    const res = { mode: st.mode, steps, r, lin, exp, first: G.firstWholeExpoAbove(st.P0L, st.d, st.P0E, r, 1000), cross: G.crossing(st.P0L, st.d, st.P0E, r) };
    if (st.mode === 'solve') {
      res.solve = st.solveFor === 't'
        ? { lin: G.solveLinear.t(st.target, st.P0L, st.d), exp: G.solveExpo.t(st.target, st.P0E, r) }
        : { exp: G.solveExpo.r(st.target, st.P0E, steps), lin: G.solveLinear.d(st.target, st.P0L, steps) };
    }
    return res;
  },
  single(st, steps) {
    const lin = st.model === 'linear';
    const sf = UNKNOWNS[st.model].some(u => u[0] === st.solveFor) ? st.solveFor : 'none';
    let P0 = st.P0, d = st.d, r = st.r / 100, solved = null;
    const fin = v => Number.isFinite(v);
    if (sf === 'P0') {
      if (!fin(st.knownPt) || !fin(st.knownT)) throw new Error('Enter the known amount P_t and time t.');
      P0 = lin ? G.solveLinear.P0(st.knownPt, d, st.knownT) : G.solveExpo.P0(st.knownPt, r, st.knownT); solved = P0;
    } else if (sf === 'rate') {
      if (!fin(st.knownPt) || !fin(st.knownT) || st.knownT === 0) throw new Error('Enter the known amount P_t and a time t other than 0.');
      if (lin) { d = G.solveLinear.d(st.knownPt, P0, st.knownT); solved = d; } else {
        if (!(P0 > 0) || !(st.knownPt / P0 > 0)) throw new Error('There is no growth rate: P_t and P_0 must both be positive for an exponential model.');
        r = G.solveExpo.r(st.knownPt, P0, st.knownT); solved = r;
      }
    } else if (sf === 't') {
      if (!fin(st.knownPt)) throw new Error('Enter the known amount P_t.');
      if (lin && d === 0) throw new Error('With d = 0 the amount never changes, so there is no time t (unless P_t already equals P_0).');
      if (!lin && r === 0) throw new Error('With r = 0 the amount never changes, so there is no time t (unless P_t already equals P_0).');
      if (!lin && !(P0 > 0 && st.knownPt / P0 > 0)) throw new Error('No solution: logarithms need P_t/P_0 to be positive, and P_0 must be more than 0.');
      solved = lin ? G.solveLinear.t(st.knownPt, P0, d) : G.solveExpo.t(st.knownPt, P0, r);
      if (!(solved >= 0)) throw new Error(`No solution for t ≥ 0: this model moves away from ${nn(st.knownPt)}.`);
    }
    if (!fin(P0) || (lin ? !fin(d) : (!fin(r) || r <= -1))) throw new Error(lin ? 'Enter P_0 and d.' : 'Enter P_0 and a growth rate greater than −100%.');
    const rows = lin ? G.linearTable(P0, d, steps) : G.expoTable(P0, r, steps);
    return { mode: 'single', lin, sf, P0, d, r, steps, rows, solved };
  },
  formula(x) {
    return x.lin ? `P_t = ${nn(x.P0)} ${x.d < 0 ? '−' : '+'} ${nn(Math.abs(x.d))}t` : `P_t = ${nn(x.P0)}(${num(1 + x.r, 4)})^t`;
  },
  summary(res, st) {
    if (res.mode === 'classify') return res.tables.map((t, i) => `Table ${i + 1}: ${t.kind}.`).join(' ');
    if (res.mode === 'single') {
      const last = res.rows[res.steps].P;
      let s = `${res.lin ? 'Linear' : 'Exponential'} model ${this.formula(res)}: after ${res.steps} ${st.unit}s, ${fmtP(last)} ${st.label}.`;
      if (res.sf === 'P0') s += ` Solving: P_0 = ${nn(res.P0)}.`;
      if (res.sf === 'rate') s += res.lin ? ` Solving: d = ${nn(res.d)} per ${st.unit}.` : ` Solving: r = ${num(res.r * 100, 3)}% per ${st.unit}.`;
      if (res.sf === 't') s += ` Solving: t = ${nn(res.solved)}, so ${fmtP(st.knownPt)} is first reached at step ${Math.ceil(res.solved - 1e-9)}.`;
      return s;
    }
    const L = res.lin[res.steps].P, E = res.exp[res.steps].P;
    let s = `After ${res.steps} ${st.unit}s: linear ${fmtP(L)}, exponential ${fmtP(E)}.`;
    if (res.first) s += ` The exponential model first passes the linear model at step ${res.first}` + (res.cross ? ` (they cross near t = ${num(res.cross, 2)}).` : '.');
    if (res.solve && st.solveFor === 't') s += ` Target ${fmtP(st.target)}: linear at t = ${num(res.solve.lin, 2)}, exponential at t = ${num(res.solve.exp, 2)}.`;
    if (res.solve && st.solveFor === 'r') s += ` To reach ${fmtP(st.target)} in ${res.steps} steps: r = ${num(res.solve.exp * 100, 3)}% (exponential) or d = ${num(res.solve.lin, 2)} (linear).`;
    return s;
  },
  visual(res, st) {
    if (res.mode === 'classify') return this.table(res, st);
    if (res.mode === 'single') return lineChart({ title: `${res.lin ? 'Linear' : 'Exponential'} model`, desc: this.summary(res, st), xLabel: `t (${st.unit}s)`, yLabel: st.label, fmtY: v => num(v, 0),
      series: [{ name: res.lin ? 'Linear' : 'Exponential', points: res.rows.map(x => [x.t, x.P]) }] });
    return lineChart({ title: 'Linear and exponential models', desc: this.summary(res, st), xLabel: `t (${st.unit}s)`, yLabel: st.label, fmtY: v => num(v, 0),
      series: [{ name: 'Linear', points: res.lin.map(x => [x.t, x.P]) }, { name: 'Exponential', points: res.exp.map(x => [x.t, x.P]) }] });
  },
  table(res) {
    if (res.mode === 'classify') return h('div', null, res.tables.map((t, i) => table(`Table ${i + 1}`, ['Value', 'Change from previous', 'Ratio to previous'], t.v.map((v, k) => [num(v, 2), k ? num(t.diffs[k - 1], 2) : '—', k ? num(t.ratios[k - 1], 4) : '—']))));
    if (res.mode === 'single') return table('Values by step', ['t', 'P_t', 'Change from previous', 'Ratio to previous'],
      res.rows.map(x => [x.t, fmtP(x.P), x.change === null ? '—' : fmtP(x.change), x.ratio === null ? '—' : num(x.ratio, 4)]));
    return table('Values by step', ['t', 'Linear P_t', 'Change', 'Exponential P_t', 'Change', 'Ratio'],
      res.lin.map((x, k) => [x.t, fmtP(x.P), x.change === null ? '—' : fmtP(x.change), fmtP(res.exp[k].P), res.exp[k].change === null ? '—' : fmtP(res.exp[k].change), res.exp[k].ratio === null ? '—' : num(res.exp[k].ratio, 4)]));
  },
  explain(res, st) {
    if (res.mode === 'classify') return ['Find the change from each value to the next (subtract).', 'Find the ratio of each value to the one before (divide).', 'A constant change means linear growth; a constant ratio means exponential growth, with r = ratio − 1.', ...res.tables.map((t, i) => `Table ${i + 1}: ${t.kind}.`)];
    if (res.mode === 'single') {
      const x = res, out = [];
      if (x.lin) {
        out.push(`Recursive form: P_t = P_(t−1) ${x.d < 0 ? '−' : '+'} ${nn(Math.abs(x.d))}, starting from P_0 = ${nn(x.P0)}.`, `Explicit form: ${this.formula(x)}.`,
          `Steps 1 to 3 (recursive): ${x.rows.slice(1, 4).map(r => fmtP(r.P)).join(', ')}. The change is ${nn(x.d)} every step.`);
        if (x.sf === 'P0') out.push(`Solve for P_0: P_0 = P_t − d·t = ${nn(st.knownPt)} − (${nn(x.d)})(${nn(st.knownT)}) = ${nn(x.P0)}.`);
        if (x.sf === 'rate') out.push(`Solve for d: d = (P_t − P_0)/t = (${nn(st.knownPt)} − ${nn(x.P0)})/${nn(st.knownT)} = ${nn(x.d)}.`);
        if (x.sf === 't') out.push(`Solve for t: t = (P_t − P_0)/d = (${nn(st.knownPt)} − ${nn(x.P0)})/${nn(x.d)} = ${nn(x.solved)}.`);
      } else {
        out.push(`Recursive form: P_t = ${num(1 + x.r, 4)}·P_(t−1), starting from P_0 = ${nn(x.P0)}.`, `Explicit form: ${this.formula(x)}.`,
          `Steps 1 to 3 (recursive): ${x.rows.slice(1, 4).map(r => fmtP(r.P)).join(', ')}. The ratio is ${num(1 + x.r, 4)} every step.`);
        if (x.sf === 'P0') out.push(`Solve for P_0: divide both sides by (1 + r)^t. P_0 = ${nn(st.knownPt)}/(${num(1 + x.r, 4)})^${nn(st.knownT)} = ${nn(x.P0)}.`);
        if (x.sf === 'rate') out.push(`Solve for r: divide by P_0, then take the t-th root. (1 + r)^${nn(st.knownT)} = ${num(st.knownPt / x.P0, 4)}, so 1 + r = (${num(st.knownPt / x.P0, 4)})^(1/${nn(st.knownT)}) = ${num(1 + x.r, 5)} and r = ${num(x.r * 100, 3)}%.`);
        if (x.sf === 't') out.push(`Solve for t: divide by P_0, then take the log of both sides. (${num(1 + x.r, 4)})^t = ${num(st.knownPt / x.P0, 4)}, so t = log(${num(st.knownPt / x.P0, 4)})/log(${num(1 + x.r, 4)}) = ${nn(x.solved)}.`);
      }
      if (x.sf === 't') out.push(`Whole steps: the amount reaches ${fmtP(st.knownPt)} during step ${Math.ceil(x.solved - 1e-9)}, so round up when the question asks for the first whole ${st.unit}.`);
      return out;
    }
    const r = res.r, out = [
      `Linear recursive form: P_t = P_(t−1) + ${num(st.d, 2)}. Explicit form: P_t = ${num(st.P0L, 2)} + ${num(st.d, 2)}t.`,
      `Exponential recursive form: P_t = ${num(1 + r, 4)}·P_(t−1). Explicit form: P_t = ${num(st.P0E, 2)}(${num(1 + r, 4)})^t.`,
      `Step 1: linear ${num(st.P0L, 2)} + ${num(st.d, 2)} = ${fmtP(res.lin[1].P)}; exponential ${num(st.P0E, 2)} × ${num(1 + r, 4)} = ${fmtP(res.exp[1].P)}.`,
      `Step ${res.steps}: linear ${num(st.P0L, 2)} + ${num(st.d, 2)}·${res.steps} = ${fmtP(res.lin[res.steps].P)}; exponential ${num(st.P0E, 2)}(${num(1 + r, 4)})^${res.steps} = ${fmtP(res.exp[res.steps].P)}.`,
    ];
    if (res.solve && st.solveFor === 't') out.push(`Linear: t = (P_t − P_0)/d = (${num(st.target, 2)} − ${num(st.P0L, 2)})/${num(st.d, 2)} = ${num(res.solve.lin, 2)}.`, `Exponential: t = log(P_t/P_0)/log(1 + r) = log(${num(st.target / st.P0E, 4)})/log(${num(1 + r, 4)}) = ${num(res.solve.exp, 2)}.`);
    if (res.solve && st.solveFor === 'r') out.push(`Exponential: r = (P_t/P_0)^(1/t) − 1 = (${num(st.target / st.P0E, 4)})^(1/${res.steps}) − 1 = ${num(res.solve.exp, 5)}.`);
    return out;
  },
};
