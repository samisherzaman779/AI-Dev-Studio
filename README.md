# AI Dev Studio

A modern, responsive service-provider website for **AI Dev Studio**, built with **Next.js (App Router)**, React, TypeScript, and CSS Modules.

## Services represented

- Agentic AI development and AI agents
- Custom chatbots
- RAG systems
- Workflow and business automation
- Python development and machine learning
- Web scraping and API integration

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build for production

```bash
npm run build   # Next.js static export -> out/ and deployment bundle -> dist/
npm start       # Serves dist/ on port 3000 (or PORT)
```

## Configure before going live

- Update `STUDIO_EMAIL` in `data/studio.ts` with your studio inbox. It is used in the direct email links and the project planner's email draft handoff.
- The project planner runs entirely in the browser: it validates inputs, estimates a non-binding timeline/team shape, and produces a downloadable/copyable brief and pre-filled `mailto:` draft. No inquiry is silently stored or sent.
- Metadata, page title, and SEO keywords live in `app/layout.tsx`. Site content is centralized in `data/studio.ts`.

## Stack and techniques

Next.js static export, Geist + Geist Mono via `next/font/google`, Lucide icons, custom CSS Modules, SVG architecture graphs, animated edge packets, split-layer button transitions, polygon-style transform wipes, accessible keyboard/touch interactions, and `prefers-reduced-motion` support.
