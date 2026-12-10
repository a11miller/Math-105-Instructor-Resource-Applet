# Mathematical Validation

Final report for version 1.0.0 (2026-12-10). It covers all 35 core lessons, the 105T session T-01, the five combined 75-minute plans, and the 98 demonstration presets.

## Summary

- **775 computed values** in the lessons and T-01, each computed two independent ways; every displayed value equals both results after rounding. All passed.
- **103 values** in the combined plans, all reused from the two lessons' own checked values (no new mathematics). All passed.
- **98 presets**, each opened in Chrome and compared with values computed independently in Python (98 of 98 match).
- **2,789** automated tests, including the 12 worked examples reproduced from the course notes, all 699 entries of the standard normal table (z from −3.49 to 3.49), and the release-feature tests below.
- No mathematical content approved at Gate 3 was changed. The 26 lessons written at release follow the approved outlines, notation, and conventions.

## Method

Each number a lesson shows is registered with two computations: a primary one (usually the formula as taught) and an independent check (a different algorithm, exact arithmetic, enumeration, a fine-grid sum, or a different library). The value is accepted only if the two agree within the display precision **and** both round to the same displayed value. The app's own JavaScript engines are a third, separate implementation: the Node tests and the browser preset check compare them with the Python results.

| Topic | Primary computation | Independent check |
|---|---|---|
| Linear and exponential models | Explicit formula | Recursive (step-by-step) computation; bisection for solved unknowns |
| Logarithms and roots | log(P_t/P_0)/log(1 + r); (P_t/P_0)^(1/t) − 1 | Natural vs base-10 logarithms; bisection |
| Simple and compound interest | Formula sheet formulas | Year-by-year or period-by-period accumulation; exact fractions rounded half up to cents |
| Annuities and loans (Gate 3) | Formula sheet formulas | Month-by-month balance simulation |
| Credit card minimum payments | Month-by-month simulation in cents | Separate integer-cents simulation |
| Center and spread | Direct formulas; course (PreTeXt) quartiles | Python statistics module; index-arithmetic quartiles; shortcut variance formula |
| Normal distribution | Error-function CDF; table mode (z to 2 decimals, areas to 4) | Simpson's rule integration |
| Counting | math.perm and math.comb | Enumerating every arrangement or subset; factorial formula |
| Probability | Counting favorable outcomes in the sample space | Exact fractions; enumerating committees; multiplication rule |
| Simulation | Seeded mulberry32 generator (Python port) | Second implementation with C 32-bit arithmetic; identical to the app's JavaScript generator |
| Expected value | Σ value × probability (exact fractions) | Exact "long run" over a common denominator |
| Voting methods and fairness criteria | Reference tallies, Borda, elimination rounds, Copeland | Borda from head-to-head support; separate criteria checker; the app's summary checked in Chrome |
| Apportionment | Exact-fraction quotas; divisor search | Largest remainders one item at a time; highest-averages sequences (D'Hondt, Sainte-Laguë, squared Huntington-Hill priorities); sequential Adams |
| Quota rule | Reference quota check | Exact integer floor and ceiling (BigInt) in the audit |
| District Grid | District tallies | Dictionary tallies; union-find connectivity |
| Fair division (cake) | Exact piece values and cuts | Fine-grid (midpoint) sums |
| Sealed Bids (Gate 3) | Reference method | Independent settlement computation |
| Adjusted Winner | Exact algebra for the split item | Bisection on the split fraction |

## Conventions checked

- Notation follows the course formula sheet: P_0, P_t, d, r, n, t, PMT; in the savings-annuity formula P_0 is each deposit (G3-01).
- Money is rounded to cents only at the end; ties at half a cent round up (for example $1,157.625 shows as $1,157.63, matching the course notes).
- Loan totals use the rounded payment × number of payments (G3-06). Rates are labeled "example rate".
- "First whole step" questions round t up (for example the pantry first reaches 1,000 cans in week 22, t = 21.71).
- Quartiles: median of each half, with the median in both halves when n is odd (PreTeXt notes, G2-07). Standard deviation defaults to the sample s.
- Normal areas: table mode rounds z to two decimals and areas to four, as in the course table; exact values are shown beside them.
- Majority means more than half. Borda count: n points for first place down to 1 for last. Pairwise comparison is Copeland's method (½ point per tie). Ties are reported, never broken silently.
- Webster rounds 0.5 up. Huntington-Hill compares q² with L(L + 1), so no square root is rounded; every group gets at least one item.
- A fair share is at least 1/N of the whole in each person's own eyes. Cake values are spread evenly within each 4-inch section.
- Deliberately wrong answers shown in misconception examples (for example 21/20 from double counting) are labeled as errors and excluded from range checks.

## Release-feature tests (Node, tests/release.test.mjs)

- Seeded simulation: the first five numbers from seed 105 and the hit counts for 10, 100, and 1,000 rolls (1, 11, 170 sevens) match the Python reference; the same seed repeats the same trials.
- Growth Explorer solving: t, d, and P_0 for linear models; t (logarithms), r (roots), and P_0 for exponential models, including decay.
- Finance Studio solving: P_0, r, and t for simple and compound interest; credit-card payoff months and interest for minimum and fixed payments.
- Apportionment: the Alabama, Population, and New-States paradox examples; Jefferson, Adams, Webster, and Huntington-Hill allocations.
- Voting: the fairness-criteria findings for the majority and mascot elections match a separate Python checker.
- District Grid: seats for the three maps (3–2, 5–0, 2–3) and the rule checks for unequal and disconnected districts.
- Fair division: Last Diminisher and Moving Knife shares as exact fractions.

## Results by lesson

| Lesson | Title | Values checked | Result | Presets | Review status |
|---|---|---|---|---|---|
| GF-01 | Linear growth: recursive and explicit forms | 17 | All passed | 2 | Written at release (2026-12-10); math checked |
| GF-02 | Solving linear growth models | 17 | All passed | 3 | Written at release (2026-12-10); math checked |
| GF-03 | Simple interest | 18 | All passed | 4 | Written at release (2026-12-10); math checked |
| GF-04 | Exponential growth; linear vs exponential | 25 | All passed | 2 | Approved (Gate 3, 2026-12-10) |
| GF-05 | Solving exponential models (including logarithms) | 17 | All passed | 4 | Written at release (2026-12-10); math checked |
| GF-06 | Compound interest | 22 | All passed | 3 | Written at release (2026-12-10); math checked |
| GF-07 | Solving the compound interest formula | 14 | All passed | 4 | Written at release (2026-12-10); math checked |
| GF-08 | Annuities and saving plans | 26 | All passed | 4 | Approved (Gate 3, 2026-12-10) |
| GF-09 | Loans: car loans and mortgages | 31 | All passed | 4 | Approved (Gate 3, 2026-12-10) |
| GF-10 | Credit cards and minimum payments | 23 | All passed | 2 | Written at release (2026-12-10); math checked |
| ST-01 | Data, samples, and honest displays | 18 | All passed | 5 | Written at release (2026-12-10); math checked |
| ST-02 | Measures of center and range | 19 | All passed | 2 | Written at release (2026-12-10); math checked |
| ST-03 | Five-number summary and box plots | 23 | All passed | 2 | Written at release (2026-12-10); math checked |
| ST-04 | Variance, standard deviation, and comparing data sets | 19 | All passed | 2 | Written at release (2026-12-10); math checked |
| ST-05 | The normal distribution and the Empirical Rule | 16 | All passed | 3 | Written at release (2026-12-10); math checked |
| ST-06 | z-scores, percentiles, and predictions | 26 | All passed | 3 | Approved (Gate 3, 2026-12-10) |
| PR-01 | The fundamental counting principle | 13 | All passed | 2 | Written at release (2026-12-10); math checked |
| PR-02 | Permutations and combinations | 12 | All passed | 2 | Written at release (2026-12-10); math checked |
| PR-03 | Sample spaces, events, and probability as a percent | 23 | All passed | 5 | Written at release (2026-12-10); math checked |
| PR-04 | NOT and OR; contingency tables; mutually exclusive events | 18 | All passed | 3 | Written at release (2026-12-10); math checked |
| PR-05 | AND and conditional probability; independence | 25 | All passed | 3 | Approved (Gate 3, 2026-12-10) |
| PR-06 | Counting in probability; expected value | 19 | All passed | 4 | Written at release (2026-12-10); math checked |
| VA-01 | Preference ballots: plurality and Borda count | 17 | All passed | 1 | Written at release (2026-12-10); math checked |
| VA-02 | Plurality with elimination and pairwise comparison | 28 | All passed | 2 | Approved (Gate 3, 2026-12-10) |
| VA-03 | Fairness criteria and the limits of voting | 18 | All passed | 3 | Written at release (2026-12-10); math checked |
| VA-04 | The apportionment problem and Hamilton’s method | 26 | All passed | 3 | Approved (Gate 3, 2026-12-10) |
| VA-05 | Divisor methods: Jefferson, Adams, and Webster | 25 | All passed | 2 | Written at release (2026-12-10); math checked |
| VA-06 | Huntington-Hill and comparing methods | 24 | All passed | 1 | Written at release (2026-12-10); math checked |
| VA-07 | Apportionment paradoxes and the limits of apportionment | 26 | All passed | 3 | Written at release (2026-12-10); math checked |
| VA-08 | Voting districts and gerrymandering | 14 | All passed | 4 | Written at release (2026-12-10); math checked |
| FD-01 | What is a fair share? | 15 | All passed | 1 | Written at release (2026-12-10); math checked |
| FD-02 | Divider-Chooser and Lone Divider | 51 | All passed | 3 | Approved (Gate 3, 2026-12-10) |
| FD-03 | Last Diminisher, Moving Knife, and when a method fails | 23 | All passed | 3 | Written at release (2026-12-10); math checked |
| FD-04 | Sealed Bids | 38 | All passed | 3 | Approved (Gate 3, 2026-12-10) |
| FD-05 | Adjusted Winner | 11 | All passed | 1 | Written at release (2026-12-10); math checked |
| T-01 | Getting finance formulas into the calculator: rates, periods, and parentheses | 18 | All passed | 1 | Approved (Gate 3, 2026-12-10) |
| GF-01+GF-02 | Linear growth: build it, then solve it (combined 75-minute plan) | 16 | All passed | 5 | Reuses checked values |
| ST-02+ST-03 | Center, range, and the five-number summary (combined 75-minute plan) | 28 | All passed | 4 | Reuses checked values |
| PR-01+PR-02 | Counting: the counting principle, permutations, and combinations (combined 75-minute plan) | 15 | All passed | 4 | Reuses checked values |
| VA-05+VA-06 | Divisor methods: Jefferson, Adams, Webster, and Huntington-Hill (combined 75-minute plan) | 23 | All passed | 2 | Reuses checked values |
| FD-02+FD-03 | Continuous fair division: Divider-Chooser to Last Diminisher (combined 75-minute plan) | 21 | All passed | 6 | Reuses checked values |

## Appendix: every checked value

Check IDs are stable: the prefix names the lesson (GF04 = GF-04). "Computed by" is the primary computation; "Checked by" is the independent one.

### GF-01 — Linear growth: recursive and explicit forms

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| GF01-P1 | Food pantry cans after 1 weeks | 275 | P_0 + d·t | add 35 repeatedly | Passed |
| GF01-P2 | Food pantry cans after 2 weeks | 310 | P_0 + d·t | add 35 repeatedly | Passed |
| GF01-P3 | Food pantry cans after 3 weeks | 345 | P_0 + d·t | add 35 repeatedly | Passed |
| GF01-P4 | Food pantry cans after 4 weeks | 380 | P_0 + d·t | add 35 repeatedly | Passed |
| GF01-P5 | Food pantry cans after 5 weeks | 415 | P_0 + d·t | add 35 repeatedly | Passed |
| GF01-P10 | Food pantry cans after 10 weeks | 590 | P_0 + d·t | add 35 repeatedly | Passed |
| GF01-P15 | Food pantry cans after 15 weeks | 765 | P_0 + d·t | add 35 repeatedly | Passed |
| GF01-W5 | Off-by-one error: week 5 computed as 240 + 35·4 | 380 | 240 + 35·4 | hand | Passed |
| GF01-WM | Multiplying error: 240·35·5 | 42,000 | 240 × 35 × 5 | hand | Passed |
| GF01-D6 | Dining dollars after 6 weeks | 288 | 480 − 32·6 | subtract 32 six times | Passed |
| GF01-D10 | Dining dollars after 10 weeks | 160 | 480 − 32·10 | subtract 32 ten times | Passed |
| GF01-D15 | Dining dollars after 15 weeks | 0 | 480 − 32·15 | recursive | Passed |
| GF01-C10 | Check table 12, 19, 26, 33: value at t = 10 | 82 | 12 + 7·10 | recursive | Passed |
| GF01-E6 | Exit: plant height after 6 weeks (cm) | 13 | 4 + 1.5·6 | recursive | Passed |
| GF01-E3 | Exit: plant height after 3 weeks (cm) | 8.5 | 4 + 1.5·3 | recursive | Passed |
| GF01-B8 | Station: bike-share fleet 120 + 15t at t = 8 | 240 | 120 + 15·8 | recursive | Passed |
| GF01-T4 | T-hour: phone storage 18 + 2.5t at t = 4 (GB) | 28 | 18 + 2.5·4 | recursive | Passed |

### GF-02 — Solving linear growth models

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| GF02-tP | Pantry reaches 1,000 cans: t | 21.71 | (1,000 − 240)/35 | bisection on 240 + 35t − 1,000 | Passed |
| GF02-wP | First whole week with at least 1,000 cans | 22 | round t up | scan weeks | Passed |
| GF02-w21 | Pantry cans in week 21 | 975 | explicit | recursive | Passed |
| GF02-w22 | Pantry cans in week 22 | 1,010 | explicit | recursive | Passed |
| GF02-p25 | Pantry cans in week 25 | 1,115 | explicit | recursive | Passed |
| GF02-dT | Town growth amount d from 8,400 to 9,600 in 6 years | 200 | (P_t − P_0)/t | bisection on d | Passed |
| GF02-T10 | Town after 10 years | 10,400 | explicit | recursive | Passed |
| GF02-P0s | Savings jar starting amount ($410 after 12 weeks of $25) | 110 | P_t − d·t | bisection on P_0 | Passed |
| GF02-tD | Dining dollars run out: t | 15 | (0 − 480)/(−32) | bisection | Passed |
| GF02-d2 | Two-point problem: d from (3, 1,250) and (8, 2,000) | 150 | change ÷ time between | bisection | Passed |
| GF02-p2 | Two-point problem: P_0 | 800 | 1,250 − 150·3 | 2,000 − 150·8 | Passed |
| GF02-s12 | Subscribers at month 12 | 2,600 | explicit | recursive | Passed |
| GF02-Wd | Error: using 8 instead of 5 months for d | 93.75 | 750/8 | hand | Passed |
| GF02-eP | Exit: fund P_0 | 440 | P_t − d·t | bisection | Passed |
| GF02-eT | Exit: fund reaches $3,000, t | 14.22 | (3,000 − 440)/180 | bisection | Passed |
| GF02-eW | Exit: first whole month at $3,000 or more | 15 | round up | scan months | Passed |
| GF02-e15 | Exit: fund in month 15 | 3,140 | explicit | recursive | Passed |

### GF-03 — Simple interest

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| GF03-I1 | Interest: $2,500 at 4% for 3 years | $300.00 | P_0·r·t | add one year of interest at a time | Passed |
| GF03-T1 | Total: $2,500 at 4% for 3 years | $2,800.00 | P_0(1 + r·t) | linear model with d = 100 | Passed |
| GF03-d1 | Interest per year (d) on $2,500 at 4% | $100.00 | P_0·r | one year of interest | Passed |
| GF03-R2 | Interest on $2,500 for 3 years at 2% | $150.00 | P_0·r·t | yearly sum | Passed |
| GF03-R6 | Interest on $2,500 for 3 years at 6% | $450.00 | P_0·r·t | yearly sum | Passed |
| GF03-IL | Loan interest: $1,800 at 9% for 2 years | $324.00 | P_0·r·t | yearly sum | Passed |
| GF03-TL | Loan total owed | $2,124.00 | P_0(1 + r·t) | P_0 + I | Passed |
| GF03-IM | Loan interest for 18 months (t = 1.5) | $243.00 | P_0·r·t with t = 18/12 | add 18 monthly amounts | Passed |
| GF03-WM | Error: 18 used as years | $2,916.00 | P_0·r·18 | hand | Passed |
| GF03-W4 | Error: r entered as 4 instead of 0.04 | $30,000.00 | 2,500 × 4 × 3 | hand | Passed |
| GF03-rK | Rate from P_t = 3,000 + 135t | 4.5% | d/P_0 | bisection on P_0·r = d | Passed |
| GF03-P0 | Deposit needed for $5,000 in 4 years at 3.5% | $4,385.96 | P_t/(1 + r·t) | bisection | Passed |
| GF03-rr | Rate: $1,200 grows to $1,344 in 3 years | 4.0% | (P_t/P_0 − 1)/t | bisection | Passed |
| GF03-tt | Time: $4,000 at 5% to reach $5,000 | 5 | (P_t/P_0 − 1)/r | bisection | Passed |
| GF03-eI | Exit: interest on $3,200 at 5.5% for 4 years | $704.00 | P_0·r·t | yearly sum | Passed |
| GF03-eT | Exit: total | $3,904.00 | P_0(1 + r·t) | P_0 + I | Passed |
| GF03-et | Exit: years for $3,200 to reach $4,000 at 5.5% | 4.55 | (P_t/P_0 − 1)/r | bisection | Passed |
| GF03-C1 | Compound (annual) total for comparison, $2,500 at 4% for 3 years | $2,812.16 | P_0(1.04)^3 | recursive | Passed |

### GF-04 — Exponential growth; linear vs exponential

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| GF04-A5 | Town A after 5 years | 24,000 | P_0 + d·t | add 800 five times | Passed |
| GF04-B1 | Town B after 1 year | 20,600 | P_0(1.03)^1 | recursive | Passed |
| GF04-B2 | Town B after 2 years | 21,218 | P_0(1.03)^2 | recursive | Passed |
| GF04-B3 | Town B after 3 years | 21,855 | P_0(1.03)^3 | recursive | Passed |
| GF04-B4 | Town B after 4 years | 22,510 | P_0(1.03)^4 | recursive | Passed |
| GF04-B5 | Town B after 5 years | 23,185 | P_0(1.03)^5 | recursive | Passed |
| GF04-A10 | Town A after 10 years | 28,000 | explicit | recursive | Passed |
| GF04-B10 | Town B after 10 years | 26,878 | explicit | recursive | Passed |
| GF04-A20 | Town A after 20 years | 36,000 | explicit | recursive | Passed |
| GF04-B20 | Town B after 20 years | 36,122 | explicit | recursive | Passed |
| GF04-A30 | Town A after 30 years | 44,000 | explicit | recursive | Passed |
| GF04-B30 | Town B after 30 years | 48,545 | explicit | recursive | Passed |
| GF04-B19 | Town B after 19 years | 35,070 | explicit | recursive | Passed |
| GF04-A19 | Town A after 19 years | 35,200 | explicit | recursive | Passed |
| GF04-YR | First whole year Town B is larger | 20 | scan t = 1, 2, … until B > A | Newton root of B(t) − A(t), rounded up | Passed |
| GF04-CR | Crossing time (years) | 19.53 | bisection on B(t) − A(t) | Newton's method | Passed |
| GF04-R1 | Ratio in table 50, 60, 72, 86.4 | 1.20 | 60/50 | 72/60 and 86.4/72 | Passed |
| GF04-R2 | Ratio check 86.4/72 | 1.20 | 86.4/72 | constant ratio 1.2 | Passed |
| GF04-E10L | Exit: linear model at t = 10 | 4,000 | 2,500 + 150·10 | recursive | Passed |
| GF04-E10E | Exit: exponential model at t = 10 | 4,477.12 | 2,500(1.06)^10 | recursive | Passed |
| GF04-E3E | Exit table: exponential value at t = 3 | 2,977.54 | 2,500(1.06)^3 | recursive | Passed |
| GF04-E2E | Exit table: exponential value at t = 2 | 2,809 | 2,500(1.06)^2 | recursive | Passed |
| GF04-D3 | Car worth $24,000 losing 15% per year, after 3 years | $14,739.00 | 24,000(0.85)^3 | recursive | Passed |
| GF04-W1 | Wrong: using 0.03 as the multiplier, year 2 | 18 | 20,000(0.03)^2 | hand: 20,000 × 0.0009 | Passed |
| GF04-W2 | Wrong: (20,000·1.03)^2 order-of-operations error | 424,360,000 | (20,600)^2 | 20,600 × 20,600 | Passed |

### GF-05 — Solving exponential models (including logarithms)

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| GF05-tV | Views: 5,000 growing 12% per day reach 50,000 (t) | 20.32 | log(10)/log(1.12) | bisection | Passed |
| GF05-dV | Views: first whole day at 50,000 or more | 21 | round t up | scan days | Passed |
| GF05-v20 | Views on day 20 | 48,231 | explicit | recursive | Passed |
| GF05-v21 | Views on day 21 | 54,019 | explicit | recursive | Passed |
| GF05-rT | Tuition rate: $9,800 to $12,400 in 6 years | 4.0% | (P_t/P_0)^(1/t) − 1 | bisection | Passed |
| GF05-P0T | Town: P_0 if 30,000 after 8 years at 2.5% | 24,622 | P_t/(1.025)^8 | bisection | Passed |
| GF05-tC | Car: $24,000 losing 15% per year falls to $10,000 (t) | 5.39 | log(10,000/24,000)/log(0.85) | bisection | Passed |
| GF05-c5 | Car value after 5 years | $10,648.93 | explicit | recursive | Passed |
| GF05-c6 | Car value after 6 years | $9,051.59 | explicit | recursive | Passed |
| GF05-dbl | Doubling time at 3% per year | 23.45 | log 2/log 1.03 (base 10) | natural logs | Passed |
| GF05-tB | Town B (20,000 at 3%) reaches 30,000 (t) | 13.72 | log(1.5)/log(1.03) | bisection | Passed |
| GF05-W1 | Error: log(50,000)/log(5,000) | 1.27 | base 10 | natural logs | Passed |
| GF05-W2 | Error: log(10)/log(0.12) | −1.09 | base 10 | natural logs | Passed |
| GF05-W3 | Error: (12,400/9,800)/6 used for the rate | 0.2109 | hand | hand | Passed |
| GF05-eT | Exit: 400 plants at 8% reach 1,000 (t) | 11.91 | log(2.5)/log(1.08) | bisection | Passed |
| GF05-eY | Exit: first whole year | 12 | round up | scan | Passed |
| GF05-eR | Exit: rate to reach 1,000 in 8 years | 12.14% | 2.5^(1/8) − 1 | bisection | Passed |

### GF-06 — Compound interest

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| GF06-N1 | $1,000 at 5% for 3 years, n = 1 | $1,157.63 | P_0(1 + r/n)^(nt) | exact fractions, rounded half up to cents | Passed |
| GF06-N2 | $1,000 at 5% for 3 years, n = 2 | $1,159.69 | P_0(1 + r/n)^(nt) | exact fractions, rounded half up to cents | Passed |
| GF06-N4 | $1,000 at 5% for 3 years, n = 4 | $1,160.75 | P_0(1 + r/n)^(nt) | exact fractions, rounded half up to cents | Passed |
| GF06-N12 | $1,000 at 5% for 3 years, n = 12 | $1,161.47 | P_0(1 + r/n)^(nt) | exact fractions, rounded half up to cents | Passed |
| GF06-N365 | $1,000 at 5% for 3 years, n = 365 | $1,161.82 | P_0(1 + r/n)^(nt) | exact fractions, rounded half up to cents | Passed |
| GF06-S3 | $1,000 at 5% simple interest for 3 years | $1,150.00 | P_0(1 + r·t) | yearly sum | Passed |
| GF06-SI | $1,000 at 5% simple interest for 3 years: interest | $150.00 | P_0·r·t | yearly sum | Passed |
| GF06-I12 | Interest earned, monthly, 3 years | $161.47 | P_t − P_0 | recursive | Passed |
| GF06-Q | $4,200 at 4% quarterly for 10 years | $6,253.23 | formula | recursive | Passed |
| GF06-C30 | $1,000 at 5% monthly for 30 years | $4,467.74 | formula | recursive | Passed |
| GF06-S30 | $1,000 at 5% simple for 30 years | $2,500.00 | formula | yearly sum | Passed |
| GF06-LN | Loan: $2,000 at 7% monthly, no payments for 2 years | $2,299.61 | formula | recursive | Passed |
| GF06-R3 | $1,000 at 3% monthly for 20 years | $1,820.75 | formula | recursive | Passed |
| GF06-R6 | $1,000 at 6% monthly for 20 years | $3,310.20 | formula | recursive | Passed |
| GF06-I3 | Interest at 3% | $820.75 | P_t − P_0 | recursive | Passed |
| GF06-I6 | Interest at 6% | $2,310.20 | P_t − P_0 | recursive | Passed |
| GF06-K1 | Key features: 3,500(1 + 0.06/4)^(4t) at t = 1 | $3,714.77 | formula | recursive | Passed |
| GF06-W1 | Error: r/n entered as 0.05/12 but exponent t instead of nt | $1,012.55 | formula with t | hand | Passed |
| GF06-W2 | Error: 5 used instead of 0.05 | $279,020,628 | formula with r = 5 | fraction form | Passed |
| GF06-eC | Exit: $2,400 at 4.5% monthly for 5 years | $3,004.31 | formula | recursive | Passed |
| GF06-eS | Exit: simple interest total | $2,940.00 | formula | yearly sum | Passed |
| GF06-eD | Exit: difference | $64.31 | difference | recursive | Passed |

### GF-07 — Solving the compound interest formula

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| GF07-P0 | Deposit now for $10,000 in 6 years at 4.2% monthly | $7,775.87 | P_t/(1 + r/n)^(nt) | bisection | Passed |
| GF07-P0s | Same goal with simple interest | $7,987.22 | P_t/(1 + r·t) | bisection | Passed |
| GF07-P0a | Same goal compounded annually | $7,812.57 | P_t/(1.042)^6 | bisection | Passed |
| GF07-tG | Years for $5,000 at 3.6% monthly to reach $7,500 | 11.28 | log(1.5)/(12·log(1.003)) | bisection | Passed |
| GF07-g11 | Balance after 11 years | $7,424.94 | formula | recursive | Passed |
| GF07-g12 | Balance after 12 years | $7,696.70 | formula | recursive | Passed |
| GF07-rQ | Rate: $8,000 to $9,500 in 4 years, quarterly | 4.32% | 4[(9,500/8,000)^(1/16) − 1] | bisection | Passed |
| GF07-dS | Doubling time at 6% simple interest | 16.67 | (2 − 1)/0.06 | bisection | Passed |
| GF07-dC | Doubling time at 6% compounded monthly | 11.58 | log 2/(12·log 1.005) | bisection | Passed |
| GF07-W1 | Error: log(7,500)/log(5,000)/12 | 0.087 | base 10 | natural logs | Passed |
| GF07-W2 | Error: forgot to divide by 12 (periods, not years) | 135.36 | log(1.5)/log(1.003) | bisection | Passed |
| GF07-W3 | Error: (9,500/8,000)^(1/16) − 1 not multiplied by 4 | 1.08% | root | bisection | Passed |
| GF07-eP | Exit: deposit for $6,000 in 3 years at 5% quarterly | $5,169.05 | P_t/(1.0125)^12 | bisection | Passed |
| GF07-eT | Exit: years for $2,400 to reach $6,000 at 5% quarterly | 18.44 | log(2.5)/(4·log 1.0125) | bisection | Passed |

### GF-08 — Annuities and saving plans

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| GF08-M1 | Balance after month 1 | $150.00 | month-by-month | formula with nt = 1 | Passed |
| GF08-M2 | Balance after month 2 | $300.60 | month-by-month | formula with nt = 2 | Passed |
| GF08-M3 | Balance after month 3 | $451.80 | month-by-month | formula with nt = 3 | Passed |
| GF08-I | Monthly rate r/n | 0.004 | 0.048 ÷ 12 | hand | Passed |
| GF08-FV | $150 a month for 25 years at 4.8% compounded monthly | $86,706.72 | course annuity formula | 300-month simulation | Passed |
| GF08-DEP | Total deposited in 25 years | $45,000.00 | 150 × 12 × 25 | sum of 300 deposits | Passed |
| GF08-INT | Interest earned in 25 years | $41,706.72 | formula − deposits | simulation − deposits | Passed |
| GF08-LUMP | $45,000 deposited once for 25 years at 4.8% compounded monthly | $149,048.07 | compound formula | direct power | Passed |
| GF08-LUMPI | Interest on the one-time deposit | $104,048.07 | formula | direct power | Passed |
| GF08-E22 | Start at 22, save to 65 (43 years) | $256,689.44 | formula | simulation | Passed |
| GF08-E32 | Start at 32, save to 65 (33 years) | $144,713.92 | formula | simulation | Passed |
| GF08-D22 | Deposits from 22 to 65 | $77,400.00 | 150 × 12 × 43 | 150 × 516 | Passed |
| GF08-D32 | Deposits from 32 to 65 | $59,400.00 | 150 × 12 × 33 | 150 × 396 | Passed |
| GF08-GAP | Extra balance from starting 10 years earlier | $111,975.52 | formula difference | simulation difference | Passed |
| GF08-GOAL | Monthly deposit to reach $250,000 in 30 years (4.8%, monthly) | $311.66 | solve the course formula for the deposit | bisection on the 360-month simulation | Passed |
| GF08-GOALCHK | Balance after 30 years with the rounded deposit | $249,997.28 | simulation | formula | Passed |
| GF08-XF | Exit: $200 a month for 20 years at 4.2% compounded monthly | $75,026.99 | formula | simulation | Passed |
| GF08-XD | Exit: total deposited | $48,000.00 | 200 × 12 × 20 | hand | Passed |
| GF08-XI | Exit: interest earned | $27,026.99 | formula − deposits | simulation − deposits | Passed |
| GF08-W1 | Wrong: forgetting the −1 in the annuity formula | $124,206.72 | 150(1.004)^300 ÷ 0.004 | direct | Passed |
| GF08-W1D | Gap caused by the missing −1 (equals deposit ÷ (r/n)) | $37,500.00 | wrong − correct | 150 ÷ 0.004 | Passed |
| GF08-W1M3 | Wrong formula (no −1) applied to 3 months | $37,951.80 | 150(1.004)^3 ÷ 0.004 | direct | Passed |
| GF08-W2 | Wrong: every deposit earns interest for the full 25 years | $149,048.07 | 45,000(1.004)^300 | compound formula | Passed |
| GF08-W3 | Wrong: dividing by r instead of r/n | $7,225.56 | 150((1.004)^300 − 1) ÷ 0.048 | correct value ÷ 12 | Passed |
| GF08-C1 | Check: $100 a month for 10 years at 6% compounded monthly | $16,387.93 | formula | simulation | Passed |
| GF08-C1I | Check: interest earned | $4,387.93 | formula − 12,000 | simulation − 12,000 | Passed |

### GF-09 — Loans: car loans and mortgages

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| GF09-OAP | Offer A: monthly payment (5.9%, 4 years) | $562.54 | course loan formula | payment that amortizes 48 payments to zero (bisection) | Passed |
| GF09-OAT | Offer A: total paid with the rounded payment | $27,001.92 | PMT × n × t | sum of 48 payments | Passed |
| GF09-OAI | Offer A: total interest | $3,001.92 | total − 24,000 | sum − 24,000 | Passed |
| GF09-OBP | Offer B: monthly payment (6.4%, 5 years) | $468.46 | course loan formula | payment that amortizes 60 payments to zero (bisection) | Passed |
| GF09-OBT | Offer B: total paid with the rounded payment | $28,107.60 | PMT × n × t | sum of 60 payments | Passed |
| GF09-OBI | Offer B: total interest | $4,107.60 | total − 24,000 | sum − 24,000 | Passed |
| GF09-OCP | Offer C: monthly payment (7.2%, 6 years) | $411.48 | course loan formula | payment that amortizes 72 payments to zero (bisection) | Passed |
| GF09-OCT | Offer C: total paid with the rounded payment | $29,626.56 | PMT × n × t | sum of 72 payments | Passed |
| GF09-OCI | Offer C: total interest | $5,626.56 | total − 24,000 | sum − 24,000 | Passed |
| GF09-DIFF | Interest: offer C minus offer A | $2,624.64 | difference of totals | difference of sums | Passed |
| GF09-PDIFF | Monthly payment: offer A minus offer C | $151.06 | difference of rounded payments | difference of unrounded payments | Passed |
| GF09-M30P | Mortgage $280,000, 30 years at 6.25%: payment | $1,724.01 | course loan formula | payment that amortizes to zero (bisection) | Passed |
| GF09-M30T | Mortgage 30 years: total paid | $620,643.60 | PMT × n × t | sum of payments | Passed |
| GF09-M30I | Mortgage 30 years: total interest | $340,643.60 | total − 280,000 | sum − 280,000 | Passed |
| GF09-M15P | Mortgage $280,000, 15 years at 5.65%: payment | $2,310.18 | course loan formula | payment that amortizes to zero (bisection) | Passed |
| GF09-M15T | Mortgage 15 years: total paid | $415,832.40 | PMT × n × t | sum of payments | Passed |
| GF09-M15I | Mortgage 15 years: total interest | $135,832.40 | total − 280,000 | sum − 280,000 | Passed |
| GF09-MD | Mortgage: interest saved by the 15-year loan | $204,811.20 | difference of interest | difference of payment sums | Passed |
| GF09-MPD | Mortgage: extra monthly payment for the 15-year loan | $586.17 | difference of rounded payments | difference of unrounded payments | Passed |
| GF09-AF | Largest loan with a $450 payment, 6.4%, 5 years | $23,054.06 | solve the loan formula for P_0 | bisection on the payment formula | Passed |
| GF09-SL1 | Student loan: interest in semester 1 ($3,000 at 6.5% for half a year) | $97.50 | I = P_0·r·t | hand | Passed |
| GF09-SL4 | Student loan: interest in semester 4 (balance $12,000) | $390.00 | I = P_0·r·t | 4 × semester-1 interest | Passed |
| GF09-SLT | Student loan: total interest over 8 semesters | $3,510.00 | running total | 97.50 × (1 + 2 + … + 8) | Passed |
| GF09-CP | Check: $18,000 at 6.9% for 5 years, monthly payment | $355.57 | course loan formula | payment that amortizes to zero (bisection) | Passed |
| GF09-CT | Check: total interest on that loan | $3,334.20 | PMT·n·t − P_0 | sum of payments − P_0 | Passed |
| GF09-XP1 | Exit: $30,000 at 6.0% for 5 years, payment | $579.98 | formula | bisection on amortization | Passed |
| GF09-XP2 | Exit: $30,000 at 6.6% for 6 years, payment | $505.73 | formula | bisection on amortization | Passed |
| GF09-XI1 | Exit: total interest, 5-year offer | $4,798.80 | PMT·60 − 30,000 | sum | Passed |
| GF09-XI2 | Exit: total interest, 6-year offer | $6,412.56 | PMT·72 − 30,000 | sum | Passed |
| GF09-W1 | Wrong: positive exponent in the loan formula (offer B) | −$340.46 | formula with +nt | algebraic rearrangement | Passed |
| GF09-W2 | Wrong: total interest = payment × months (offer B) | $28,107.60 | PMT × 60 | sum | Passed |

### GF-10 — Credit cards and minimum payments

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| GF10-M | Minimum payments: months to pay off $3,000 at 22% APR | 566 | month-by-month simulation (floats, cents) | integer-cents simulation | Passed |
| GF10-MI | Minimum payments: total interest | $17,924.47 | simulation | integer-cents simulation | Passed |
| GF10-MY | Minimum payments: years | 47.2 | months/12 | months/12 | Passed |
| GF10-Fm | Fixed $150: months | 26 | simulation | integer-cents simulation | Passed |
| GF10-FI | Fixed $150: total interest | $771.44 | simulation | integer-cents simulation | Passed |
| GF10-SV | Interest saved by paying $150 | $17,153.03 | difference | difference | Passed |
| GF10-r00 | Month 1: interest | $55.00 | float cents | integer cents | Passed |
| GF10-r01 | Month 1: owed before payment | $3,055.00 | float cents | integer cents | Passed |
| GF10-r02 | Month 1: minimum payment | $61.10 | float cents | integer cents | Passed |
| GF10-r03 | Month 1: balance after payment | $2,993.90 | float cents | integer cents | Passed |
| GF10-r10 | Month 2: interest | $54.89 | float cents | integer cents | Passed |
| GF10-r11 | Month 2: owed before payment | $3,048.79 | float cents | integer cents | Passed |
| GF10-r12 | Month 2: minimum payment | $60.98 | float cents | integer cents | Passed |
| GF10-r13 | Month 2: balance after payment | $2,987.81 | float cents | integer cents | Passed |
| GF10-r20 | Month 3: interest | $54.78 | float cents | integer cents | Passed |
| GF10-r21 | Month 3: owed before payment | $3,042.59 | float cents | integer cents | Passed |
| GF10-r22 | Month 3: minimum payment | $60.85 | float cents | integer cents | Passed |
| GF10-r23 | Month 3: balance after payment | $2,981.74 | float cents | integer cents | Passed |
| GF10-EAR | Effect of monthly compounding at 22% APR over a year | 24.36% | (1 + 0.22/12)^12 − 1 | multiply 12 times | Passed |
| GF10-eM | Exit: $1,200 at 24%, minimum payments: months | 163 | simulation | integer cents | Passed |
| GF10-eI | Exit: minimum payments: interest | $2,863.94 | simulation | integer cents | Passed |
| GF10-eF | Exit: fixed $100: months | 14 | simulation | integer cents | Passed |
| GF10-eFI | Exit: fixed $100: interest | $185.98 | simulation | integer cents | Passed |

### ST-01 — Data, samples, and honest displays

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| ST01-F0 | Hours worked: class 0 to under 10 | 4 | frequency table | count by filter | Passed |
| ST01-F1 | Hours worked: class 10 to under 20 | 7 | frequency table | count by filter | Passed |
| ST01-F2 | Hours worked: class 20 to under 30 | 7 | frequency table | count by filter | Passed |
| ST01-F3 | Hours worked: class 30 to under 40 | 2 | frequency table | count by filter | Passed |
| ST01-RF0 | Relative frequency, class 0–10 | 20.0% | count/n | exact fraction | Passed |
| ST01-RF1 | Relative frequency, class 10–20 | 35.0% | count/n | exact fraction | Passed |
| ST01-RF2 | Relative frequency, class 20–30 | 35.0% | count/n | exact fraction | Passed |
| ST01-RF3 | Relative frequency, class 30–40 | 10.0% | count/n | exact fraction | Passed |
| ST01-N | Number of students surveyed | 20 | count | sum of class frequencies | Passed |
| ST01-U20 | Students working fewer than 20 hours | 11 | sum of two classes | filter | Passed |
| ST01-MN | Mean hours (for the Explore check) | 16.75 | sum/n | exact fraction | Passed |
| ST01-ra | Truncated axis: honest ratio 57/52 | 1.10 | division | exact fraction | Passed |
| ST01-ap | Truncated axis: apparent ratio (57 − 50)/(52 − 50) | 3.50 | bar heights from 50 | hand | Passed |
| ST01-wf | Window: whole-series change 40 to 48 | 8 | last − first | hand | Passed |
| ST01-ww | Window: items 4 to 8, 52 to 48 | −4 | last − first | hand | Passed |
| ST01-sc | Stretched scale: percent change from 62 to 65 | 4.84% | (last − first)/first | exact fraction | Passed |
| ST01-pa | Pictograph: area ratio for 300 vs 600 | 4 | 2² | hand | Passed |
| ST01-eRF | Exit: relative frequency 6 of 25 | 24.0% | count/n | exact fraction | Passed |

### ST-02 — Measures of center and range

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| ST02-gM | Game points: mean | 76.33 | sum/n | exact fraction | Passed |
| ST02-gMd | Game points: median | 74 | middle value | statistics module | Passed |
| ST02-gMo | Game points: mode | 71 | tally | statistics module | Passed |
| ST02-gR | Game points: range | 37 | max − min | sorted ends | Passed |
| ST02-gMR | Game points: midrange | 80.5 | (max + min)/2 | sorted ends | Passed |
| ST02-gM2 | Mean if 99 were 79 | 74.11 | sum/n | exact fraction | Passed |
| ST02-gMd2 | Median if 99 were 79 | 74 | middle value | statistics module | Passed |
| ST02-gS | Game points: sum | 687 | sum | sum sorted | Passed |
| ST02-sM | Siblings table: mean | 1.50 | Σ value × frequency / n | expanded list | Passed |
| ST02-sSum | Siblings table: Σ value × frequency | 30 | products | expanded list | Passed |
| ST02-sMd | Siblings table: median | 1 | 10th and 11th values | statistics module | Passed |
| ST02-sR | Siblings: range | 4 | max − min | hand | Passed |
| ST02-sMR | Siblings: midrange | 2 | (max + min)/2 | hand | Passed |
| ST02-eM | Exit: commute mean | 21 | sum/n | exact fraction | Passed |
| ST02-eMd | Exit: commute median | 18 | middle | statistics module | Passed |
| ST02-eMo | Exit: commute mode | 15 | tally | statistics module | Passed |
| ST02-eR | Exit: range | 33 | max − min | sorted | Passed |
| ST02-eMR | Exit: midrange | 28.5 | (max + min)/2 | sorted | Passed |
| ST02-eS | Exit: sum of commute times | 147 | sum | sum sorted | Passed |

### ST-03 — Five-number summary and box plots

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| ST03-H0 | Homework minutes: minimum | 20 | halves including the median (n odd) | index arithmetic | Passed |
| ST03-H1 | Homework minutes: Q1 | 32.5 | halves including the median (n odd) | index arithmetic | Passed |
| ST03-H2 | Homework minutes: median | 45 | halves including the median (n odd) | index arithmetic | Passed |
| ST03-H3 | Homework minutes: Q3 | 65 | halves including the median (n odd) | index arithmetic | Passed |
| ST03-H4 | Homework minutes: maximum | 120 | halves including the median (n odd) | index arithmetic | Passed |
| ST03-HQ | Homework: Q3 − Q1 (middle half) | 32.5 | Q3 − Q1 | index arithmetic | Passed |
| ST03-HR | Homework: range | 100 | max − min | list | Passed |
| ST03-T0 | Ten values: minimum | 3 | halves (n even) | index arithmetic | Passed |
| ST03-T1 | Ten values: Q1 | 6 | halves (n even) | index arithmetic | Passed |
| ST03-T2 | Ten values: median | 9.5 | halves (n even) | index arithmetic | Passed |
| ST03-T3 | Ten values: Q3 | 14 | halves (n even) | index arithmetic | Passed |
| ST03-T4 | Ten values: maximum | 20 | halves (n even) | index arithmetic | Passed |
| ST03-X0 | Exit data: minimum | 4 | halves including the median | index arithmetic | Passed |
| ST03-X1 | Exit data: Q1 | 8 | halves including the median | index arithmetic | Passed |
| ST03-X2 | Exit data: median | 12 | halves including the median | index arithmetic | Passed |
| ST03-X3 | Exit data: Q3 | 15 | halves including the median | index arithmetic | Passed |
| ST03-X4 | Exit data: maximum | 30 | halves including the median | index arithmetic | Passed |
| ST03-XQ | Exit: Q3 − Q1 | 7 | Q3 − Q1 | index arithmetic | Passed |
| ST03-BR | Box plot 40, 55, 62, 70, 95: range | 55 | max − min | hand | Passed |
| ST03-BQ | Box plot: Q3 − Q1 | 15 | Q3 − Q1 | hand | Passed |
| ST03-BN | Box plot from 120 scores: about how many above 70 | 30 | 25% of 120 | quarter of 120 | Passed |
| ST03-CQ1 | Median excluded from halves: Q1 | 30 | median of 5 lower values | index | Passed |
| ST03-CQ3 | Median excluded from halves: Q3 | 70 | median of 5 upper values | index | Passed |

### ST-04 — Variance, standard deviation, and comparing data sets

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| ST04-qM | Quiz scores: mean | 8 | sum/n | exact fraction | Passed |
| ST04-qSS | Quiz: sum of squared deviations | 34 | Σ(x − x̄)² | Σx² − (Σx)²/n | Passed |
| ST04-qV | Quiz: sample variance | 8.5 | Σ(x − x̄)²/(n − 1) | shortcut formula | Passed |
| ST04-qS | Quiz: sample SD s | 2.92 | √variance | statistics.stdev | Passed |
| ST04-qVp | Quiz: population variance | 6.8 | Σ(x − μ)²/n | statistics.pvariance | Passed |
| ST04-qSp | Quiz: population SD σ | 2.61 | √variance | statistics.pstdev | Passed |
| ST04-aM | Shop A: mean wait | 5 | sum/n | exact | Passed |
| ST04-bM | Shop B: mean wait | 5 | sum/n | exact | Passed |
| ST04-aS | Shop A: s | 1.22 | formula | statistics.stdev | Passed |
| ST04-bS | Shop B: s | 2.69 | formula | statistics.stdev | Passed |
| ST04-aQ | Shop A: Q1 to Q3 | 4 to 6 | course quartiles | index arithmetic | Passed |
| ST04-bQ | Shop B: Q1 to Q3 | 3 to 7 | course quartiles | index arithmetic | Passed |
| ST04-aR | Shop A: range | 4 | max − min | sorted | Passed |
| ST04-bR | Shop B: range | 8 | max − min | sorted | Passed |
| ST04-eM | Exit: mean | 14 | sum/n | exact | Passed |
| ST04-eSS | Exit: Σ(x − x̄)² | 40 | deviations | shortcut | Passed |
| ST04-eS | Exit: s | 3.16 | formula | statistics.stdev | Passed |
| ST04-W1 | Error: dividing by n instead of n − 1 (quiz) | 2.61 | σ formula | statistics.pstdev | Passed |
| ST04-W2 | Error: sum of deviations (not squared) | 0 | Σ(x − x̄) | always 0 | Passed |

### ST-05 — The normal distribution and the Empirical Rule

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| ST05-B1 | 1 SD band | 25 to 35 | μ ± σ | hand | Passed |
| ST05-B2 | 2 SD band | 20 to 40 | μ ± 2σ | hand | Passed |
| ST05-B3 | 3 SD band | 15 to 45 | μ ± 3σ | hand | Passed |
| ST05-a40 | Empirical Rule: above 40 (2 SD) | 2.5% | (100% − 95%)/2 | symmetry | Passed |
| ST05-a35 | Empirical Rule: above 35 (1 SD) | 16.0% | (100% − 68%)/2 | hand | Passed |
| ST05-b2540 | Empirical Rule: between 25 and 40 | 81.5% | 34% + 34% + 13.5% | sum of pieces | Passed |
| ST05-b1545 | Empirical Rule: between 15 and 45 | 99.7% | 3 SD band | hand | Passed |
| ST05-bl20 | Empirical Rule: below 20 | 2.5% | (100% − 95%)/2 | symmetry | Passed |
| ST05-T68 | Table mode: between 25 and 35 | 68.26% | table areas | Simpson integration | Passed |
| ST05-X68 | Exact: between 25 and 35 | 68.27% | erf | Simpson | Passed |
| ST05-T40 | Table mode: above 40 | 2.28% | 1 − table area | Simpson | Passed |
| ST05-T2540 | Table mode: between 25 and 40 | 81.85% | table | Simpson | Passed |
| ST05-N200 | Of 200 deliveries, about how many over 40 minutes | 5 | 2.5% of 200 | 200/40 | Passed |
| ST05-e95 | Exit: between 56 and 88 (mean 72, SD 8) | 95.0% | 2 SD band | hand | Passed |
| ST05-e80 | Exit: above 80 | 16.0% | (100% − 68%)/2 | hand | Passed |
| ST05-ez | Exit: SDs from mean for 88 | 2 | (88 − 72)/8 | hand | Passed |

### ST-06 — z-scores, percentiles, and predictions

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| ST06-Z46 | z-score of 46 hours | 1.50 | (46 − 34)/8 | hand | Passed |
| ST06-A46 | Area to the left of z = 1.50 | 0.9332 | standard normal CDF (erf), 4 decimals | Simpson integration of the normal curve | Passed |
| ST06-P46 | Percentile of 46 hours | 93.32% | table area | Simpson | Passed |
| ST06-U46 | Percent lasting more than 46 hours | 6.68% | 1 − area | Simpson | Passed |
| ST06-Z30 | z-score of 30 hours | −0.50 | (30 − 34)/8 | hand | Passed |
| ST06-A30 | Area to the left of z = −0.50 | 0.3085 | CDF | Simpson | Passed |
| ST06-BTW | Percent between 30 and 46 hours | 62.47% | difference of table areas | Simpson | Passed |
| ST06-WRONG | Wrong: subtracting z-scores first (z = 2.00) | 0.9772 | area at z = 1.50 − (−0.50) = 2.00 | Simpson | Passed |
| ST06-Z50 | z-score of 50 hours | 2.00 | (50 − 34)/8 | hand | Passed |
| ST06-U50 | Percent lasting more than 50 hours (table) | 2.28% | 1 − area | Simpson | Passed |
| ST06-N50 | Expected number of 1,200 phones lasting more than 50 hours | 27.4 | 1,200 × area | Simpson | Passed |
| ST06-E50 | Same estimate using the Empirical Rule (2.5%) | 30 | 1,200 × 0.025 | hand | Passed |
| ST06-ZB | Model B: z-score of 33 hours (mean 25, SD 5) | 1.60 | (33 − 25)/5 | hand | Passed |
| ST06-AB | Model B: percentile of 33 hours | 94.52% | CDF | Simpson | Passed |
| ST06-Z90 | Table z closest to 0.9000 | 1.28 | scan table for area nearest 0.9000 | table: 1.28 → 0.8997, 1.29 → 0.9015 | Passed |
| ST06-X90 | 90th percentile battery life | 44.24 | x = μ + zσ | hand | Passed |
| ST06-ER1 | Within 1 SD: 26 to 42 hours | 26 | μ − σ | hand | Passed |
| ST06-ER2 | Exact area within 2 SD | 95.45% | CDF | Simpson | Passed |
| ST06-C1Z | Check: z-score of 22 hours | −1.50 | (22 − 34)/8 | hand | Passed |
| ST06-C1A | Check: percent lasting less than 22 hours | 6.68% | CDF | Simpson | Passed |
| ST06-C2 | Check: percent between 26 and 40 hours | 61.47% | areas at z = 0.75 and −1.00 | Simpson | Passed |
| ST06-XZ | Exit: z-score of 38 hours | 0.50 | (38 − 34)/8 | hand | Passed |
| ST06-XA | Exit: percent lasting more than 38 hours | 30.85% | 1 − area | Simpson | Passed |
| ST06-A38 | Exit: area left of z = 0.50 | 0.6915 | CDF | Simpson | Passed |
| ST06-A18 | Exit: area left of z = −2.00 | 0.0228 | CDF | Simpson | Passed |
| ST06-XB | Exit: percent between 18 and 38 hours | 66.87% | areas at z = 0.50 and −2.00 | Simpson | Passed |

### PR-01 — The fundamental counting principle

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| PR01-O2 | Outfits: 4 shirts × 3 pants | 12 | counting principle | list every pair | Passed |
| PR01-O3 | Outfits: 4 shirts × 3 pants × 2 shoes | 24 | counting principle | list every triple | Passed |
| PR01-J | Outfits with 2 jackets as a fourth stage | 48 | counting principle | enumerate | Passed |
| PR01-P4 | Four-digit PINs (repeats allowed) | 10,000 | 10^4 | enumerate | Passed |
| PR01-P4n | Four-digit PINs with no repeated digit | 5,040 | 10 × 9 × 8 × 7 | enumerate permutations | Passed |
| PR01-LP | Plates: 3 letters then 3 digits | 17,576,000 | 26³ × 10³ | product of six stages | Passed |
| PR01-M1 | Meals: 3 appetizers × 5 entrées × 4 desserts | 60 | counting principle | enumerate | Passed |
| PR01-M2 | Meals when dessert is optional (4 desserts or none) | 75 | 3 × 5 × (4 + 1) | enumerate | Passed |
| PR01-PW | Six-character codes from 26 letters and 10 digits | 2,176,782,336 | 36^6 | product | Passed |
| PR01-W1 | Error: adding stages 4 + 3 + 2 | 9 | sum | hand | Passed |
| PR01-E1 | Exit: drinks 3 sizes × 6 flavors × 2 milks | 36 | counting principle | enumerate | Passed |
| PR01-E2 | Exit: three-digit lock codes with no repeats | 720 | 10 × 9 × 8 | enumerate | Passed |
| PR01-T1 | T-hour: 2 coats × 5 hats | 10 | counting principle | enumerate | Passed |

### PR-02 — Permutations and combinations

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| PR02-OF | Officers: president, VP, treasurer from 12 | 1,320 | P(12, 3) | enumerate ordered triples | Passed |
| PR02-CM | Committee of 3 from 12 | 220 | C(12, 3) | enumerate subsets | Passed |
| PR02-RT | Ratio officers/committees | 6 | P/C | 3! | Passed |
| PR02-RC | Top 3 finishers of 8 runners | 336 | P(8, 3) | n!/(n − r)! | Passed |
| PR02-TP | Choose 3 of 10 toppings | 120 | C(10, 3) | factorial formula | Passed |
| PR02-BK | Arrange 5 books on a shelf | 120 | 5! | enumerate | Passed |
| PR02-F0 | 0! (empty arrangement) | 1 | definition | C(n, n) = 1 needs 0! = 1 | Passed |
| PR02-PL | Playlist: order 4 of 15 songs | 32,760 | P(15, 4) | factorials | Passed |
| PR02-TM | Team: choose 4 of 15 players | 1,365 | C(15, 4) | factorials | Passed |
| PR02-W1 | Error: 12 × 3 for officers | 36 | hand | hand | Passed |
| PR02-E1 | Exit: choose 4 of 9 friends | 126 | C(9, 4) | enumerate | Passed |
| PR02-E2 | Exit: 4 of 9 friends in 4 ordered seats | 3,024 | P(9, 4) | enumerate | Passed |

### PR-03 — Sample spaces, events, and probability as a percent

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| PR03-S2 | Two dice: sample space size | 36 | list | counting principle | Passed |
| PR03-S3 | Three coins: sample space size | 8 | list | counting principle | Passed |
| PR03-P7 | P(sum 7) | 1/6 | favorable/total | six pairs (1,6) … (6,1) | Passed |
| PR03-P7p | P(sum 7) as a percent | 16.67% | decimal | hand | Passed |
| PR03-PH | P(at least 2 heads in 3 flips) | 1/2 | list | combinations | Passed |
| PR03-PHp | as a percent | 50.0% | decimal | hand | Passed |
| PR03-PF | P(face card) | 3/13 | count the deck | 3 faces × 4 suits | Passed |
| PR03-PFp | as a percent | 23.08% | decimal | hand | Passed |
| PR03-PD | P(doubles) | 1/6 | list | six doubles | Passed |
| PR03-P12 | P(sum 12) | 1/36 | list | only (6,6) | Passed |
| PR03-P13 | P(sum 13) | 0 | list | impossible | Passed |
| PR03-H10 | Simulation, seed 105: sums of 7 in 10 trials | 1 | mulberry32 (Python port) | second implementation (C 32-bit arithmetic) | Passed |
| PR03-H100 | Simulation: sums of 7 in 100 trials | 11 | port | second implementation | Passed |
| PR03-H1000 | Simulation: sums of 7 in 1,000 trials | 170 | port | second implementation | Passed |
| PR03-E10 | Empirical probability after 10 trials | 0.1000 | hits/trials | second implementation | Passed |
| PR03-E100 | Empirical probability after 100 trials | 0.1100 | hits/trials | second implementation | Passed |
| PR03-E1000 | Empirical probability after 1,000 trials | 0.1700 | hits/trials | second implementation | Passed |
| PR03-T7 | Theoretical P(sum 7) to 4 decimals | 0.1667 | decimal | fraction | Passed |
| PR03-C10 | Coin simulation (seed 105): heads in 10 flips | 4 | port | second implementation | Passed |
| PR03-C1000 | Coin simulation: heads in 1,000 flips | 497 | port | second implementation | Passed |
| PR03-eP | Exit: P(sum at least 10) | 1/6 | list | (4,6),(5,5),(6,4),(5,6),(6,5),(6,6) | Passed |
| PR03-ePp | as a percent | 16.67% | decimal | hand | Passed |
| PR03-eR | Exit: P(red card) | 1/2 | count | two red suits | Passed |

### PR-04 — NOT and OR; contingency tables; mutually exclusive events

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| PR04-TN | Survey total | 300 | row totals | cell sum | Passed |
| PR04-TW | Total who work | 165 | column total | N − no job | Passed |
| PR04-TF | Total first-year | 150 | row total | N − upper-level | Passed |
| PR04-PO | P(first-year or works) | 17/20 | addition rule | complement of "upper-level and no job" | Passed |
| PR04-POp | as a percent | 85.00% | decimal | complement | Passed |
| PR04-PNW | P(NOT works) | 9/20 | 1 − P(works) | count the No job column | Passed |
| PR04-PNWp | as a percent | 45.00% | decimal | hand | Passed |
| PR04-PNF | P(NOT first-year) | 1/2 | 1 − P(first-year) | count | Passed |
| PR04-WO | Error: adding without subtracting the overlap | 21/20 | P(A) + P(B) | hand | Passed |
| PR04-P7n | P(NOT sum 7) | 5/6 | complement | count | Passed |
| PR04-P7np | as a percent | 83.33% | decimal | count | Passed |
| PR04-AH | P(at least one head in 3 flips) | 7/8 | 1 − P(TTT) | list | Passed |
| PR04-HF | P(heart or face card) | 11/26 | addition rule | count the deck | Passed |
| PR04-HFp | as a percent | 42.31% | decimal | count | Passed |
| PR04-KQ | P(king or queen) | 2/13 | mutually exclusive: add | count | Passed |
| PR04-eO | Exit: P(junior or commutes), table 80 total | 7/10 | addition rule | complement | Passed |
| PR04-eOp | as a percent | 70.0% | decimal | hand | Passed |
| PR04-eN | Exit: P(NOT commutes) | 9/20 | complement | count | Passed |

### PR-05 — AND and conditional probability; independence

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| PR05-PL | P(late) | 3/8 | column total ÷ grand total | count in the list of 400 respondents | Passed |
| PR05-PLd | P(late) as a decimal | 0.375 | division | count | Passed |
| PR05-PT | P(transit) | 1/4 | row total ÷ grand total | count | Passed |
| PR05-LgT | P(late \| transit) | 9/20 | cell ÷ row total | count within transit riders | Passed |
| PR05-LgTd | P(late \| transit) as a percent | 45.0% | cell ÷ row total | formula P(A and B) ÷ P(B) | Passed |
| PR05-TgL | P(transit \| late) | 3/10 | cell ÷ column total | count within late students | Passed |
| PR05-TgLd | P(transit \| late) as a percent | 30.0% | cell ÷ column total | formula | Passed |
| PR05-LgD | P(late \| drive) | 3/8 | cell ÷ row total | count | Passed |
| PR05-LgW | P(late \| walk or bike) | 1/4 | cell ÷ row total | count | Passed |
| PR05-ANDt | P(transit and late) from the table | 9/80 | cell ÷ grand total | count | Passed |
| PR05-ANDm | P(transit and late) by the multiplication rule | 9/80 | P(transit) × P(late \| transit) | table cell | Passed |
| PR05-ANDd | P(transit and late) as a decimal | 0.1125 | 45 ÷ 400 | 0.25 × 0.45 | Passed |
| PR05-WI | Wrong: P(transit)·P(late) assuming independence | 3/32 | 1/4 × 3/8 | (100·150)/(400·400) | Passed |
| PR05-IND | Driving and being late are independent (P(late \| drive) = P(late)) | True | compare fractions exactly | compare 90/240 with 150/400 by cross-multiplying: 90·400 = 36,000 = 150·240 | Passed |
| PR05-DEP | Transit and being late are dependent | True | compare fractions | cross-multiply 45·400 ≠ 150·100 | Passed |
| PR05-B2 | Two students chosen without replacement: P(both late) | 0.1400 | 150/400 × 149/399 | combinations: C(150,2)/C(400,2) | Passed |
| PR05-B2b | Same probability by combinations | 0.1400 | C(150,2)/C(400,2) | multiplication rule | Passed |
| PR05-B2r | With replacement: P(both late) | 0.1406 | (150/400)^2 | 9/64 | Passed |
| PR05-OR | Opener: P(transit or late) | 41/80 | P(T) + P(L) − P(T and L) | count | Passed |
| PR05-C1 | Check: P(walk or bike \| not late) | 9/50 | cell ÷ column total | count | Passed |
| PR05-C2 | Check: P(not late \| drive) | 5/8 | cell ÷ row total | count | Passed |
| PR05-X1 | Exit: P(passed \| coffee) | 13/20 | cell ÷ row total | count | Passed |
| PR05-X2 | Exit: P(coffee \| passed) | 2/5 | cell ÷ column total | count | Passed |
| PR05-X3 | Exit: P(passed) | 13/20 | column total ÷ grand total | count | Passed |
| PR05-X4 | Exit: coffee and passing are independent | True | compare fractions | 52·200 = 10,400 = 130·80 | Passed |

### PR-06 — Counting in probability; expected value

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| PR06-T | Committees of 5 from 14 students | 2,002 | C(14, 5) | enumerate | Passed |
| PR06-A5 | P(all 5 are seniors), 8 seniors and 6 juniors | 4/143 | C(8, 5)/C(14, 5) | enumerate committees | Passed |
| PR06-A5p | as a percent | 2.80% | combinations | multiplication rule without replacement | Passed |
| PR06-E3 | P(exactly 3 seniors) | 60/143 | C(8, 3)·C(6, 2)/C(14, 5) | enumerate committees | Passed |
| PR06-E3p | as a percent | 41.96% | combinations | enumerate | Passed |
| PR06-C83 | C(8, 3) | 56 | formula | enumerate | Passed |
| PR06-C62 | C(6, 2) | 15 | formula | enumerate | Passed |
| PR06-C85 | C(8, 5) | 56 | formula | enumerate | Passed |
| PR06-HH | P(5-card hand is all hearts) | 33/66640 | C(13, 5)/C(52, 5) | multiplication rule | Passed |
| PR06-HHp | as a percent | 0.05% | decimal | multiplication rule | Passed |
| PR06-LT | Pick 3 of 20 numbers: P(match all 3) | 1/1140 | 1/C(20, 3) | enumerate | Passed |
| PR06-EVr | Raffle expected value per ticket | −$1.20 | Σ value × probability | exact long run of 500 tickets | Passed |
| PR06-TOT | Raffle: total collected minus prizes | $600 | 1,000 − 400 | hand | Passed |
| PR06-EVd | Dice game expected value per play | −$0.33 | Σ value × probability | exact long run of 6 plays | Passed |
| PR06-EV100 | Dice game: expected result of 300 plays | −$100.00 | 300 × EV | long run | Passed |
| PR06-W1 | Error: prize used instead of net value (raffle) | $0.80 | gross prizes | hand | Passed |
| PR06-eP | Exit: both chosen commute (4 of 10, choose 2) | 2/15 | C(4, 2)/C(10, 2) | enumerate | Passed |
| PR06-ePp | as a percent | 13.33% | combinations | multiplication rule | Passed |
| PR06-eEV | Exit: game EV | −$0.20 | Σ value × probability | long run of 5 plays | Passed |

### VA-01 — Preference ballots: plurality and Borda count

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| VA01-V | Mascot vote: number of voters | 44 | sum of columns | hand | Passed |
| VA01-MJ | Votes needed for a majority | 23 | more than half of 44 | hand | Passed |
| VA01-FA | First-place votes for A | 18 | tally | filter columns | Passed |
| VA01-FB | First-place votes for B | 12 | tally | filter columns | Passed |
| VA01-FC | First-place votes for C | 10 | tally | filter columns | Passed |
| VA01-FD | First-place votes for D | 4 | tally | filter columns | Passed |
| VA01-BA | Borda points for A | 98 | points by position | head-to-head support + voters | Passed |
| VA01-BB | Borda points for B | 140 | points by position | head-to-head support + voters | Passed |
| VA01-BC | Borda points for C | 124 | points by position | head-to-head support + voters | Passed |
| VA01-BD | Borda points for D | 78 | points by position | head-to-head support + voters | Passed |
| VA01-BT | Total Borda points | 440 | sum | voters × (4 + 3 + 2 + 1) | Passed |
| VA01-PCT | Owl's share of first-place votes | 40.9% | votes/voters | hand | Passed |
| VA01-XP | Exit: plurality winner X with 9 votes | 9 | tally | filter | Passed |
| VA01-XN | Exit: majority needs | 11 | more than half of 21 | hand | Passed |
| VA01-XBX | Exit: Borda points for X | 39 | reference | by-position loop | Passed |
| VA01-XBY | Exit: Borda points for Y | 49 | reference | by-position loop | Passed |
| VA01-XBZ | Exit: Borda points for Z | 38 | reference | by-position loop | Passed |

### VA-02 — Plurality with elimination and pairwise comparison

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| VA02-PLB | Plurality: first-place votes for B | 13 | tally of first choices | count of 29 individual ballots | Passed |
| VA02-MAJ | Votes needed for a majority (more than half of 29) | 15 | floor(29/2) + 1 | smallest whole number above 14.5 | Passed |
| VA02-BOA | Borda points for A | 75 | positional points 4-3-2-1 | head-to-head support + number of voters | Passed |
| VA02-BOB | Borda points for B | 68 | positional points 4-3-2-1 | head-to-head support + number of voters | Passed |
| VA02-BOC | Borda points for C | 70 | positional points 4-3-2-1 | head-to-head support + number of voters | Passed |
| VA02-BOD | Borda points for D | 77 | positional points 4-3-2-1 | head-to-head support + number of voters | Passed |
| VA02-R1 | Plurality with elimination, round 1 counts | A 2, B 13, C 9, D 5 | transfer tallies | expand to 29 ballots each round | Passed |
| VA02-R2 | Round 2 counts (A eliminated) | B 13, C 11, D 5 | transfer tallies | expand ballots | Passed |
| VA02-R3 | Round 3 counts (D eliminated) | B 13, C 16 | transfer tallies | expand ballots | Passed |
| VA02-WPE | Plurality with elimination winner | C | ref implementation | independent implementation | Passed |
| VA02-HAB | Head-to-head A vs B | 16–13 | weighted ballot columns | count 29 individual ballots | Passed |
| VA02-HAC | Head-to-head A vs C | 15–14 | weighted ballot columns | count 29 individual ballots | Passed |
| VA02-HAD | Head-to-head A vs D | 15–14 | weighted ballot columns | count 29 individual ballots | Passed |
| VA02-HBC | Head-to-head B vs C | 13–16 | weighted ballot columns | count 29 individual ballots | Passed |
| VA02-HBD | Head-to-head B vs D | 13–16 | weighted ballot columns | count 29 individual ballots | Passed |
| VA02-HCD | Head-to-head C vs D | 11–18 | weighted ballot columns | count 29 individual ballots | Passed |
| VA02-PTA | Pairwise-comparison points for A | 3 | Copeland points | count of head-to-head wins (no ties occur) | Passed |
| VA02-PTB | Pairwise-comparison points for B | 0 | Copeland points | count of head-to-head wins (no ties occur) | Passed |
| VA02-PTC | Pairwise-comparison points for C | 1 | Copeland points | count of head-to-head wins (no ties occur) | Passed |
| VA02-PTD | Pairwise-comparison points for D | 2 | Copeland points | count of head-to-head wins (no ties occur) | Passed |
| VA02-W4 | Four methods give four different winners | True | set of winners | listed by hand: B, D, C, A | Passed |
| VA02-XPE | Exit: plurality with elimination winner | Y | ref | independent | Passed |
| VA02-XPW | Exit: pairwise comparison winner | Y | Copeland points | candidate who wins every matchup | Passed |
| VA02-XPL | Exit: plurality winner | X | tally | hand: X has 7 first-place votes | Passed |
| VA02-XR2 | Exit: round 2 counts | X 7, Y 9 | ref | independent | Passed |
| VA02-XYX | Exit: Y vs X | 9–7 | Copeland table | count ballots | Passed |
| VA02-XYZ | Exit: Y vs Z | 12–4 | Copeland table | count ballots | Passed |
| VA02-XBO | Exit: Borda winner (exit-ticket answer) | Y | positional | pairs identity | Passed |

### VA-03 — Fairness criteria and the limits of voting

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| VA03-MA | Majority example: A's first-place votes (of 11) | 6 | tally | hand | Passed |
| VA03-MBA | Majority example: Borda points for A | 23 | points | head-to-head support + voters | Passed |
| VA03-MBB | Majority example: Borda points for B | 24 | points | head-to-head support + voters | Passed |
| VA03-MBC | Majority example: Borda points for C | 19 | points | head-to-head support + voters | Passed |
| VA03-HAB | A vs B head to head | 6–5 | count ballots | hand | Passed |
| VA03-S1 | Criteria found in the majority example | In this election: Borda count violates the majority criterion; Borda count violates the head-to-head (Condorcet) criterion; Borda count violates the irrelevant alternatives criterion. | criteria checker (Python) | browser check of the Voting Lab summary | Passed |
| VA03-S2 | Criteria found in the mascot election | In this election: Plurality violates the head-to-head (Condorcet) criterion; Plurality violates the irrelevant alternatives criterion; Plurality with elimination violates the head-to-head (Condorcet) criterion; Plurality with elimination violates the irrelevant alternatives criterion. | criteria checker (Python) | browser check | Passed |
| VA03-S3 | Criteria found with the re-vote | In this election: Plurality violates the head-to-head (Condorcet) criterion; Plurality with elimination violates the head-to-head (Condorcet) criterion; Plurality with elimination violates the irrelevant alternatives criterion; Plurality with elimination violates the monotonicity criterion. | criteria checker (Python) | browser check | Passed |
| VA03-W1 | Monotonicity example: original PWE winner | C | plurality with elimination | round-by-round by hand | Passed |
| VA03-W2 | Monotonicity example: re-vote PWE winner | B | plurality with elimination | round-by-round by hand | Passed |
| VA03-R1 | Original round 1 counts | A 12, B 11, C 12 | tally | hand | Passed |
| VA03-R2 | Re-vote round 1 counts | A 10, B 11, C 14 | tally | hand | Passed |
| VA03-R2b | Re-vote round 2 counts | B 21, C 14 | tally | hand | Passed |
| VA03-IA | Mascot plurality with Heron removed: Fox's first-place votes | 22 | retally | Heron's 10 move to Fox | Passed |
| VA03-eW | Exit: Borda winner for 5 ABC, 4 BCA | B | Borda points | hand: A 19, B 22, C 13 | Passed |
| VA03-ePA | Exit: Borda points A | 19 | points | pairs + voters | Passed |
| VA03-ePB | Exit: Borda points B | 22 | points | pairs + voters | Passed |
| VA03-ePC | Exit: Borda points C | 13 | points | pairs + voters | Passed |

### VA-04 — The apportionment problem and Hamilton’s method

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| VA04-SD | Standard divisor (students per tutor) | 33.00 | total ÷ seats | exact fraction 990/30 | Passed |
| VA04-Q0 | Standard quota, Intro Statistics | 20.91 | population ÷ s.d. | population × seats ÷ total | Passed |
| VA04-Q1 | Standard quota, Biology I | 3.33 | population ÷ s.d. | population × seats ÷ total | Passed |
| VA04-Q2 | Standard quota, Chemistry I | 2.42 | population ÷ s.d. | population × seats ÷ total | Passed |
| VA04-Q3 | Standard quota, Economics I | 2.12 | population ÷ s.d. | population × seats ÷ total | Passed |
| VA04-Q4 | Standard quota, Physics I | 1.21 | population ÷ s.d. | population × seats ÷ total | Passed |
| VA04-LQS | Sum of lower quotas | 28 | floor of each quota | integer division p·30 // 990 | Passed |
| VA04-RQS | Sum of conventionally rounded quotas | 29 | exact rounding | float rounding | Passed |
| VA04-HAM | Hamilton apportionment | 21, 3, 3, 2, 1 | largest fractional parts | one-at-a-time largest remainders | Passed |
| VA04-HOK | Hamilton satisfies the quota rule | True | quota check | lower ≤ seats ≤ lower + 1 | Passed |
| VA04-JEF | Jefferson apportionment (teaser) | 22, 3, 2, 2, 1 | divisor search | highest-averages (D'Hondt) sequence | Passed |
| VA04-JOK | Jefferson violates the quota rule for Intro Statistics | True | quota check | 22 > upper quota 21 | Passed |
| VA04-FR | Order of fractional parts (largest first) | Intro Statistics, Chemistry I, Biology I, Physics I, Economics I | quota − lower quota | remainder of p·30 ÷ 990 | Passed |
| VA04-XSD | Exit: standard divisor | 500.00 | total ÷ seats | exact | Passed |
| VA04-XQ0 | Exit: standard quota 1 | 2.46 | p ÷ s.d. | p × seats ÷ total | Passed |
| VA04-XQ1 | Exit: standard quota 2 | 4.94 | p ÷ s.d. | p × seats ÷ total | Passed |
| VA04-XQ2 | Exit: standard quota 3 | 2.60 | p ÷ s.d. | p × seats ÷ total | Passed |
| VA04-XH | Exit: Hamilton apportionment | 2, 5, 3 | Hamilton | alternate implementation | Passed |
| VA04-CSD | Check: standard divisor | 33.33 | total ÷ seats | exact 400/12 | Passed |
| VA04-CQ0 | Check: standard quota 1 | 3.75 | p ÷ s.d. | p × seats ÷ total | Passed |
| VA04-CQ1 | Check: standard quota 2 | 6.15 | p ÷ s.d. | p × seats ÷ total | Passed |
| VA04-CQ2 | Check: standard quota 3 | 2.10 | p ÷ s.d. | p × seats ÷ total | Passed |
| VA04-CH | Check: Hamilton apportionment | 4, 6, 2 | Hamilton | alternate implementation | Passed |
| VA04-CRS | Check: sum of conventionally rounded quotas | 12 | exact | float | Passed |
| VA04-W1 | Wrong: extra tutors to the two largest courses | 21, 4, 2, 2, 1 | stated | lower quotas with +1 for the first two | Passed |
| VA04-W2 | Wrong: divisor upside down (seats ÷ total) | 0.030 | 30 ÷ 990 | 1/33 | Passed |

### VA-05 — Divisor methods: Jefferson, Adams, and Webster

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| VA05-SD | Standard divisor: 5,060 students ÷ 30 RAs | 168.67 | exact fraction | decimal | Passed |
| VA05-Q0 | Standard quota, Maple Hall | 10.79 | population ÷ s.d. | population × seats ÷ total | Passed |
| VA05-Q1 | Standard quota, Oak Hall | 9.01 | population ÷ s.d. | population × seats ÷ total | Passed |
| VA05-Q2 | Standard quota, Pine Hall | 5.57 | population ÷ s.d. | population × seats ÷ total | Passed |
| VA05-Q3 | Standard quota, Cedar Hall | 4.62 | population ÷ s.d. | population × seats ÷ total | Passed |
| VA05-LQ | Sum of lower quotas | 28 | round down and add | hand | Passed |
| VA05-J | Jefferson | 11, 9, 6, 4 | divisor search | highest averages (D'Hondt) | Passed |
| VA05-A | Adams's | 10, 9, 6, 5 | divisor search | sequential: start at 1 each | Passed |
| VA05-W | Webster | 11, 9, 5, 5 | divisor search | highest averages (Sainte-Laguë) | Passed |
| VA05-dJ | A Jefferson divisor: 156.5 gives | 11, 9, 6, 4 | round down with d = 156.5 | matches the method | Passed |
| VA05-dA | An Adams divisor: 185 gives | 10, 9, 6, 5 | round up with d = 185 | matches the method | Passed |
| VA05-dW | A Webster divisor: 172 gives | 11, 9, 5, 5 | round normally with d = 172 | matches the method | Passed |
| VA05-sJ | Jefferson with the standard divisor: total | 28 | round down at s.d. | lower quotas | Passed |
| VA05-sA | Adams with the standard divisor: total | 32 | round up at s.d. | upper quotas | Passed |
| VA05-mJ0 | Modified quota with d = 156.5, Maple Hall | 11.63 | division | exact fraction | Passed |
| VA05-mJ1 | Modified quota with d = 156.5, Oak Hall | 9.71 | division | exact fraction | Passed |
| VA05-mJ2 | Modified quota with d = 156.5, Pine Hall | 6.01 | division | exact fraction | Passed |
| VA05-mJ3 | Modified quota with d = 156.5, Cedar Hall | 4.98 | division | exact fraction | Passed |
| VA05-eSD | Exit: standard divisor 1,000 ÷ 10 | 100 | division | hand | Passed |
| VA05-eJ | Exit: Jefferson | 5, 3, 2 | divisor search | highest averages | Passed |
| VA05-eA | Exit: Adams | 4, 3, 3 | divisor search | sequential | Passed |
| VA05-eW | Exit: Webster | 4, 4, 2 | divisor search | highest averages | Passed |
| VA05-edJ | Exit: Jefferson with d = 86 | 5, 3, 2 | round down | matches | Passed |
| VA05-edA | Exit: Adams with d = 114 | 4, 3, 3 | round up | matches | Passed |
| VA05-edW | Exit: Webster with d = 97 | 4, 4, 2 | round normally | matches | Passed |

### VA-06 — Huntington-Hill and comparing methods

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| VA06-SD | Standard divisor: 4,900 ÷ 20 | 245 | exact | decimal | Passed |
| VA06-Q0 | Standard quota, North campus | 9.63 | exact | decimal | Passed |
| VA06-Q1 | Standard quota, South campus | 7.92 | exact | decimal | Passed |
| VA06-Q2 | Standard quota, Downtown center | 1.47 | exact | decimal | Passed |
| VA06-Q3 | Standard quota, Online program | 0.98 | exact | decimal | Passed |
| VA06-G1 | Geometric mean of 1 and 2 | 1.414 | √(1 × 2) | math.sqrt | Passed |
| VA06-G9 | Geometric mean of 9 and 10 | 9.487 | √90 | power | Passed |
| VA06-G7 | Geometric mean of 7 and 8 | 7.483 | √56 | power | Passed |
| VA06-Ham | Hamilton | 10, 8, 1, 1 | largest remainders | one item at a time | Passed |
| VA06-Jef | Jefferson | 10, 8, 1, 1 | divisor search | highest averages | Passed |
| VA06-Ada | Adams | 9, 8, 2, 1 | divisor search | sequential | Passed |
| VA06-Web | Webster | 10, 8, 1, 1 | divisor search | highest averages | Passed |
| VA06-HH | Huntington-Hill | 9, 8, 2, 1 | divisor search with q² ≥ L(L + 1) | highest averages with squared priorities | Passed |
| VA06-dH | Huntington-Hill with d = 250 | 9, 8, 2, 1 | round with geometric means | matches the method | Passed |
| VA06-m0 | Modified quota with d = 250, North campus | 9.44 | division | exact | Passed |
| VA06-m1 | Modified quota with d = 250, South campus | 7.76 | division | exact | Passed |
| VA06-m2 | Modified quota with d = 250, Downtown center | 1.44 | division | exact | Passed |
| VA06-m3 | Modified quota with d = 250, Online program | 0.96 | division | exact | Passed |
| VA06-dW | Webster with d = 250 (total) | 19 | round normally | hand: 9 + 8 + 1 + 1 | Passed |
| VA06-QR | Methods that keep every group within its quotas here | Hamilton, Jefferson, Adams, Webster, Huntington-Hill | quota check (Python) | lower ≤ items ≤ upper by hand | Passed |
| VA06-e1 | Exit: 2.47 under Huntington-Hill (L = 2) | up | q² ≥ L(L + 1) | q ≥ √(L(L + 1)) | Passed |
| VA06-e2 | Exit: 3.46 under Huntington-Hill (L = 3) | down | q² ≥ L(L + 1) | q ≥ √(L(L + 1)) | Passed |
| VA06-g6 | Exit: √6 | 2.449 | sqrt | power | Passed |
| VA06-g12 | Exit: √12 | 3.464 | sqrt | power | Passed |

### VA-07 — Apportionment paradoxes and the limits of apportionment

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| VA07-A10 | Buses, Hamilton, 10 buses | 5, 3, 2 | largest remainders | one at a time | Passed |
| VA07-A11 | Buses, Hamilton, 11 buses | 6, 4, 1 | largest remainders | one at a time | Passed |
| VA07-qa0 | Quota with 10 buses, Route A | 5.21 | exact | decimal | Passed |
| VA07-qa1 | Quota with 10 buses, Route B | 3.38 | exact | decimal | Passed |
| VA07-qa2 | Quota with 10 buses, Route C | 1.41 | exact | decimal | Passed |
| VA07-qb0 | Quota with 11 buses, Route A | 5.73 | exact | decimal | Passed |
| VA07-qb1 | Quota with 11 buses, Route B | 3.72 | exact | decimal | Passed |
| VA07-qb2 | Quota with 11 buses, Route C | 1.55 | exact | decimal | Passed |
| VA07-B0 | Dorms before (10 tutors) | 5, 2, 3 | largest remainders | one at a time | Passed |
| VA07-B1 | Dorms after population change | 6, 2, 2 | largest remainders | one at a time | Passed |
| VA07-g0 | Growth of Dorm A | 13.99% | (new − old)/old | exact fraction | Passed |
| VA07-g1 | Growth of Dorm B | 4.55% | (new − old)/old | exact fraction | Passed |
| VA07-g2 | Growth of Dorm C | 14.61% | (new − old)/old | exact fraction | Passed |
| VA07-N0 | Halls before (11 RAs) | 9, 2 | largest remainders | one at a time | Passed |
| VA07-N1 | After adding Hall C (880) with 5 more RAs | 10, 1, 5 | largest remainders | one at a time | Passed |
| VA07-SDh | Old standard divisor 2,110 ÷ 11 | 191.82 | division | exact | Passed |
| VA07-SH | Hall C's share at the old divisor | 4.59 | division | exact | Passed |
| VA07-JW | Jefferson for the buses with 10 and 11 (no Alabama paradox) | 6, 3, 1 and 6, 4, 1 | divisor search | highest averages | Passed |
| VA07-ex0 | Exit: 3 groups 580, 290, 130 with 7 items (Hamilton) | 4, 2, 1 | largest remainders | one at a time | Passed |
| VA07-ex1 | Exit: with 8 items | 5, 2, 1 | largest remainders | one at a time | Passed |
| VA07-e70 | Exit: quota with 7 items, group 1 | 4.1 | exact | decimal | Passed |
| VA07-e71 | Exit: quota with 7 items, group 2 | 2.0 | exact | decimal | Passed |
| VA07-e72 | Exit: quota with 7 items, group 3 | 0.9 | exact | decimal | Passed |
| VA07-e80 | Exit: quota with 8 items, group 1 | 4.6 | exact | decimal | Passed |
| VA07-e81 | Exit: quota with 8 items, group 2 | 2.3 | exact | decimal | Passed |
| VA07-e82 | Exit: quota with 8 items, group 3 | 1.0 | exact | decimal | Passed |

### VA-08 — Voting districts and gerrymandering

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| VA08-VA | Party A voters | 15 | count | 3 per row × 5 rows | Passed |
| VA08-VB | Party B voters | 10 | count | 2 per row × 5 rows | Passed |
| VA08-SA | Party A vote share | 60.0% | count/25 | hand | Passed |
| VA08-proportionalA | proportional map: Party A seats | 3 | district tallies | dictionary tallies | Passed |
| VA08-proportionalB | proportional map: Party B seats | 2 | district tallies | dictionary tallies | Passed |
| VA08-proportionalOK | proportional map follows the rules (equal size, connected) | yes | union-find check | drawn by hand | Passed |
| VA08-crackedA | cracked map: Party A seats | 5 | district tallies | dictionary tallies | Passed |
| VA08-crackedB | cracked map: Party B seats | 0 | district tallies | dictionary tallies | Passed |
| VA08-crackedOK | cracked map follows the rules (equal size, connected) | yes | union-find check | drawn by hand | Passed |
| VA08-packedA | packed map: Party A seats | 2 | district tallies | dictionary tallies | Passed |
| VA08-packedB | packed map: Party B seats | 3 | district tallies | dictionary tallies | Passed |
| VA08-packedOK | packed map follows the rules (equal size, connected) | yes | union-find check | drawn by hand | Passed |
| VA08-eBs | Exit: Party B vote share, 7 of 15 | 46.7% | count | hand | Passed |
| VA08-eSs | Exit: Party B seat share, 2 of 3 | 66.7% | count | hand | Passed |

### FD-01 — What is a fair share?

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| FD01-TA | Ana's value of the whole cake | 12 | sum of sections | exact piece value | Passed |
| FD01-FA | Ana's fair share (2 people) | 6 | total/2 | decimal | Passed |
| FD01-FA3 | Ana's fair share if 3 people share | 4 | total/3 | decimal | Passed |
| FD01-P06 | Ana: value of [0, 6] | 7.50 | exact piece value | fine-grid sum | Passed |
| FD01-P612 | Ana: value of [6, 12] | 4.50 | exact | grid | Passed |
| FD01-B06 | Ben: value of [0, 6] | 3 | exact | grid | Passed |
| FD01-B612 | Ben: value of [6, 12] | 9 | exact | grid | Passed |
| FD01-PA | Ana's share as a percent of her total | 62.5% | value/total | hand | Passed |
| FD01-PB | Ben's share as a percent of his total | 75.0% | value/total | hand | Passed |
| FD01-CA | Where Ana would cut for a piece worth exactly 6 | 4.00 | exact cut | chocolate alone is worth 6 | Passed |
| FD01-DA | Discrete: Ana's fair share | $4,000 | total/2 | hand | Passed |
| FD01-DB | Discrete: Ben's fair share | $4,000 | total/2 | hand | Passed |
| FD01-eT | Exit: Cam values sections 3, 6, 9; total | 18 | sum | exact | Passed |
| FD01-eF | Exit: Cam's fair share among 3 | 6 | total/3 | decimal | Passed |
| FD01-eP | Exit: Cam's value of [6, 10] | 7.50 | exact | grid | Passed |

### FD-02 — Divider-Chooser and Lone Divider

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| FD02-FSDana | Dana: fair share of the cake (1/3 of own total $18) | $6.00 | total ÷ 3 | exact fraction | Passed |
| FD02-FSEli | Eli: fair share of the cake (1/3 of own total $15) | $5.00 | total ÷ 3 | exact fraction | Passed |
| FD02-FSFay | Fay: fair share of the cake (1/3 of own total $18) | $6.00 | total ÷ 3 | exact fraction | Passed |
| FD02-FSGia | Gia: fair share of the cake (1/3 of own total $18) | $6.00 | total ÷ 3 | exact fraction | Passed |
| FD02-C1 | Dana's first cut (inches from the left) | 6.0 | exact cut for $6 | bisection with numeric integration | Passed |
| FD02-C2 | Dana's second cut | 9.6 | exact cut for $6 | bisection with numeric integration | Passed |
| FD02-LEN1 | Length of Dana's piece 1 (inches) | 6.0 | difference of exact cuts | difference of decimal cuts | Passed |
| FD02-LEN2 | Length of Dana's piece 2 (inches) | 3.6 | difference of exact cuts | difference of decimal cuts | Passed |
| FD02-LEN3 | Length of Dana's piece 3 (inches) | 2.4 | difference of exact cuts | difference of decimal cuts | Passed |
| FD02-VDana1 | Dana: value of piece 1 | $6.00 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PDana1 | Dana: piece 1 as a percent of own total | 33.3% | value ÷ total | numeric | Passed |
| FD02-VDana2 | Dana: value of piece 2 | $6.00 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PDana2 | Dana: piece 2 as a percent of own total | 33.3% | value ÷ total | numeric | Passed |
| FD02-VDana3 | Dana: value of piece 3 | $6.00 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PDana3 | Dana: piece 3 as a percent of own total | 33.3% | value ÷ total | numeric | Passed |
| FD02-VEli1 | Eli: value of piece 1 | $10.50 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PEli1 | Eli: piece 1 as a percent of own total | 70.0% | value ÷ total | numeric | Passed |
| FD02-VEli2 | Eli: value of piece 2 | $2.70 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PEli2 | Eli: piece 2 as a percent of own total | 18.0% | value ÷ total | numeric | Passed |
| FD02-VEli3 | Eli: value of piece 3 | $1.80 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PEli3 | Eli: piece 3 as a percent of own total | 12.0% | value ÷ total | numeric | Passed |
| FD02-VFay1 | Fay: value of piece 1 | $7.50 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PFay1 | Fay: piece 1 as a percent of own total | 41.7% | value ÷ total | numeric | Passed |
| FD02-VFay2 | Fay: value of piece 2 | $6.90 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PFay2 | Fay: piece 2 as a percent of own total | 38.3% | value ÷ total | numeric | Passed |
| FD02-VFay3 | Fay: value of piece 3 | $3.60 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PFay3 | Fay: piece 3 as a percent of own total | 20.0% | value ÷ total | numeric | Passed |
| FD02-VGia1 | Gia: value of piece 1 | $9.00 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PGia1 | Gia: piece 1 as a percent of own total | 50.0% | value ÷ total | numeric | Passed |
| FD02-VGia2 | Gia: value of piece 2 | $5.40 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PGia2 | Gia: piece 2 as a percent of own total | 30.0% | value ÷ total | numeric | Passed |
| FD02-VGia3 | Gia: value of piece 3 | $3.60 | exact piecewise value | numeric integration (120,000 steps) | Passed |
| FD02-PGia3 | Gia: piece 3 as a percent of own total | 20.0% | value ÷ total | numeric | Passed |
| FD02-DE | Eli declares | piece 1 | exact | numeric | Passed |
| FD02-DF | Fay declares (scenario A) | pieces 1 and 2 | exact | numeric | Passed |
| FD02-DG | Gia declares (scenario B) | piece 1 | exact | numeric | Passed |
| FD02-GC | Gia: value of pieces 1 and 3 combined | $12.60 | exact | numeric | Passed |
| FD02-GCUT | Gia's cut inside piece 1 (inches) | 4.2 | exact | bisection | Passed |
| FD02-EX | Eli: value of part X (0 to Gia's cut) | $9.15 | exact | numeric | Passed |
| FD02-EY | Eli: value of part Y (rest of pieces 1 and 3) | $3.15 | exact | numeric | Passed |
| FD02-GY | Gia: value of part Y | $6.30 | exact | half of combined value | Passed |
| FD02-EXP | Eli's final share as a percent of his total | 61.0% | exact | numeric | Passed |
| FD02-GYP | Gia's final share as a percent of her total | 35.0% | exact | hand | Passed |
| FD02-ALT | Alternative: Gia's cut if Dana takes piece 3 | 4.8 | exact | bisection | Passed |
| FD02-ALTE | Alternative: Eli's value of the left part | $9.60 | exact | numeric | Passed |
| FD02-FCUT | Opener: Fay's cut into two halves (by her values) | 6.67 | exact | bisection | Passed |
| FD02-FL | Opener: Eli's value of the left part | $11.00 | exact | numeric | Passed |
| FD02-FR | Opener: Eli's value of the right part | $4.00 | exact | numeric | Passed |
| FD02-XD1 | Exit: Chooser 1 declares | piece 2 | values ≥ 33⅓% | hand | Passed |
| FD02-XD2 | Exit: Chooser 2 declares | pieces 2 and 3 | values ≥ 33⅓% | hand | Passed |
| FD02-XC | Exit part 2: both choosers declare only piece 1 (conflict) | True | declarations | hand | Passed |

### FD-03 — Last Diminisher, Moving Knife, and when a method fails

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| FD03-LAna | Last Diminisher: Ana's value of their piece | 3.00 | exact piece values | fine-grid sums | Passed |
| FD03-LBen | Last Diminisher: Ben's value of their piece | 5.17 | exact piece values | fine-grid sums | Passed |
| FD03-LCy | Last Diminisher: Cy's value of their piece | 6.08 | exact piece values | fine-grid sums | Passed |
| FD03-LDee | Last Diminisher: Dee's value of their piece | 3.00 | exact piece values | fine-grid sums | Passed |
| FD03-LDf | Last Diminisher: each fair share (12/4) | 3 | total/4 | exact | Passed |
| FD03-C1 | Round 1: Ana cuts a piece worth 3 to her | 2.00 | exact cut | hand: chocolate is worth 1.5 per inch to Ana | Passed |
| FD03-DeeV | Round 1: Dee's value of Ana's piece [0, 2] | 4.50 | exact | grid | Passed |
| FD03-C2 | Dee trims to a piece worth 3 to Dee | 1.33 | exact cut | 3 ÷ 2.25 per inch | Passed |
| FD03-KDana | Moving Knife: Dana's value of their piece | 11.93 | exact | grid | Passed |
| FD03-KEli | Moving Knife: Eli's value of their piece | 5.00 | exact | grid | Passed |
| FD03-KFay | Moving Knife: Fay's value of their piece | 6.00 | exact | grid | Passed |
| FD03-KfDana | Moving Knife: Dana's fair share | 6 | total/3 | decimal | Passed |
| FD03-KfEli | Moving Knife: Eli's fair share | 5 | total/3 | decimal | Passed |
| FD03-KfFay | Moving Knife: Fay's fair share | 6 | total/3 | decimal | Passed |
| FD03-K1 | Knife: first stop (Eli calls stop) | 2.22 | earliest stop among all | Eli's own cut | Passed |
| FD03-UXia | Failing method: Xia's value | 8 | exact | grid | Passed |
| FD03-UYu | Failing method: Yu's value | 1 | exact | grid | Passed |
| FD03-UZed | Failing method: Zed's value | 3 | exact | grid | Passed |
| FD03-UFf | Failing method: each fair share (12/3) | 4 | total/3 | exact | Passed |
| FD03-eC | Exit: Gus (sections 6, 6, 12) cuts a piece worth 6 (4 people) | 4 | exact cut | chocolate is worth 6 | Passed |
| FD03-eF | Exit: Gus's fair share among 4 | 6 | total/4 | decimal | Passed |
| FD03-eH | Exit: Hana (sections 2, 2, 8) values [0, 4] | 2 | exact | grid | Passed |
| FD03-eHf | Exit: Hana's fair share among 4 | 3 | total/4 | decimal | Passed |

### FD-04 — Sealed Bids

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| FD04-TOTAva | Ava: total of all bids | $13,500 | sum | sum by item | Passed |
| FD04-TOTBen | Ben: total of all bids | $12,600 | sum | sum by item | Passed |
| FD04-TOTCam | Cam: total of all bids | $13,500 | sum | sum by item | Passed |
| FD04-FSAva | Ava: fair share | $4,500 | total ÷ 3 | exact | Passed |
| FD04-FSBen | Ben: fair share | $4,200 | total ÷ 3 | exact | Passed |
| FD04-FSCam | Cam: fair share | $4,500 | total ÷ 3 | exact | Passed |
| FD04-WIN | Item winners (Boat, Piano, Kayaks, Painting) | Ava, Ben, Cam, Ava | highest bid | max by item | Passed |
| FD04-RECVAva | Ava: value of items received (own bids) | $10,200 | sum of won items | recount | Passed |
| FD04-RECVBen | Ben: value of items received (own bids) | $3,300 | sum of won items | recount | Passed |
| FD04-RECVCam | Cam: value of items received (own bids) | $1,500 | sum of won items | recount | Passed |
| FD04-PAYAva | Ava: pays into (+) or takes from (−) the holding pile, initial allocation | $5,700 | received − fair share | recompute | Passed |
| FD04-PAYBen | Ben: pays into (+) or takes from (−) the holding pile, initial allocation | −$900 | received − fair share | recompute | Passed |
| FD04-PAYCam | Cam: pays into (+) or takes from (−) the holding pile, initial allocation | −$3,000 | received − fair share | recompute | Passed |
| FD04-SUR | Surplus in the holding pile | $1,800 | sum of payments | winning bids − sum of fair shares | Passed |
| FD04-SH | Each person's share of the surplus | $600 | surplus ÷ 3 | independent surplus ÷ 3 | Passed |
| FD04-CASHAva | Ava: final cash (+ receives, − pays) | −$5,100 | −payment + surplus share | (fair share + surplus share) − items received | Passed |
| FD04-CASHBen | Ben: final cash (+ receives, − pays) | $1,500 | −payment + surplus share | (fair share + surplus share) − items received | Passed |
| FD04-CASHCam | Cam: final cash (+ receives, − pays) | $3,600 | −payment + surplus share | (fair share + surplus share) − items received | Passed |
| FD04-FVAva | Ava: final value in own eyes | $5,100 | items + cash | fair share + surplus share | Passed |
| FD04-FVBen | Ben: final value in own eyes | $4,800 | items + cash | fair share + surplus share | Passed |
| FD04-FVCam | Cam: final value in own eyes | $5,100 | items + cash | fair share + surplus share | Passed |
| FD04-ALLB | Wrong: all bids combined | $39,600 | sum of totals | sum of every cell | Passed |
| FD04-ALL3 | Wrong: one shared fair share (all bids ÷ 3) | $13,200 | 39,600 ÷ 3 | computed total ÷ 3 | Passed |
| FD04-ZERO | Cash balances to zero | $0 | sum of final cash | must be 0 | Passed |
| FD04-HON | Ben's outcome when honest (true values) | $4,800 | sealed-bids result | independent recompute | Passed |
| FD04-S84 | Ben bids $8,400 on the boat (true value $7,500): outcome in true values | $5,000 | sealed-bids result | independent recompute | Passed |
| FD04-G84 | Gain from the risky $8,400 bid | $200 | difference | difference | Passed |
| FD04-S93 | Ben bids $9,300 on the boat: outcome in true values | $3,500 | sealed-bids result | independent recompute | Passed |
| FD04-L93 | Loss from the $9,300 bid | $1,300 | difference | difference | Passed |
| FD04-W93 | With a $9,300 bid, who wins the boat? | Ben | highest bid | 9,300 > 9,000 | Passed |
| FD04-C93 | With a $9,300 bid, Ben's final cash | −$7,300 | sealed bids | true value − items | Passed |
| FD04-XFS1 | Exit: Roommate 1 fair share | $390 | total ÷ 2 | hand | Passed |
| FD04-XFS2 | Exit: Roommate 2 fair share | $360 | total ÷ 2 | hand | Passed |
| FD04-XW | Exit: winners (TV, Couch, Desk, Gaming chair) | Roommate 2, Roommate 1, Roommate 2, Roommate 1 | highest bid | max by item | Passed |
| FD04-XSUR | Exit: surplus | $120 | sum of payments | winning bids − fair shares | Passed |
| FD04-XC1 | Exit: Roommate 1 final cash | $60 | sealed bids | fair share + surplus share − items | Passed |
| FD04-XC2 | Exit: Roommate 2 final cash | −$60 | sealed bids | fair share + surplus share − items | Passed |
| FD04-XP2 | Exit: Roommate 2 initial payment into the pile | $120 | received − fair share | hand | Passed |

### FD-05 — Adjusted Winner

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| FD05-IA | Initial points P1 (Car, Savings) | 75 | items each values more | hand | Passed |
| FD05-IB | Initial points P2 (Piano, Bikes) | 45 | items each values more | hand | Passed |
| FD05-RC | Ratio for Car (35/30) | 1.17 | division | fraction | Passed |
| FD05-RS | Ratio for Savings (40/25) | 1.60 | division | fraction | Passed |
| FD05-X | Fraction of the Car kept by P1 | 0.538 | exact algebra | bisection | Passed |
| FD05-XF | Fraction of the Car kept by P1 (as a fraction) | 7/13 | exact algebra | hand: 65x = 35 | Passed |
| FD05-FP | Final points each | 58.85 | exact algebra | bisection | Passed |
| FD05-FQ | P2 final points | 58.85 | exact algebra | bisection | Passed |
| FD05-Xp | Percent of the Car kept by P1 | 53.8% | exact | bisection | Passed |
| FD05-eX | Exit: fraction of the laptop kept by P1 | 10/11 | exact algebra | hand: 110x = 100 | Passed |
| FD05-eP | Exit: final points each | 54.55 | exact | bisection | Passed |

### T-01 — Getting finance formulas into the calculator: rates, periods, and parentheses

| Check | Quantity | Value | Computed by | Checked by | Result |
|---|---|---|---|---|---|
| T01-I | r/n for 4.2% compounded monthly | 0.0035 | 0.042 ÷ 12 | exact fraction 7/2000 | Passed |
| T01-N | nt for 6 years monthly | 72 | 12 × 6 | hand | Passed |
| T01-OK | Correct: 5,000(1 + 0.042/12)^(12·6) | $6,430.15 | compound formula | exact base 2007/2000 raised to 72 | Passed |
| T01-E1 | Error 1: r entered as 4.2 (not 0.042), in trillions of dollars | 12.1 | 5,000(1 + 4.2/12)^72 | logarithms: exp(ln 5,000 + 72 ln 1.35) | Passed |
| T01-E2 | Error 2: r used instead of r/n | $96,704.30 | 5,000(1.042)^72 | direct | Passed |
| T01-E3 | Error 3: exponent t instead of nt | $5,105.92 | 5,000(1.0035)^6 | direct | Passed |
| T01-E4 | Error 4: typed ^12*6 (exponent 12, then times 6) | $31,284.54 | 5,000(1.0035)^12 × 6 | 6 × one-year value | Passed |
| T01-E5 | Error 5: rounded 1.0035 to 1.004 early | $6,664.96 | 5,000(1.004)^72 | exact base 251/250 | Passed |
| T01-E5D | Size of the early-rounding error | $234.81 | difference | difference with exact bases | Passed |
| T01-AOK | Annuity: $200 a month, 6%, monthly, 10 years | $32,775.87 | course formula | 120-month simulation | Passed |
| T01-AE | Annuity error: forgot to subtract 1 | $72,775.87 | 200(1.005)^120 ÷ 0.005 | correct + 200 ÷ 0.005 | Passed |
| T01-LOK | Loan: $20,000 at 7.2% for 5 years, payment | $397.91 | course PMT formula | payment that amortizes to zero | Passed |
| T01-LE | Loan error: exponent +60 instead of −60 | −$277.91 | formula with +nt | rearranged | Passed |
| T01-X1 | Exit: $3,000 at 5.4% compounded monthly for 4 years | $3,721.50 | compound formula | exact base 1.0045 to the 48th | Passed |
| T01-X1i | Exit: r/n for 5.4% monthly | 0.0045 | 0.054 ÷ 12 | exact 9/2000 | Passed |
| T01-X2b | Exit option B (exponent typed as ^12*4) | $12,664.28 | 3,000(1.0045)^12 × 4 | 4 × one-year value | Passed |
| T01-X2c | Exit option C (r instead of r/n) | $37,451.62 | 3,000(1.054)^48 | exact base | Passed |
| T01-WU | Warm-up: 0.054 ÷ 12 | 0.0045 | division | hand | Passed |
