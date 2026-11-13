# Launch Guide

**Production:** https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page  
**Preview:** https://site-2786b2e694bd48878128c16c4b46f750.freebuff.page

The site is deployed on Freebuff Sites with D1 and R2. This guide covers release verification, redeployment, and the checks that are still required before unrestricted public launch. Do not claim email delivery, backups, monitoring, or legal review are complete until they have been observed.

## Phase A — verify the release locally

```bash
npm ci
npx prisma generate
npm run typecheck
npm run lint
npm test
npm run build
```

For auth, upload, download, or routing changes, start the local Worker and run the smoke suite:

```bash
npx wrangler dev --config freebuff.wrangler.jsonc --ip 127.0.0.1 --port 8899
# separate terminal:
SMOKE_BASE_URL=http://127.0.0.1:8899 npm run smoke:admin
```

Stop every Wrangler/workerd process before the OpenNext build; Windows will otherwise hold `.open-next` open.

## Phase B — build for the target origin

1. Set `.env.production.local`:

   ```dotenv
   NEXT_PUBLIC_APP_URL=https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page
   BETTER_AUTH_URL=https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page
   ```

   `NEXT_PUBLIC_APP_URL` is inlined at build time. A runtime secret alone does not change canonical URLs.

2. Remove the old output and prepare the Sites build:

   ```bash
   rm -rf .open-next
   ```

   Run `sites_prepare_next` through Freebuff.

3. Patch the Prisma WASM import. This must be rerun after every `sites_prepare_next`:

   ```bash
   node scripts/patch-prisma-worker.mjs
   node scripts/trim-sites-manifest.mjs
   ```

4. Confirm the bundle contains the target origin and `query_compiler_bg.wasm`, then deploy `freebuff-sites-build/manifest.json`.

5. Verify publication status explicitly. A successful deploy receipt is not proof that the environment is published.

## Phase C — verify the deployed origin

Run:

```bash
SMOKE_BASE_URL=https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page npm run smoke:admin
```

Then confirm manually or with HTTP checks:

- `/`, `/library`, `/directory`, and `/learning-center` return 200 with real content.
- `/sitemap.xml` and `/robots.txt` contain the production origin.
- Canonical and Open Graph URLs match production.
- Signed-out `/api/auth/get-session` returns `null`.
- `/admin` and `/dashboard` redirect when signed out and carry `X-Robots-Tag: noindex, nofollow`.
- The seeded administrator can sign in, and `/sign-in` then redirects.
- Foreign-origin sign-in returns 403.
- A DOCX download is a real attachment and a PDF preview is a real inline file.
- An unpublished library URL returns 404.
- The bootstrap endpoint returns 404 after removal.

## Phase D — content and account checks

1. Open a public resource, a document, a tool, a course, and a state profile.
2. Search for a term and open a result.
3. Sign in, open the dashboard, save a resource, and sign out.
4. Submit a contact message with a real support inbox configured.
5. Register a test account with a real inbox; confirm verification, sign-in, password reset, and newsletter double opt-in.
6. Confirm that a second account cannot see the first account's private data.

Email is not currently configured. Do not promise delivery until Resend, a verified sending domain, and SPF/DKIM/DMARC are in place.

## Phase E — privacy and analytics

1. Open the site in a fresh browser profile; the consent banner should appear.
2. Decline analytics; verify no analytics events are recorded.
3. Allow analytics; browse, search, and download; confirm aggregate events appear in `/admin/analytics`.
4. Confirm no IP address, user agent, referrer, account ID, or advertising identifier is stored.
5. Change the choice at `/cookies`.
6. Have counsel review privacy, terms, operating entity, and jurisdiction.

## Phase F — operations

1. Enable D1 backups or establish a scheduled export; test a restore.
2. Enable R2 versioning/lifecycle rules and keep an independent encrypted copy.
3. Configure uptime checks for `/`, `/sitemap.xml`, and an authenticated check.
4. Configure error monitoring and alerts with secret redaction.
5. Schedule publication promotion and `npm run analytics:prune`.
6. Record the rollback manifest and incident owner.

## Go/no-go

Launch broadly only when:

- [x] Build, tests, typecheck, lint, and the local Worker smoke test pass.
- [x] Preview is verified before production.
- [x] Production is seeded and the HTTP smoke suite passes.
- [x] Canonical, sitemap, and robots use the production origin.
- [x] Auth, downloads, and R2-backed media are verified.
- [x] The bootstrap route and seed payload are removed.
- [x] Final post-removal deploy is confirmed on both environments.
- [ ] Email delivery is verified end to end.
- [ ] Backups and a restore drill are verified.
- [ ] Monitoring, alerting, and schedules are active.
- [ ] Privacy/terms and compliance content have legal/editorial approval.
- [ ] The owner explicitly approves unrestricted public launch.

If an item is unchecked, keep distribution limited and describe the site as a working deployment with operational gaps, not a fully launch-cleared service.
