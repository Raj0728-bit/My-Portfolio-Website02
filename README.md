# Raj Rawat — Scroll Portfolio

A scroll-scrubbed portfolio built with Vite, React, TypeScript, GSAP, and Lenis. Features 240 transparent WebP motion frames layered behind and in front of editorial typography and interactive 3D sections.

- **Live URL:** https://raj0728-bit.github.io/My-Portfolio-Website02/
- **Branch Structure:**
  - `source` — Editable React + Vite + TypeScript source code and GitHub Actions auto-build workflow (`.github/workflows/deploy.yml`).
  - `main` — Production `dist/` bundle served directly by GitHub Pages.

## Run Locally (on `source` branch)
```bash
npm install
npm run dev        # http://localhost:5173
```

## Production Build & Checks
```bash
npm run lint       # oxlint
npm run typecheck  # tsc -b (strict)
npm run build      # outputs static bundle to dist/
npm run preview    # preview production dist/ locally
```

## Edit Content
All portfolio copy, projects, journey milestones, skills, achievements, certifications, and links live in `src/data.ts`, and your downloadable PDF sits at `public/resume.pdf`. Pushing to `source` automatically lints, typechecks, builds `dist/`, and updates `main` for GitHub Pages.
