# Test Report

Final release audit for version 1.0.0, run 2026-12-10. **Result: 40 of 40 audit items pass; all automated suites pass.** Manual checks still to be done by a person are listed at the end.

## Automated suites

| Suite | What it checks | Result |
|---|---|---|
| node tests/run.mjs | Data consistency (outcomes, lessons, plans, presets, combined plans), public-content scan, math engines against the Python reference, release features | 2,789 passed, 0 failed |
| check_boundary.py (private) | Restricted resource IDs and file names, colleague names, MyOpenMath credentials in any public file | 0 hits |
| verify_presets.py (Chrome) | Every preset opened in the browser; on-screen summary compared with independently computed values | 98 of 98 |
| smoke.py (Chrome) | Every lesson in all three modes and tabs, the combined plans, every tool, every preset, and every other page | 312 routes (plus 5 rechecked after the last preset was added), 0 console errors |
| interact.py (Chrome) | Pathway Builder, notes, modes, Projector keys, answer reveal, tool inputs | 16 of 16 |
| a11y.py (Chrome + axe-core 4.14.1) | WCAG 2.0, 2.1, and 2.2 A and AA rules | 92 views, 0 violations |
| audit40.py + audit_browser.py | The 40-item release audit | 40 of 40 pass |

## The 40-item release audit

Items 17 and 31 to 37 and 39 run in Chrome (build/audit_browser.py); the rest run on the data and code (build/audit40.py).

| # | Item | Result | Evidence |
|---|---|---|---|
| 1 | All official learning outcomes appear in the data | Pass | 110 outcomes in outcomes.json match the approved outcome list word for word (109 from the outcome documents plus VA-A3e); every one is taught in at least one lesson. |
| 2 | Required and optional topics are correctly labeled | Pass | Optional: GF-F4, GF-F4a (lesson GF-10). Encouraged: PR-P8, PR-P8a (expected value in PR-06), VA-G1 to VA-G4 (lesson VA-08). All other outcomes Required within a selected unit; lesson and index labels agree. |
| 3 | Every pathway includes Growth Models and Personal Finance | Pass | All 31 unit combinations tested against the Pathway Builder rule check: 10 are accepted, and every accepted one includes Growth Models and Personal Finance. |
| 4 | Every pathway includes Statistics or Probability | Pass | Every accepted combination includes Statistics or Probability; combinations without both are rejected with a message. |
| 5 | Every pathway follows the approved topic-count rule | Pass | At least three units are required; three or four are recommended; five are allowed with a "discouraged" warning (approved rule). |
| 6 | Weighted Voting does not appear | Pass | The phrase appears only in the "not in scope" lists (essentials and documents); no lesson, preset, or tool covers it. |
| 7 | Graph Theory does not appear | Pass | Graph theory appears only in "not in scope" lists; no lesson, preset, or tool covers it. |
| 8 | Fair Division appears in the correct role | Pass | Fair Division is one of the elective units (5 lessons, FD-01 to FD-05): it can be the third or fourth unit but never replaces Growth Models and Personal Finance or the Statistics-or-Probability requirement. |
| 9 | Apportionment includes the quota rule | Pass | VA-A2a (quota rule) is taught in VA-04 and VA-06, reviewed in VA-05 and VA-07, defined in the essentials glossary, and checked by the Apportionment Lab for every method. |
| 10 | Finance includes annuities, car loans, and mortgage or home-loan applications | Pass | Annuities: GF-08 (4 presets). Car loans and mortgages: GF-09 (car-three-offers, mortgage-15-vs-30, max-loan-for-payment). |
| 11 | Probability includes NOT, AND, OR, conditional probability, and contingency tables | Pass | NOT and OR with contingency tables: PR-04. AND and conditional ("given") probability with contingency tables: PR-05. |
| 12 | Statistics includes normal-distribution problem solving | Pass | ST-05 (Empirical Rule) and ST-06 (z-scores, percentiles, predictions) with normal-curve presets in table mode. |
| 13 | Math 105T plans reinforce existing content instead of adding curriculum | Pass | Every 105T extension uses only retrieval, worked examples, and error analysis on the lesson's own content (6 activity types); T-01 states that it adds no new content. |
| 14 | Every approved regular lesson has 50- and 75-minute versions | Pass | 35 of 35 core lessons have a 50-minute plan totaling 50 and a 75-minute plan totaling 75; the 5 combined plans total 75. |
| 15 | Every eligible lesson has a T-section extension | Pass | 35 of 35 core lessons have a 105T extension whose activities add up to its stated length; T-01 is a full 105T session. |
| 16 | Every interactive preset is mathematically verified | Pass | 98 presets: every one lists the checked values it uses, and every one is opened in Chrome and compared with independently computed values (verify_presets.py). |
| 17 | Every visualization has a textual or tabular equivalent | Pass | Every tool has a text summary and a "Show as table" view; every SVG chart has a title and description (browser check confirms the table toggle on every tool). |
| 18 | Every public resource has an approved public status | Pass | 96 resource records, all Publicly usable or Publicly referenceable; no file paths. |
| 19 | No instructor-only solution is in a public bundle | Pass | Private boundary scan: no instructor-only resource ID or file name, no solution file, in any public file. |
| 20 | No assessment key is unintentionally published | Pass | No assessment key or quiz/exam answers appear; the only mentions are statements that keys are never published. |
| 21 | No student information is present | Pass | No e-mail addresses, phone numbers, or student-ID patterns; all people in examples are invented first names or roles. |
| 22 | No private token or authenticated SharePoint URL is present | Pass | No SharePoint, OneDrive, or Safe Links URLs and no access tokens; the only links are the two open textbooks and license pages. |
| 23 | All resource references use valid IDs | Pass | 96 distinct resource IDs referenced in the data; all exist in the public resource list. |
| 24 | All outcome references use valid IDs | Pass | 110 distinct outcome IDs referenced by lessons and the index; all exist. |
| 25 | Financial periods and rates are consistent | Pass | Every finance preset uses n from {1, 2, 4, 12, 365}, a rate between 0% and 30% labeled as an example rate, and t in years; loan payments are monthly (n = 12) with totals from the rounded payment (G3-06). |
| 26 | Probability values are valid | Pass | Every probability in the probability lessons is between 0 and 1 (percents between 0% and 100%); every expected-value preset's probabilities add to exactly 1. |
| 27 | Voting results are correct | Pass | 6 Voting Lab presets match independently computed winners and fairness-criteria findings (verify_presets.py); release tests compare the criteria checks with a separate Python implementation. |
| 28 | Apportionment allocations have the correct seat total | Pass | 40 method-by-preset apportionments: every allocation adds to the number of items. |
| 29 | Quota-rule checks are correct | Pass | The Lab's quota-rule check agrees with an independent exact-integer check in every case; quota-rule violations occur only where expected (tutors-compare/adams, tutors-compare/jefferson, tutors-compare/webster, tutors-hamilton/adams, tutors-hamilton/jefferson, tutors-hamilton/webster). |
| 30 | Fair-division calculations are correct | Pass | 11 Fair Division Lab presets match independently computed shares (exact fractions vs fine-grid sums; Adjusted Winner by algebra vs bisection). |
| 31 | Keyboard navigation works | Pass | Keyboard checks: skip link first: yes; skip link moves focus to main: yes; lesson tabs: arrow keys: yes; Projector: arrow keys: yes; Projector: Escape returns to Instructor mode: yes; District Grid: number key assigns, arrows move: yes; no positive tabindex: yes; Student handout: reveal with Enter: yes. |
| 32 | Projector Mode remains readable | Pass | Projector mode: smallest slide text 1280×720 29px, 1920×1080 29px, 1024×768 29px; no horizontal scrolling; no color-contrast violations; combined 75-minute plans open in Projector mode. |
| 33 | The site works at 320 CSS pixels | Pass | At 320 CSS pixels: 22 views reflow with no horizontal scrolling; header links and mode buttons stay on screen; no script errors. |
| 34 | The site works at 200 percent zoom | Pass | At 200% zoom (a 1280 × 720 window at 200%: 640 × 360 CSS pixels): 22 views reflow with no horizontal scrolling; header links and mode buttons stay on screen; no script errors. |
| 35 | LocalStorage failure does not break the app | Pass | With localStorage blocked (every access throws), all six tested views render, notes and plan saving keep working in memory, mode switching works, and no script errors occur. |
| 36 | Exported planning JSON can be reimported | Pass | The Pathway Builder's plan file downloads and reopens with "Open a plan file (JSON)" (name and units restored); "Export everything" downloads all saved items, and after "Clear everything" the same file restores them (private notes included). |
| 37 | The app works from a GitHub Pages repository subdirectory | Pass | Served from a repository subdirectory (/math105-course-studio/, as on GitHub Pages): 8 views including lessons, tools, and data pages load with no failed requests or script errors. |
| 38 | All paths are relative and case-correct | Pass | All imports, links, and data fetches are relative (./…) and match the exact file-name case on disk. |
| 39 | The Blackboard iframe has an accessible title | Pass | The Blackboard embed code (docs/BLACKBOARD_ULTRA.md) gives the iframe the title "MATH 105 Instructor Course Studio"; axe frame-title rules pass and the app runs inside the frame. |
| 40 | No unresolved production placeholder remains except the sample GitHub Pages URL | Pass | No to-do markers, filler text, or other placeholders in the app, data, or documents; the only placeholder is the sample GitHub Pages address (YOUR-GITHUB-USERNAME) in README.md and the publishing documents, which the public-content scan allows by name. |

## Defects found and fixed during the release step

- Growth Explorer could not solve a single model for P_0, d, or r as the approved tool plan requires; a "One model: build it or solve it" mode was added (linear and exponential; P_0, d or r, t; rounding up for "first whole step").
- Finance Studio's simple- and compound-interest modules had no "solve for P_0, r, or t" option required by the tool plan; added, with step-by-step algebra.
- Statistics Explorer's misleading-displays module showed only a truncated axis; the stretched scale, cherry-picked window, and pictograph scaling from the tool plan were added. The summary now also reports range and midrange (ST-M1b).
- Apportionment Lab showed only an Alabama warning; the before-and-after comparisons for the Alabama, Population, and New-States paradoxes required by the tool plan were added.
- The Voting Lab summary did not state which fairness criteria were violated; it now lists each violation found in the election.
- The Probability Workbench could not compute "exactly k of a group" committee probabilities (PR-P7); added, with the combination terms shown. Its table summary now includes OR, NOT, and mutual exclusivity.
- The Pathway Builder could download a plan file but not reopen it (audit item 36); "Open a plan file (JSON)" was added.
- At 320 CSS pixels, the new paradox selector widened the page (a fieldset's default minimum width); fixed in CSS (audit item 33).
- District Grid squares had accessible names that did not start with their visible text (WCAG 2.5.3); fixed.
- One internal check label in VA-02 read "for the answer key"; relabeled "exit-ticket answer" (no content change).
- The VA-04 title used a straight apostrophe where the approved outline uses a typographic one; the public file now matches the outline.

## Changes that are not curriculum changes

- The 26 lessons written at release follow the approved titles, outcomes, materials, notation, and conventions; they are marked "Written at release (2026-12-10); math checked" until reviewed, as the Gate 3 prototypes were.
- The district grid and the probability simulation were built as requested (Version 1 desirable items in the approved tool plan).
- References to an "Instructor Resource List" were replaced with "the instructor Blackboard page" (decision R-03).
- Version set to 1.0.0.

## Manual checks still needed (release checklist, section 5)

- Screen-reader pass with NVDA and VoiceOver on one lesson, one tool, and the Pathway Builder.
- A real classroom projector, viewed from the back row, including a clicker that sends arrow keys.
- A black-and-white print of one Student handout and one full lesson plan.
- Instructor review of the 26 lessons written at release (marked "Written at release; math checked"), as was done for the Gate 3 prototypes.
- After publishing: the live-site check in docs/GITHUB_PAGES.md and the Blackboard visibility check in docs/BLACKBOARD_ULTRA.md.

## How to rerun

```
node tests/run.mjs                                    # in the site folder
python3 build/check_boundary.py site                   # private: restricted IDs, names, credentials
python3 -m http.server 8105 (in site), then:
python3 build/verify_presets.py http://127.0.0.1:8105
python3 build/audit40.py site && python3 build/audit_browser.py http://127.0.0.1:8105 site
```
