# Contributing

The coordinator approves all content and every merge. Please open a pull request; do not push to `main` directly.

## Before you change anything

1. **Nothing restricted goes in this repository.** No answer keys, quizzes, exams, annotated notes, syllabi, student information, personal OneDrive or SharePoint links, or credentials. Git history is permanent.
2. **Generated data files are not edited by hand.** `data/outcomes.json`, `data/resources-public.json`, `data/lessons/*.json`, `data/units.json`, `data/presets.json`, and `data/essentials.json` are produced by the coordinator's private build script from the approved course catalog. Change the source and regenerate.
3. **Math is checked twice.** Any new number in a lesson or preset needs an independent check (see the Gate 3 math-validation method) and an entry in `tests/expected.json`.

## Checks to run

```
node tests/run.mjs
```

All suites must pass: data consistency (outcomes exist, plans total 50 or 75 minutes, resources are public), the public-content scan, and the math tests.

## Pull request checklist

- [ ] Tests pass.
- [ ] No restricted content, names, or private links.
- [ ] New text follows STYLE_GUIDE.md.
- [ ] New visuals have a table view and a text summary.
- [ ] Math checks recorded for every new number.
