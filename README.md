# My Projects — Suresh Kumar Tharun Raj

Live portfolio of applied **Data Science, Data Analytics, AI Engineering, and Machine Learning** proof-of-work builds tailored to Y Combinator & Wellfound startups.

- **Portfolio URL (GitHub Pages):** https://tharuncollege.github.io/My-Projects/
- **JSON Feed:** https://tharuncollege.github.io/My-Projects/data/projects.json
- **LinkedIn:** https://www.linkedin.com/in/suresh-kumar-tharun-raj-2a4050254/
- **Contact:** tharuncollege25@gmail.com

## Show Projects on Your Own Website

### Option 1: Drop-in Embed Script (Recommended)
```html
<div id="tharun-projects"></div>
<script src="https://tharuncollege.github.io/My-Projects/embed.js" data-target="#tharun-projects"></script>
```

### Option 2: Iframe Embed
```html
<iframe
  src="https://tharuncollege.github.io/My-Projects/?embed=true"
  style="width:100%;min-height:680px;border:0;border-radius:12px;"
  loading="lazy"
  title="My Projects"
></iframe>
```

## PR-Based Portfolio Updates
All new projects are added via a Pull Request:
1. Create branch `feat/add-<slug>`
2. Run `python scripts/add_project.py ...`
3. Open a PR against `main` (`pr-validate.yml` verifies `data/projects.json`)
4. Merging the PR automatically deploys the updated site to GitHub Pages via `deploy-pages.yml`.
