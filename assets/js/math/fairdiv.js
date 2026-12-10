// Fair division with exact arithmetic. A fair share is 1/N of the whole by each person's own values.
import { Frac, F } from './frac.js';

// Continuous model: segments [[start, end], ...] (lengths in inches); values[player] = value of each segment,
// spread evenly within the segment.
export function pieceValue(segments, vals, a, b) {
  a = Frac.of(a); b = Frac.of(b);
  let v = F(0);
  segments.forEach(([s, e], k) => {
    const lo = a.gt(s) ? a : Frac.of(s), hi = b.lt(e) ? b : Frac.of(e);
    if (hi.gt(lo)) v = v.add(Frac.of(vals[k]).mul(hi.sub(lo)).div(Frac.of(e).sub(Frac.of(s))));
  });
  return v;
}
export function piecesValue(segments, vals, intervals) {
  return intervals.reduce((acc, [a, b]) => acc.add(pieceValue(segments, vals, a, b)), F(0));
}
export const totalValue = vals => vals.reduce((a, v) => a.add(Frac.of(v)), F(0));

// Smallest x >= start with value [start, x] equal to target (works across several intervals in order).
export function cutForValue(segments, vals, start, target) {
  target = Frac.of(target);
  let acc = F(0), x = Frac.of(start);
  for (let k = 0; k < segments.length; k++) {
    const [s, e] = segments[k].map(v => Frac.of(v));
    if (e.le(x)) continue;
    const lo = x.gt(s) ? x : s;
    const dens = Frac.of(vals[k]).div(e.sub(s));
    if (dens.n === 0n) continue;
    const segVal = dens.mul(e.sub(lo));
    if (acc.add(segVal).ge(target)) return lo.add(target.sub(acc).div(dens));
    acc = acc.add(segVal);
  }
  return null;
}
// Cut inside a union of intervals (in order) so the first part has the target value.
export function cutInIntervals(segments, vals, intervals, target) {
  target = Frac.of(target);
  let acc = F(0);
  for (const [a, b] of intervals) {
    const v = pieceValue(segments, vals, a, b);
    if (acc.add(v).ge(target)) return cutForValue(segments, vals, a, target.sub(acc));
    acc = acc.add(v);
  }
  return null;
}

export function dividerChooser(segments, values, divider, chooser, region = null) {
  const intervals = region || [[0, segments[segments.length - 1][1]]];
  const half = piecesValue(segments, values[divider], intervals).div(2);
  const c = cutInIntervals(segments, values[divider], intervals, half);
  const left = [], right = [];
  for (const [a, b] of intervals) {
    const A = Frac.of(a), B = Frac.of(b);
    if (B.le(c)) left.push([A, B]); else if (A.ge(c)) right.push([A, B]); else { left.push([A, c]); right.push([c, B]); }
  }
  const vl = piecesValue(segments, values[chooser], left), vr = piecesValue(segments, values[chooser], right);
  const choosesLeft = vl.ge(vr);
  return { cut: c, left, right, chooserValues: [vl, vr], chooserTakes: choosesLeft ? 'left' : 'right',
    result: { [chooser]: choosesLeft ? left : right, [divider]: choosesLeft ? right : left } };
}

// Lone Divider for three people. coin chooses which uncontested piece the divider takes in a conflict (0 or 1),
// and which chooser divides the combined pieces (0 or 1).
export function loneDivider3(segments, values, divider, choosers, coin = { piece: 0, divider: 0 }) {
  const L = segments[segments.length - 1][1];
  const fairD = totalValue(values[divider]).div(3);
  const c1 = cutForValue(segments, values[divider], 0, fairD);
  const c2 = cutForValue(segments, values[divider], c1, fairD);
  const pieces = [[F(0), c1], [c1, c2], [c2, Frac.of(L)]];
  const value = (p, k) => pieceValue(segments, values[p], ...pieces[k]);
  const declares = Object.fromEntries(choosers.map(p => [p, [0, 1, 2].filter(k => value(p, k).ge(totalValue(values[p]).div(3)))]));
  const [a, b] = choosers;
  for (const pa of declares[a]) for (const pb of declares[b]) {
    if (pa !== pb) {
      const pd = [0, 1, 2].find(k => k !== pa && k !== pb);
      return { cuts: [c1, c2], pieces, declares, conflict: false, assignment: { [a]: [pieces[pa]], [b]: [pieces[pb]], [divider]: [pieces[pd]] } };
    }
  }
  const contested = declares[a][0];
  const free = [0, 1, 2].filter(k => k !== contested);
  const dPiece = free[coin.piece % 2];
  const rest = [0, 1, 2].filter(k => k !== dPiece).map(k => pieces[k]);
  const newDivider = choosers[coin.divider % 2], newChooser = choosers[(coin.divider + 1) % 2];
  const dc = dividerChooser(segments, values, newDivider, newChooser, rest);
  return { cuts: [c1, c2], pieces, declares, conflict: true, dividerPiece: dPiece, combined: rest, second: { divider: newDivider, chooser: newChooser, ...dc },
    assignment: { [divider]: [pieces[dPiece]], ...dc.result } };
}

// Moving knife (table version): the knife moves left to right; the first person whose fair share is reached calls stop.
export function movingKnife(segments, values, players) {
  const L = Frac.of(segments[segments.length - 1][1]);
  let start = F(0), left = [...players];
  const steps = [];
  while (left.length > 1) {
    const share = p => totalValue(values[p]).div(players.length);
    const stops = left.map(p => ({ p, x: cutForValue(segments, values[p], start, share(p)) })).filter(s => s.x !== null);
    stops.sort((u, v) => u.x.cmp(v.x));
    if (!stops.length) break;
    const first = stops[0];
    const tie = stops.filter(s => s.x.eq(first.x)).map(s => s.p);
    steps.push({ from: start, to: first.x, gets: first.p, stops, tie: tie.length > 1 ? tie : null });
    start = first.x;
    left = left.filter(p => p !== first.p);
  }
  steps.push({ from: start, to: L, gets: left[0], stops: [], tie: null });
  return steps;
}

// Last Diminisher with honest players: each player in turn trims the current piece to their fair share
// if it is worth more than that to them; the last to trim takes it.
export function lastDiminisher(segments, values, players) {
  const L = Frac.of(segments[segments.length - 1][1]);
  let start = F(0), left = [...players];
  const rounds = [];
  const N = players.length;
  while (left.length > 2) {
    const fair = p => totalValue(values[p]).div(N);
    let cutter = left[0];
    let end = cutForValue(segments, values[cutter], start, fair(cutter));
    const trims = [{ p: cutter, to: end }];
    for (const p of left.slice(1)) {
      const v = pieceValue(segments, values[p], start, end);
      if (v.gt(fair(p))) { end = cutForValue(segments, values[p], start, fair(p)); cutter = p; trims.push({ p, to: end }); }
      else trims.push({ p, to: null });
    }
    rounds.push({ from: start, to: end, gets: cutter, trims });
    start = end;
    left = left.filter(p => p !== cutter);
  }
  const [d, c] = left;
  const dc = dividerChooser(segments, values, d, c, [[start, L]]);
  return { rounds, final: { divider: d, chooser: c, ...dc } };
}

// Sealed bids: bids[player][item] in whole dollars. Fair share = (sum of own bids)/N.
export function sealedBids(bids, players, items) {
  const N = players.length;
  const fs = Object.fromEntries(players.map(p => [p, F(items.reduce((a, i) => a + bids[p][i], 0), N)]));
  const winner = {}, ties = [];
  for (const i of items) {
    const top = Math.max(...players.map(p => bids[p][i]));
    const w = players.filter(p => bids[p][i] === top);
    if (w.length > 1) ties.push(i);
    winner[i] = w[0];
  }
  const recv = Object.fromEntries(players.map(p => [p, items.filter(i => winner[i] === p).reduce((a, i) => a + bids[p][i], 0)]));
  const pay = Object.fromEntries(players.map(p => [p, F(recv[p]).sub(fs[p])]));
  const surplus = players.reduce((a, p) => a.add(pay[p]), F(0));
  const share = surplus.div(N);
  const finalCash = Object.fromEntries(players.map(p => [p, pay[p].neg().add(share)]));
  const finalValue = Object.fromEntries(players.map(p => [p, F(recv[p]).add(finalCash[p])]));
  return { fs, winner, ties, recv, pay, surplus, share, finalCash, finalValue };
}
// Score a sealed-bids outcome by a player's true values.
export function trueOutcome(result, truth, player, items) {
  return items.filter(i => result.winner[i] === player).reduce((a, i) => a.add(F(truth[player][i])), F(0)).add(result.finalCash[player]);
}

// Adjusted Winner for two players, 100 points each. Tied items must be assigned by the caller (tieAssign).
export function adjustedWinner(points, items, [A, B], tieAssign = {}) {
  const ties = items.filter(i => points[A][i] === points[B][i] && !(i in tieAssign));
  if (ties.length) return { needsTieRule: ties };
  const owner = Object.fromEntries(items.map(i => [i, i in tieAssign ? tieAssign[i] : (points[A][i] > points[B][i] ? A : B)]));
  const share = { [A]: Object.fromEntries(items.map(i => [i, F(owner[i] === A ? 1 : 0)])) };
  const tot = p => items.reduce((acc, i) => acc.add(F(points[p][i]).mul(p === A ? share[A][i] : F(1).sub(share[A][i]))), F(0));
  const initial = { [A]: tot(A), [B]: tot(B) };
  const steps = [];
  const leader = initial[A].gt(initial[B]) ? A : initial[B].gt(initial[A]) ? B : null;
  if (leader) {
    const other = leader === A ? B : A;
    const held = items.filter(i => owner[i] === leader).map(i => ({ i, ratio: F(points[leader][i], Math.max(points[other][i], 0) || 1) }))
      .sort((u, v) => u.ratio.cmp(v.ratio));
    for (const { i } of held) {
      const tl = tot(leader), to = tot(other);
      if (tl.le(to)) break;
      const fNeeded = tl.sub(to).div(F(points[leader][i] + points[other][i]));
      const giveFrac = fNeeded.ge(1) ? F(1) : fNeeded;
      // move giveFrac of item i from leader to other
      share[A][i] = leader === A ? share[A][i].sub(giveFrac) : share[A][i].add(giveFrac);
      steps.push({ item: i, from: leader, to: other, fraction: giveFrac, equation: fNeeded.lt(1) });
      if (fNeeded.le(1)) break;
    }
  }
  return { owner, initial, steps, shareA: share[A], final: { [A]: tot(A), [B]: tot(B) } };
}
export { Frac, F };
