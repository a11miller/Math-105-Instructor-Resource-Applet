// Apportionment Lab (VA-A1 to VA-A8, including Huntington-Hill). Exact quotas; ties reported.
import { h, numInput, table, button, field, add } from '../lib/dom.js';
import { barChart } from '../lib/chart.js';
import { num, parseNum } from '../lib/format.js';
import * as A from '../math/apportion.js';

const METHODS = ['hamilton', 'jefferson', 'adams', 'webster', 'hh'];

export const spec = {
  name: 'Apportionment Lab',
  blurb: 'Standard divisors and quotas, the quota rule, and five apportionment methods. The course notes show divisors and quotas to two decimals; the Lab computes exactly.',
  presetTools: ['Apportionment Lab'],
  defaultState: () => ({ groups: [{ name: 'A', population: 1230 }, { name: 'B', population: 2470 }, { name: 'C', population: 1300 }], seats: 10, methods: ['hamilton'], divisor: null, paradox: 'none', afterSeats: 11, afterPops: null, newName: 'New group', newPop: 500, addSeats: 2 }),
  fromPreset(p) {
    const i = p.inputs;
    const methods = (i.methods || [i.method || 'Hamilton']).map(m => ({ Hamilton: 'hamilton', Jefferson: 'jefferson', Adams: 'adams', Webster: 'webster', 'Huntington-Hill': 'hh' }[m] || 'hamilton'));
    return { groups: i.groups.map(g => ({ ...g })), seats: i.seats || 30, methods, divisor: null };
  },
  renderInputs(el, st, set, rebuild) {
    const seats = numInput(st.seats, { min: 1, step: 1 });
    seats.addEventListener('input', () => set({ seats: parseNum(seats.value) }));
    add(el, field('Number of items (seats)', seats));
    st.groups.forEach((g, k) => {
      const nmI = h('input', { type: 'text', value: g.name, 'aria-label': `Group ${k + 1} name` }), pI = numInput(g.population, { min: 0, step: 1 });
      pI.setAttribute('aria-label', `Group ${k + 1} population`);
      nmI.addEventListener('input', () => { st.groups[k].name = nmI.value; set({}); });
      pI.addEventListener('input', () => { st.groups[k].population = parseNum(pI.value); set({}); });
      add(el, h('div', { class: 'btn-row' }, nmI, pI));
    });
    add(el, h('div', { class: 'btn-row' }, button('Add group', () => { st.groups.push({ name: String.fromCharCode(65 + st.groups.length), population: 100 }); rebuild(); }, { class: 'btn small secondary' }), st.groups.length > 2 ? button('Remove last group', () => { st.groups.pop(); rebuild(); }, { class: 'btn small secondary' }) : null));
    const fs = h('fieldset', null, h('legend', null, 'Methods to show'));
    for (const m of METHODS) {
      const cb = h('input', { type: 'checkbox', checked: st.methods.includes(m) });
      cb.addEventListener('change', () => { st.methods = METHODS.filter(x => (x === m ? cb.checked : st.methods.includes(x))); set({}); });
      add(fs, h('label', { class: 'check' }, cb, A.METHOD_NAMES[m] + (m === 'hamilton' ? '' : ' (divisor method)')));
    }
    const dv = numInput(st.divisor ?? '', { min: 0 });
    dv.addEventListener('input', () => set({ divisor: dv.value === '' ? null : parseNum(dv.value) }));
    add(el, fs, field('Try a modified divisor (optional)', dv, 'See what each divisor method gives with your divisor: too many, too few, or just right.'));
    const px = h('select', null, [['none', 'No second scenario'], ['alabama', 'Alabama: change the number of items'], ['population', 'Population: change the populations'], ['newstates', 'New-States: add a group with its share of items']].map(([v, t]) => h('option', { value: v, selected: st.paradox === v }, t)));
    px.addEventListener('change', () => { st.paradox = px.value; if (st.paradox === 'population' && !st.afterPops) st.afterPops = st.groups.map(g => g.population); rebuild(); });
    const box = h('fieldset', null, h('legend', null, 'Before-and-after comparison (paradoxes, with Hamilton\'s method)'), field('Second scenario', px));
    const nf = (k, label) => { const i = numInput(st[k], { min: 0, step: 1 }); i.addEventListener('input', () => set({ [k]: parseNum(i.value) })); return field(label, i); };
    if (st.paradox === 'alabama') add(box, nf('afterSeats', 'Items in the second scenario'));
    if (st.paradox === 'population') {
      if (!st.afterPops || st.afterPops.length !== st.groups.length) st.afterPops = st.groups.map(g => g.population);
      st.groups.forEach((g, k) => { const i = numInput(st.afterPops[k], { min: 0, step: 1 }); i.setAttribute('aria-label', `${g.name} new population`); i.addEventListener('input', () => { st.afterPops[k] = parseNum(i.value); set({}); }); add(box, field(`${g.name}: new population`, i)); });
    }
    if (st.paradox === 'newstates') {
      const t = h('input', { type: 'text', value: st.newName }); t.addEventListener('input', () => set({ newName: t.value }));
      add(box, field('New group name', t), nf('newPop', 'New group population'), nf('addSeats', 'Items added with the new group'));
    }
    add(el, box);
  },
  compute(st) {
    const pops = st.groups.map(g => g.population);
    if (pops.length < 2 || pops.some(p => !Number.isInteger(p) || p <= 0)) throw new Error('Each group needs a whole-number population greater than 0.');
    if (!Number.isInteger(st.seats) || st.seats < 1) throw new Error('The number of items must be a whole number of at least 1.');
    if (st.groups.length > 15) throw new Error('Use at most 15 groups.');
    const q = A.quotas(pops, st.seats);
    const results = st.methods.map(m => {
      const r = A.apportion(m, pops, st.seats);
      return { m, ...r, ok: r.alloc ? A.quotaRule(pops, st.seats, r.alloc) : null, tried: st.divisor && m !== 'hamilton' ? A.roundWithDivisor(m, pops, st.divisor) : null };
    });
    const alabama = st.methods.includes('hamilton') && st.paradox === 'none' ? A.alabamaCheck('hamilton', pops, st.seats) : null;
    return { pops, q, results, alabama, cmp: st.paradox && st.paradox !== 'none' ? this.compare(st, pops) : null };
  },
  compare(st, pops) {
    const names = st.groups.map(g => g.name);
    let pops2 = pops, seats2 = st.seats, names2 = names;
    if (st.paradox === 'alabama') { seats2 = st.afterSeats; if (!Number.isInteger(seats2) || seats2 < 1) throw new Error('Enter a whole number of items for the second scenario.'); }
    if (st.paradox === 'population') { pops2 = st.afterPops || pops; if (pops2.length !== pops.length || pops2.some(p => !Number.isInteger(p) || p <= 0)) throw new Error('Enter a whole-number new population for every group.'); }
    if (st.paradox === 'newstates') {
      if (!Number.isInteger(st.newPop) || st.newPop <= 0 || !Number.isInteger(st.addSeats) || st.addSeats < 0) throw new Error('Enter the new group\'s population and the items added.');
      pops2 = [...pops, st.newPop]; seats2 = st.seats + st.addSeats; names2 = [...names, st.newName || 'New group'];
    }
    const before = A.hamilton(pops, st.seats), after = A.hamilton(pops2, seats2);
    if (before.tie || after.tie) throw new Error('Hamilton\'s method has a tie for the last item in one scenario; adjust the numbers.');
    const share = st.paradox === 'newstates' ? A.quotas(pops, st.seats).sd.toNumber() : null;
    const growth = st.paradox === 'population' ? pops.map((p, i) => (pops2[i] - p) / p) : null;
    const changes = names.map((n, i) => after.alloc[i] - before.alloc[i]);
    let note = '';
    if (st.paradox === 'alabama') {
      const losers = names.filter((n, i) => changes[i] < 0);
      note = seats2 > st.seats && losers.length ? `Alabama paradox: with ${seats2} items instead of ${st.seats}, ${losers.join(' and ')} ${losers.length > 1 ? 'lose' : 'loses'} an item.` : 'No Alabama paradox: no group loses an item.';
    }
    if (st.paradox === 'population') {
      const hits = [];
      names.forEach((a, i) => names.forEach((b, j) => { if (i !== j && changes[i] < 0 && changes[j] > 0 && growth[i] > growth[j]) hits.push(`${a} grew ${num(growth[i] * 100, 2)}% but loses an item, while ${b} grew ${num(growth[j] * 100, 2)}% and gains one`); }));
      note = hits.length ? `Population paradox: ${hits.join('; ')}.` : 'No population paradox in this change.';
    }
    if (st.paradox === 'newstates') {
      const moved = names.filter((n, i) => changes[i] !== 0);
      note = moved.length ? `New-States paradox: adding ${names2[names2.length - 1]} with ${st.addSeats} items changes the existing groups (${names.map((n, i) => `${n} ${before.alloc[i]} → ${after.alloc[i]}`).join(', ')}).` : 'No New-States paradox: the existing groups keep their items.';
    }
    return { names, names2, pops2, seats2, before: before.alloc, after: after.alloc, growth, share, note };
  },
  summary(x, st) {
    const parts = x.results.map(r => r.alloc ? `${A.METHOD_NAMES[r.m]}: ${r.alloc.join(', ')}${r.ok.every(Boolean) ? '' : ' (breaks the quota rule)'}${r.tie ? ' — tie: choose a rule' : ''}` : `${A.METHOD_NAMES[r.m]}: ${r.error}`);
    return `Standard divisor ${num(x.q.sd.toNumber(), 2)}. ` + parts.join('. ') + '.' + (x.cmp ? ` Before: ${x.cmp.before.join(', ')}. After: ${x.cmp.after.join(', ')}. ${x.cmp.note}` : '');
  },
  visual(x, st) {
    return h('div', null, barChart({ labels: st.groups.map(g => g.name), series: [{ name: 'Standard quota', values: x.q.q.map(v => v.toNumber()) }, ...x.results.filter(r => r.alloc).map(r => ({ name: A.METHOD_NAMES[r.m], values: r.alloc }))], title: 'Quotas and apportionments', desc: this.summary(x, st), fmtY: v => num(v, Number.isInteger(v) ? 0 : 2) }),
      this.table(x, st));
  },
  table(x, st) {
    const cols = ['Group', 'Population', 'Standard quota', 'Lower', 'Upper', ...x.results.map(r => A.METHOD_NAMES[r.m])];
    const rows = st.groups.map((g, i) => [g.name, num(g.population, 0), num(x.q.q[i].toNumber(), 2), String(x.q.lower[i]), String(x.q.upper[i]),
      ...x.results.map(r => (r.alloc ? `${r.alloc[i]}${r.ok[i] ? '' : ' (breaks the quota rule)'}` : '—'))]);
    rows.push(['Total', num(x.q.total, 0), num(st.seats, 2), String(x.q.lower.reduce((a, b) => a + b, 0n)), '—', ...x.results.map(r => (r.alloc ? String(r.alloc.reduce((a, b) => a + b, 0)) : '—'))]);
    const out = [table('Apportionment', cols, rows, { rowHeaders: true })];
    const div = x.results.filter(r => r.m !== 'hamilton' && r.interval);
    if (div.length) out.push(table('Modified divisors that work', ['Method', 'Any divisor between', 'Your divisor gives'], div.map(r => [A.METHOD_NAMES[r.m], `${num(r.interval.lo, 4)} and ${num(r.interval.hi, 4)}`, r.tried ? `${r.tried.join(', ')} (total ${r.tried.reduce((a, b) => a + b, 0)}: ${r.tried.reduce((a, b) => a + b, 0) === st.seats ? 'just right' : r.tried.reduce((a, b) => a + b, 0) > st.seats ? 'too many' : 'too few'})` : '—'])));
    if (x.cmp) {
      const c = x.cmp, n = c.names2.length;
      out.push(table(`Before and after (Hamilton's method): ${st.seats} items, then ${c.seats2}`, ['Group', 'Population before', 'Population after', ...(c.growth ? ['Growth'] : []), 'Items before', 'Items after', 'Change'],
        c.names2.map((g, i) => [g, i < st.groups.length ? num(st.groups[i].population, 0) : '—', num(c.pops2[i], 0), ...(c.growth ? [i < c.growth.length ? num(c.growth[i] * 100, 2) + '%' : '—'] : []),
          i < st.groups.length ? String(c.before[i]) : '—', String(c.after[i]), i < st.groups.length ? (c.after[i] - c.before[i] > 0 ? '+' : '') + (c.after[i] - c.before[i]) : 'new']), { rowHeaders: true }), h('p', { class: 'notice' }, c.note));
      if (c.share) out.push(h('p', { class: 'hint' }, `The new group's share at the old standard divisor ${num(c.share, 2)}: ${num(c.pops2[n - 1] / c.share, 2)} items.`));
    }
    if (x.alabama && x.alabama.losers.length) out.push(h('p', { class: 'notice warn' }, `Alabama paradox: with ${st.seats + 1} items, Hamilton's method gives ${x.alabama.after.join(', ')}, so ${x.alabama.losers.map(i => st.groups[i].name).join(', ')} loses an item.`));
    return h('div', null, out);
  },
  explain(x, st) {
    const out = [`Standard divisor s.d. = total population ÷ items = ${num(x.q.total, 0)} ÷ ${st.seats} = ${num(x.q.sd.toNumber(), 4)}.`,
      `Standard quotas s.q. = population ÷ s.d.: ${st.groups.map((g, i) => `${g.name} ${num(x.q.q[i].toNumber(), 4)}`).join(', ')}.`,
      `Lower quotas (round down) add to ${x.q.lower.reduce((a, b) => a + b, 0n)}; the quota rule says each group should get its lower or upper quota.`];
    for (const r of x.results) {
      if (r.m === 'hamilton') out.push(`Hamilton: give each group its lower quota; ${r.leftover} item(s) left go to the largest fractional parts (${r.order.slice(0, Math.max(r.leftover, 1)).map(i => st.groups[i].name).join(', ')}). Result: ${r.alloc.join(', ')}.` + (r.tie ? ' Two groups tie for the last item: choose a tie-breaking rule.' : ''));
      else if (r.alloc) out.push(`${A.METHOD_NAMES[r.m]}: find a modified divisor so the quotas, rounded ${({ jefferson: 'down', adams: 'up', webster: 'in the usual way (.5 rounds up)', hh: 'up when the quota is at least the geometric mean √(L(L + 1)) of its lower quota L and L + 1' })[r.m]}, add to ${st.seats}. Any divisor between ${num(r.interval.lo, 4)} and ${num(r.interval.hi, 4)} works, for example ${num(r.interval.suggest, 4)}. Result: ${r.alloc.join(', ')}.` + (r.ok.every(Boolean) ? '' : ' This breaks the quota rule.'));
    }
    return out;
  },
};
