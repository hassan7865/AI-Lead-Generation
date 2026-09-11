# AI Lead Generation

Lead generation SaaS with a FastAPI API, Next.js UI, and PostgreSQL. Agencies manage ICPs, leads, buying signals, automation, CRM sync, and insights from one dashboard.

## Overview

The backend models agencies/users, companies/contacts, scored leads (sources such as LinkedIn, Apollo, Crunchbase, job boards), signal types (funding, hiring, leadership change, expansion), ICP definitions, enrichment jobs, automation settings, and HubSpot / Salesforce / Pipedrive CRM connections. The UI covers login, dashboard, leads, automation, and insights.

## Features

- JWT auth with agency-scoped users (`admin` / `member`)
- Lead list and status pipeline (`new` → contacted / qualified / disqualified)
- ICP definitions and lead scoring history
- Buying signals linked to leads
- Automation settings and pipeline runs
- CRM connection + sync log endpoints
- Insights views in the UI (Recharts)
- Local Postgres via Docker Compose (host port `5433`)

## Stack

| Layer | Tech |
| --- | --- |
| API (`aileadgen-api`) | Python 3.11+, FastAPI, SQLAlchemy, Alembic, PostgreSQL, Pydantic Settings, Uvicorn |
| UI (`aileadgen-ui`) | Next.js 14, React 18, TypeScript, TanStack Query, Axios, Tailwind CSS, Recharts |
| Infra | `docker-compose.postgres.yml` (Postgres 16) |

## Structure

```
aileadgen-api/              # app/ (routers, services, models, schemas), migrations, seed_demo.py
aileadgen-ui/               # Next.js App Router + hooks/lib
docker-compose.postgres.yml # Local database
```

## How to run

### Database

```bash
docker compose -f docker-compose.postgres.yml up -d
```

### API

```bash
cd aileadgen-api
# Set DATABASE_URL / app settings (and frontend CORS origin)
uv sync   # or pip install from pyproject.toml
uv run alembic upgrade head
uv run uvicorn main:app --reload
# optional: python seed_demo.py
```

### UI

```bash
cd aileadgen-ui
npm install
npm run dev
```

Keep database credentials and third-party keys out of version control.
