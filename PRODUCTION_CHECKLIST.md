# Production Checklist

**Last reviewed:** 2026-11-13  
**Production:** https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page  
**Rule:** A checked item was exercised and observed. A passing build does not prove email delivery, backups, monitoring, or legal review.

## Code and build

- [x] `npm run typecheck` passes.
- [x] `npm run lint` passes.
- [x] `npm test` passes (119 tests across 12 files).
- [x] `npm run build` passes.
- [x] OpenNext/Workers build completes for the hosted runtime.
- [x] Local Wrangler serves the real D1/R2-backed application.
- [x] `npm run smoke:admin` passes against local Wrangler.
- [x] The production Worker starts and serves the public site.
- [ ] A release artifact has been built from a clean `npm ci` checkout and retained.
- [x] The deployed production URL is recorded in `DEPLOYMENT.md`.
- [ ] A version-control commit records the deployed source (the workspace is not a git repository).

## SEO and discovery

- [x] Public pages have titles, descriptions, and canonical URLs.
- [x] Open Graph and Twitter metadata are present, including a generated 1200×630 image.
- [x] Breadcrumb navigation and `BreadcrumbList` structured data are present where applicable.
- [x] `sitemap.xml` includes public routes and published content.
- [x] `robots.txt` disallows private routes and advertises the sitemap.
- [x] Canonical, Open Graph, sitemap, and robots URLs use the production origin, not localhost.
- [x] Private route groups carry `X-Robots-Tag: noindex, nofollow`.
- [ ] Search-engine verification and sitemap submission are complete (owner action).

## Content and public journeys

- [x] Public educational resources are published and reachable without an account.
- [x] Private dashboards and administrative pages are excluded from the sitemap and noindexed.
- [x] Seeded public content is present in production (1,014 rows).
- [x] 50 downloadable templates/documents are stored in R2 and served through authorized routes.
- [x] A real DOCX download returns an attachment with the stored byte size.
- [x] A real PDF preview returns the stored file inline.
- [ ] A real browser journey covers home → search → resource → download.
- [ ] A real support inbox has received a contact notification.
- [ ] A real inbox has completed verification, password reset, and newsletter confirmation.
- [ ] Editorial review of compliance/legal content is complete and review dates are current.

## Authentication and authorization

- [x] Signed-out `/admin` and `/dashboard` redirect to sign-in.
- [x] The seeded administrator can sign in against production.
- [x] A signed-in visit to `/sign-in` redirects to the admin area.
- [x] Foreign-origin sign-in returns 403.
- [x] Authorization is enforced in services, not only hidden in the UI.
- [x] Unpublished library URLs return 404.
- [x] `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `NEXT_PUBLIC_APP_URL` are installed as environment secrets.
- [ ] A second real account has verified per-user data isolation in production.
- [ ] Production secrets have been rotated from development values.
- [ ] Staff MFA decision is recorded.

## Data and storage

- [x] D1 `DB` is provisioned and attached in preview and production.
- [x] R2 `FILES` is provisioned and attached in preview and production.
- [x] Production data was seeded once; the bootstrap endpoint was removed afterward.
- [ ] Automated D1 backups or point-in-time recovery are enabled.
- [ ] R2 versioning/lifecycle rules are enabled.
- [ ] An independent encrypted export of D1 and R2 exists off-platform.
- [ ] A restore drill has been observed.
- [ ] RPO/RTO are documented and accepted by the owner.

## Email

- [x] Verification, reset, invitation, contact, newsletter, and account-status flows are implemented.
- [x] A server-only outbox exists as a development fallback.
- [ ] Resend domain verification and SPF/DKIM/DMARC are complete.
- [ ] Verification, reset, invitation, contact, newsletter confirmation, unsubscribe, suspension, and reactivation messages have reached real inboxes.
- [ ] Bounce/complaint handling and sender reputation process are defined.
- [ ] The production outbox is not being used as a recovery channel.

## Analytics and privacy

- [x] First-party analytics is consent-gated and stores no IP, user agent, referrer, account ID, or advertising identifier.
- [x] Decline and cookie-settings controls are implemented.
- [x] Privacy, cookie, and terms pages describe current data practices.
- [ ] Legal review of privacy/terms, operating entity, and jurisdiction is complete.
- [ ] A scheduled analytics-retention job is running in production.
- [ ] Cookie/consent behavior has been checked in a real browser on the production origin.

## Operations

- [ ] Uptime checks cover `/`, `/sitemap.xml`, and an authenticated check.
- [ ] Error monitoring and alerting are active with secret redaction.
- [ ] D1 and R2 usage alerts are configured.
- [ ] Publication promotion is scheduled; it is currently request-driven.
- [ ] `npm run analytics:prune` is scheduled.
- [ ] A rollback artifact and procedure are ready.
- [ ] Launch-day incident owner is assigned.
- [ ] Post-launch checks are scheduled for 1 hour, 24 hours, and 7 days.

## Final go/no-go

- [x] The owner authorized public deployment.
- [x] Preview was verified before production.
- [x] Production was seeded and smoke-tested after deployment.
- [x] The one-time bootstrap route and seed payload were removed from source.
- [x] Final post-removal deployment is confirmed on both environments; `/api/internal/bootstrap` returns 404.
- [ ] Email, backups, monitoring, and legal review are complete before unrestricted public launch.
