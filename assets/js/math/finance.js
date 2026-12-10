// Finance formulas, written exactly as on the course formula sheet.
// Annuity: P_t = P_0((1 + r/n)^(nt) − 1)/(r/n), where P_0 is each end-of-period deposit.
// Loan:    PMT = P_0(r/n)/(1 − (1 + r/n)^(−nt)).
export const simpleInterest = (P0, r, t) => P0 * r * t;
export const simpleTotal = (P0, r, t) => P0 * (1 + r * t);
export const solveSimple = {
  P0: (Pt, r, t) => Pt / (1 + r * t),
  r: (Pt, P0, t) => (Pt / P0 - 1) / t,
  t: (Pt, P0, r) => (Pt / P0 - 1) / r,
};

export const compound = (P0, r, n, t) => P0 * Math.pow(1 + r / n, n * t);
export const solveCompound = {
  P0: (Pt, r, n, t) => Pt / Math.pow(1 + r / n, n * t),
  t: (Pt, P0, r, n) => Math.log(Pt / P0) / (n * Math.log(1 + r / n)),
  r: (Pt, P0, n, t) => n * (Math.pow(Pt / P0, 1 / (n * t)) - 1),
};

export function annuityFV(deposit, r, n, t) {
  if (r === 0) return deposit * n * t;
  const i = r / n;
  return deposit * (Math.pow(1 + i, n * t) - 1) / i;
}
export function annuityDepositFor(goal, r, n, t) {
  if (r === 0) return goal / (n * t);
  const i = r / n;
  return goal * i / (Math.pow(1 + i, n * t) - 1);
}
export function annuityTable(deposit, r, n, periods) {
  const i = r / n, rows = [];
  let B = 0;
  for (let k = 1; k <= periods; k++) {
    const interest = B * i;
    B = B + interest + deposit;
    rows.push({ period: k, interest, deposit, balance: B });
  }
  return rows;
}

export function loanPMT(P0, r, n, t) {
  if (r === 0) return P0 / (n * t);
  const i = r / n;
  return P0 * i / (1 - Math.pow(1 + i, -n * t));
}
export function loanPrincipal(pmt, r, n, t) {
  if (r === 0) return pmt * n * t;
  const i = r / n;
  return pmt * (1 - Math.pow(1 + i, -n * t)) / i;
}
const cents = x => Math.round(x * 100) / 100;
// Totals use the payment rounded to the cent, as in the course notes (G3-06).
export function loanTotals(P0, r, n, t) {
  const pmt = loanPMT(P0, r, n, t);
  const p = cents(pmt);
  const total = cents(p * n * t);
  return { pmt, pmtRounded: p, payments: Math.round(n * t), total, interest: cents(total - P0) };
}
export function amortization(P0, r, n, t) {
  const i = r / n, N = Math.round(n * t), p = cents(loanPMT(P0, r, n, t)), rows = [];
  let B = P0;
  for (let k = 1; k <= N; k++) {
    const interest = cents(B * i);
    let pay = p;
    if (k === N) pay = cents(B + interest);
    const principal = cents(pay - interest);
    B = cents(B - principal);
    rows.push({ k, payment: pay, interest, principal, balance: Math.max(0, B) });
  }
  return rows;
}

// Optional student-loan example (CR-04): equal amount borrowed each semester; simple interest each
// semester on the amount borrowed so far; a semester counts as half a year; interest is not added to the balance.
export function studentLoanSemesters(perSemester, r, semesters, semesterYears = 0.5) {
  const rows = [];
  let total = 0;
  for (let k = 1; k <= semesters; k++) {
    const balance = perSemester * k;
    const interest = cents(balance * r * semesterYears);
    total = cents(total + interest);
    rows.push({ semester: k, balance, interest, total });
  }
  return rows;
}

// Optional credit-card illustration (GF-F4): monthly interest on the balance, a minimum payment that is the
// greater of a fixed amount or a percent of the balance. Rule values are inputs, labeled as examples in the UI.
export function minimumPaymentPlan(balance, apr, minFixed, minPct, fixedPayment = null, maxMonths = 1200) {
  let B = balance, months = 0, interestTotal = 0;
  const i = apr / 12;
  while (B > 0.005 && months < maxMonths) {
    const interest = cents(B * i);
    B = cents(B + interest);
    interestTotal = cents(interestTotal + interest);
    let pay = fixedPayment !== null ? fixedPayment : Math.max(minFixed, cents(B * minPct));
    if (pay <= interest && fixedPayment !== null) return { months: Infinity, interestTotal: Infinity };
    pay = Math.min(pay, B);
    B = cents(B - pay);
    months++;
  }
  return { months: B > 0.005 ? Infinity : months, interestTotal };
}

// Entry-check panel (G3-04): the correct compound value and common entry errors for the same problem.
export function entryErrors(P0, ratePct, n, t) {
  const r = ratePct / 100;
  const correct = compound(P0, r, n, t);
  const i = r / n;
  return {
    i, nt: n * t, correct,
    percentNotConverted: P0 * Math.pow(1 + ratePct / n, n * t),
    rNotDivided: P0 * Math.pow(1 + r, n * t),
    tNotNt: P0 * Math.pow(1 + i, t),
    missingParens: P0 * Math.pow(1 + i, n) * t,
    roundedEarly: P0 * Math.pow(Math.round((1 + i) * 1000 + 1e-7) / 1000, n * t), // base rounded to 3 decimals (half up)
  };
}
