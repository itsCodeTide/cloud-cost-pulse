# API

NestJS is served under `/api/v1`. Swagger is exposed at `/api/v1/docs`. The initial API surface includes process and database health plus an authenticated workspace-scoped cost summary at `GET /api/v1/costs/summary`. The previous Next catch-all `/api/*` interface remains as a compatibility surface for the existing UI while domain routes migrate.

Protected Nest routes require `Authorization: Bearer <Clerk session token>` and `CLERK_JWKS_URL`. Cost summary groups exact billed/effective totals by source currency and is always tenant scoped from verified token claims. The browser cannot choose another workspace by query parameter.

This is a staged API migration; endpoints described in the old `API_DOCUMENTATION.md` are compatibility behavior and do not imply that every requested `/api/v1` module is implemented.
