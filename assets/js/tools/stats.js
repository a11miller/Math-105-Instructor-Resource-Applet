// Statistics Explorer (ST-D1 to ST-I6). Quartiles follow the PreTeXt notes; SD defaults to the sample s.
import { h, field, numInput, table, add } from '../lib/dom.js';
import { histogram, boxPlots, normalChart, barChart, lineChart } from '../lib/chart.js';
import { num, pct, parseNum } from '../lib/format.js';
import * as S from '../math/stats.js';

const MODS = [['describe', 'Describe a data set'], ['compare', 'Compare two data sets'], ['normal', 'Normal distribution'], ['predict', 'Predict from a normal model'], ['misleading', 'Misleading displays']];
const SAMPLE = '52 55 55 58 60 61 63 63 63 66 70 72 75';

const signed = v => (v > 0 ? '+' : v < 0 ? '−' : '') + num(Math.abs(v), 2);

export const spec = {
  name: 'Statistics Explorer',
  blurb: 'Displays, center, spread, the normal distribution, predictions, and misleading graphs. Sample data are made-up for class use.',
  presetTools: ['Statistics Explorer'],
  defaultState: () => ({ module: 'describe', data: SAMPLE, data2: '48 50 57 59 60 62 65 68 70 74 79', start: 50, width: 5, sdKind: 'sample', mu: 34, sigma: 8, region: 'left', a: 30, b: 46, tableMode: true, n: 1200, threshold: 50, A: { mu: 34, sigma: 8, x: 46 }, B: { mu: 25, sigma: 5, x: 33 }, baseline: 50, distortion: 'truncated', winFrom: 1, winTo: 4 }),
  fromPreset(p) {
    const i = p.inputs, d = this.defaultState();
    if (p.id === 'battery-life') return { ...d, module: 'normal', mu: i.mu, sigma: i.sigma, tableMode: i.tableMode, region: 'left', a: 30, b: 46 };
    if (p.id === 'compare-models') return { ...d, module: 'normal', mu: i.A.mu, sigma: i.A.sigma, region: 'left', b: i.A.x, A: i.A, B: i.B, showCompare: true };
    if (p.id === 'predict-shipment') return { ...d, module: 'predict', mu: i.mu, sigma: i.sigma, n: i.n, threshold: i.threshold };
    return d;
  },
  renderInputs(el, st, set, rebuild) {
    const n = (k, label, hint) => { const i = numInput(st[k]); i.addEventListener('input', () => set({ [k]: parseNum(i.value) })); return field(label, i, hint); };
    const sel = (k, label, opts) => { const x = h('select', null, opts.map(([v, t]) => h('option', { value: v, selected: st[k] === v }, t))); x.addEventListener('change', () => { st[k] = x.value; rebuild(); }); return field(label, x); };
    const area = (k, label) => { const t = h('textarea', { rows: 4 }, st[k]); t.addEventListener('input', () => set({ [k]: t.value })); return field(label, t, 'Separate values with spaces, commas, or new lines (up to 500).'); };
    add(el, sel('module', 'Module', MODS));
    if (st.module === 'describe') add(el, area('data', 'Data values'), n('start', 'Histogram: first class starts at'), n('width', 'Histogram: class width'), sel('sdKind', 'Standard deviation', [['sample', 'Sample s (divide by n − 1)'], ['pop', 'Population σ (divide by n)']]));
    if (st.module === 'compare') add(el, area('data', 'Data set 1'), area('data2', 'Data set 2'));
    if (st.module === 'normal') {
      const tm = h('input', { type: 'checkbox', checked: st.tableMode });
      tm.addEventListener('change', () => set({ tableMode: tm.checked }));
      add(el, n('mu', 'Mean μ'), n('sigma', 'Standard deviation σ'), sel('region', 'Find the percent', [['left', 'less than b'], ['right', 'more than a'], ['between', 'between a and b']]),
        st.region !== 'left' ? n('a', 'Value a') : null, st.region !== 'right' ? n('b', 'Value b') : null,
        h('label', { class: 'check' }, tm, 'Table mode: round z to two decimals and areas to four (as in the course table)'));
    }
    if (st.module === 'predict') add(el, n('mu', 'Mean μ'), n('sigma', 'Standard deviation σ'), n('n', 'How many new items'), n('threshold', 'Count items above this value'));
    if (st.module === 'misleading') {
      add(el, area('data', 'Values to display, in order (made-up)'), sel('distortion', 'Distortion', [['truncated', 'Truncated axis'], ['stretched', 'Stretched scale (line graph)'], ['window', 'Cherry-picked window'], ['pictograph', 'Pictograph scaled in two directions']]));
      if ((st.distortion || 'truncated') === 'truncated') add(el, n('baseline', 'Truncated axis starts at'));
      if (st.distortion === 'window') add(el, n('winFrom', 'Window: first item shown'), n('winTo', 'Window: last item shown'));
      if (st.distortion === 'pictograph') add(el, h('p', { class: 'hint' }, 'Compares the first two values: the picture for the second value is scaled up in both width and height.'));
    }
  },
  compute(st) {
    if (st.module === 'describe' || st.module === 'compare' || st.module === 'misleading') {
      const p1 = S.parseData(st.data);
      if (p1.values.length > 500) throw new Error('Use at most 500 values.');
      if (p1.values.length < 2) throw new Error('Enter at least two numbers.');
      const r = { m: st.module, d: S.describe(p1.values), bad: p1.bad, values: p1.values };
      if (st.module === 'describe') r.freq = S.frequencyTable(p1.values, st.start, st.width);
      if (st.module === 'misleading') {
        const v = p1.values, kind = st.distortion || 'truncated';
        r.kind = kind;
        if (kind === 'truncated') { const mx = Math.max(...v), mn = Math.min(...v); r.actual = mx / mn; r.apparent = mn > st.baseline ? (mx - st.baseline) / (mn - st.baseline) : Infinity; }
        if (kind === 'window') {
          const a = Math.max(1, Math.round(st.winFrom || 1)), b = Math.min(v.length, Math.round(st.winTo || v.length));
          if (b <= a) throw new Error('Choose a window with at least two items.');
          r.a = a; r.b = b; r.fullChange = v[v.length - 1] - v[0]; r.winChange = v[b - 1] - v[a - 1];
        }
        if (kind === 'pictograph') { r.ratio = v[1] / v[0]; r.areaRatio = r.ratio * r.ratio; }
        if (kind === 'stretched') { r.first = v[0]; r.last = v[v.length - 1]; r.change = (r.last - r.first) / r.first; r.lo = Math.min(...v); r.hi = Math.max(...v); }
      }
      if (st.module === 'compare') { const p2 = S.parseData(st.data2); if (p2.values.length < 2) throw new Error('Enter at least two numbers in data set 2.'); r.d2 = S.describe(p2.values); r.bad = [...p1.bad, ...p2.bad]; }
      return r;
    }
    if (!(st.sigma > 0)) throw new Error('The standard deviation must be greater than 0.');
    if (st.module === 'normal') {
      const zA = S.zScore(st.a, st.mu, st.sigma), zB = S.zScore(st.b, st.mu, st.sigma);
      const area = z => st.tableMode ? S.tableArea(z).area : S.phi(z);
      let p, shade;
      if (st.region === 'left') { p = area(zB); shade = [-Infinity, st.b]; }
      else if (st.region === 'right') { p = 1 - area(zA); shade = [st.a, Infinity]; }
      else { p = area(zB) - area(zA); shade = [st.a, st.b]; }
      const exact = st.region === 'left' ? S.phi(zB) : st.region === 'right' ? 1 - S.phi(zA) : S.phi(zB) - S.phi(zA);
      const r = { m: 'normal', zA, zB, p: Math.round(p * 1e4) / 1e4, exact, shade, bands: S.empiricalBands(st.mu, st.sigma) };
      if (st.showCompare) r.cmp = ['A', 'B'].map(k => ({ k, z: S.zScore(st[k].x, st[k].mu, st[k].sigma), area: S.tableArea(S.zScore(st[k].x, st[k].mu, st[k].sigma)).area, ...st[k] }));
      return r;
    }
    if (st.module === 'predict') {
      const z = S.zScore(st.threshold, st.mu, st.sigma), above = 1 - S.tableArea(z).area;
      const k = Math.round(Math.abs(z) * 1e6) / 1e6;
      const er = [1, 2, 3].includes(k) ? [0.16, 0.025, 0.0015][k - 1] : null;
      return { m: 'predict', z, above: Math.round(above * 1e4) / 1e4, count: st.n * above, er: er !== null && z > 0 ? er * st.n : null };
    }
    throw new Error('Choose a module.');
  },
  summary(x, st) {
    const sd = d => st.sdKind === 'pop' ? d.popSD : d.sampleSD;
    if (x.m === 'describe') return `n = ${x.d.n}; mean ${num(x.d.mean, 2)}, median ${num(x.d.median, 2)}, ${x.d.modes.length ? 'mode ' + x.d.modes.map(v => num(v, 2)).join(' and ') : 'no mode'}; range ${num(x.d.range, 2)}, midrange ${num(x.d.midrange, 2)}; five-number summary ${[x.d.min, x.d.q1, x.d.median, x.d.q3, x.d.max].map(v => num(v, 2)).join(', ')}; ${st.sdKind === 'pop' ? 'σ' : 's'} = ${num(sd(x.d), 2)}.` + (x.bad.length ? ` Ignored: ${x.bad.join(', ')}.` : '');
    if (x.m === 'compare') return `Set 1: median ${num(x.d.median, 2)}, middle half from ${num(x.d.q1, 2)} to ${num(x.d.q3, 2)}, s = ${num(x.d.sampleSD, 2)}. Set 2: median ${num(x.d2.median, 2)}, middle half from ${num(x.d2.q1, 2)} to ${num(x.d2.q3, 2)}, s = ${num(x.d2.sampleSD, 2)}.`;
    if (x.m === 'normal') {
      const what = st.region === 'left' ? `less than ${num(st.b, 2)}` : st.region === 'right' ? `more than ${num(st.a, 2)}` : `between ${num(st.a, 2)} and ${num(st.b, 2)}`;
      let s = `Percent ${what}: ${pct(x.p, 2)}${st.tableMode ? ` (table mode; exact ${pct(x.exact, 2)})` : ''}.`;
      if (x.cmp) s += ' ' + x.cmp.map(c => `${c.k}: ${num(c.x, 2)} has z = ${num(c.z, 2)} (percentile ${pct(c.area, 2)}).`).join(' ');
      return s;
    }
    if (x.m === 'predict') return `z = ${num(x.z, 2)}; percent above ${num(st.threshold, 2)}: ${pct(x.above, 2)}; expected count of ${num(st.n, 0)}: about ${num(x.count, 1)}` + (x.er !== null ? ` (Empirical Rule estimate ${num(x.er, 0)}).` : '.') + ' This assumes new items follow the same model.';
    if (x.m === 'misleading') {
      if (x.kind === 'window') return `All ${x.values.length} values: the change from first to last is ${signed(x.fullChange)}. Items ${x.a} to ${x.b} only: the change is ${signed(x.winChange)}. A chosen window can reverse the story.`;
      if (x.kind === 'stretched') return `The values go from ${num(x.first, 2)} to ${num(x.last, 2)}, a change of ${signed(x.change * 100)}%. On the stretched graph the vertical axis runs only from ${num(x.lo, 2)} to ${num(x.hi, 2)}, so this change fills the whole height.`;
      if (x.kind === 'pictograph') return `The second value is ${num(x.ratio, 2)} times the first. Scaling a picture by ${num(x.ratio, 2)} in both width and height makes its area ${num(x.areaRatio, 2)} times as large, which exaggerates the difference.`;
      return `The same values drawn twice. The largest value is ${num(x.actual, 2)} times the smallest, but with the axis starting at ${num(st.baseline, 0)} its bar is ${Number.isFinite(x.apparent) ? num(x.apparent, 2) + ' times' : 'infinitely'} as tall.`;
    }
    return '';
  },
  visual(x, st) {
    if (x.m === 'describe') return h('div', null, histogram({ classes: x.freq, title: 'Histogram', desc: 'Frequency of values in each class', xLabel: 'value' }),
      boxPlots({ sets: [{ ...x.d, name: 'Data' }], title: 'Box plot', desc: `Five-number summary: ${[x.d.min, x.d.q1, x.d.median, x.d.q3, x.d.max].map(v => num(v, 2)).join(', ')}`, xLabel: 'value' }));
    if (x.m === 'compare') return boxPlots({ sets: [{ ...x.d, name: 'Set 1' }, { ...x.d2, name: 'Set 2' }], title: 'Side-by-side box plots', desc: this.summary(x, st), xLabel: 'value' });
    if (x.m === 'normal') {
      const marks = [];
      if (st.region !== 'right') marks.push({ x: st.b, label: `b = ${num(st.b, 1)}` });
      if (st.region !== 'left') marks.push({ x: st.a, label: `a = ${num(st.a, 1)}` });
      return h('div', null, normalChart({ mu: st.mu, sigma: st.sigma, shade: x.shade, marks, title: 'Normal curve with the shaded region', desc: this.summary(x, st), xLabel: 'value' }),
        table('Empirical Rule bands', ['Within', 'From', 'To', 'About'], x.bands.map(b => [`${b.k} SD`, num(b.lo, 2), num(b.hi, 2), b.pct + '%'])));
    }
    if (x.m === 'predict') return normalChart({ mu: st.mu, sigma: st.sigma, shade: [st.threshold, Infinity], marks: [{ x: st.threshold, label: num(st.threshold, 1) }], title: 'Region above the threshold', desc: this.summary(x, st), xLabel: 'value' });
    if (x.m === 'misleading' && x.kind === 'window') {
      const pts = x.values.map((v, i) => [i + 1, v]);
      return h('div', { class: 'cols2' }, h('figure', null, lineChart({ series: [{ name: 'All values', points: pts }], title: 'All values', desc: 'Every value in order', xLabel: 'item', yLabel: 'value', fmtY: v => num(v, 0), fmtX: v => num(v, 0) }), h('figcaption', null, 'Honest: the whole series.')),
        h('figure', null, lineChart({ series: [{ name: 'Window', points: pts.slice(x.a - 1, x.b) }], title: `Items ${x.a} to ${x.b} only (misleading)`, desc: 'Only the chosen window', xLabel: 'item', yLabel: 'value', fmtY: v => num(v, 0), fmtX: v => num(v, 0) }), h('figcaption', null, 'Misleading: only a chosen window is shown.')));
    }
    if (x.m === 'misleading' && x.kind === 'pictograph') return this.table(x, st);
    if (x.m === 'misleading' && x.kind === 'stretched') {
      const pts = x.values.map((v, i) => [i + 1, v]);
      return h('div', { class: 'cols2' }, h('figure', null, lineChart({ series: [{ name: 'Values', points: pts }], title: 'Axis from 0', desc: 'Honest scale', xLabel: 'item', yLabel: 'value', fmtY: v => num(v, 0), fmtX: v => num(v, 0) }), h('figcaption', null, 'Honest: the axis starts at 0.')),
        h('figure', null, lineChart({ series: [{ name: 'Values', points: pts }], title: `Axis from ${num(x.lo, 0)} to ${num(x.hi, 0)} (misleading)`, desc: 'Stretched scale', xLabel: 'item', yLabel: 'value', fmtY: v => num(v, 1), fmtX: v => num(v, 0), yMin: x.lo, yMax: x.hi }), h('figcaption', null, 'Misleading: a stretched scale makes a small change look dramatic.')));
    }
    if (x.m === 'misleading') {
      const labels = x.values.map((_, i) => 'Item ' + (i + 1));
      const honest = barChart({ labels, series: [{ name: 'Value', values: x.values }], title: 'Axis starts at 0', desc: 'Bars drawn from zero', fmtY: v => num(v, 0) });
      const trunc = barChart({ labels, series: [{ name: 'Value above baseline', values: x.values.map(v => Math.max(0, v - st.baseline)) }], title: `Axis starts at ${num(st.baseline, 0)} (misleading)`, desc: 'Bars drawn from a truncated baseline', fmtY: v => num(v + st.baseline, 0) });
      return h('div', { class: 'cols2' }, h('figure', null, honest, h('figcaption', null, 'Honest: the axis starts at 0.')), h('figure', null, trunc, h('figcaption', null, `Misleading: the axis starts at ${num(st.baseline, 0)}, exaggerating differences.`)));
    }
    return h('p');
  },
  table(x, st) {
    if (x.m === 'describe') return h('div', null,
      table('Summary', ['Measure', 'Value'], [['n', x.d.n], ['Mean', num(x.d.mean, 4)], ['Median', num(x.d.median, 4)], ['Mode', x.d.modes.length ? x.d.modes.map(v => num(v, 2)).join(', ') : 'no mode'], ['Range', num(x.d.range, 4)], ['Midrange', num(x.d.midrange, 4)], ['Q1', num(x.d.q1, 4)], ['Q3', num(x.d.q3, 4)], ['Sample variance s²', num(x.d.sampleVar, 4)], ['Sample SD s', num(x.d.sampleSD, 4)], ['Population SD σ', num(x.d.popSD, 4)]]),
      table('Frequency distribution', ['Class', 'Frequency', 'Relative frequency'], x.freq.map(c => [`${num(c.lo, 2)} to under ${num(c.hi, 2)}`, c.f, pct(c.rel, 1)])),
      table('Standard deviation by hand', ['x', 'x − mean', '(x − mean)²'], x.d.deviations.map(r => [num(r.x, 2), num(r.dev, 4), num(r.sq, 4)])));
    if (x.m === 'compare') return table('Five-number summaries', ['Set', 'Min', 'Q1', 'Median', 'Q3', 'Max', 'Mean', 's'], [x.d, x.d2].map((d, i) => [`Set ${i + 1}`, ...[d.min, d.q1, d.median, d.q3, d.max, d.mean, d.sampleSD].map(v => num(v, 2))]));
    if (x.m === 'normal') return table('Areas', ['Quantity', 'Value'], [['z for a', num(x.zA, 4)], ['z for b', num(x.zB, 4)], ['Percent (as computed)', pct(x.p, 2)], ['Exact', pct(x.exact, 4)]]);
    if (x.m === 'predict') return table('Prediction', ['Quantity', 'Value'], [['z', num(x.z, 2)], ['Percent above', pct(x.above, 2)], ['Expected count', num(x.count, 1)]]);
    if (x.m === 'misleading' && x.kind === 'pictograph') return table('Pictograph scaling', ['Quantity', 'Value'], [['First value', num(x.values[0], 2)], ['Second value', num(x.values[1], 2)], ['Honest ratio (one direction)', num(x.ratio, 2)], ['Area ratio when scaled in both directions', num(x.areaRatio, 2)]]);
    if (x.m === 'misleading') return table('Values', ['Item', 'Value'], x.values.map((v, i) => ['Item ' + (i + 1), num(v, 2)]));
    return h('p');
  },
  explain(x, st) {
    if (x.m === 'describe') {
      const d = x.d;
      return [`Sort the ${d.n} values.`, `Mean = sum ÷ n = ${num(d.mean * d.n, 4)} ÷ ${d.n} = ${num(d.mean, 4)}.`, `Median = middle value = ${num(d.median, 4)}.`,
        `Quartiles (course method): Q1 is the median of the lower half and Q3 the median of the upper half${d.n % 2 ? ', with the median included in both halves because n is odd' : ''}: Q1 = ${num(d.q1, 4)}, Q3 = ${num(d.q3, 4)}. Calculators and spreadsheets may use a different rule.`,
        `Range = ${num(d.max, 4)} − ${num(d.min, 4)} = ${num(d.range, 4)}; midrange = (${num(d.min, 4)} + ${num(d.max, 4)}) ÷ 2 = ${num(d.midrange, 4)}.`,
        `Standard deviation: sum of squared deviations = ${num(d.sumSq, 4)}; s² = ${num(d.sumSq, 4)} ÷ ${d.n - 1} = ${num(d.sampleVar, 4)}; s = ${num(d.sampleSD, 4)}. (σ divides by n: ${num(d.popSD, 4)}.)`];
    }
    if (x.m === 'compare') return ['Find each set\'s five-number summary with the course quartile method.', 'Compare centers (medians or means) and spreads (the middle half, the range, s).', this.summary(x, st)];
    if (x.m === 'normal') {
      const out = [];
      if (st.region !== 'left') out.push(`z for a = (${num(st.a, 2)} − ${num(st.mu, 2)}) ÷ ${num(st.sigma, 2)} = ${num(x.zA, 4)}${st.tableMode ? ` → ${num(S.tableArea(x.zA).z, 2)}; table area ${num(S.tableArea(x.zA).area, 4)}` : ''}.`);
      if (st.region !== 'right') out.push(`z for b = (${num(st.b, 2)} − ${num(st.mu, 2)}) ÷ ${num(st.sigma, 2)} = ${num(x.zB, 4)}${st.tableMode ? ` → ${num(S.tableArea(x.zB).z, 2)}; table area ${num(S.tableArea(x.zB).area, 4)}` : ''}.`);
      out.push(st.region === 'left' ? 'The table gives the area to the left.' : st.region === 'right' ? 'More than: subtract the left area from 1.' : 'Between: convert each z-score to an area first, then subtract the areas (do not subtract z-scores).');
      out.push(`Result: ${pct(x.p, 2)}.`);
      return out;
    }
    if (x.m === 'predict') return [`z = (${num(st.threshold, 2)} − ${num(st.mu, 2)}) ÷ ${num(st.sigma, 2)} = ${num(x.z, 2)}.`, `Area above = 1 − table area = ${num(x.above, 4)}.`, `Expected count = ${num(st.n, 0)} × ${num(x.above, 4)} = ${num(x.count, 2)}.`, 'A prediction assumes the new items follow the same model.'];
    if (x.m === 'misleading' && x.kind === 'stretched') return [`Percent change from first to last: (${num(x.last, 2)} − ${num(x.first, 2)}) ÷ ${num(x.first, 2)} = ${signed(x.change * 100)}%.`, `The stretched graph uses an axis from ${num(x.lo, 2)} to ${num(x.hi, 2)} instead of from 0.`, 'Read the axis labels before judging how steep a change is.'];
    if (x.m === 'misleading' && x.kind === 'window') return ['Look at the whole series first, then at the window.', `Whole series: last − first = ${signed(x.fullChange)}.`, `Window (items ${x.a} to ${x.b}): ${signed(x.winChange)}.`, 'Ask why the window starts and ends where it does; a fair display shows the full relevant period.'];
    if (x.m === 'misleading' && x.kind === 'pictograph') return [`Honest comparison: ${num(x.values[1], 2)} ÷ ${num(x.values[0], 2)} = ${num(x.ratio, 2)}.`, `A picture scaled by ${num(x.ratio, 2)} in width and in height has ${num(x.ratio, 2)} × ${num(x.ratio, 2)} = ${num(x.areaRatio, 2)} times the area.`, 'Readers judge pictures by area, so the second picture looks much bigger than it should.'];
    if (x.m === 'misleading') return ['Compare the two charts: the values are identical.', `Honest ratio: largest ÷ smallest = ${num(x.actual, 2)}.`, `On the truncated axis the bars measure value − ${num(st.baseline, 0)}, so the tallest bar is ${Number.isFinite(x.apparent) ? num(x.apparent, 2) : 'infinitely many'} times the shortest.`, 'Always check where an axis starts before comparing bar heights.'];
    return [];
  },
};

