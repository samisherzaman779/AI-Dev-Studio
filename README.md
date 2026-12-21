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

- Update `STUDIO_EMAIL` in `data/studio.ts` with your studio inbox. It is used in the direct email links and as the default destination for planner inquiries.
- The project planner runs in the browser: it validates inputs, estimates a non-binding timeline/team shape, and produces a downloadable/copyable brief. Pressing **Send brief to studio** posts it to the `/api/contact` route, which delivers it over SMTP (no database, nothing stored). Configure `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` and `MAIL_FROM` — see `.env.example`.
- `/contact` and the planner share that route. The message body is rendered by `lib/email.ts` into a terminal-style HTML email (plus a plain-text fallback); unless `MAIL_AUTO_REPLY=false`, the sender also receives a branded confirmation with their reference number.
- Every inquiry is also posted to Discord when `DISCORD_WEBHOOK_URL` is set. The webhook call is best-effort and runs alongside the email, so an SMTP outage still notifies the studio. Leave the variable empty to disable it.
- Metadata, page title, and SEO keywords live in `app/layout.tsx`. Site content is centralized in `data/studio.ts`.

## Stack and techniques

Next.js static export, Geist + Geist Mono via `next/font/google`, Lucide icons, custom CSS Modules, SVG architecture graphs, animated edge packets, split-layer button transitions, polygon-style transform wipes, accessible keyboard/touch interactions, and `prefers-reduced-motion` support.
