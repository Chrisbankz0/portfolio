# Christopher Umechukwu — Portfolio

Airplane-themed personal site, built with **TypeScript** and **Vite**.
Live at https://christopher-umechukwu.vercel.app

## Project structure
```
index.html, project.html   page markup
src/
  data.ts                  all site content (bio, projects, logbook, tools, links)
  types.ts                 types the content is checked against
  main.ts                  main page: intro, departures board, logbook, carousel, contact form
  project.ts               project detail page (one template for every project)
  lib/                     theme, sky, clock, flip-board, scroll rail, shared helpers
  styles/style.css         all styles
public/assets/             images, favicon, link preview card and CV
```

## Edit content
Everything lives in `src/data.ts`, and TypeScript checks it against `src/types.ts`,
so a missing or misspelled field shows up as an error before it reaches the site.
- Add a project: copy one object in `projects` and give it a new `slug` and `code`.
- Screenshots go in `public/assets/shots/` (1440×900 works best).

## Contact form (Formspree)
1. Create a form at https://formspree.io.
2. Paste its ID (the part after `/f/`) into `formspreeId` in `src/data.ts`.
Until then, the form opens the visitor's email app instead.

## Run locally
```
npm install
npm run dev        # http://localhost:8767
npm run build      # type-check + production build into dist/
npm run typecheck  # type-check only
```

## Deploy
Pushing to `main` deploys to Vercel automatically (`vercel.json` runs `npm run build`
and serves `dist/`, with clean URLs and `/projects/<slug>` links).
