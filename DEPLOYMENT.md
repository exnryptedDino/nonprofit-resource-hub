# Deployment Guide

**Application:** Nonprofit Resource Hub  
**Hosting:** Freebuff Sites (Cloudflare Workers via OpenNext)  
**Production:** https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page  
**Preview:** https://site-2786b2e694bd48878128c16c4b46f750.freebuff.page  
**Data:** Cloudflare D1 (`DB`) and R2 (`FILES`)  
**Last reviewed:** 2026-11-13

This is the current deployment runbook. It replaces the earlier single-instance SQLite/PostgreSQL plan. Both hosted environments are deployed, seeded, and published. Local development still uses SQLite and the local uploads directory.

---

## 1. Architecture

- Next.js 15 App Router application bundled for Workers by `@opennextjs/cloudflare`.
- Prisma 6 with `engineType = "client"` and `@prisma/adapter-d1` at runtime. The query compiler is a WASM module imported by the Worker.
- D1 stores application data. R2 stores uploaded media and downloadable documents.
- Better Auth uses the D1 database and the exact public origin for trusted-origin checks.
- Resend is optional. Without `RESEND_API_KEY` and `EMAIL_FROM`, messages are written to the server-only `EmailMessage` outbox. The outbox is visible only to the Super Administrator.
- Framework cache bindings (`NEXT_INC_CACHE_R2_BUCKET`, cache Durable Objects) are provisioned by Sites. The OpenNext prerender cache is intentionally omitted from the deploy manifest to stay within the upload limit.
- Publication promotion remains request-driven. There is no external scheduler.

## 2. Freebuff Sites resources

| Environment | Binding | Resource |
|---|---|---|
| Preview | `DB` | D1 `9fcc7139-7ca2-46c3-b97f-0ebb640940ab` |
| Preview | `FILES` | R2 `site-40d997588a1145928c6a3e0d410a8e78` |
| Production | `DB` | D1 `62e5deb7-c02b-4109-a4aa-5401aef3a110` |
| Production | `FILES` | R2 `site-b6c52be75a744b2c9bbe9c79a0b1fe77` |

Do not delete these resources. Deleting the site also deletes its database, bucket, secrets, and domains.

## 3. Secrets and variables

Set per environment in Freebuff Sites, never in a repository file:

| Name | Purpose |
|---|---|
| `BETTER_AUTH_SECRET` | Session signing and auth encryption; unique per environment |
| `BETTER_AUTH_URL` | Exact public origin, no trailing slash |
| `NEXT_PUBLIC_APP_URL` | Canonical URL used by metadata, JSON-LD, sitemap, and robots |

`NEXT_PUBLIC_APP_URL` is **inlined at build time**. Setting it only as a runtime secret does not change canonical URLs. The local build reads `.env.production.local`; set it to the target environment's origin before `sites_prepare_next`.

`BOOTSTRAP_TOKEN` may remain bound from the initial seed. The bootstrap route and seed payload were removed after both environments were populated; the token is unused. Remove it through the Sites panel when convenient.

Optional email variables:

| Name | Purpose |
|---|---|
| `RESEND_API_KEY` | Server-only Resend key |
| `EMAIL_FROM` | Verified sender address |
| `CONTACT_EMAIL` | Support inbox for contact notifications |

Without email configuration the outbox is used. Do not advertise email verification or password recovery as production-ready until a sending domain is verified and delivery is tested.

## 4. Local development

```bash
npm ci
npx prisma generate
npm run db:seed        # once, with SEED_ADMIN_* values in .env
npm run dev
```

Local defaults:

- SQLite: `prisma/dev.db`
- Uploads: `storage/uploads`
- `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL`: `http://localhost:3000`

`npm run dev` uses the Node Prisma client and the better-sqlite3 adapter. Production and local Wrangler use `@prisma/client/wasm` and the D1 adapter.

`postinstall` runs `scripts/patch-prisma-worker.mjs` and `scripts/patch-prisma-runtime.mjs`. The first patch is only relevant to an OpenNext build; the second must run after Prisma generation.

## 5. Verification before every deploy

```bash
npm run typecheck
npm run lint
npm test
```

The suite contains 119 tests across 12 files. For changes touching auth, uploads, downloads, or routing, also run the local Worker smoke test:

```bash
npm run build
npx wrangler dev --config freebuff.wrangler.jsonc --ip 127.0.0.1 --port 8899
# separate terminal:
SMOKE_BASE_URL=http://127.0.0.1:8899 npm run smoke:admin
```

The local Worker uses the D1/R2 bindings in `freebuff.wrangler.jsonc` and the local `.dev.vars`. Do not reuse port 8787; that belongs to an unrelated preview.

## 6. Build and deploy

1. Set `.env.production.local` to the target origin. Example for production:

   ```dotenv
   NEXT_PUBLIC_APP_URL=https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page
   BETTER_AUTH_URL=https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page
   ```

2. Remove the previous OpenNext output. On Windows, stop every Wrangler/workerd process using `.open-next` first; otherwise `EBUSY` prevents the build.

   ```bash
   rm -rf .open-next
   ```

3. Prepare the Worker build through the Freebuff Sites tool. This runs `next build`, installs the supported OpenNext adapter, and writes `freebuff-sites-build/manifest.json`.

4. **Rerun the Prisma Worker patch.** `sites_prepare_next` regenerates `.open-next`, removing the static WASM import. Without this step the Worker fails at runtime with an unresolved `query_compiler_bg.wasm` path.

   ```bash
   node scripts/patch-prisma-worker.mjs
   ```

5. Trim the build. The raw OpenNext cache pushes the upload over the 32 MiB limit.

   ```bash
   node scripts/trim-sites-manifest.mjs
   ```

6. Deploy `freebuff-sites-build/manifest.json` to the target environment. A successful receipt means the code uploaded; it does not by itself mean the environment is published.

7. If the environment is not published, publish it explicitly, then verify the actual origin.

Do not commit `freebuff-sites-build`, `.open-next`, `.env*`, `.dev.vars`, or `.secrets-*`.

## 7. Database schema and seed history

The initial schema and data were applied through a temporary, token-protected `/api/internal/bootstrap` route:

- 1,014 rows across content, users, documents, courses, and reference data.
- 50 media objects uploaded to R2.
- Admin identity seeded from `SEED_ADMIN_*`.
- The route refused a second seed and was removed after both environments were populated.

`prisma/d1-schema.sql` documents the schema. `scripts/export-d1-seed.mjs` can regenerate the seed payload from a local SQLite database for a future controlled migration. It does not apply anything by itself. There is currently no public bootstrap or migration HTTP endpoint. Treat schema changes as a planned release: prepare the D1 SQL, test locally with Wrangler, and apply it through an authenticated operational path that is removed afterward.

## 8. Post-deploy checks

Against the deployed origin:

- `/`, `/library`, `/directory`, `/learning-center` return 200 with real content.
- `/sitemap.xml` and `/robots.txt` use the deployed origin, not localhost.
- `/api/auth/get-session` returns `null` when signed out.
- Signed-out `/admin` and `/dashboard` redirect to sign-in.
- Sign-in as the seeded administrator succeeds and `/sign-in` then redirects.
- Foreign-origin sign-in returns 403.
- A real DOCX download and PDF preview return the stored file, not a placeholder.
- Unpublished library URLs return 404.
- Canonical and Open Graph URLs match the deployed origin.

`npm run smoke:admin` automates the HTTP checks when `SMOKE_BASE_URL` points at the origin and seed credentials are present.

## 9. Operations and limitations

- **Backups:** Sites/D1 and R2 backups are not configured in this repository. Export important data before destructive changes and keep an independent copy of R2 objects.
- **Email:** no verified sending domain is configured. Verification, reset, invitation, contact, newsletter, and account notices are not production-verified.
- **Monitoring:** no uptime, error, or alerting integration is installed.
- **Scheduler:** publication and analytics retention are not scheduled. Request-driven publication only runs when traffic reaches the relevant paths.
- **Rate limiting:** database-backed limits work on D1 but are not a substitute for edge/WAF controls under sustained abuse.
- **Search indexing:** submit the production sitemap to search engines only after the owner confirms the public domain and content review.
- **Secrets:** never print secret values. Rotate `BETTER_AUTH_SECRET` through the Sites panel; rotating it signs out existing sessions.

## 10. Rollback

1. Keep the previous deployment manifest and build output available.
2. Redeploy the previous manifest. Sites retains the deployment history.
3. Database migrations are forward-only. Restore from a D1 export if a schema change must be undone; do not hand-edit production tables without a verified backup.
4. Rerun the post-deploy checks.
5. Record the incident and the data-loss window.
