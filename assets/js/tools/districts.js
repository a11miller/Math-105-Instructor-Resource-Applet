// District Grid (VA-G1 to VA-G4, Encouraged): draw equal-size, connected districts on a grid of voters
// and compare the seats each party wins with its share of the vote. Neutral, made-up parties A and B.
import { h, field, table, button, add } from '../lib/dom.js';
import { barChart } from '../lib/chart.js';
import { num } from '../lib/format.js';

const SHAPE = { A: '●', B: '■' };
const PARTY = { A: 'Party A', B: 'Party B' };

export function analyze(rows, cols, voters, districts, k) {
  const n = rows * cols, size = n / k;
  const ds = Array.from({ length: k }, (_, i) => ({ d: i + 1, cells: [], A: 0, B: 0 }));
  let unassigned = 0;
  for (let i = 0; i < n; i++) {
    const d = districts[i];
    if (!(d >= 1 && d <= k)) { unassigned++; continue; }
    ds[d - 1].cells.push(i);
    ds[d - 1][voters[i]]++;
  }
  for (const x of ds) {
    x.size = x.cells.length;
    x.winner = x.A > x.B ? 'A' : x.B > x.A ? 'B' : (x.size ? 'tie' : '—');
    x.connected = connected(x.cells, rows, cols);
  }
  const votes = { A: [...voters].filter(v => v === 'A').length, B: [...voters].filter(v => v === 'B').length };
  const seats = { A: ds.filter(x => x.winner === 'A').length, B: ds.filter(x => x.winner === 'B').length, tie: ds.filter(x => x.winner === 'tie').length };
  const problems = [];
  if (unassigned) problems.push(`${unassigned} voter${unassigned > 1 ? 's are' : ' is'} not in a district`);
  for (const x of ds) {
    if (x.size !== size) problems.push(`district ${x.d} has ${x.size} voters (it should have ${size})`);
    else if (!x.connected) problems.push(`district ${x.d} is not connected`);
  }
  return { n, size, ds, votes, seats, problems, valid: problems.length === 0 };
}

function connected(cells, rows, cols) {
  if (cells.length <= 1) return true;
  const set = new Set(cells), seen = new Set([cells[0]]), stack = [cells[0]];
  while (stack.length) {
    const c = stack.pop(), r = Math.floor(c / cols), q = c % cols;
    for (const [dr, dq] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const rr = r + dr, qq = q + dq, nb = rr * cols + qq;
      if (rr >= 0 && rr < rows && qq >= 0 && qq < cols && set.has(nb) && !seen.has(nb)) { seen.add(nb); stack.push(nb); }
    }
  }
  return seen.size === cells.length;
}

export const spec = {
  name: 'District Grid',
  blurb: 'Draw equal-size, connected voting districts on a grid of made-up voters for Party A and Party B, then compare seats won with share of the vote. A neutral, nonpartisan activity.',
  presetTools: ['District Grid'],
  defaultState: () => ({ rows: 5, cols: 5, k: 5, voters: 'AAABB'.repeat(5), districts: '0'.repeat(25), paint: 1, sel: 0 }),
  fromPreset(p) { return { ...this.defaultState(), ...p.inputs }; },
  renderInputs(el, st, set, rebuild) {
    const n = st.rows * st.cols;
    const dArr = () => [...String(st.districts).padEnd(n, '0')].map(Number);
    const paint = h('select', null, Array.from({ length: st.k }, (_, i) => h('option', { value: String(i + 1), selected: st.paint === i + 1 }, `District ${i + 1}`)));
    paint.addEventListener('change', () => { st.paint = Number(paint.value); });
    add(el, h('p', { class: 'hint' }, `Each square is one voter: ${SHAPE.A} A = Party A, ${SHAPE.B} B = Party B. Make ${st.k} districts of ${n / st.k} connected squares each.`),
      field('Assign squares to', paint, 'Click or press Enter on a square to assign it. With the keyboard: arrow keys move, a number key 1–' + st.k + ' assigns, 0 clears.'));
    const grid = h('table', { class: 'district-grid', role: 'grid', 'aria-label': 'Voter grid' });
    const cells = [];
    const assign = (i, d) => { const a = dArr(); a[i] = d; st.districts = a.join(''); st.sel = i; set({}); refresh(); };
    const refresh = () => {
      const a = dArr();
      cells.forEach((b, i) => {
        const v = st.voters[i];
        const vis = `${SHAPE[v]} ${v}${a[i] ? ' · ' + a[i] : ''}`;
        b.textContent = vis;
        b.className = `cell party-${v} ${a[i] ? 'd' + a[i] : 'd0'}`;
        // the visible text starts the accessible name (WCAG 2.5.3, label in name)
        b.setAttribute('aria-label', `${vis}: row ${Math.floor(i / st.cols) + 1}, column ${(i % st.cols) + 1}, ${PARTY[v]} voter, ${a[i] ? 'district ' + a[i] : 'no district'}`);
        b.tabIndex = i === st.sel ? 0 : -1;
      });
    };
    for (let r = 0; r < st.rows; r++) {
      const tr = h('tr', { role: 'row' });
      for (let c = 0; c < st.cols; c++) {
        const i = r * st.cols + c;
        const b = h('button', { type: 'button' });
        b.addEventListener('click', () => assign(i, st.paint));
        b.addEventListener('keydown', e => {
          let j = null;
          if (e.key === 'ArrowRight' && c < st.cols - 1) j = i + 1;
          if (e.key === 'ArrowLeft' && c > 0) j = i - 1;
          if (e.key === 'ArrowDown' && r < st.rows - 1) j = i + st.cols;
          if (e.key === 'ArrowUp' && r > 0) j = i - st.cols;
          if (j !== null) { e.preventDefault(); st.sel = j; refresh(); cells[j].focus(); return; }
          const d = Number(e.key);
          if (/^[0-9]$/.test(e.key) && d <= st.k) { e.preventDefault(); assign(i, d); cells[i].focus(); }
        });
        cells.push(b);
        add(tr, h('td', { role: 'gridcell' }, b));
      }
      add(grid, tr);
    }
    refresh();
    add(el, h('div', { class: 'table-wrap' }, grid), h('div', { class: 'btn-row' }, button('Clear all districts', () => { st.districts = '0'.repeat(n); rebuild(); }, { class: 'btn small secondary' })));
  },
  compute(st) {
    const n = st.rows * st.cols;
    if (!Number.isInteger(st.k) || st.k < 2 || n % st.k) throw new Error('The number of districts must divide the number of voters evenly.');
    if (String(st.voters).length !== n || /[^AB]/.test(st.voters)) throw new Error('Every square must be a Party A or Party B voter.');
    return analyze(st.rows, st.cols, st.voters, [...String(st.districts).padEnd(n, '0')].map(Number), st.k);
  },
  summary(x, st) {
    const share = v => num(100 * v / x.n, 2) + '%';
    let s = `Party A has ${x.votes.A} of ${x.n} votes (${share(x.votes.A)}); Party B has ${x.votes.B} (${share(x.votes.B)}).`;
    if (!x.valid) return s + ` This map breaks the rules: ${x.problems.join('; ')}.`;
    s += ` Seats: Party A wins ${x.seats.A} of ${st.k} districts (${num(100 * x.seats.A / st.k, 2)}%), Party B wins ${x.seats.B}` + (x.seats.tie ? `, and ${x.seats.tie} tied` : '') + '.';
    return s + ` All ${st.k} districts have ${x.size} voters and are connected.`;
  },
  visual(x, st) {
    return h('div', null, barChart({ labels: ['Party A', 'Party B'], series: [{ name: 'Share of votes (%)', values: [100 * x.votes.A / x.n, 100 * x.votes.B / x.n] }, { name: 'Share of seats (%)', values: [100 * x.seats.A / st.k, 100 * x.seats.B / st.k] }], title: 'Votes and seats', desc: this.summary(x, st), fmtY: v => num(v, 0) }), this.table(x, st));
  },
  table(x, st) {
    return table('Districts', ['District', 'Voters', 'Party A', 'Party B', 'Winner', 'Connected?'], x.ds.map(d => [String(d.d), String(d.size), String(d.A), String(d.B), d.winner === 'tie' ? 'tie' : d.winner === '—' ? '—' : PARTY[d.winner], d.size ? (d.connected ? 'Yes' : 'No') : '—']));
  },
  explain(x, st) {
    return ['Rules: every voter is in exactly one district; districts have equal numbers of voters; each district is connected (squares touch along a side).',
      `Votes: Party A ${x.votes.A}, Party B ${x.votes.B}, out of ${x.n}.`,
      'In each district, the party with more voters wins that seat.',
      `Seat share vs vote share: Party A wins ${x.seats.A} of ${st.k} seats with ${num(100 * x.votes.A / x.n, 2)}% of the votes.`,
      'Packing puts many of one party\'s voters into a few districts it wins by a lot; cracking spreads them across districts where they fall short. Both can make seat shares very different from vote shares.'];
  },
};
