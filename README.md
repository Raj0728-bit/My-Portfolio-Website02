# Raj Rawat — Scroll Portfolio

A scroll-scrubbed portfolio built with Vite, React, TypeScript, GSAP, and Lenis. Features 240 transparent WebP motion frames layered behind and in front of editorial typography and interactive 3D sections.

## Run Locally
```bash
npm install
npm run dev        # http://localhost:5173
```

## Production Build & Preview
```bash
npm run lint
npm run build      # outputs static bundle to dist/
npm run preview    # preview production dist/ locally
```

## Deploy Live
Upload or deploy the generated `dist/` folder to **Vercel** (`npx vercel --prod`), **Netlify** (drag-and-drop `dist/`), or **GitHub Pages** (`vite.config.ts` uses `base: './'`).

## Edit Content
All portfolio copy, projects, journey milestones, skills, achievements, certifications, and links live in `src/data.ts`, and your downloadable PDF sits at `public/resume.pdf`.
