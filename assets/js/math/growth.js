// Linear and exponential growth models (course notation: P_t, P_0, d, r).
export const linear = (P0, d, t) => P0 + d * t;
export const expo = (P0, r, t) => P0 * Math.pow(1 + r, t);

export function linearTable(P0, d, steps) {
  const rows = [];
  let P = P0;
  for (let t = 0; t <= steps; t++) {
    const prev = rows.length ? rows[rows.length - 1].P : null;
    rows.push({ t, P, change: prev === null ? null : P - prev, ratio: prev === null || prev === 0 ? null : P / prev });
    P = P + d;
  }
  return rows;
}

export function expoTable(P0, r, steps) {
  const rows = [];
  let P = P0;
  for (let t = 0; t <= steps; t++) {
    const prev = rows.length ? rows[rows.length - 1].P : null;
    rows.push({ t, P, change: prev === null ? null : P - prev, ratio: prev === null || prev === 0 ? null : P / prev });
    P = P * (1 + r);
  }
  return rows;
}

// Solving
export const solveLinear = {
  P0: (Pt, d, t) => Pt - d * t,
  d: (Pt, P0, t) => (t === 0 ? NaN : (Pt - P0) / t),
  t: (Pt, P0, d) => (d === 0 ? NaN : (Pt - P0) / d),
};
export const solveExpo = {
  P0: (Pt, r, t) => Pt / Math.pow(1 + r, t),
  r: (Pt, P0, t) => (P0 <= 0 || t === 0 || Pt / P0 <= 0 ? NaN : Math.pow(Pt / P0, 1 / t) - 1),
  t: (Pt, P0, r) => (P0 <= 0 || Pt / P0 <= 0 || r <= -1 || r === 0 ? NaN : Math.log(Pt / P0) / Math.log(1 + r)),
};

// First whole step t >= 1 where the exponential model is larger than the linear model.
export function firstWholeExpoAbove(P0L, d, P0E, r, tmax = 1000) {
  for (let t = 1; t <= tmax; t++) if (expo(P0E, r, t) > linear(P0L, d, t)) return t;
  return null;
}

// Crossing time by bisection on E(t) − L(t), searching after the first sign change.
export function crossing(P0L, d, P0E, r, tmax = 200) {
  const g = t => expo(P0E, r, t) - linear(P0L, d, t);
  let lo = 0.5, prev = g(lo);
  for (let t = 1; t <= tmax; t += 0.5) {
    const v = g(t);
    if (prev < 0 && v >= 0) {
      let a = t - 0.5, b = t;
      for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (g(m) < 0) a = m; else b = m; }
      return (a + b) / 2;
    }
    prev = v; lo = t;
  }
  return null;
}
