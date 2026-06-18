# SkillSync — Fresher Job Tracker

A web app for fresh IT graduates to track their job applications, monitor progress through hiring stages, and set follow-up reminders.

## Features

- **Add & manage applications** — track company, role, location, apply date, job URL, and notes
- **Stage tracking** — visual pipeline showing Applied → Interview → Offer / Rejected
- **Dashboard** — stats on total applications, interview count, offers, rejection rate, and response rate; doughnut and bar charts
- **Follow-up reminders** — set a date per application; overdue and today's follow-ups are highlighted on the dashboard
- **Filter & search** — filter by status, search by company / role / location

## Tech Stack

- [TanStack Start](https://tanstack.com/start) (React SSR framework)
- [TanStack Router](https://tanstack.com/router) (file-based routing)
- [Netlify Database](https://docs.netlify.com/primitives/database/) (managed Postgres via `@netlify/database`)
- [Drizzle ORM](https://orm.drizzle.team/) (`@beta`) for type-safe queries and schema migrations
- [Chart.js](https://www.chartjs.org/) + [react-chartjs-2](https://react-chartjs-2.js.org/) for charts
- [Tailwind CSS v4](https://tailwindcss.com/) for styling
- [Lucide React](https://lucide.dev/) for icons

## Running Locally

```bash
npm install
netlify dev
```

The app runs at `http://localhost:8888` (or the port Netlify CLI selects).

A Netlify Database (Postgres) is provisioned automatically when the site is deployed. Migrations in `netlify/database/migrations/` are applied automatically on deploy.
