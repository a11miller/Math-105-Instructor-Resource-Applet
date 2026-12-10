// Small accessible SVG charts. Every chart has a <title> and <desc>; callers also show a data table.
import { s } from './dom.js';
import { num } from './format.js';

const W = 640, H = 360, M = { l: 70, r: 20, t: 24, b: 48 };
const MARKERS = ['circle', 'square', 'triangle', 'diamond'];
const COLORS = ['#0b5cad', '#a33c12', '#1d6b2f', '#6b3fa0', '#6a5d00'];
const DASH = [null, '6 4', '2 3', '10 3 2 3'];

function frame(title, desc) {
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-labelledby': 'ct', focusable: 'false' });
  const id = 'c' + Math.random().toString(36).slice(2, 8);
  svg.setAttribute('aria-labelledby', `${id}t ${id}d`);
  svg.append(s('title', { id: id + 't' }, title), s('desc', { id: id + 'd' }, desc || title));
  return svg;
}
function niceTicks(lo, hi, n = 5) {
  if (lo === hi) { lo -= 1; hi += 1; }
  const step0 = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => k >= step0) || step0;
  const t = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) t.push(Number(v.toFixed(10)));
  return t;
}
function axes(svg, x0, x1, y0, y1, xLabel, yLabel, fmtX = v => num(v, 0), fmtY = v => num(v, 0)) {
  const X = v => M.l + (v - x0) / (x1 - x0 || 1) * (W - M.l - M.r);
  const Y = v => H - M.b - (v - y0) / (y1 - y0 || 1) * (H - M.t - M.b);
  const g = s('g', { 'aria-hidden': 'true' });
  for (const t of niceTicks(y0, y1)) g.append(s('line', { x1: M.l, x2: W - M.r, y1: Y(t), y2: Y(t), stroke: '#dde2e7' }), s('text', { x: M.l - 6, y: Y(t) + 4, 'text-anchor': 'end' }, fmtY(t)));
  for (const t of niceTicks(x0, x1, 6)) g.append(s('line', { x1: X(t), x2: X(t), y1: H - M.b, y2: H - M.b + 5, stroke: '#333' }), s('text', { x: X(t), y: H - M.b + 18, 'text-anchor': 'middle' }, fmtX(t)));
  g.append(s('line', { x1: M.l, x2: W - M.r, y1: H - M.b, y2: H - M.b, stroke: '#333' }), s('line', { x1: M.l, x2: M.l, y1: M.t, y2: H - M.b, stroke: '#333' }));
  if (xLabel) g.append(s('text', { x: (M.l + W - M.r) / 2, y: H - 8, 'text-anchor': 'middle' }, xLabel));
  if (yLabel) g.append(s('text', { x: 14, y: (M.t + H - M.b) / 2, transform: `rotate(-90 14 ${(M.t + H - M.b) / 2})`, 'text-anchor': 'middle' }, yLabel));
  svg.append(g);
  return { X, Y };
}
function marker(kind, x, y, color) {
  if (kind === 'square') return s('rect', { x: x - 4, y: y - 4, width: 8, height: 8, fill: color });
  if (kind === 'triangle') return s('path', { d: `M${x},${y - 5} L${x + 5},${y + 4} L${x - 5},${y + 4} Z`, fill: color });
  if (kind === 'diamond') return s('path', { d: `M${x},${y - 5} L${x + 5},${y} L${x},${y + 5} L${x - 5},${y} Z`, fill: color });
  return s('circle', { cx: x, cy: y, r: 4, fill: color });
}

export function lineChart({ series, title, desc, xLabel, yLabel, fmtY, fmtX, connect = true, yMin = null, yMax = null }) {
  const svg = frame(title, desc);
  const pts = series.flatMap(se => se.points);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const y0 = yMin !== null ? yMin : Math.min(0, ...ys), y1 = yMax !== null ? yMax : (Math.max(...ys) * 1.05 || 1);
  const { X, Y } = axes(svg, Math.min(...xs), Math.max(...xs), y0, y1, xLabel, yLabel, fmtX, fmtY);
  series.forEach((se, k) => {
    const color = COLORS[k % COLORS.length];
    if (connect) svg.append(s('polyline', { points: se.points.map(p => `${X(p[0])},${Y(p[1])}`).join(' '), fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-dasharray': DASH[k % 4], 'aria-hidden': 'true' }));
    const g = s('g', { 'aria-hidden': 'true' });
    if (se.points.length <= 60) se.points.forEach(p => g.append(marker(MARKERS[k % 4], X(p[0]), Y(p[1]), color)));
    const last = se.points[se.points.length - 1];
    g.append(s('text', { x: Math.min(X(last[0]) - 4, W - M.r - 4), y: Y(last[1]) - 8, 'text-anchor': 'end', 'font-weight': '700', fill: color }, se.name));
    svg.append(g);
  });
  return svg;
}

export function barChart({ labels, series, title, desc, yLabel, fmtY }) {
  const svg = frame(title, desc);
  const ys = series.flatMap(se => se.values);
  const { Y } = axes(svg, 0, 1, Math.min(0, ...ys), Math.max(...ys) * 1.1 || 1, '', yLabel, () => '', fmtY);
  const gw = (W - M.l - M.r) / labels.length, bw = gw * 0.8 / series.length;
  const fills = ['#0b5cad', '#a33c12', '#1d6b2f', '#6b3fa0'];
  labels.forEach((lab, i) => {
    series.forEach((se, k) => {
      const v = se.values[i], x = M.l + i * gw + gw * 0.1 + k * bw;
      const g = s('g', { 'aria-hidden': 'true' });
      g.append(s('rect', { x, y: Math.min(Y(v), Y(0)), width: bw - 2, height: Math.abs(Y(0) - Y(v)), fill: fills[k % 4], 'fill-opacity': k % 2 ? 0.55 : 1, stroke: '#111' }));
      g.append(s('text', { x: x + bw / 2, y: Math.min(Y(v), Y(0)) - 4, 'text-anchor': 'middle' }, (fmtY || (t => num(t, 0)))(v)));
      svg.append(g);
    });
    svg.append(s('text', { x: M.l + i * gw + gw / 2, y: H - M.b + 18, 'text-anchor': 'middle', 'aria-hidden': 'true' }, lab));
  });
  return svg;
}

export function histogram({ classes, title, desc, xLabel }) {
  const svg = frame(title, desc);
  if (!classes.length) return svg;
  const x0 = classes[0].lo, x1 = classes[classes.length - 1].hi, ymax = Math.max(...classes.map(c => c.f));
  const { X, Y } = axes(svg, x0, x1, 0, ymax * 1.1, xLabel, 'Frequency');
  for (const c of classes) svg.append(s('rect', { x: X(c.lo), y: Y(c.f), width: X(c.hi) - X(c.lo), height: Y(0) - Y(c.f), fill: '#9fc3e8', stroke: '#0b3f78', 'aria-hidden': 'true' }));
  return svg;
}

export function boxPlots({ sets, title, desc, xLabel }) {
  const svg = frame(title, desc);
  const lo = Math.min(...sets.map(x => x.min)), hi = Math.max(...sets.map(x => x.max));
  const { X } = axes(svg, lo, hi, 0, 1, xLabel, '', v => num(v, 0), () => '');
  sets.forEach((b, i) => {
    const y = M.t + 40 + i * 90, g = s('g', { 'aria-hidden': 'true' });
    g.append(s('line', { x1: X(b.min), x2: X(b.q1), y1: y, y2: y, stroke: '#111', 'stroke-width': 2 }), s('line', { x1: X(b.q3), x2: X(b.max), y1: y, y2: y, stroke: '#111', 'stroke-width': 2 }),
      s('rect', { x: X(b.q1), y: y - 18, width: X(b.q3) - X(b.q1), height: 36, fill: '#d6e6f7', stroke: '#111', 'stroke-width': 2 }),
      s('line', { x1: X(b.median), x2: X(b.median), y1: y - 18, y2: y + 18, stroke: '#111', 'stroke-width': 3 }),
      s('line', { x1: X(b.min), x2: X(b.min), y1: y - 10, y2: y + 10, stroke: '#111', 'stroke-width': 2 }), s('line', { x1: X(b.max), x2: X(b.max), y1: y - 10, y2: y + 10, stroke: '#111', 'stroke-width': 2 }),
      s('text', { x: M.l + 4, y: y - 24, 'font-weight': '700' }, b.name || ''));
    svg.append(g);
  });
  return svg;
}

export function normalChart({ mu, sigma, shade, title, desc, xLabel, marks = [] }) {
  const svg = frame(title, desc);
  const x0 = mu - 3.6 * sigma, x1 = mu + 3.6 * sigma, pdf = x => Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI));
  const ymax = pdf(mu) * 1.12;
  const { X, Y } = axes(svg, x0, x1, 0, ymax, xLabel, '', v => num(v, Math.abs(v) < 10 && !Number.isInteger(v) ? 1 : 0), () => '');
  const defs = s('defs');
  const pat = s('pattern', { id: 'hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('rect', { width: 8, height: 8, fill: '#cfe1f5' }), s('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: '#0b5cad', 'stroke-width': 3 }));
  defs.append(pat);
  svg.append(defs);
  if (shade) {
    const a = Math.max(shade[0], x0), b = Math.min(shade[1], x1);
    if (b > a) {
      const pts = [[a, 0]];
      for (let k = 0; k <= 80; k++) { const x = a + (b - a) * k / 80; pts.push([x, pdf(x)]); }
      pts.push([b, 0]);
      svg.append(s('polygon', { points: pts.map(p => `${X(p[0])},${Y(p[1])}`).join(' '), fill: 'url(#hatch)', stroke: '#0b5cad', 'aria-hidden': 'true' }));
    }
  }
  const curve = [];
  for (let k = 0; k <= 200; k++) { const x = x0 + (x1 - x0) * k / 200; curve.push(`${X(x)},${Y(pdf(x))}`); }
  svg.append(s('polyline', { points: curve.join(' '), fill: 'none', stroke: '#111', 'stroke-width': 2.5, 'aria-hidden': 'true' }));
  for (const m of marks) svg.append(s('g', { 'aria-hidden': 'true' }, s('line', { x1: X(m.x), x2: X(m.x), y1: Y(0), y2: Y(ymax * 0.92), stroke: '#a33c12', 'stroke-width': 2, 'stroke-dasharray': '5 3' }), s('text', { x: X(m.x), y: Y(ymax * 0.95), 'text-anchor': 'middle', 'font-weight': '700' }, m.label)));
  return svg;
}

// Cake strip: segments with labels, cut positions, and pieces numbered.
export function strip({ segments, labels, cuts = [], title, desc, unit = 'in' }) {
  const svg = frame(title, desc);
  const L = segments[segments.length - 1][1];
  const X = v => M.l + v / L * (W - M.l - M.r);
  const fills = ['#7a4a2a', '#f3e6c4', '#e48aa0'], patterns = ['', '4 2', '1 2'];
  segments.forEach(([a, b], k) => {
    svg.append(s('g', { 'aria-hidden': 'true' }, s('rect', { x: X(a), y: 110, width: X(b) - X(a), height: 90, fill: fills[k % 3], stroke: '#111', 'stroke-dasharray': patterns[k % 3] }),
      s('text', { x: (X(a) + X(b)) / 2, y: 95, 'text-anchor': 'middle', 'font-weight': '700' }, labels[k])));
  });
  cuts.forEach((c, i) => svg.append(s('g', { 'aria-hidden': 'true' }, s('line', { x1: X(c), x2: X(c), y1: 70, y2: 230, stroke: '#000', 'stroke-width': 3 }), s('text', { x: X(c), y: 250, 'text-anchor': 'middle' }, `cut ${i + 1}: ${num(c, 2)} ${unit}`))));
  for (let v = 0; v <= L; v += L <= 12 ? 1 : Math.ceil(L / 12)) svg.append(s('g', { 'aria-hidden': 'true' }, s('line', { x1: X(v), x2: X(v), y1: 200, y2: 208, stroke: '#333' }), s('text', { x: X(v), y: 222, 'text-anchor': 'middle' }, String(v))));
  return svg;
}
