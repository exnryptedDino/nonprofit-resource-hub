# Phase 12 — Launch Readiness Report

**Date:** 2026-11-12, updated 2026-11-13  
**Status:** Deployed to Freebuff Sites with D1 and R2.  
**Public deployment:** Production and preview are published. The sections below describe the pre-deployment local readiness review; see `DEPLOYMENT.md` for the current hosted architecture and `PRODUCTION_CHECKLIST.md` for remaining operational gaps.

## 1. Decision

The repository now contains the requested launch-readiness work. The public content, discovery controls, contact/newsletter workflows, consent-gated analytics, privacy controls, and operational runbooks are implemented and pass local verification.

This is **not** a claim that the site is ready for unrestricted public production traffic. Real inbox delivery, PostgreSQL/object storage, monitoring, off-host backups, and a restore drill remain open. The honest next step is a controlled staging deployment followed by the items in `PRODUCTION_CHECKLIST.md`.

## 2. Completed features

### SEO and discovery

- Per-page titles and meta descriptions across the public site.
- Canonical URLs tied to `NEXT_PUBLIC_APP_URL`.
- Open Graph and Twitter metadata, plus a generated branded 1200×630 image.
- `Article`, `DigitalDocument`, and `BreadcrumbList` structured data where applicable.
- Breadcrumb navigation on public detail/category pages.
- XML sitemap covering public static routes and published content; private URLs excluded.
- `robots.txt` with private-route disallows and sitemap declaration.
- `X-Robots-Tag: noindex, nofollow` on `/admin`, `/dashboard`, `/api`, `/search`, `/invite`, `/newsletter`, favorites, member profiles, and discussion edit/new routes.
- Descriptive existing slugs and internal linking preserved; no keyword-duplicate pages were added.

### Content discovery

- Public educational resources, documents, funding education, compliance resources, directory profiles, community discussions, and courses are indexable where public and published.
- Private dashboards, account pages, administrative pages, and token-bearing invitation/newsletter pages are excluded from the sitemap and marked noindex.
- Sitemap content is generated from published records; it is not an authorization boundary, and services still enforce access.

### Performance

- Next image optimization for public media; protected admin previews intentionally remain unoptimized.
- Public media responses use a one-day browser cache, one-week shared cache, and stale-while-revalidate.
- Below-the-fold raw images use `loading="lazy"` and async decoding.
- Knowledge-center index uses five-minute ISR; category pages are on-demand ISR.
- Existing pagination and bounded admin lists remain in place.
- `optimizePackageImports` is enabled for the Lucide icon package.
- The production build completed with 109 rendered static pages/routes.

### Email

- Better Auth verification, password reset, and organization invitations remain implemented.
- Public contact submissions are persisted before an optional Resend notification is attempted, with reply-to support.
- Newsletter uses double opt-in, hashed single-use confirmation tokens, and unsubscribe tokens.
- Public account suspension/reactivation and staff account suspension/reactivation send account notices when email is configured.
- Without Resend configuration, messages are stored in the server-only `EmailMessage` outbox; this is a development fallback, not production delivery.

### Analytics

- First-party, consent-gated events for page views, searches, downloads, registrations, returning visitors, and tool views.
- Aggregate administrator report at `/admin/analytics`, gated by `analytics.view`.
- Search terms are captured from the search page after the query settles, not on every keystroke.
- No IP address, user agent, referrer, account ID, or advertising identifier is stored in analytics events.
- `npm run analytics:prune` deletes events and visitor hashes beyond `ANALYTICS_RETENTION_DAYS` (default 365).

### Cookies and privacy

- Consent banner with Allow and Decline.
- Persistent choice at `/cookies` and a footer “Cookie settings” link.
- Analytics is off until allowed; declining does not affect site features.
- Privacy and terms pages describe accounts, contact messages, newsletter consent, analytics, cookies, retention, and choices.
- No sale of personal information and no behavioral advertising.

### Backups and operations

- `npm run backup:local` snapshots SQLite and uploads together with a manifest.
- `DEPLOYMENT.md` documents database/uploads backup, restore, retention, and validation.
- `PRODUCTION_CHECKLIST.md` distinguishes verified repository work from outstanding infrastructure.
- `LAUNCH_GUIDE.md` provides the ordered release, email, privacy, restore, browser, go/no-go, and post-launch sequence.

## 3. Verification performed

| Check | Result |
|---|---|
| `npm run typecheck` | Passed |
| `npm run lint` | Passed, zero warnings |
| `npm test` | Passed: 119 tests across 12 files |
| `npm run build` | Passed: Next.js 15.5.29 production build |
| `CHECK_BASE_URL=http://localhost:3102 npm run check:links` | Passed: 249 public pages checked; one `h1`, title, and description each; no broken links or missing anchors |
| Private-route headers | `/admin` and `/dashboard` redirect with `X-Robots-Tag: noindex, nofollow`; `/search` and `/newsletter` return 200 with the same header |
| Sitemap | 245 URLs; private routes absent; `/contact` and `/cookies` present; `/newsletter` intentionally absent/noindex |
| Robots | Private disallows and sitemap declaration present |
| Open Graph image | 1200×630 PNG, rendered and visually inspected |
| Browser at 390 px | Home, mobile menu, contact, newsletter, cookies, search, and admin analytics checked; no horizontal overflow; no console errors |
| Browser at 1440 px | Home and admin shell checked; no horizontal overflow |
| Consent | Decline sets `nrh_analytics=0` and dismisses the banner; Allow sets `nrh_analytics=1` and emits an analytics event |
| Search analytics | Typing a query on `/search` produced a valid `POST /api/analytics/event` 204 response and aggregate results appeared in `/admin/analytics` |
| Admin access | Existing test administrator session opened `/admin/analytics`; `meta robots` was `noindex, nofollow` |
| Secret scan | No secret values found in source. The production client bundle contains only Better Auth runtime environment accessor names (for example `BETTER_AUTH_SECRET`), not values. |
| Analytics retention | `ANALYTICS_RETENTION_DAYS=365 npm run analytics:prune` completed successfully |

### Not verified

- Real Resend delivery to an inbox, including SPF/DKIM/DMARC and bounce handling.
- Submitting the public contact form or newsletter form in the browser. Both workflows are covered by service tests, but a real end-to-end browser submission and inbox delivery were not performed.
- Full signup → verification → sign-in → dashboard → sign-out journey in the browser.
- `npm run smoke:admin`; no seed credentials were used for the HTTP smoke script.
- PostgreSQL, shared object storage, production reverse proxy, HTTPS origin, CDN, monitoring, scheduled jobs, and off-host backups.
- A restore drill or measured RPO/RTO.
- Automated accessibility audit, screen-reader review, load testing, or real mobile-device testing.
- Search-engine indexing or Search Console submission.

## 4. Outstanding launch blockers

1. **Production database:** PostgreSQL migration and tested data migration. SQLite is not a production multi-instance target.
2. **Production uploads:** shared object storage adapter and migrated files. Local disk is single-instance only.
3. **Email:** verified Resend domain, real inbox tests for every transactional path, and bounce/complaint handling.
4. **Backups:** managed point-in-time database recovery, off-host encrypted upload backups, retention, and an observed restore drill.
5. **Monitoring:** error monitoring, uptime checks, alerting, and log retention.
6. **Scheduling:** publication sweep, analytics retention, and backup schedules.
7. **Security review:** production secret management, MFA decision, and a script-restricting CSP if required.
8. **Legal review:** privacy policy, terms, operating entity, jurisdiction, and compliance-content review.
9. **Browser/accessibility QA:** complete authenticated journeys, keyboard/screen-reader review, and real-device mobile checks.

## 5. Required hosting services

- Node.js 20.17+ application host with a persistent process supervisor.
- Domain, DNS, TLS certificate, and reverse proxy.
- PostgreSQL (recommended) or an explicitly approved single-instance SQLite pilot with persistent storage.
- Shared object storage, or an explicitly approved local-disk pilot.
- Resend account with a verified sending domain.
- Managed database backups, object-storage versioning/lifecycle, and off-host storage.
- Error monitoring, uptime monitoring, and a scheduler.

## 6. Required database configuration

Set `DATABASE_URL` to the production database. The schema currently uses SQLite; do not point production at `prisma/dev.db`. Complete the PostgreSQL provider migration, test every migration, verify indexes/relations/enums, and run `npx prisma migrate deploy` in the release step. Seed one administrator with `npm run db:seed`, then remove seed credentials from the runtime environment.

The production database must be backed up with the matching uploads. The ten committed migrations include the Phase 12 contact, newsletter, and analytics tables.

## 7. Required email configuration

Set server-only `RESEND_API_KEY`, `EMAIL_FROM`, and `CONTACT_EMAIL`. Verify SPF, DKIM, and DMARC for the sending domain. Test:

- Account verification and sign-in.
- Password reset.
- Organization invitation.
- Contact notification and administrator queue.
- Newsletter confirmation and unsubscribe.
- Public-account and staff-account suspension/reactivation notices.

Without these values, the application writes to the local outbox. That is expected for development but not a public recovery or delivery channel.

## 8. Deployment instructions

1. Read `DEPLOYMENT.md`, `PRODUCTION_CHECKLIST.md`, and `LAUNCH_GUIDE.md`.
2. Provision the host, domain, TLS, database, storage, email, monitoring, and schedules.
3. Install production secrets in the hosting secret manager.
4. Run `npm ci`, `npx prisma generate`, `npx prisma migrate deploy`, and `npm run build`.
5. Start with `npm start` under the process supervisor.
6. Run the launch guide’s public, auth, email, privacy, backup, and browser checks.
7. Obtain explicit owner approval before making the site public.
8. Keep the prior release and a restore point ready for rollback.

No public deployment was authorized or performed at the time this section was written. The site was subsequently deployed on 2026-11-13; see section 10 and `DEPLOYMENT.md`.

## 9. Known limitations

- Newsletter campaign sending is intentionally not implemented; only subscription consent and unsubscribe are managed.
- Analytics describes consenting browsers only and is not audited audience data.
- The contact form is not a confidential legal/tax advice channel.
- The generated social image is branded and static; it does not vary by page.
- Search covers the existing static search index, not every future CMS record.
- The public glossary remains the Phase 1 static page; CMS glossary records are not yet connected to it.
- Account/organization deletion and transfer are not implemented.
- SQLite and local uploads remain single-instance development choices.

## 10. Hosted deployment update — 2026-11-13

The application was migrated from the local SQLite/filesystem setup to Freebuff Sites:

- Next.js 15.5.29 bundled by OpenNext for Cloudflare Workers.
- Prisma 6 in client-engine mode with `@prisma/adapter-d1`; the query compiler is a bundled WASM module.
- D1 for application data and R2 for media and documents.
- Production and preview origins, both published.
- 1,014 rows and 50 media objects seeded into each environment through a temporary protected bootstrap route. The route and its seed payload were then removed.
- `npm run smoke:admin` passes against preview and production, including real sign-in, foreign-origin rejection, unpublished-content 404, DOCX download, and PDF preview.
- Canonical, Open Graph, sitemap, and robots URLs use the deployed origins.

The final post-removal build is deployed to both environments; `/api/internal/bootstrap` returns 404 on each. Remaining gaps are operational, not application deployment failures: verified transactional email, D1/R2 backups and a restore drill, monitoring and alerting, scheduled publication/analytics retention, and legal/editorial review. See `PRODUCTION_CHECKLIST.md`.
