# AILeadGeneration

AI lead generation system with a Python API, Next.js UI, and PostgreSQL.

## Overview

AILeadGeneration generates and manages leads through an API-backed pipeline and a web dashboard for operators.

## Stack

- **API** (`aileadgen-api`): Python, Alembic migrations, PostgreSQL
- **UI** (`aileadgen-ui`): Next.js, React, TypeScript
- **Infra**: `docker-compose.postgres.yml` for local Postgres

## Structure

```
aileadgen-api/              # Backend API, migrations, seed scripts
aileadgen-ui/               # Next.js frontend
docker-compose.postgres.yml # Local Postgres
```

## Getting started

### Database

```bash
docker compose -f docker-compose.postgres.yml up -d
```

### API

```bash
cd aileadgen-api
# Install deps from pyproject.toml
# Configure DATABASE_URL and related env vars
# Run Alembic migrations, then start the app
```

### UI

```bash
cd aileadgen-ui
npm install
npm run dev
```

## Notes

Keep database credentials and third-party API keys out of version control.
