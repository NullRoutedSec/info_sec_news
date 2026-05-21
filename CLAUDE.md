# InfoSec News — Cybersecurity Intelligence Dashboard

## Project Overview
A cybersecurity news aggregator with AI enrichment, CVE tracking, and a distinctive CRT/hacker terminal aesthetic. Built for security professionals and enthusiasts.

## Tech Stack
- **Framework**: Next.js 14+ (App Router, TypeScript)
- **Database**: Supabase (Postgres)
- **Styling**: Tailwind CSS
- **AI**: Gemini API (@google/genai, gemini-2.5-flash)
- **Visualization**: D3.js
- **Hosting**: Vercel

## Key Architecture Decisions
- Server Components for data fetching, Client Components only for interactivity
- API routes are write-only pipelines (cron-triggered), pages read directly from Supabase
- CRT aesthetic is CSS overlays (global), not per-component
- Single AI call per article (summary + score + category) to minimize cost
- URL as dedup key for article ingestion

## Project Structure
- `src/app/` — Pages and API route handlers
- `src/components/` — React components (crt/, feed/, cve/, viz/, layout/, ui/)
- `src/lib/` — Business logic (supabase/, feeds/, ai/, cve/)
- `src/styles/` — Global CSS and CRT animations
- `docs/` — PRD and project documentation

## Commands
```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run lint     # ESLint
```

## Environment Variables
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable (anon) key, browser/RSC reads
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key (server-only, used by cron routes; bypasses RLS)
- `GEMINI_API_KEY` — Google Gemini API key
- `CRON_SECRET` — Auth header for cron endpoints
