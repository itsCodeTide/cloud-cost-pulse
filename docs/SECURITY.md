# Security

## Current safeguards

- Legacy application endpoints return 401 when Clerk does not provide a user identity; the former shared `demo_user` identity is removed.
- Existing API storage now fails closed when neither persistent Supabase nor MongoDB storage is configured.
- The Supabase adapter no longer silently accepts writes into a process-local fallback when Supabase operations fail.
- The new API verifies Clerk JWT signatures through a configured remote JWKS endpoint and derives its default tenant from verified claims.
- Credential encryption uses AES-256-GCM in the preserved app and requires a 32-byte hexadecimal encryption key.

## Production requirements

- Keep Clerk secret/JWKS, database credentials, cloud credentials, encryption keys, AI keys, and email keys server-side.
- Use a managed secret store or a rotated encryption key with documented backup/recovery. Current legacy credentials require re-encryption before key rotation.
- Restrict CORS to deployment origins. The old Next config permits framing and broad CORS and must be tightened before production exposure.
- Apply tenant-scoped data access and PostgreSQL RLS only after user/org membership mapping is reconciled. The new API currently derives one claim-based workspace and does not yet implement full invitation-based membership/RBAC.
- Never expose demo data as live provider billing. Never label a cloud connection as validated unless a real provider permission check completed.
- Uploads require object storage, size limits, MIME/schema validation, malware scanning, and isolated signed downloads before enabling production ingestion.

## Incident and data handling

Do not put raw billing files or secrets into logs. Maintain encrypted database backups, test restores, rotate leaked provider credentials at their issuer, and record workspace-scoped administrative changes.
