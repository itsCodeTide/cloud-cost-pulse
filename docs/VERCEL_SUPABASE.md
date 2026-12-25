# Deploy the existing app to Vercel with Supabase

Supabase PostgreSQL is the selected database. Cloud billing records, budgets, resource inventory, audit events, and workspace settings are relational data; Firebase would require replacing the current Supabase adapter and PostgreSQL migrations. The existing dashboard uses Supabase's server-side REST client, so Vercel functions do not open direct PostgreSQL connections.

## Vercel project settings

Import the repository into Vercel as a monorepo project and set:

- Root Directory: `apps/web`, with files outside the root enabled so Vercel can use the root npm workspace and lockfile. The repository-root `vercel.json` also selects the Next.js framework and `apps/web/.next` output if the project is currently rooted at `.`.
- Framework Preset: Next.js.
- Build Command: `npm run build` (the app's `apps/web/vercel.json` sets this).
- Install Command: default npm install; Vercel detects the npm workspace and root lockfile.
- Node.js: 26.x (the root engine range also permits Node 24 for local development).

`vercel.json` and `apps/web/vercel.json` set the Next.js framework and the matching `.next` output path for either Vercel root-directory choice. Do not set the Output Directory to `public`; this is an App Router deployment with server-rendered routes and API handlers.

## Supabase setup

1. Create a Supabase project and keep its database and API credentials private.
2. In the Supabase SQL Editor, apply these existing migrations in order: `migrations/001_init.sql`, `migrations/002_supabase_app_data.sql`, `migrations/003_dedicated_supabase_tables.sql`, and `migrations/004_user_activity.sql`.
3. Add the variables below to Vercel Production, Preview, and Development environments. Use a separate Supabase project for Preview if preview data must be isolated.
4. Deploy. Check `/api/health` for API process liveness, then sign in and create/use a workspace to verify persistent reads and writes.

Required for the current web app:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | `/dashboard` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | `/dashboard` |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Supabase server-only secret/service key |

The Next.js 16 app includes `apps/web/proxy.ts` with `clerkMiddleware()` so the `auth()` calls in the compatibility API routes receive Clerk's request context. Keep `/`, `/sign-in`, and `/sign-up` public; the API performs user authentication on each data request.

Both sign-in and sign-up are forced to `/dashboard` after authentication. That route verifies the Clerk session before rendering the existing dashboard. The Clerk prebuilt components use the sign-in methods enabled in the Clerk instance. Email authentication can remain the default; phone OTP is optional and should only be offered when phone sign-in/sign-up is enabled in Clerk Dashboard under **User & authentication → Phone**. Do not make a phone number a required signup field if email-only signup should remain available.

Also set `CREDENTIAL_ENCRYPTION_KEY` to 64 hexadecimal characters (32 random bytes) before using the Azure credential connection. Add `RESEND_API_KEY` only for email alerts. Do not add `SUPABASE_SECRET_KEY` or cloud secrets with a `NEXT_PUBLIC_` prefix.

In Clerk, add the Vercel production domain and preview domains to the allowed redirect/origin settings, and configure the sign-in/sign-up redirect URLs to match the app routes.

## What this deploys

This Vercel project deploys `apps/web`, including the preserved Next.js UI and its `/api/*` compatibility route handlers. Those handlers use Supabase persistence. The separate NestJS API and BullMQ worker are not deployed by this Vercel project; they require separate long-running/container services. The worker currently has no domain processors and must not receive production jobs.

The existing app's import routes run inside Vercel functions and are subject to Vercel request/body limits. Large billing file upload to object storage and asynchronous ingestion are not implemented, so keep imports within the platform request limit. The workspace adapter also reads some collections before filtering in application code; this is suitable only for modest data volumes and needs database-side query migration before high-volume production use.

## Local Vercel-mode build check

```powershell
$env:VERCEL = '1'
npm run build --workspace @cloud-cost-pulse/web
Remove-Item Env:VERCEL
```

This checks the Next build configuration. It does not deploy to Vercel or verify your Supabase/Clerk credentials.
