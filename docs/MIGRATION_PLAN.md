# Existing repository audit and migration plan

## Baseline findings

- Existing product: a Next.js 15 JavaScript application with a large App Router page, one approximately 100 KB catch-all API route, existing Azure cost/resource helpers, CSV/XLSX/JSON imports, PDF/CSV exports, settings, budgets, reports, notifications, tags, and Supabase migrations.
- Existing persistence: Supabase dedicated JSONB-backed tables with a prior `app_data` table migration. `schema.sql` also contains an older relational model. The adapter can silently use process memory on missing tables or writes.
- Existing security: Clerk is present, but missing auth resolves to a shared `demo_user`; workspace resolution is incomplete for organization membership and authorization is not consistently role-aware.
- Existing cloud behavior: two Azure cost/auth paths coexist. The Azure resource mapping includes synthetic cost estimates and the second integration helper can return fabricated billing data when a query fails or has no data. Those figures cannot be represented as live billing.
- Existing demo behavior: demo generation lives in the API and mutates workspace-level data; demo mode needs an isolated read-only tenant.
- Deployment: Vercel/Render metadata and docs exist; no root Docker Compose, worker, TypeScript workspace, Prisma migrations, or CI pipeline existed.
- Baseline verification: `npm run build` stopped because Next.js dependencies were not installed. `node tests/run_all_tests.js` stopped loading because `jspdf` was absent. These are environment/dependency failures, not passing tests.

## Migration sequence

1. Preserve the current Next application, sample CSV/JSON, SQL history, and exports while establishing npm workspaces.
2. Eliminate unauthenticated demo identity and process-memory fallback; require persistent storage for existing API writes.
3. Introduce shared validated contracts and pure FinOps functions.
4. Back up the existing database, apply the additive Prisma migration, then run `LEGACY_DATABASE_URL=<old Postgres URL> DATABASE_URL=<new Postgres URL> npm run migrate:legacy --workspace @cloud-cost-pulse/database`. The script archives every `app_data` row, deterministically maps users/workspaces/resources/budgets/imported cost data/audit events, and checks source-row to archived-row counts. Cost history remains archived to avoid double counting it with imported cost data. Validate tenant, currency, and total-cost reconciliation before changing active writes. Do not drop legacy `app_data` or old tables.
5. Introduce Nest API modules and Clerk JWT verification; migrate endpoint groups from catch-all route in slices, with tenant and role tests for each group.
6. Move imports and provider sync to BullMQ, then replace the duplicate Azure path with one adapter and add AWS CUR and GCP BigQuery adapters.
7. Move dashboard reads to persisted aggregates and engine outputs, then reports, Copilot and notifications.
8. Add RLS after Clerk-to-workspace membership backfill is verified. Deploy web, API, and worker independently and monitor before legacy storage retirement.

## Risks requiring staged production work

- Existing records are JSON documents and user/org membership is not fully represented in SQL. Automatic destructive conversion would risk tenant leaks or data loss.
- Current app expects its legacy `/api/*` shapes. API v1 migration needs compatibility adapters and browser workflow verification.
- AWS/Azure/GCP credentials, billing exports, Clerk keys, Postgres, Redis, object storage and provider sandbox accounts are not present in this workspace.
- Node detected during baseline is v24.11.0, below the requested Node 26 runtime.
