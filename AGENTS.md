# AGENTS.md — SkillSync Architecture Guide

## Overview

SkillSync is a TanStack Start (React SSR) application deployed on Netlify. It uses Netlify Database (managed Postgres) for persistence and Drizzle ORM for schema management and queries.

## Directory Structure

```
/
├── db/
│   ├── schema.ts          # Drizzle table definitions (source of truth for DB schema)
│   └── index.ts           # Drizzle client (netlify-db adapter, no connection string needed)
├── drizzle.config.ts      # Points drizzle-kit output to netlify/database/migrations/
├── netlify/
│   └── database/
│       └── migrations/    # Auto-applied by Netlify on deploy — DO NOT apply manually
├── src/
│   ├── components/
│   │   ├── JobForm.tsx     # Controlled form for adding/editing a job application
│   │   ├── Modal.tsx       # Reusable backdrop + dialog wrapper
│   │   └── StatusBadge.tsx # StatusBadge (pill) + StatusPipeline (dot-track) components
│   ├── server/
│   │   └── jobs.functions.ts  # createServerFn wrappers: getJobs, getJobStats, createJob, updateJob, deleteJob
│   └── routes/
│       ├── __root.tsx     # HTML shell, global styles, page title
│       ├── index.tsx      # Dashboard page — stats, charts, upcoming follow-ups
│       └── jobs.tsx       # Applications list — search, filter, CRUD
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| Charts | Chart.js + react-chartjs-2 |
| Database | Netlify Database (Postgres) via `@netlify/database` |
| ORM | Drizzle ORM `@beta` |
| Language | TypeScript 5 |
| Deployment | Netlify |

## Key Conventions

- **Server functions** (`src/server/*.functions.ts`) are the only place that imports from `db/`. Never import `db/` in client-side code.
- **Drizzle ORM beta** — always use `drizzle-orm@beta` and `drizzle-kit@beta`. The Netlify DB adapter only exists on the beta channel.
- **Migrations** — after any `db/schema.ts` change, run `npx drizzle-kit generate`. Never edit migration files after they are applied.
- **`.js` extension** in TS imports for ESM compatibility (e.g. `from "../../db/schema.js"`).
- **Loaders vs mutations** — loaders call `GET` server functions; mutations call `POST` server functions, then re-fetch to update local state.
- No TanStack Query — mutations call server functions directly then manually refresh; simple enough without a cache layer.

## Database Schema

Single table: `job_applications`

| Column         | Type      | Notes |
|----------------|-----------|-------|
| id             | serial PK | |
| company        | text      | |
| role           | text      | |
| applied_date   | date      | |
| status         | text      | "Applied" \| "Interview" \| "Offer" \| "Rejected" |
| notes          | text      | Optional free text |
| follow_up_date | date      | Nullable — drives reminder highlights |
| job_url        | text      | Optional link to job posting |
| location       | text      | Optional |
| created_at     | timestamp | defaultNow() |
| updated_at     | timestamp | defaultNow(), updated on edit |

## Non-obvious Decisions

- `getJobStats` computes all stats server-side from a single `SELECT *` rather than multiple aggregate queries — acceptable at small scale, avoids complexity.
- The dashboard navigates to `/` after adding a job to re-run the loader and refresh stats. The jobs page calls `getJobs()` directly without navigation to avoid scroll position loss.
- Chart.js registration is done inline in the route file that uses charts to keep bundle splitting effective.
