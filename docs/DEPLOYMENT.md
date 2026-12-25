# Deployment

## Local infrastructure

1. Install Node 26 LTS and npm.
2. Copy `.env.example` to `.env` and set database URLs, Redis, and Clerk JWKS.
3. Start local durable services with `docker compose up -d postgres redis`.
4. Run `npm install`, `npm run db:generate`, and `npm run db:migrate`.
5. Start the web, API, and worker using `npm run dev:web`, `npm run dev:api`, and `npm run dev:worker` in separate terminals.

Docker Compose provisions PostgreSQL and Redis and builds separate API, web, and worker containers. The API and worker require Clerk/Redis configuration. The worker has queue wiring but no billing processors yet, so it should not receive production jobs.

## Production

For the existing web app, use [the Vercel and Supabase guide](VERCEL_SUPABASE.md). Deploy web, API, and worker as separate services if the Nest API/worker are being used; use managed PostgreSQL and Redis, private networking, TLS, and a durable S3-compatible object store. Run Prisma migrations as a release step for the Nest API schema, separately from the preserved Supabase SQL migrations used by the current web API.

No real provider or deployment credentials are checked into this repository. Live AWS/Azure/GCP sync is unavailable until adapters and credentials are configured and verified.
