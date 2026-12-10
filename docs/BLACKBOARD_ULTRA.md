# Linking or embedding the Course Studio in Blackboard Ultra

The Course Studio is published on GitHub Pages and reached from the universal, instructor-only Blackboard page (decision G3-08). There are two ways to place it there. A link is the simplest and works everywhere; an embed shows the app inside a Blackboard document.

Replace the sample address below with the real GitHub Pages address.

Sample address: `https://YOUR-GITHUB-USERNAME.github.io/math105-course-studio/`

## Option A (recommended): a link that opens in a new tab

1. Open the instructor Blackboard page (Ultra Course View) and go to **Course Content**.
2. Select the **+** where the item should go, then **Create**, then **Link**.
3. Name: `MATH 105 Instructor Course Studio`. URL: the GitHub Pages address.
4. Add a short description, for example: "Planning, lessons, and classroom demonstrations for Math 105/105E/105T. Public site; restricted course files stay on this Blackboard page."
5. Make the link visible to students? **No.** The page is instructor-only; keep the item visible only to the people who already have access to the page.
6. Save.

Why a link is recommended: the app saves plans and notes in the browser. Inside an embedded frame, some browsers limit storage for sites in frames, so saved items may not persist between visits. In its own tab the app behaves normally, and Projector mode can use the full screen.

## Option B: embed the app in an Ultra document

This needs the **HTML** block in Ultra documents. Blackboard shows that block only when the institution has set up an alternate domain for it; if you do not see **HTML** when adding a block, ask the university's Blackboard administrator.

1. In **Course Content**, select **+**, then **Create**, then **Document**. Title: `MATH 105 Instructor Course Studio`.
2. Add a **Content** block with one sentence and a plain link to the address (so everyone has a way to open it in a new tab).
3. Add an **HTML** block and paste:

```html
<iframe src="https://YOUR-GITHUB-USERNAME.github.io/math105-course-studio/"
        title="MATH 105 Instructor Course Studio"
        width="100%" height="900" style="border:0; max-width:100%;"
        loading="lazy" referrerpolicy="no-referrer"></iframe>
<p><a href="https://YOUR-GITHUB-USERNAME.github.io/math105-course-studio/" target="_blank" rel="noopener">Open the Course Studio in a new tab</a> (recommended for Projector mode and for saving plans).</p>
```

4. Save the block and the document.

Accessibility requirements for the embed (release audit, item 39):

- Keep the `title` attribute. Screen readers announce it when they enter the frame; the embed test passes the axe "frame-title" rules with this title.
- Keep the link under the frame, so keyboard and screen-reader users can open the app outside the frame.
- Do not set a fixed pixel width; `width="100%"` lets the app reflow on small screens.

To link straight to a lesson or a tool, add the part after `#` to the address, for example `…/math105-course-studio/#/lessons/GF-09` or `…/#/lab/finance?preset=car-three-offers`.

## What belongs on the instructor Blackboard page (general list)

The public app never contains these. Keep them on the instructor-only Blackboard page, organized however suits the department:

- Answer keys and solutions for course worksheets and practice sets
- Quizzes, exams, and review sheets with answers, and any assessment banks
- Annotated in-class notes and instructor guides
- Sample syllabi and course-policy templates
- MyOpenMath setup guides, including the master-course details
- Any file that names students, colleagues, or sections
- Files with a restricted or unclear license

Course worksheets that are only *referenceable* (listed by title in the app's Resource Explorer) are also posted on this page, so that instructors can download them.

## After posting

- Open the link (or document) in a student-preview or second account that should **not** have access, and confirm it cannot see the page.
- From an instructor account, open the app and one lesson, and try Projector mode.
