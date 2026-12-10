// Descriptive statistics and the normal distribution (course conventions, decision G2-07):
// quartiles are medians of the lower and upper halves, with the median included in both halves when n is odd
// (as in the course's PreTeXt notes); standard deviation defaults to the sample value s (divide by n − 1).

export function parseData(text) {
  const tokens = String(text).split(/[\s,;]+/).filter(Boolean);
  const values = [], bad = [];
  for (const t of tokens) {
    const v = Number(t.replace('−', '-'));
    if (Number.isFinite(v)) values.push(v); else bad.push(t);
  }
  return { values, bad };
}

const sum = a => a.reduce((x, y) => x + y, 0);
export function median(sorted) {
  const n = sorted.length;
  if (!n) return NaN;
  return n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
}

export function quartiles(values) {
  const s = [...values].sort((a, b) => a - b), n = s.length;
  if (n < 2) return { q1: NaN, q3: NaN };
  const half = Math.floor(n / 2);
  const lower = n % 2 ? s.slice(0, half + 1) : s.slice(0, half);
  const upper = n % 2 ? s.slice(half) : s.slice(half);
  return { q1: median(lower), q3: median(upper) };
}

export function modes(values) {
  const c = new Map();
  for (const v of values) c.set(v, (c.get(v) || 0) + 1);
  const top = Math.max(...c.values());
  if (top === 1) return [];
  return [...c].filter(([, k]) => k === top).map(([v]) => v).sort((a, b) => a - b);
}

export function describe(values) {
  const s = [...values].sort((a, b) => a - b), n = s.length;
  const mean = n ? sum(s) / n : NaN;
  const ss = sum(s.map(x => (x - mean) ** 2));
  const { q1, q3 } = quartiles(s);
  return {
    n, mean, median: median(s), modes: modes(s), min: s[0], max: s[n - 1], range: s[n - 1] - s[0], midrange: (s[0] + s[n - 1]) / 2,
    q1, q3, sampleVar: n > 1 ? ss / (n - 1) : NaN, popVar: n ? ss / n : NaN,
    sampleSD: n > 1 ? Math.sqrt(ss / (n - 1)) : NaN, popSD: n ? Math.sqrt(ss / n) : NaN,
    deviations: s.map(x => ({ x, dev: x - mean, sq: (x - mean) ** 2 })), sumSq: ss,
  };
}

// Classes include the lower limit and exclude the upper limit.
export function frequencyTable(values, start, width) {
  if (!(width > 0) || !values.length) return [];
  const max = Math.max(...values);
  const rows = [];
  for (let lo = start; lo <= max; lo += width) {
    const hi = lo + width;
    const f = values.filter(v => v >= lo && v < hi).length;
    rows.push({ lo, hi, f, rel: f / values.length });
    if (rows.length > 200) break;
  }
  return rows;
}

// Standard normal CDF by Simpson's rule on the density from 0 to |z| (error far below 1e-10 for |z| ≤ 8).
const pdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
export function phi(z) {
  if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
  if (z === 0) return 0.5;
  const a = Math.min(Math.abs(z), 8.5), m = 4000, hstep = a / m;
  let acc = pdf(0) + pdf(a);
  for (let k = 1; k < m; k++) acc += (k % 2 ? 4 : 2) * pdf(k * hstep);
  const half = acc * hstep / 3;
  return z > 0 ? 0.5 + half : 0.5 - half;
}
export const zScore = (x, mu, sigma) => (x - mu) / sigma;
const round = (x, d) => Math.round(x * 10 ** d + (x >= 0 ? 1e-9 : -1e-9)) / 10 ** d;
// Table mode (G3-03): z rounded to two decimals, area to four decimals.
export function tableArea(z) {
  const zr = round(z, 2);
  return { z: zr, area: round(phi(zr), 4) };
}
export function areaBetween(a, b, mu, sigma, tableMode = true) {
  const za = zScore(a, mu, sigma), zb = zScore(b, mu, sigma);
  if (tableMode) return round(tableArea(zb).area - tableArea(za).area, 4);
  return phi(zb) - phi(za);
}
// Working backward: the table z whose area is closest to a target proportion.
export function zForArea(p) {
  let best = 0, bestErr = Infinity;
  for (let k = -349; k <= 349; k++) {
    const z = k / 100, err = Math.abs(round(phi(z), 4) - p);
    if (err < bestErr - 1e-12) { best = z; bestErr = err; }
  }
  return best;
}
export const empiricalBands = (mu, sigma) => [1, 2, 3].map(k => ({ k, lo: mu - k * sigma, hi: mu + k * sigma, pct: [68, 95, 99.7][k - 1] }));
export { round };
