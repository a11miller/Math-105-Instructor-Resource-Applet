// Number formatting shared by tools and tests. Minus signs use U+2212 for display.
export function num(x, d = 2) {
  if (!Number.isFinite(x)) return '—';
  const s = Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  return (x < 0 && Number(s.replace(/,/g, '')) !== 0 ? '−' : '') + s;
}
export function money(x, d = 2) {
  if (!Number.isFinite(x)) return '—';
  const s = num(Math.abs(x), d);
  return (x < 0 && s !== num(0, d) ? '−$' : '$') + s;
}
export function pct(x, d = 2) {
  return num(x * 100, d) + '%';
}
export function parseNum(v) {
  if (typeof v === 'number') return v;
  const t = String(v).replace(/[$,%\s]/g, '').replace('−', '-');
  if (t === '') return NaN;
  return Number(t);
}
export function int(x) {
  return num(x, 0);
}
