# Christopher Umechukwu — Portfolio

Airplane-themed personal site. Plain HTML, CSS and JavaScript: no build step.

## Edit content
Everything (bio, projects, logbook, skills, links) lives in `js/data.js`.
- Add a project: copy one object in `projects`, give it a new `slug` and `code`.
- Screenshots go in `assets/shots/` (1440×900 works best). The weather app has none yet:
  add `assets/shots/weather.png` and set its `shot` field (see the comment in `data.js`).
- The résumé is `assets/Christopher-Umechukwu-CV.pdf`, built from `../cv-source/cv.html`.

## Contact form (Formspree)
1. Sign up at https://formspree.io and create a form that sends to your email.
2. Copy the form ID (the part after `/f/`, e.g. `xyzabcd`).
3. Paste it into `formspreeId` in `js/data.js`.
Until then, the form opens the visitor's email app instead.

## Run locally
```
python -m http.server 8767 --directory portfolio
```
Then open http://localhost:8767

## Deploy to Vercel
Push this folder to a GitHub repo and import it at https://vercel.com/new
(framework preset: "Other", no build command, output directory: root).
`vercel.json` enables clean URLs and `/projects/<slug>` links.
