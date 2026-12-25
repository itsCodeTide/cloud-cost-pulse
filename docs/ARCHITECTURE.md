# Architecture

```mermaid
flowchart LR
  Browser --> Web[Next.js App Router]
  Web --> API[NestJS REST API]
  API --> Clerk[Clerk JWT / Organizations]
  API --> DB[(PostgreSQL + Prisma)]
  API --> Redis[(Redis)]
  Redis --> Worker[BullMQ Worker]
  Worker --> Cloud[AWS / Azure / GCP billing APIs]
  Worker --> DB
  API --> Engine[FinOps Engine]
```

The target repository is an npm workspace monorepo. The existing Next app and SQL data format are retained during migration; new API and worker entrypoints are isolated in `apps/`. The durable core uses Postgres and Redis. For billing, `CostRecord` retains FOCUS-style normalized fields and source metadata; uniqueness is scoped to workspace, provider, and an idempotency key.

## Tenant boundaries

Clerk JWTs are verified by the API against `CLERK_JWKS_URL`. The API derives the default tenant from a verified organization claim or user subject. A browser-provided workspace identifier is not authorization. Every future repository query must carry a workspace scope. RLS is planned as a second enforcement layer after the existing customer records are copied and membership mappings are validated.

## Ingestion flow

Provider export or user upload -> validation and source schema mapping -> bounded BullMQ job -> idempotent normalized rows -> aggregate refresh -> anomaly / forecast / recommendation jobs. Original source metadata is retained so mapping upgrades can be replayed.

## FinOps methods

Financial values use PostgreSQL `Decimal` and engine integer minor-unit helpers. Forecasting is a weighted moving average with backtest MAE and an error-derived interval. Anomalies use a median/MAD score and require a minimum baseline. These functions return no result when evidence is insufficient.
