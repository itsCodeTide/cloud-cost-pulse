# Cloud-Cost-Pulse

Cloud-Cost-Pulse is an existing cloud cost dashboard being migrated into a multi-tenant FinOps platform. The repository now has an npm workspace layout with a preserved Next.js application, a NestJS API, a separate BullMQ worker, shared contracts, independent calculation modules, and a PostgreSQL Prisma schema.

```mermaid
flowchart LR
  User --> Web[Next.js]
  Web --> API[NestJS /api/v1]
  API --> Clerk[Clerk JWT]
  API --> PG[(PostgreSQL / Prisma)]
  API --> Redis[(Redis / BullMQ)]
  Redis --> Worker[Worker process]
  Worker --> Providers[AWS / Azure / GCP]
```

## Repository layout

- `apps/web`: original dashboard, import/export UI, Azure screens, and legacy API compatibility routes.
- `apps/api`: NestJS entrypoint, Swagger, health endpoints, Clerk JWT verification, and initial cost summary.
- `apps/worker`: BullMQ queues and worker process entrypoint.
- `packages/contracts`: Zod provider, workspace role, date range, and FOCUS-style billing contracts.
- `packages/finops-engine`: exact money helpers, MAD anomaly detection, and weighted moving-average forecasting.
- `packages/database`: Prisma schema for workspaces, memberships, accounts, ingestion jobs, FOCUS-style cost records, resources, budgets, and audit logs.
- `docs`: migration plan, formulas, security, deployment, API and architecture notes.

## Local setup

Requires Node.js 24 or 26, npm, Docker, PostgreSQL, Redis, and Clerk configuration for authenticated workflows. CI and production containers use Node.js 26.

```bash
cp .env.example .env
docker compose up -d postgres redis
npm install
npm run db:generate
npm run db:migrate
npm run dev:web
```

Run API and worker in separate terminals with `npm run dev:api` and `npm run dev:worker`. The legacy dashboard requires Clerk and the existing Supabase schema or MongoDB for its current API routes. The new API requires PostgreSQL and Clerk JWKS. Database generation/migration commands are in the root scripts.

## Verification

Run `npm run typecheck`, `npm run build`, and `npm run test:engine`. The old `node tests/run_all_tests.js` suite covers legacy import/export logic and should also be run after dependency installation. The environment that was inspected had Node 24.11.0 and no installed dependencies, so baseline build/tests could not run at audit time.

## Migration and current scope

The existing dashboard and sample billing files are retained. Existing SQL migrations and JSONB payloads remain untouched; see [the migration plan](docs/MIGRATION_PLAN.md) before migrating stored records. Current database conversion must be additive and reconciled per workspace before switching production writes.

Implemented foundations do not constitute the full requested SaaS feature set yet. AWS CUR and GCP BigQuery ingestion, full live Azure adapter consolidation, upload storage/async ingestion, full role and organization membership workflows, PostgreSQL RLS, complete API modules, dashboard migration to persisted aggregates, recommendation evidence, Copilot, reports, and end-to-end/security tests remain incomplete. Dockerfiles and Compose definitions exist, but image builds were not verified in this environment. The worker currently rejects jobs because no domain processors are implemented; do not enqueue production work. See [deployment](docs/DEPLOYMENT.md) and [security](docs/SECURITY.md) for current operational boundaries.

No provider is labelled connected by the new API, and credentials are not included. The legacy Azure cost helper throws on provider query failures instead of returning generated bills, and resource discovery no longer assigns estimated costs. Live provider tests still need credentials.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Migration plan](docs/MIGRATION_PLAN.md)
- [FinOps formulas](docs/FINOPS_FORMULAS.md)
- [API](docs/API.md)
- [Security](docs/SECURITY.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Vercel + Supabase](docs/VERCEL_SUPABASE.md)
- [Contributing](docs/CONTRIBUTING.md)
