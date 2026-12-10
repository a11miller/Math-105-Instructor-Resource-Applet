// Fair Division Lab (FD-B1 to FD-D4). A fair share is 1/N of the whole by each person's own values (exact arithmetic).
import { h, field, numInput, table, button, add } from '../lib/dom.js';
import { strip, barChart } from '../lib/chart.js';
import { num, money, parseNum } from '../lib/format.js';
import * as FD from '../math/fairdiv.js';
import { F } from '../math/frac.js';

const MODS = [['dc', 'Divider-Chooser (2 people)'], ['lone', 'Lone Divider (3 people)'], ['ld', 'Last Diminisher (3–5 people)'], ['knife', 'Moving Knife (table version)'], ['unfair', 'A method that can fail'], ['sealed', 'Sealed Bids'], ['strategic', 'Sealed Bids: bidding unfairly'], ['aw', 'Adjusted Winner (2 people)']];
const SEG = [[0, 4], [4, 8], [8, 12]];
const LABELS = ['Chocolate', 'Vanilla', 'Strawberry'];
const n2 = f => num(f.toNumber(), 2);
const pieceText = ps => ps.map(([a, b]) => `${n2(F(0).add(a))}–${n2(F(0).add(b))} in`).join(' and ');
const continuous = m => ['dc', 'lone', 'ld', 'knife', 'unfair'].includes(m);

export const spec = {
  name: 'Fair Division Lab',
  blurb: 'Continuous methods on a three-flavor cake and discrete methods with bids or points. All data are made-up.',
  presetTools: ['Fair Division Lab'],
  defaultState: () => ({ module: 'lone', values: { Dana: [4, 4, 10], Eli: [9, 3, 3], Fay: [3, 9, 6] }, divider: 'Dana', coinPiece: 0, coinDivider: 1,
    players: ['Ava', 'Ben', 'Cam'], items: ['Boat', 'Piano', 'Kayaks', 'Painting'], bids: { Ava: { Boat: 9000, Piano: 2400, Kayaks: 900, Painting: 1200 }, Ben: { Boat: 7500, Piano: 3300, Kayaks: 1200, Painting: 600 }, Cam: { Boat: 8400, Piano: 2700, Kayaks: 1500, Painting: 900 } },
    player: 'Ben', item: 'Boat', tryBid: 9300,
    awItems: ['House', 'Car', 'Boat', 'Savings'], points: { P1: { House: 40, Car: 15, Boat: 10, Savings: 35 }, P2: { House: 30, Car: 25, Boat: 20, Savings: 25 } } }),
  fromPreset(p) {
    const i = p.inputs, d = this.defaultState();
    if (p.id === 'cake-divider-chooser') return { ...d, module: 'dc', values: i.values, divider: i.divider };
    if (p.id.startsWith('cake-lone-divider')) return { ...d, module: 'lone', values: i.values, divider: i.divider, coinPiece: 0, coinDivider: 1 };
    if (p.id === 'cabin-strategic-bid') return { ...d, module: 'strategic', bids: JSON.parse(JSON.stringify(i.truth)), players: Object.keys(i.truth), items: Object.keys(i.truth[Object.keys(i.truth)[0]]), player: i.player, item: i.item, tryBid: i.bidsToTry[i.bidsToTry.length - 1] };
    if (i.bids) return { ...d, module: 'sealed', players: i.players, items: i.items, bids: JSON.parse(JSON.stringify(i.bids)) };
    return d;
  },
  renderInputs(el, st, set, rebuild) {
    const sel = (label, value, opts, onChange) => { const x = h('select', null, opts.map(([v, t]) => h('option', { value: String(v), selected: String(value) === String(v) }, t))); x.addEventListener('change', () => onChange(x.value)); return field(label, x); };
    add(el, sel('Method', st.module, MODS, v => { st.module = v; rebuild(); }));
    if (continuous(st.module)) {
      add(el, h('p', { class: 'hint' }, 'Cake: chocolate 0–4 in, vanilla 4–8 in, strawberry 8–12 in. Each person\'s value of each whole section (spread evenly within it):'));
      const names = Object.keys(st.values);
      const grid = h('table', { class: 'data' }, h('thead', null, h('tr', null, h('th', null, 'Person'), LABELS.map(l => h('th', { scope: 'col' }, l)))),
        h('tbody', null, names.map(p => h('tr', null, h('th', { scope: 'row' }, p), st.values[p].map((v, k) => { const x = numInput(v, { min: 0 }); x.setAttribute('aria-label', `${p}, ${LABELS[k]}`); x.addEventListener('input', () => { st.values[p][k] = Math.max(0, parseNum(x.value) || 0); set({}); }); return h('td', null, x); })))));
      add(el, h('div', { class: 'table-wrap' }, grid));
      const nmI = h('input', { type: 'text', value: '', placeholder: 'Name' });
      add(el, h('div', { class: 'btn-row' }, nmI, button('Add person', () => { const n = nmI.value.trim(); if (n && !st.values[n]) { st.values[n] = [5, 5, 5]; rebuild(); } }, { class: 'btn small secondary' }), names.length > 2 ? button('Remove last person', () => { delete st.values[names[names.length - 1]]; if (!st.values[st.divider]) st.divider = Object.keys(st.values)[0]; rebuild(); }, { class: 'btn small secondary' }) : null));
      if (['dc', 'lone'].includes(st.module)) add(el, sel('Divider', st.divider, names.map(n => [n, n]), v => { st.divider = v; set({}); }));
      if (st.module === 'lone') add(el, sel('If there is a conflict, the divider takes', st.coinPiece, [[0, 'the first uncontested piece'], [1, 'the second uncontested piece']], v => { st.coinPiece = Number(v); set({}); }),
        sel('and the new divider is', st.coinDivider, [[0, 'the first chooser'], [1, 'the second chooser']], v => { st.coinDivider = Number(v); set({}); }), h('p', { class: 'hint' }, 'These two choices stand in for coin flips.'));
    } else if (st.module === 'aw') {
      add(el, h('p', { class: 'hint' }, 'Each person spreads 100 points over the items.'));
      const grid = h('table', { class: 'data' }, h('thead', null, h('tr', null, h('th', null, 'Item'), ['P1', 'P2'].map(p => h('th', { scope: 'col' }, p)))),
        h('tbody', null, st.awItems.map(it => h('tr', null, h('th', { scope: 'row' }, it), ['P1', 'P2'].map(p => { const x = numInput(st.points[p][it], { min: 0 }); x.setAttribute('aria-label', `${p}, ${it}`); x.addEventListener('input', () => { st.points[p][it] = Math.max(0, Math.round(parseNum(x.value) || 0)); set({}); }); return h('td', null, x); })))));
      add(el, h('div', { class: 'table-wrap' }, grid));
    } else {
      const grid = h('table', { class: 'data' }, h('thead', null, h('tr', null, h('th', null, 'Item'), st.players.map(p => h('th', { scope: 'col' }, p)))),
        h('tbody', null, st.items.map(it => h('tr', null, h('th', { scope: 'row' }, it), st.players.map(p => { const x = numInput(st.bids[p][it], { min: 0 }); x.setAttribute('aria-label', `${p}, ${it}`); x.addEventListener('input', () => { st.bids[p][it] = Math.max(0, Math.round(parseNum(x.value) || 0)); set({}); }); return h('td', null, x); })))));
      add(el, h('p', { class: 'hint' }, st.module === 'strategic' ? 'These are everyone\'s true values (dollars).' : 'Sealed bids in whole dollars.'), h('div', { class: 'table-wrap' }, grid));
      if (st.module === 'strategic') {
        add(el, sel('Player who changes a bid', st.player, st.players.map(p => [p, p]), v => { st.player = v; set({}); }), sel('Item', st.item, st.items.map(i => [i, i]), v => { st.item = v; set({}); }));
        const b = numInput(st.tryBid, { min: 0, step: 100 });
        b.addEventListener('input', () => set({ tryBid: Math.round(parseNum(b.value) || 0) }));
        add(el, field('Bid they submit instead ($)', b));
      }
    }
  },
  compute(st) {
    if (continuous(st.module)) {
      const names = Object.keys(st.values);
      for (const p of names) if (st.values[p].reduce((a, b) => a + b, 0) <= 0) throw new Error(`${p} must value the cake at more than 0.`);
      const fair = p => FD.totalValue(st.values[p]).div(names.length);
      if (st.module === 'dc') {
        if (names.length !== 2) throw new Error('Divider-Chooser uses exactly 2 people.');
        const chooser = names.find(n => n !== st.divider);
        const r = FD.dividerChooser(SEG, st.values, st.divider, chooser);
        return { m: 'dc', names, chooser, r, shares: Object.fromEntries(names.map(p => [p, FD.piecesValue(SEG, st.values[p], r.result[p])])), fair: Object.fromEntries(names.map(p => [p, fair(p)])) };
      }
      if (st.module === 'lone') {
        if (names.length !== 3) throw new Error('This Lone Divider demonstration uses exactly 3 people.');
        const choosers = names.filter(n => n !== st.divider);
        const r = FD.loneDivider3(SEG, st.values, st.divider, choosers, { piece: st.coinPiece, divider: st.coinDivider });
        return { m: 'lone', names, choosers, r, shares: Object.fromEntries(names.map(p => [p, FD.piecesValue(SEG, st.values[p], r.assignment[p])])), fair: Object.fromEntries(names.map(p => [p, fair(p)])) };
      }
      if (st.module === 'ld') {
        if (names.length < 3 || names.length > 5) throw new Error('Last Diminisher here uses 3 to 5 people.');
        const r = FD.lastDiminisher(SEG, st.values, names);
        const got = Object.fromEntries([...r.rounds.map(x => [x.gets, [[x.from, x.to]]]), ...Object.entries(r.final.result)]);
        return { m: 'ld', names, r, got, shares: Object.fromEntries(names.map(p => [p, FD.piecesValue(SEG, st.values[p], got[p])])), fair: Object.fromEntries(names.map(p => [p, fair(p)])) };
      }
      if (st.module === 'knife') {
        const steps = FD.movingKnife(SEG, st.values, names);
        const got = Object.fromEntries(steps.map(s => [s.gets, [[s.from, s.to]]]));
        return { m: 'knife', names, steps, got, shares: Object.fromEntries(names.map(p => [p, FD.piecesValue(SEG, st.values[p], got[p])])), fair: Object.fromEntries(names.map(p => [p, fair(p)])) };
      }
      if (st.module === 'unfair') {
        const N = names.length, w = F(12, N);
        const pieces = Array.from({ length: N }, (_, k) => [w.mul(k), w.mul(k + 1)]);
        const left = [...pieces.keys()], got = {};
        for (const p of names) {
          left.sort((a, b) => FD.pieceValue(SEG, st.values[p], ...pieces[b]).cmp(FD.pieceValue(SEG, st.values[p], ...pieces[a])));
          got[p] = [pieces[left.shift()]];
        }
        return { m: 'unfair', names, got, shares: Object.fromEntries(names.map(p => [p, FD.piecesValue(SEG, st.values[p], got[p])])), fair: Object.fromEntries(names.map(p => [p, fair(p)])) };
      }
    }
    if (st.module === 'aw') {
      for (const p of ['P1', 'P2']) { const t = st.awItems.reduce((a, i) => a + st.points[p][i], 0); if (t !== 100) throw new Error(`${p}'s points must add to 100 (now ${t}).`); }
      const r = FD.adjustedWinner(st.points, st.awItems, ['P1', 'P2']);
      return { m: 'aw', r };
    }
    const r = FD.sealedBids(st.bids, st.players, st.items);
    const res = { m: st.module, r };
    if (st.module === 'strategic') {
      const b2 = JSON.parse(JSON.stringify(st.bids));
      b2[st.player][st.item] = st.tryBid;
      const r2 = FD.sealedBids(b2, st.players, st.items);
      res.r2 = r2; res.honest = FD.trueOutcome(r, st.bids, st.player, st.items); res.strategic = FD.trueOutcome(r2, st.bids, st.player, st.items);
    }
    return res;
  },
  summary(x, st) {
    if (continuous(x.m)) return x.names.map(p => `${p}: ${n2(x.shares[p])} (fair share ${n2(x.fair[p])}${x.shares[p].ge(x.fair[p]) ? '' : ', LESS than a fair share'})`).join('; ') + '.';
    if (x.m === 'aw') return x.r.needsTieRule ? `Tied items (${x.r.needsTieRule.join(', ')}): assign each to a person before the method can run.` : `Final points: P1 ${n2(x.r.final.P1)}, P2 ${n2(x.r.final.P2)}.`;
    const r = x.r;
    let s = st.players.map(p => `${p} ${r.finalCash[p].lt(0) ? 'pays ' + money(-r.finalCash[p].toNumber()) : 'receives ' + money(r.finalCash[p].toNumber())}`).join('; ') + `. Surplus ${money(r.surplus.toNumber())}, ${money(r.share.toNumber())} each.`;
    if (r.ties.length) s += ` Tied highest bids on ${r.ties.join(', ')}: choose a tie-breaking rule.`;
    if (x.m === 'strategic') s = `Judged by true values, ${st.player} ends with ${money(x.honest.toNumber())} when bidding honestly and ${money(x.strategic.toNumber())} when bidding ${money(st.tryBid)} on the ${st.item}.`;
    return s;
  },
  visual(x, st) {
    if (continuous(x.m)) {
      const cuts = x.m === 'lone' ? x.r.cuts.map(c => c.toNumber()) : x.m === 'dc' ? [x.r.cut.toNumber()] : x.m === 'ld' ? x.r.rounds.map(r => r.to.toNumber()).concat([x.r.final.cut.toNumber()]) : x.m === 'knife' ? x.steps.slice(0, -1).map(s => s.to.toNumber()) : x.names.slice(1).map((_, k) => 12 * (k + 1) / x.names.length);
      return h('div', null, strip({ segments: SEG, labels: LABELS, cuts, title: 'The cake and the cuts', desc: `Cuts at ${cuts.map(c => num(c, 2)).join(', ')} inches` }), this.table(x, st));
    }
    if (x.m === 'aw') return this.table(x, st);
    return h('div', null, barChart({ labels: st.players, series: [{ name: 'Fair share', values: st.players.map(p => x.r.fs[p].toNumber()) }, { name: 'Final value (own bids)', values: st.players.map(p => x.r.finalValue[p].toNumber()) }], title: 'Fair share and final value for each person', desc: this.summary(x, st), fmtY: v => money(v, 0) }), this.table(x, st));
  },
  table(x, st) {
    if (continuous(x.m)) {
      const got = x.m === 'lone' ? x.r.assignment : x.m === 'dc' ? x.r.result : x.got;
      const out = [table('Who gets what', ['Person', 'Piece', 'Value to them', 'Fair share', 'At least fair?'], x.names.map(p => [p, pieceText(got[p]), n2(x.shares[p]), n2(x.fair[p]), x.shares[p].ge(x.fair[p]) ? 'Yes' : 'No']))];
      if (x.m === 'lone') out.unshift(table('The divider\'s three pieces, valued by each person', ['Person', ...x.r.pieces.map((p, k) => `Piece ${k + 1} (${pieceText([p])})`)], x.names.map(p => [p, ...x.r.pieces.map(pc => n2(FD.pieceValue(SEG, st.values[p], ...pc)))])));
      return h('div', null, out);
    }
    if (x.m === 'aw') {
      if (x.r.needsTieRule) return h('p', { class: 'notice warn' }, `Both people gave equal points to ${x.r.needsTieRule.join(', ')}. Decide who receives each tied item first, following your course text.`);
      return h('div', null, table('Adjusted Winner', ['Item', 'P1 points', 'P2 points', 'Initially to', 'P1 keeps'], st.awItems.map(i => [i, st.points.P1[i], st.points.P2[i], x.r.owner[i], `${num(x.r.shareA[i].toNumber() * 100, 2)}%`])),
        table('Totals', ['Stage', 'P1', 'P2'], [['Initial', n2(x.r.initial.P1), n2(x.r.initial.P2)], ['Final', n2(x.r.final.P1), n2(x.r.final.P2)]]));
    }
    const r = x.r;
    const rows = st.players.map(p => [p, money(r.fs[p].toNumber()), st.items.filter(i => r.winner[i] === p).join(', ') || '—', money(r.recv[p]), r.pay[p].ge(0) ? 'pays in ' + money(r.pay[p].toNumber()) : 'takes out ' + money(-r.pay[p].toNumber()), r.finalCash[p].ge(0) ? 'receives ' + money(r.finalCash[p].toNumber()) : 'pays ' + money(-r.finalCash[p].toNumber()), money(r.finalValue[p].toNumber())]);
    const out = [table('Sealed Bids', ['Person', 'Fair share', 'Items won', 'Value of items', 'Initial allocation', 'Final cash', 'Final value (own bids)'], rows)];
    if (x.m === 'strategic') out.push(table(`${st.player}'s outcome judged by true values`, ['Bid on the ' + st.item, `${st.item} goes to`, `${st.player}'s true outcome`], [[money(st.bids[st.player][st.item]) + ' (honest)', r.winner[st.item], money(x.honest.toNumber())], [money(st.tryBid), x.r2.winner[st.item], money(x.strategic.toNumber())]]));
    return h('div', null, out);
  },
  explain(x, st) {
    if (x.m === 'dc') return [`Fair share: half of each person's own total.`, `${st.divider} cuts at ${n2(x.r.cut)} in so both parts are worth the same to them.`, `${x.chooser} values the parts at ${n2(x.r.chooserValues[0])} and ${n2(x.r.chooserValues[1])} and takes the ${x.r.chooserTakes} part.`, 'Each person gets at least half by their own values.'];
    if (x.m === 'lone') {
      const out = [`Fair share: one-third of each person's own total.`, `${st.divider} cuts at ${n2(x.r.cuts[0])} in and ${n2(x.r.cuts[1])} in, making three pieces equal in their own eyes.`,
        ...x.choosers.map(p => `${p} declares every piece worth at least a fair share: piece ${x.r.declares[p].map(k => k + 1).join(' and piece ')}.`)];
      if (!x.r.conflict) out.push('No conflict: each chooser gets a declared piece and the divider gets the remaining piece.');
      else out.push(`Conflict: both choosers want only piece ${x.r.declares[x.choosers[0]][0] + 1}. The divider takes uncontested piece ${x.r.dividerPiece + 1}.`, `The other two pieces are combined; ${x.r.second.divider} divides them (cut at ${n2(x.r.second.cut)} in) and ${x.r.second.chooser} chooses (Divider-Chooser).`);
      return out;
    }
    if (x.m === 'ld') return [...x.r.rounds.map((r, k) => `Round ${k + 1}: starting at ${n2(r.from)} in, ${r.trims.map(t => (t.to ? `${t.p} trims to ${n2(t.to)} in` : `${t.p} passes`)).join('; ')}. ${r.gets} was last to trim and takes ${n2(r.from)}–${n2(r.to)} in.`), `The last two use Divider-Chooser: ${x.r.final.divider} cuts at ${n2(x.r.final.cut)} in and ${x.r.final.chooser} chooses.`];
    if (x.m === 'knife') return x.steps.map(s => (s.stops.length ? `The knife moves from ${n2(s.from)} in; ${s.gets} calls stop first at ${n2(s.to)} in and takes that piece.` + (s.tie ? ` (Tie between ${s.tie.join(' and ')}: choose a rule.)` : '') : `${s.gets} takes the rest, ${n2(s.from)}–${n2(s.to)} in.`));
    if (x.m === 'unfair') return ['The cake is cut into equal-size pieces, and people pick in turn.', 'Each person picks the remaining piece worth the most to them.', 'Equal size is not equal value: a person who picks late can end with less than a fair share by their own values.'];
    if (x.m === 'aw') return x.r.needsTieRule ? ['Assign tied items first.'] : ['Each item first goes to the person who gave it more points.', `Initial totals: P1 ${n2(x.r.initial.P1)}, P2 ${n2(x.r.initial.P2)}.`, ...x.r.steps.map(s => s.equation ? `Move part of the ${s.item}: solve so both totals are equal; ${s.from} gives ${num(s.fraction.toNumber() * 100, 2)}% of it to ${s.to}.` : `Move all of the ${s.item} from ${s.from} to ${s.to} (smallest ratio first).`), `Final totals: P1 ${n2(x.r.final.P1)}, P2 ${n2(x.r.final.P2)} (equitable).`];
    const r = x.r;
    return [`Fair share = (sum of own bids) ÷ ${st.players.length}: ${st.players.map(p => `${p} ${money(r.fs[p].toNumber())}`).join(', ')}.`, `Each item goes to the highest bidder: ${st.items.map(i => `${i} to ${r.winner[i]}`).join(', ')}.`,
      `Initial allocation: items worth more than your fair share → pay the difference in; worth less → take the difference out.`, `Surplus left in the holding pile: ${money(r.surplus.toNumber())}, split equally: ${money(r.share.toNumber())} each.`, 'Everyone ends with their fair share plus an equal share of the surplus, by their own bids.',
      ...(x.m === 'strategic' ? ['Strategic bidding is scored by true values: if the inflated bid wins the item, the player pays based on a value they do not really have.'] : [])];
  },
};
