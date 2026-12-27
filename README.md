# Ankush Kumar: portfolio

A static site for GitHub Pages. The text lives in `content/`; the HTML is generated.

- `content/resume.mjs`: headline, experience, skills, contact details, site and GitHub URLs
- `content/world.html` and `world/`: the interactive home page (three.js, no build step). The quick version of the site is `simple/`
- `content/projects.mjs`: one entry per project page. Set `repo` to show a GitHub link
- `content/packages.mjs`: PyPI packages. `downloads.json` beside it is refreshed daily by a GitHub Action (`scripts/downloads.mjs`)
- `assets/demo/`: the short demos on the desk screens. Three are drawn by `scripts/drawn-demos.html`, the rest are cut from the project recordings
- `assets/img/`: pictures (WebP) and short videos

After an edit, run `node build.mjs` (no packages needed) and push.
