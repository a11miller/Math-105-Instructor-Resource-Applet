# MATH 105 Instructor Course Studio

A static planning and teaching aid for instructors of Math 105, 105E, and 105T (Mathematical Thought and Practice) at Bridgewater State University. Version 1.0.0.

> **This site is public.** Everything in this repository can be read by anyone. Instructor, Projector, and Student modes change what is shown, not who can see it. Answer keys, quizzes, exams, annotated notes, sample syllabi, and the MyOpenMath master-course details are never placed here; they are kept on the instructor-only Blackboard page.

Sample address once published (replace with your own): `https://YOUR-GITHUB-USERNAME.github.io/math105-course-studio/`

## What it does

| Area | What instructors can do |
|---|---|
| Course essentials | Course requirements, all 110 learning outcomes (verbatim), the 105E/T explanation, a start guide, and the notation on the course formula sheet |
| Pathway Builder | Choose three or four units, enter term dates, and get a dated calendar with a capacity check; use the compact form (combined 75-minute plans) when needed; export CSV, iCalendar, or a plan file and reopen it later |
| Lesson Studio | 35 core lessons, each with a 50-minute plan, a 75-minute plan, a 105T extension, checks, an exit ticket, Projector slides, and a Student handout; 5 combined 75-minute plans for the compact form; the 105T session T-01 |
| Demonstration Lab | Eight tools (Growth, Finance, Statistics, Probability, Voting, District Grid, Apportionment, Fair Division), each with Explore, Explain, Interpret, and Evaluate phases and 98 lesson presets |
| T-Section Builder | A 105T support hour built from the week's lessons and the course worksheets |
| Resource Explorer | Course resources by unit, outcome, lesson, or type (public titles only; no files) |

## Running it locally

No build step and no dependencies. Serve the folder with any static web server, for example:

```
python -m http.server 8000
```

then open `http://localhost:8000/`. Opening `index.html` directly from the file system does not work, because browsers do not load JavaScript modules from `file://` addresses.

## Publishing

- GitHub Pages: see [docs/GITHUB_PAGES.md](docs/GITHUB_PAGES.md).
- Linking or embedding in Blackboard Ultra: see [docs/BLACKBOARD_ULTRA.md](docs/BLACKBOARD_ULTRA.md).
- Before every release: [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md). Overview: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Tests

```
node tests/run.mjs
```

This runs four suites: data consistency, a public-content scan, the math engines, and the release-feature tests. Every expected value in the math suites was computed independently by the reference scripts, including worked examples from the course notes and the full standard normal table. Results of the final release audit: [docs/TEST_REPORT.md](docs/TEST_REPORT.md) and [docs/MATHEMATICAL_VALIDATION.md](docs/MATHEMATICAL_VALIDATION.md).

## Project layout

```
index.html              App shell (Content Security Policy: scripts and data from this site only)
assets/css/app.css      Styles, including Projector and print styles
assets/js/app.js        Router, display modes, search
assets/js/lib/          DOM helpers, storage, data loading, charts, formatting
assets/js/math/         Math engines (no DOM; tested in Node)
assets/js/tools/        The eight demonstration tools
assets/js/views/        Pages
data/                   Public JSON content (generated; see CONTRIBUTING.md)
docs/                   Release documents
tests/                  Node test suites
```

## Storage and privacy

The app stores preferences, plans, and private notes in this browser only (`localStorage`, prefix `math105-instructor-studio-v1-`). If the browser blocks storage (some embedded or private windows do), the app keeps working and holds changes in memory for the session. It collects nothing, sends nothing, and has no analytics or cookies. Do not enter student information. See [PRIVACY.md](PRIVACY.md) and [ACCESSIBILITY.md](ACCESSIBILITY.md).

## Licenses

Code: MIT ([LICENSE](LICENSE)). App-original content: CC BY 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)). Textbooks are linked, not copied.
