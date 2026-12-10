// Finance Studio (GF-L4, GF-E5, GF-F1 to GF-F4). Formulas exactly as on the course formula sheet.
import { h, field, numInput, table, button, add } from '../lib/dom.js';
import { lineChart, barChart } from '../lib/chart.js';
import { num, money, parseNum } from '../lib/format.js';
import * as Fin from '../math/finance.js';

const MODULES = [['simple', 'Simple interest'], ['compound', 'Compound interest (and simple vs compound)'], ['annuity', 'Savings annuity'], ['loans', 'Loans: compare offers'], ['student', 'Student-loan semester tally (optional example)'], ['card', 'Credit card minimum payments (optional)'], ['entry', 'Entry check: common calculator errors']];
const pc = r => Math.round(r * 100 * 1e8) / 1e8; // decimal rate to percent without float noise
const N_CHOICES = [[1, 'annually (n = 1)'], [2, 'semiannually (n = 2)'], [4, 'quarterly (n = 4)'], [12, 'monthly (n = 12)'], [365, 'daily (n = 365)']];

export const spec = {
  name: 'Finance Studio',
  blurb: 'Interest, savings, and loans with the course formula sheet\'s notation. All rates are example rates.',
  presetTools: ['Finance Studio'],
  defaultState: () => ({ module: 'compound', P0: 1000, rPct: 5, n: 12, t: 3, deposit: 150, lump: null, years2: null, goal: null, offers: [{ rPct: 5.9, t: 4 }, { rPct: 6.4, t: 5 }], PMT: null, perSemester: 3000, semesters: 8, balance: 3000, apr: 22, minFixed: 25, minPct: 2, fixedPay: 150, solveFor: 'none', knownPt: null }),
  fromPreset(p) {
    const i = p.inputs, s = this.defaultState();
    switch (p.id) {
      case 'steady-saver': return { ...s, module: 'annuity', deposit: i.deposit, rPct: pc(i.r), n: i.n, t: i.t };
      case 'lump-vs-monthly': return { ...s, module: 'annuity', deposit: i.deposit, rPct: pc(i.r), n: i.n, t: i.t, lump: i.lump };
      case 'early-vs-late': return { ...s, module: 'annuity', deposit: i.deposit, rPct: pc(i.r), n: i.n, t: i.t[0], years2: i.t[1] };
      case 'goal-deposit': return { ...s, module: 'annuity', rPct: pc(i.r), n: i.n, t: i.t, goal: i.goal };
      case 'car-three-offers': case 'mortgage-15-vs-30': return { ...s, module: 'loans', P0: i.P0, n: i.n, offers: i.offers.map(o => ({ rPct: pc(o.r), t: o.t })) };
      case 'max-loan-for-payment': return { ...s, module: 'loans', PMT: i.PMT, n: i.n, offers: [{ rPct: pc(i.r), t: i.t }] };
      case 'student-loan-semesters': return { ...s, module: 'student', perSemester: i.perSemester, rPct: pc(i.r), semesters: i.semesters };
      case 'entry-check': return { ...s, module: 'entry', P0: i.P0, rPct: pc(i.r), n: i.n, t: i.t };
      default: return s;
    }
  },
  renderInputs(el, st, set, rebuild) {
    const n = (k, label, hint) => { const i = numInput(st[k] ?? ''); i.addEventListener('input', () => set({ [k]: i.value === '' ? null : parseNum(i.value) })); return field(label, i, hint); };
    const mod = h('select', null, MODULES.map(([v, t]) => h('option', { value: v, selected: st.module === v }, t)));
    mod.addEventListener('change', () => { st.module = mod.value; rebuild(); });
    add(el, field('Module', mod));
    const nSel = () => { const sel = h('select', null, N_CHOICES.map(([v, t]) => h('option', { value: v, selected: st.n === v }, t))); sel.addEventListener('change', () => set({ n: Number(sel.value) })); return field('Compounding', sel); };
    const rate = n('rPct', 'Annual rate r (percent; example rate)', 'Entered as a percent; the tool converts it to a decimal.');
    switch (st.module) {
      case 'simple': case 'compound': {
        const unk = h('select', null, [['none', 'Nothing (find P_t)'], ['P0', 'Principal P_0'], ['r', 'Rate r'], ['t', 'Time t']].map(([v, t]) => h('option', { value: v, selected: st.solveFor === v }, t)));
        unk.addEventListener('change', () => { st.solveFor = unk.value; rebuild(); });
        add(el, field('Solve for', unk));
        if (st.solveFor !== 'P0') add(el, n('P0', 'Principal P_0 ($)'));
        if (st.solveFor !== 'r') add(el, rate);
        if (st.module === 'compound') add(el, nSel());
        if (st.solveFor !== 't') add(el, n('t', 'Time t (years)'));
        if (st.solveFor && st.solveFor !== 'none') add(el, n('knownPt', 'Known amount P_t ($)', 'The amount after t years (principal plus interest).'));
        break;
      }
      case 'annuity': add(el, n('deposit', 'P_0 (each deposit, $)', 'In the annuity formula on the course formula sheet, P_0 is the amount of each end-of-period deposit.'), rate, nSel(), n('t', 'Time t (years)'),
        n('lump', 'Compare: one-time deposit ($, optional)'), n('years2', 'Compare: a second length of time (years, optional)'), n('goal', 'Solve: savings goal ($, optional)', 'If set, the tool finds the deposit needed to reach the goal.')); break;
      case 'loans': {
        add(el, n('P0', 'Loan amount P_0 ($)'), nSel(), n('PMT', 'Solve: affordable payment PMT ($, optional)', 'If set, the tool finds the largest loan for the first offer\'s rate and term.'));
        st.offers.forEach((o, k) => {
          const r = numInput(o.rPct), t = numInput(o.t);
          r.addEventListener('input', () => { st.offers[k].rPct = parseNum(r.value); set({}); });
          t.addEventListener('input', () => { st.offers[k].t = parseNum(t.value); set({}); });
          add(el, h('fieldset', null, h('legend', null, `Offer ${String.fromCharCode(65 + k)}`), field('Rate (percent; example rate)', r), field('Term t (years)', t)));
        });
        add(el, h('div', { class: 'btn-row' }, button('Add offer', () => { st.offers.push({ rPct: 6, t: 5 }); rebuild(); }, { class: 'btn small secondary' }), st.offers.length > 1 ? button('Remove last offer', () => { st.offers.pop(); rebuild(); }, { class: 'btn small secondary' }) : null));
        break;
      }
      case 'student': add(el, n('perSemester', 'Borrowed each semester ($)'), rate, n('semesters', 'Number of semesters'), h('p', { class: 'hint' }, 'Simplified (decision CR-04): each semester counts as half a year; simple interest on the amount borrowed so far; interest is not added to the balance.')); break;
      case 'card': add(el, n('balance', 'Starting balance ($)'), n('apr', 'APR (percent; example rate)'), n('minFixed', 'Minimum payment: at least ($)'), n('minPct', 'or this percent of the balance'), n('fixedPay', 'Compare: fixed monthly payment ($)'), h('p', { class: 'hint' }, 'The minimum-payment rule here is a generic example, not any card issuer\'s rule.')); break;
      case 'entry': add(el, n('P0', 'Principal P_0 ($)'), rate, nSel(), n('t', 'Time t (years)')); break;
    }
  },
  compute(st) {
    if ((st.module === 'simple' || st.module === 'compound') && st.solveFor && st.solveFor !== 'none') return this.solve(st);
    const r = (st.rPct ?? 0) / 100;
    const bad = v => !Number.isFinite(v);
    if (st.module !== 'card' && st.module !== 'loans' && (bad(r) || r < 0)) throw new Error('Enter a rate of 0% or more.');
    switch (st.module) {
      case 'simple': return { m: 'simple', r, I: Fin.simpleInterest(st.P0, r, st.t), Pt: Fin.simpleTotal(st.P0, r, st.t), compound: Fin.compound(st.P0, r, 1, st.t) };
      case 'compound': return { m: 'compound', r, Pt: Fin.compound(st.P0, r, st.n, st.t), simple: Fin.simpleTotal(st.P0, r, st.t), byN: N_CHOICES.map(([k]) => [k, Fin.compound(st.P0, r, k, st.t)]) };
      case 'annuity': {
        const fv = Fin.annuityFV(st.deposit, r, st.n, st.t);
        const res = { m: 'annuity', r, fv, deposits: st.deposit * st.n * st.t, years: [] };
        for (let y = 0; y <= Math.ceil(st.t); y++) res.years.push([y, Fin.annuityFV(st.deposit, r, st.n, Math.min(y, st.t)), st.deposit * st.n * Math.min(y, st.t), st.lump ? Fin.compound(st.lump, r, st.n, Math.min(y, st.t)) : null]);
        if (st.lump) res.lumpFV = Fin.compound(st.lump, r, st.n, st.t);
        if (st.years2) { res.fv2 = Fin.annuityFV(st.deposit, r, st.n, st.years2); res.deposits2 = st.deposit * st.n * st.years2; }
        if (st.goal) { res.need = Fin.annuityDepositFor(st.goal, r, st.n, st.t); }
        return res;
      }
      case 'loans': {
        const offers = st.offers.map((o, k) => ({ label: String.fromCharCode(65 + k), r: o.rPct / 100, t: o.t, ...Fin.loanTotals(st.P0, o.rPct / 100, st.n, o.t) }));
        if (offers.some(o => bad(o.r) || o.r < 0 || !(o.t > 0))) throw new Error('Each offer needs a rate of 0% or more and a term in years.');
        const res = { m: 'loans', offers };
        if (st.PMT) res.maxLoan = Fin.loanPrincipal(st.PMT, offers[0].r, st.n, offers[0].t);
        return res;
      }
      case 'student': return { m: 'student', r, rows: Fin.studentLoanSemesters(st.perSemester, r, Math.max(1, Math.round(st.semesters))) };
      case 'card': return { m: 'card', min: Fin.minimumPaymentPlan(st.balance, st.apr / 100, st.minFixed, st.minPct / 100), fixed: Fin.minimumPaymentPlan(st.balance, st.apr / 100, 0, 0, st.fixedPay) };
      case 'entry': return { m: 'entry', ...Fin.entryErrors(st.P0, st.rPct, st.n, st.t) };
    }
    throw new Error('Choose a module.');
  },
  solve(st) {
    const Pt = st.knownPt, simple = st.module === 'simple', S = simple ? Fin.solveSimple : Fin.solveCompound;
    if (!Number.isFinite(Pt) || Pt <= 0) throw new Error('Enter the known amount P_t.');
    const s = { ...st, solveFor: 'none' };
    let v;
    if (st.solveFor === 'P0') {
      if (!(st.rPct >= 0) || !(st.t >= 0)) throw new Error('Enter the rate and the time.');
      v = simple ? S.P0(Pt, st.rPct / 100, st.t) : S.P0(Pt, st.rPct / 100, st.n, st.t); s.P0 = v;
    } else {
      if (!(st.P0 > 0)) throw new Error('Enter a principal P_0 greater than 0.');
      if (Pt < st.P0) throw new Error('P_t is less than P_0, so no positive rate or time gives this amount.');
      if (st.solveFor === 'r') {
        if (!(st.t > 0)) throw new Error('Enter a time t greater than 0.');
        v = simple ? S.r(Pt, st.P0, st.t) : S.r(Pt, st.P0, st.n, st.t); s.rPct = v * 100;
      } else {
        if (!(st.rPct > 0)) throw new Error('With a 0% rate the amount never grows, so there is no time t.');
        v = simple ? S.t(Pt, st.P0, st.rPct / 100) : S.t(Pt, st.P0, st.rPct / 100, st.n); s.t = v;
      }
    }
    const x = this.compute(s);
    return { ...x, solved: { what: st.solveFor, value: v, Pt }, s };
  },
  solvedText(x) {
    const v = x.solved.value;
    return x.solved.what === 'P0' ? `P_0 = ${money(v)}` : x.solved.what === 'r' ? `r = ${num(v * 100, 3)}%` : `t = ${num(v, 2)} years`;
  },
  summary(x, st) {
    if (x.solved) return `Solving for ${x.solved.what === 'P0' ? 'the principal' : x.solved.what === 'r' ? 'the rate' : 'the time'}: ${this.solvedText(x)}. Check: P_t = ${money(x.Pt)}.`;
    switch (x.m) {
      case 'simple': return `Simple interest: I = ${money(x.I)}, so P_t = ${money(x.Pt)} after ${num(st.t, 2)} years.`;
      case 'compound': return `Compound interest: P_t = ${money(x.Pt)}; simple interest would give ${money(x.simple)}.`;
      case 'annuity': {
        let s = `Saving ${money(st.deposit)} per period for ${num(st.t, 2)} years: ${money(x.fv)} (deposits ${money(x.deposits)}, interest ${money(x.fv - x.deposits)}).`;
        if (x.lumpFV) s += ` A one-time deposit of ${money(st.lump)} grows to ${money(x.lumpFV)}.`;
        if (x.fv2 !== undefined) s += ` Over ${num(st.years2, 0)} years instead: ${money(x.fv2)} (deposits ${money(x.deposits2)}).`;
        if (x.need) s += ` To reach ${money(st.goal)} in ${num(st.t, 0)} years: about ${money(x.need)} per period.`;
        return s;
      }
      case 'loans': return x.offers.map(o => `Offer ${o.label}: ${money(o.pmtRounded)} per payment, total ${money(o.total)}, interest ${money(o.interest)}.`).join(' ') + (x.maxLoan ? ` A ${money(st.PMT)} payment supports a loan of about ${money(x.maxLoan)}.` : '');
      case 'student': { const last = x.rows[x.rows.length - 1]; return `After ${last.semester} semesters, ${money(last.balance)} borrowed and ${money(last.total)} of interest charged before the first payment.`; }
      case 'card': return `Minimum payments: ${Number.isFinite(x.min.months) ? x.min.months + ' months, interest ' + money(x.min.interestTotal) : 'the balance never reaches zero'}. Fixed ${money(st.fixedPay)} payments: ${Number.isFinite(x.fixed.months) ? x.fixed.months + ' months, interest ' + money(x.fixed.interestTotal) : 'the payment does not cover the interest'}.`;
      case 'entry': return `Correct value: ${money(x.correct)} (r/n = ${num(x.i, 4)}, nt = ${num(x.nt, 0)}).`;
    }
    return '';
  },
  visual(x, st) {
    if (x.solved) st = x.s;
    switch (x.m) {
      case 'simple': return barChart({ title: 'Simple vs compound (annual) total', desc: this.summary(x, st), labels: ['Simple', 'Compound (annual)'], series: [{ name: 'Total', values: [x.Pt, x.compound] }], fmtY: v => money(v, 0) });
      case 'compound': {
        const pts = [], spts = [];
        for (let k = 0; k <= 40; k++) { const t = st.t * k / 40; pts.push([t, Fin.compound(st.P0, x.r, st.n, t)]); spts.push([t, Fin.simpleTotal(st.P0, x.r, t)]); }
        return lineChart({ title: 'Compound vs simple interest', desc: this.summary(x, st), xLabel: 'years', yLabel: 'dollars', fmtY: v => money(v, 0), fmtX: v => num(v, 1), series: [{ name: 'Compound', points: pts }, { name: 'Simple', points: spts }] });
      }
      case 'annuity': {
        const series = [{ name: 'Balance', points: x.years.map(r => [r[0], r[1]]) }, { name: 'Deposits', points: x.years.map(r => [r[0], r[2]]) }];
        if (x.lumpFV) series.push({ name: 'One-time deposit', points: x.years.map(r => [r[0], r[3]]) });
        return lineChart({ title: 'Savings annuity balance', desc: this.summary(x, st), xLabel: 'years', yLabel: 'dollars', fmtY: v => money(v, 0), series });
      }
      case 'loans': return barChart({ title: 'Total interest by offer', desc: this.summary(x, st), labels: x.offers.map(o => `Offer ${o.label} (${num(pc(o.r), 2)}%, ${o.t} yr)`), series: [{ name: 'Interest', values: x.offers.map(o => o.interest) }], fmtY: v => money(v, 0) });
      case 'student': return barChart({ title: 'Interest charged so far, by semester', desc: this.summary(x, st), labels: x.rows.map(r => 'S' + r.semester), series: [{ name: 'Interest so far', values: x.rows.map(r => r.total) }], fmtY: v => money(v, 0) });
      case 'card': return this.table(x, st);
      case 'entry': return this.table(x, st);
    }
    return h('p');
  },
  table(x, st) {
    if (x.solved) st = x.s;
    switch (x.m) {
      case 'simple': return table('Simple interest', ['Quantity', 'Value'], [['I = P_0·r·t', money(x.I)], ['P_t = P_0(1 + r·t)', money(x.Pt)], ['As a linear model: d = P_0·r (interest each year)', money(st.P0 * x.r)]]);
      case 'compound': return table('Effect of the compounding period', ['Compounding', 'P_t'], x.byN.map(([k, v]) => [N_CHOICES.find(c => c[0] === k)[1], money(v)]));
      case 'annuity': return table('Balance by year', ['Year', 'Balance', 'Total deposited', ...(x.lumpFV ? ['One-time deposit'] : [])], x.years.map(r => [r[0], money(r[1]), money(r[2]), ...(x.lumpFV ? [money(r[3])] : [])]));
      case 'loans': return table('Loan comparison', ['Offer', 'Rate', 'Term', 'Payments', 'PMT', 'Total paid', 'Total interest'], x.offers.map(o => [o.label, num(pc(o.r), 2) + '%', o.t + ' years', o.payments, money(o.pmtRounded), money(o.total), money(o.interest)]));
      case 'student': return table('Student-loan interest by semester', ['Semester', 'Borrowed so far', 'Interest this semester', 'Interest so far'], x.rows.map(r => [r.semester, money(r.balance), money(r.interest), money(r.total)]));
      case 'card': return table('Paying off the card', ['Plan', 'Months', 'Total interest'], [['Minimum payments', Number.isFinite(x.min.months) ? x.min.months : 'never', Number.isFinite(x.min.interestTotal) ? money(x.min.interestTotal) : '—'], [`Fixed ${money(st.fixedPay)}`, Number.isFinite(x.fixed.months) ? x.fixed.months : 'never', Number.isFinite(x.fixed.interestTotal) ? money(x.fixed.interestTotal) : '—']]);
      case 'entry': return table('Same problem, different entries', ['Entry', 'Result', 'What happened'], [
        ['Correct: P_0(1 + r/n)^(nt)', money(x.correct), '—'],
        ['Percent not converted (r = ' + num(st.rPct, 2) + ')', x.percentNotConverted > 1e12 ? `about ${money(x.percentNotConverted / 1e12, 1)} trillion` : money(x.percentNotConverted), 'Convert the percent to a decimal first.'],
        ['r used instead of r/n', money(x.rNotDivided), 'The annual rate was applied every period.'],
        ['t used instead of nt', money(x.tNotNt), 'Too few compounding periods.'],
        ['^n*t typed without parentheses', money(x.missingParens), 'One year of growth was multiplied by t.'],
        ['Base rounded to 3 decimals early', money(x.roundedEarly), `Off by ${money(x.roundedEarly - x.correct)}; round only at the end.`]]);
    }
    return h('p');
  },
  explain(x, st) {
    if (x.solved) {
      const s = x.s, Pt = money(x.solved.Pt), r = s.rPct / 100, i = r / s.n, w = x.solved.what;
      if (x.m === 'simple') return [
        'Start from P_t = P_0(1 + r·t), the simple-interest form on the course formula sheet.',
        w === 'P0' ? `Divide both sides by (1 + r·t): P_0 = ${Pt}/(1 + ${num(r, 5)} × ${num(s.t, 2)}) = ${money(s.P0)}.`
          : w === 'r' ? `Divide by P_0 and subtract 1: r·t = ${Pt}/${money(s.P0)} − 1 = ${num(x.solved.Pt / s.P0 - 1, 5)}; divide by t = ${num(s.t, 2)}: r = ${num(r, 5)} = ${num(r * 100, 3)}%.`
            : `Divide by P_0 and subtract 1: r·t = ${Pt}/${money(s.P0)} − 1 = ${num(x.solved.Pt / s.P0 - 1, 5)}; divide by r = ${num(r, 5)}: t = ${num(s.t, 2)} years.`,
        `Check by substituting: ${money(s.P0)}(1 + ${num(r, 5)} × ${num(s.t, 2)}) = ${money(x.Pt)}.`];
      return [
        'Start from P_t = P_0(1 + r/n)^(nt).',
        w === 'P0' ? `Divide both sides by (1 + r/n)^(nt): P_0 = ${Pt}/(1 + ${num(i, 6)})^(${num(s.n * s.t, 2)}) = ${money(s.P0)}.`
          : w === 'r' ? `Divide by P_0: (1 + r/n)^(${num(s.n * s.t, 2)}) = ${num(x.solved.Pt / s.P0, 5)}. Take the ${num(s.n * s.t, 2)}th root: 1 + r/n = ${num(1 + i, 6)}. So r = ${s.n} × ${num(i, 6)} = ${num(r * 100, 3)}%.`
            : `Divide by P_0: (1 + ${num(i, 6)})^(${s.n}t) = ${num(x.solved.Pt / s.P0, 5)}. Take the log of both sides: ${s.n}t = log(${num(x.solved.Pt / s.P0, 5)})/log(${num(1 + i, 6)}), so t = ${num(s.t, 2)} years.`,
        `Check by substituting: ${money(s.P0)}(1 + ${num(i, 6)})^(${num(s.n * s.t, 2)}) = ${money(x.Pt)}.`];
    }
    const r = x.r ?? (st.rPct / 100), i = r / st.n;
    switch (x.m) {
      case 'simple': return [`Convert the rate: r = ${num(st.rPct, 3)}% = ${num(r, 5)}.`, `I = P_0·r·t = ${money(st.P0)} × ${num(r, 5)} × ${num(st.t, 2)} = ${money(x.I)}.`, `P_t = P_0 + I = ${money(x.Pt)}.`];
      case 'compound': return [`Convert the rate: r = ${num(r, 5)}; r/n = ${num(r, 5)}/${st.n} = ${num(i, 6)}.`, `Number of periods: nt = ${st.n} × ${num(st.t, 2)} = ${num(st.n * st.t, 2)}.`, `P_t = ${money(st.P0)}(1 + ${num(i, 6)})^(${num(st.n * st.t, 2)}) = ${money(x.Pt)}.`, `Simple interest for comparison: ${money(st.P0)}(1 + ${num(r, 5)} × ${num(st.t, 2)}) = ${money(x.simple)}.`];
      case 'annuity': {
        const out = [`On the course formula sheet: P_t = P_0((1 + r/n)^(nt) − 1)/(r/n), where P_0 is each deposit (${money(st.deposit)}).`, `r/n = ${num(r, 5)}/${st.n} = ${num(i, 6)}; nt = ${num(st.n * st.t, 2)}.`, `P_t = ${money(st.deposit)}((1 + ${num(i, 6)})^(${num(st.n * st.t, 2)}) − 1)/${num(i, 6)} = ${money(x.fv)}.`, `Total deposited: ${money(st.deposit)} × ${num(st.n * st.t, 0)} = ${money(x.deposits)}; interest = ${money(x.fv)} − ${money(x.deposits)} = ${money(x.fv - x.deposits)}.`];
        if (x.need) out.push(`Solving for the deposit: P_0 = P_t·(r/n)/((1 + r/n)^(nt) − 1) = ${money(st.goal)} × ${num(i, 6)}/((1 + ${num(i, 6)})^(${num(st.n * st.t, 0)}) − 1) = ${money(x.need)}.`);
        return out;
      }
      case 'loans': return [...x.offers.map(o => `Offer ${o.label}: PMT = P_0(r/n)/(1 − (1 + r/n)^(−nt)) = ${money(st.P0)}(${num(o.r / st.n, 6)})/(1 − (1 + ${num(o.r / st.n, 6)})^(−${o.payments})) = ${money(o.pmtRounded)}; total = PMT·n·t = ${money(o.total)}; interest = total − P_0 = ${money(o.interest)}.`),
        ...(x.maxLoan ? [`Solving for P_0: P_0 = PMT(1 − (1 + r/n)^(−nt))/(r/n) = ${money(st.PMT)}(1 − (1 + ${num(x.offers[0].r / st.n, 6)})^(−${x.offers[0].payments}))/${num(x.offers[0].r / st.n, 6)} = ${money(x.maxLoan)}.`] : []), 'Totals use the payment rounded to the cent, as in the course notes; a lender\'s final payment may differ by a few cents.'];
      case 'student': return [`Each semester, interest = (amount borrowed so far) × ${num(r, 4)} × 0.5.`, ...x.rows.map(rw => `Semester ${rw.semester}: ${money(rw.balance)} × ${num(r, 4)} × 0.5 = ${money(rw.interest)}; total so far ${money(rw.total)}.`)];
      case 'card': return ['Each month: interest = balance × APR/12 is added, then a payment is subtracted.', `Minimum payment = the greater of ${money(st.minFixed)} or ${num(st.minPct, 1)}% of the balance (an example rule).`, 'Small minimum payments shrink as the balance shrinks, so the debt lasts much longer and costs much more interest.'];
      case 'entry': return [`Step 1: r/n = ${num(st.rPct, 3)}% ÷ ${st.n} = ${num(x.i, 6)}.`, `Step 2: nt = ${st.n} × ${num(st.t, 2)} = ${num(x.nt, 2)}.`, 'Step 3: enter with parentheses around the base and the whole exponent: P0*(1+r/n)^(n*t).', `Step 4: round only the final answer: ${money(x.correct)}.`];
    }
    return [];
  },
};
