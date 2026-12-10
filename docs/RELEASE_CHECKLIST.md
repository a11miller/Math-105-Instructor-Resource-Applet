# Release checklist

Use for every release. Tick each box; a release goes out only when every box in sections 1 to 4 is ticked.

## 1. Content and approvals

- [ ] Every lesson's outcomes, title, and materials match the approved outline (data test).
- [ ] New or changed mathematics has an independent check recorded (MATHEMATICAL_VALIDATION.md).
- [ ] Optional and Encouraged content is labeled: GF-10 Optional; expected value in PR-06 Encouraged; VA-08 Encouraged.
- [ ] No excluded topic (weighted voting, graph theory, continuous compounding, investments, odds, binomial probability, regression, outlier fences).
- [ ] Examples use made-up data, invented first names or roles, neutral parties A and B, and rates labeled "example rate".

## 2. Public-content boundary

- [ ] Private boundary check (`build/check_boundary.py`) reports 0 hits.
- [ ] `node tests/run.mjs` public-content scan passes (no answer keys, solutions, credentials, SharePoint or OneDrive links).
- [ ] No student or employee identifiers anywhere in the repository.
- [ ] Only Publicly usable or Publicly referenceable resources are listed; no file paths.
- [ ] The MyOpenMath master-course details appear nowhere in the repository.

## 3. Automated tests

- [ ] `node tests/run.mjs`: 0 failed.
- [ ] `build/verify_presets.py`: every preset shows its independently computed values (98 of 98 for 1.0.0).
- [ ] `build/smoke.py` over every route: 0 console errors.
- [ ] `build/interact.py`: all interaction checks pass.
- [ ] `build/a11y.py`: 0 axe violations.
- [ ] `build/audit40.py` and `build/audit_browser.py`: 40 of 40 audit items pass.

## 4. Release mechanics

- [ ] `data/site.json` version and CHANGELOG.md updated.
- [ ] ZIP built from the `site` folder (without `node_modules`).
- [ ] Uploaded to GitHub; Pages source is `main` / root; `.nojekyll` present.
- [ ] Live-site check (GITHUB_PAGES.md, step 4) done.
- [ ] Blackboard link or embed updated and checked from an instructor account; confirmed hidden from a non-instructor account.

## 5. Manual checks (each term, or after major changes)

- [ ] Screen reader pass: NVDA with Firefox or Chrome on Windows, and VoiceOver with Safari on a Mac or iPad, on one lesson, one tool, and the Pathway Builder.
- [ ] Classroom projector check in a lecture hall: Projector mode readable from the back row; slide controls work with a clicker that sends arrow keys.
- [ ] Print check: one Student handout and one full lesson plan print legibly in black and white.
- [ ] One instructor outside the build (not the coordinator) completes the start guide without help.
