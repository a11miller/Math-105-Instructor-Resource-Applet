// Apportionment with exact arithmetic. Course terms: standard divisor (s.d.), standard quota (s.q.),
// lower and upper quota. Ties are reported instead of broken.
import { Frac, F } from './frac.js';

export function quotas(pops, seats) {
  const tot = pops.reduce((a, b) => a + b, 0);
  const sd = F(tot, seats);
  const q = pops.map(p => F(p).div(sd));
  return { total: tot, sd, q, lower: q.map(x => x.floor()), upper: q.map(x => x.ceil()) };
}

export function hamilton(pops, seats) {
  const { q, lower } = quotas(pops, seats);
  const alloc = lower.map(Number);
  const left = seats - alloc.reduce((a, b) => a + b, 0);
  const frac = q.map((x, i) => ({ i, f: x.sub(F(lower[i])) })).sort((a, b) => b.f.cmp(a.f));
  let tie = null;
  if (left > 0 && left < frac.length && frac[left - 1].f.eq(frac[left].f)) tie = frac.filter(x => x.f.eq(frac[left - 1].f)).map(x => x.i);
  for (let k = 0; k < left; k++) alloc[frac[k].i] += 1;
  return { alloc, leftover: left, order: frac.map(x => x.i), tie };
}

// Divisor methods by priority (highest-averages) sequences, which give the same results as
// searching for a modified divisor: Jefferson (round down), Adams (round up), Webster (round to nearest),
// Huntington-Hill (round at the geometric mean, compared exactly by squaring).
function priority(method, p, a) {
  const P = F(p);
  if (method === 'jefferson') return { v: P.div(F(a + 1)), sq: false };
  if (method === 'adams') return { v: a === 0 ? null : P.div(F(a)), sq: false };
  if (method === 'webster') return { v: P.div(F(2 * a + 1, 2)), sq: false };
  if (method === 'hh') return { v: a === 0 ? null : P.mul(P).div(F(a * (a + 1))), sq: true };
  throw new Error('Unknown method ' + method);
}

export function divisorMethod(method, pops, seats) {
  const k = pops.length;
  const start = (method === 'adams' || method === 'hh') ? 1 : 0;
  const alloc = Array(k).fill(start);
  if (start * k > seats) return { alloc: null, tie: null, error: 'There are fewer items than groups; this method gives every group at least one item.' };
  let tie = null;
  while (alloc.reduce((a, b) => a + b, 0) < seats) {
    let best = -1, bestV = null, tied = [];
    for (let i = 0; i < k; i++) {
      const pr = priority(method, pops[i], alloc[i]).v;
      if (pr === null) continue;
      const c = bestV === null ? 1 : pr.cmp(bestV);
      if (c > 0) { best = i; bestV = pr; tied = [i]; } else if (c === 0) tied.push(i);
    }
    const remaining = seats - alloc.reduce((a, b) => a + b, 0);
    if (tied.length > remaining) tie = tied;
    alloc[best] += 1;
  }
  return { alloc, tie, interval: divisorInterval(method, pops, alloc) };
}

// Range of modified divisors that produce this allocation (decimal, for display).
export function divisorInterval(method, pops, alloc) {
  let lo = 0, hi = Infinity;
  pops.forEach((p, i) => {
    const a = alloc[i];
    const up = cut(method, a), down = cut(method, a - 1);
    // group keeps a seats while p/d rounds to a: need p/d < cut(a) boundary above and >= boundary below
    if (up !== null) lo = Math.max(lo, p / up);
    if (down !== null && down > 0) hi = Math.min(hi, p / down);
  });
  return { lo, hi, suggest: Number.isFinite(hi) ? (lo + hi) / 2 : lo * 1.01 };
}
// Quota value at which the rounding changes from a to a + 1.
function cut(method, a) {
  if (a < 0) return null;
  if (method === 'jefferson') return a + 1;
  if (method === 'adams') return a;
  if (method === 'webster') return a + 0.5;
  if (method === 'hh') return Math.sqrt(a * (a + 1));
  return null;
}

export function roundWithDivisor(method, pops, d) {
  return pops.map(p => {
    const q = p / d, L = Math.floor(q);
    if (method === 'jefferson') return L;
    if (method === 'adams') return Math.ceil(q - 1e-12);
    if (method === 'webster') return q - L >= 0.5 ? L + 1 : L;
    if (method === 'hh') return q * q >= L * (L + 1) ? L + 1 : L;
    return L;
  });
}

export function quotaRule(pops, seats, alloc) {
  const { lower, upper } = quotas(pops, seats);
  return alloc.map((a, i) => BigInt(a) >= lower[i] && BigInt(a) <= upper[i]);
}

export function apportion(method, pops, seats) {
  if (method === 'hamilton') return hamilton(pops, seats);
  return divisorMethod(method, pops, seats);
}

// Alabama check: does adding one item make any group lose an item?
export function alabamaCheck(method, pops, seats) {
  const a = apportion(method, pops, seats).alloc, b = apportion(method, pops, seats + 1).alloc;
  return { before: a, after: b, losers: a.map((x, i) => (b[i] < x ? i : -1)).filter(i => i >= 0) };
}

export const METHOD_NAMES = { hamilton: 'Hamilton', jefferson: 'Jefferson', adams: 'Adams’s', webster: 'Webster', hh: 'Huntington-Hill' };
export { Frac };
