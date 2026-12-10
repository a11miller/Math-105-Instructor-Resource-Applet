# Publishing on GitHub Pages

The Course Studio is a folder of static files. GitHub Pages serves it directly; there is nothing to build.

## Before you start

- A GitHub account (the repository stays on the coordinator's account for now, decision G2-12).
- The release ZIP `Math105-Course-Studio-site-1.0.0.zip`, or the `site` folder from the project folder.
- GitHub Pages is free for **public** repositories. A public repository is expected: the site contains only public content (see the release checklist).

## 1. Create the repository

1. On GitHub, select **New repository**.
2. Name: `math105-course-studio` (any name works; it becomes part of the address).
3. Visibility: **Public**. Do not add a README, license, or .gitignore (the ZIP already has them).
4. Select **Create repository**.

## 2. Upload the files

Either way works.

**In the browser (no tools needed)**

1. Unzip `Math105-Course-Studio-site-1.0.0.zip` on your computer.
2. In the new repository, select **uploading an existing file**.
3. Drag the *contents* of the unzipped folder (`index.html`, `assets`, `data`, `docs`, `tests`, and the other files) into the page. `index.html` must be at the top level, not inside another folder.
4. Commit directly to the `main` branch.
5. Check that the hidden file `.nojekyll` was uploaded. If your browser skipped it, select **Add file → Create new file**, name it `.nojekyll`, leave it empty, and commit.

**With Git**

```
cd math105-course-studio        # the unzipped folder
git init -b main
git add .
git commit -m "Course Studio 1.0.0"
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/math105-course-studio.git
git push -u origin main
```

## 3. Turn on Pages

1. In the repository, select **Settings**, then **Pages** (under "Code and automation").
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**, then select **Save**.
4. After a minute or two the page shows the address, for example `https://YOUR-GITHUB-USERNAME.github.io/math105-course-studio/`.

All paths in the app are relative, so it works from this repository subdirectory without changes (tested in the release audit, item 37).

## 4. Check the live site

Open the address and confirm:

- The home page loads and the footer shows version 1.0.0.
- `#/lessons/GF-09` opens a full lesson, and **Open in Projector mode** shows slides.
- `#/lab/prob?preset=sim-sum7` reports 170 sevens in 1,000 simulated rolls (seed 105).
- `#/about/data` shows the privacy text.

## Updating the site later

1. Change the content in the private build workspace and regenerate `data/` (see CONTRIBUTING.md).
2. Run `node tests/run.mjs` and the private boundary check. Both must show zero failures.
3. Upload or push the changed files. GitHub Pages republishes within a few minutes.
4. Add a line to CHANGELOG.md and update the version in `data/site.json`.

## Undoing a bad update

In the repository, open **Commits**, find the last good commit, and revert the later one (with Git: `git revert <commit>`; then push). Pages republishes the earlier version.

## If something goes wrong

| Symptom | Likely cause | Fix |
|---|---|---|
| 404 at the address | Pages not enabled, or `index.html` inside a subfolder | Check step 3; move the files up one level |
| Blank page, "Could not load …" | Files missing from the upload | Re-upload the `data` and `assets` folders |
| Page works but looks unstyled | `assets/css` missing | Re-upload `assets` |
| Changes not showing | Browser cache | Reload with Ctrl+F5 (Windows) or Cmd+Shift+R (Mac) |

Reference: GitHub Docs, "Configuring a publishing source for your GitHub Pages site."
