// Exact rational numbers with BigInt numerator and denominator (denominator > 0, reduced).
const babs = x => (x < 0n ? -x : x);
function gcd(a, b) { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a || 1n; }

export class Frac {
  constructor(n, d = 1n) {
    n = BigInt(n); d = BigInt(d);
    if (d === 0n) throw new Error('Division by zero');
    if (d < 0n) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.n = n / g; this.d = d / g;
  }
  static of(x) {
    if (x instanceof Frac) return x;
    if (typeof x === 'bigint') return new Frac(x, 1n);
    if (Number.isInteger(x)) return new Frac(BigInt(x), 1n);
    // finite decimals entered by people (e.g. 0.065): exact from their decimal text
    const s = String(x);
    if (/e/i.test(s)) throw new Error('Unsupported number ' + s);
    const [i, f = ''] = s.replace('-', '').split('.');
    const den = 10n ** BigInt(f.length);
    const num = BigInt(i + f) * (s.startsWith('-') ? -1n : 1n);
    return new Frac(num, den);
  }
  add(o) { o = Frac.of(o); return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Frac.of(o); return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Frac.of(o); return new Frac(this.n * o.n, this.d * o.d); }
  div(o) { o = Frac.of(o); return new Frac(this.n * o.d, this.d * o.n); }
  cmp(o) { o = Frac.of(o); const a = this.n * o.d, b = o.n * this.d; return a < b ? -1 : a > b ? 1 : 0; }
  eq(o) { return this.cmp(o) === 0; }
  lt(o) { return this.cmp(o) < 0; }
  gt(o) { return this.cmp(o) > 0; }
  ge(o) { return this.cmp(o) >= 0; }
  le(o) { return this.cmp(o) <= 0; }
  floor() { const q = this.n / this.d; return (this.n < 0n && q * this.d !== this.n) ? q - 1n : q; }
  ceil() { const f = this.floor(); return f * this.d === this.n ? f : f + 1n; }
  isInt() { return this.d === 1n; }
  neg() { return new Frac(-this.n, this.d); }
  toNumber() { return Number(this.n) / Number(this.d); }
  toString() { return this.d === 1n ? String(this.n) : `${this.n}/${this.d}`; }
}
export const F = (n, d = 1) => new Frac(BigInt(n), BigInt(d));
