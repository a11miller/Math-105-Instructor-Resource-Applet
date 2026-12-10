// Counting and probability with exact fractions.
import { Frac, F } from './frac.js';

export function factorial(n) {
  if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error('n must be a whole number from 0 to 170');
  let x = 1n;
  for (let k = 2n; k <= BigInt(n); k++) x *= k;
  return x;
}
export function nPr(n, r) {
  if (r < 0 || r > n) return 0n;
  let x = 1n;
  for (let k = 0; k < r; k++) x *= BigInt(n - k);
  return x;
}
export function nCr(n, r) {
  if (r < 0 || r > n) return 0n;
  r = Math.min(r, n - r);
  let x = 1n;
  for (let k = 1; k <= r; k++) x = x * BigInt(n - r + k) / BigInt(k);
  return x;
}
export const fcp = choices => choices.reduce((a, c) => a * BigInt(c), 1n);

export function coins(k) {
  let out = [''];
  for (let i = 0; i < k; i++) out = out.flatMap(s => [s + 'H', s + 'T']);
  return out;
}
export function dice(k, faces = [1, 2, 3, 4, 5, 6]) {
  let out = [[]];
  for (let i = 0; i < k; i++) out = out.flatMap(s => faces.map(f => [...s, f]));
  return out;
}
export function deck() {
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const suits = [['♠', 'spades', 'black'], ['♥', 'hearts', 'red'], ['♦', 'diamonds', 'red'], ['♣', 'clubs', 'black']];
  return suits.flatMap(([sym, name, color]) => ranks.map(r => ({ rank: r, suit: name, sym, color, face: ['J', 'Q', 'K'].includes(r) })));
}
export const prob = (favorable, total) => F(favorable, total);

// Contingency table: rows [{label, cells:[...]}], columns labels. Events select rows/columns.
export function contingency(rows, cols) {
  const rowTot = rows.map(r => r.cells.reduce((a, b) => a + b, 0));
  const colTot = cols.map((_, j) => rows.reduce((a, r) => a + r.cells[j], 0));
  const N = rowTot.reduce((a, b) => a + b, 0);
  const P = n => F(n, N);
  return {
    N, rowTot, colTot,
    pRow: i => P(rowTot[i]),
    pCol: j => P(colTot[j]),
    pAnd: (i, j) => P(rows[i].cells[j]),
    pOr: (i, j) => P(rowTot[i] + colTot[j] - rows[i].cells[j]),
    pColGivenRow: (j, i) => F(rows[i].cells[j], rowTot[i]),
    pRowGivenCol: (i, j) => F(rows[i].cells[j], colTot[j]),
    independent: (i, j) => F(rows[i].cells[j], rowTot[i]).eq(F(colTot[j], N)),
    mutuallyExclusive: (i, j) => rows[i].cells[j] === 0,
  };
}

// Without replacement: probability that all k picks come from a group of size g out of N.
export function allFromGroup(g, N, k) {
  let p = F(1);
  for (let i = 0; i < k; i++) p = p.mul(F(g - i, N - i));
  return p;
}

// Expected value: outcomes [{value, prob: Frac or number}]
export function expectedValue(outcomes) {
  let ev = 0, total = 0;
  for (const o of outcomes) { const p = o.prob instanceof Frac ? o.prob.toNumber() : o.prob; ev += o.value * p; total += p; }
  return { ev, totalProb: total, valid: Math.abs(total - 1) < 1e-9 };
}

// Seeded random numbers (mulberry32) so simulations are repeatable and testable.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
