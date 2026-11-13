# Security and Quality Audit — Phase 11

**Application:** Nonprofit Resource Hub  
**Audit date:** 2026-11-12  
**Scope:** The complete application in this workspace: Next.js routes, React components, server actions, Prisma schema and migrations, authentication, authorization, uploads/downloads, public and private data flows, and the production build.  
**Environment:** Local SQLite development database and local filesystem uploads. No production data was accessed or modified.

## Status and limitations

This was a source, configuration, database, and automated-test audit. It was **not** a penetration test, a production deployment review, or a formal certification. No security certification is claimed.

The audit did **not** include:

- Authenticated browser walkthroughs of every admin screen. `npm run smoke:admin` requires seed credentials and was not run.
- An automated accessibility audit (axe, Lighthouse, or a screen-reader pass).
- Load, soak, or denial-of-service testing.
- Testing against a PostgreSQL, object-storage, CDN, or multi-instance deployment.
- Verification of real inbox email delivery. The optional Resend path was not exercised in this audit.

Items marked **Fixed: Yes** below were changed and covered by the checks listed at the end of this report. **Partially fixed** and **No** items remain real limitations and must not be read as resolved.

## Executive summary

| Severity | Fixed | Open |
|---|---:|---:|
| Critical | 0 | 0 |
| High | 3 | 3 |
| Medium | 6 | 3 |
| Low | 7 | 2 |
| **Total** | **16** | **8** |

The highest-risk confirmed issue was **stored XSS through inline JSON-LD built from CMS values**. A second cluster was **authorization gaps on admin read surfaces**, including an authenticated media route that any staff role could use and learner identity data exposed to non-account-administrator course managers. The community moderation path could also suspend the sole owner of an organization, unlike the administrator path.

A follow-up pass added shared database-backed authentication and write throttling, restricted audit and outbox visibility, added runtime enum validation, added the missing grant index, capped administrative lists and paginated discussion replies, enabled image optimization for public media, and added a local backup command. The remaining eight findings are infrastructure, operational, accessibility, CSP, and product-risk items rather than unguarded application endpoints.

No SQL injection, exposed application secrets, upload allowlist bypass, or direct object reference allowing one organization to read another organization's private records was confirmed.

---

## Fixed findings

### P11-01 — Stored XSS in JSON-LD script blocks

- **Severity:** High
- **Affected:** `src/lib/seo.ts`; `src/app/(site)/page.tsx`; `src/app/(site)/resources/[slug]/page.tsx`; `src/app/(site)/state-resources/page.tsx`; `src/app/(site)/state-resources/[state]/page.tsx`; `src/app/(site)/compliance/page.tsx`; `src/app/(site)/compliance/federal/page.tsx`; `src/app/(site)/library/[slug]/page.tsx`; `src/app/(site)/library/downloads/[slug]/page.tsx`
- **Description:** Eight public pages serialized CMS-derived JSON-LD with `dangerouslySetInnerHTML={{ __html: JSON.stringify(...) }}`. `JSON.stringify` does not escape `<`, `>`, `&`, U+2028, or U+2029. A CMS field such as a summary containing `</script><script>alert(document.domain)</script>` could terminate the JSON-LD element and execute script in a visitor's browser. This is stored XSS, not merely a formatting defect.
- **Reproduction (before fix):** As a content user, create or edit a published item whose summary or description contains `</script><script>alert(1)</script>`. Open the public page that renders the JSON-LD. The browser closes the JSON-LD script element at the injected closing tag and treats the following script as application HTML.
- **Recommended correction:** Serialize JSON-LD through a helper that escapes HTML-significant characters while preserving valid JSON, and use the helper at every inline JSON-LD site.
- **Fixed:** **Yes.** Added `serializeJsonLd()` in `src/lib/seo.ts`, which escapes `<` → `\u003c`, `>` → `\u003e`, `&` → `\u0026`, U+2028 → `\u2028`, and U+2029 → `\u2029`. All eight sites now use it. A regression test verifies the dangerous value cannot close the script element and still round-trips through `JSON.parse`.

### P11-02 — Missing baseline HTTP security headers

- **Severity:** Medium
- **Affected:** `next.config.ts`
- **Description:** The application disabled `X-Powered-By` but did not set `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, or a frame/base/form CSP. That leaves clickjacking, MIME sniffing, referrer leakage, and browser-feature exposure as avoidable risks.
- **Reproduction (before fix):** `curl -I http://localhost:3000/` returned no `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, or `Strict-Transport-Security` headers.
- **Recommended correction:** Add a single Next.js `headers()` rule for all paths with a conservative baseline. Add HSTS only in production because it must only be learned over HTTPS. Do not add a restrictive `script-src` until a nonce/hash strategy has been implemented and tested.
- **Fixed:** **Yes.** `next.config.ts` now sends:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: SAMEORIGIN`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `Content-Security-Policy: base-uri 'self'; form-action 'self'; frame-ancestors 'self'`
  - `Strict-Transport-Security: max-age=31536000` in production only
  The headers were observed on both HTML and API responses from the built server.

### P11-03 — Missing capability checks on admin surfaces and list services

- **Severity:** High
- **Affected:** `src/app/admin/courses/page.tsx`; `src/app/admin/learning/page.tsx`; `src/app/admin/glossary/page.tsx`; `src/app/admin/media/page.tsx`; `src/app/admin/grants/new/page.tsx`; `src/components/admin/download-list-page.tsx`; `src/server/courses.ts`; `src/server/downloads.ts`; `src/server/glossary.ts`; `src/server/media.ts`
- **Description:** Several admin routes used only `requireAdmin()`, which proves that the caller is some staff member but does not prove the caller holds the capability required by the surface. As a result:
  - `/admin/courses` and `/admin/learning` were reachable by any staff role.
  - `/admin/glossary` was reachable without `glossary.manage`.
  - `/admin/templates` and `/admin/downloads` were reachable without `downloads.manage`.
  - `/admin/media` was reachable by any staff role, including moderation-only roles with no content responsibility, and listed every uploaded file.
  - `/admin/grants/new` rendered grant-authoring controls without a `grants.manage` check. The create action still required the capability, so no grant write was possible, but the page itself was not access-controlled to the correct role.
  The corresponding list services also returned data without a capability check, so they provided no defense in depth if a future page forgot its guard.
- **Reproduction (before fix):** Sign in as a `COMMUNITY_MODERATOR` and request `/admin/courses`, `/admin/learning`, `/admin/glossary`, `/admin/media`, `/admin/templates`, or `/admin/downloads`; sign in as a `CONTRIBUTOR` and request `/admin/courses` or `/admin/learning`. The routes rendered administrative data rather than redirecting. Separately, a caller without `grants.manage` could request `/admin/grants/new` and see the grant-authoring form; the create action still rejected the write.
- **Recommended correction:** Add a page-level capability gate matching the navigation item, and make the administrative list services accept an actor and call `requireCapability`. Keep public query functions separate from administrative ones.
- **Fixed:** **Yes.**
  - `/admin/courses` and `/admin/learning` require `courses.manage`.
  - `/admin/glossary` requires `glossary.manage`.
  - `/admin/templates` and `/admin/downloads` require `downloads.manage` through `DownloadListPage`.
  - `/admin/media` requires the new `media.read` capability. Content roles, including Contributors, retain this for image selection; moderation-only roles do not receive it.
  - `/admin/grants/new` requires `grants.manage` before rendering the form.
  - `listCourses`, `listCourseCompletionSummary`, `listRecentCourseEnrollments`, `listDownloads`, `listGlossaryTerms`, and `listMedia` now require an actor and enforce their capability in the service layer.
  - `media.read` is granted to content roles (Super Administrator, Administrator, Content Manager, Editor, Contributor) and not to Community Moderator.
  - The admin navigation now uses `media.read` for the media link.
  - Regression tests check that an Editor cannot call `listCourses` and a Community Moderator cannot call `listMedia`.

**Residual architecture note:** `getCourse`, `getDownload`, and `getGlossaryTerm` remain data helpers without an actor parameter. Their current call sites are guarded pages or mutations that authorize before calling them. Future callers must not expose them directly; converting them to actor-aware functions would be a worthwhile follow-up.

### P11-04 — Authenticated media file route exposed to every staff role

- **Severity:** High
- **Affected:** `src/app/api/media/[id]/route.ts`; `src/server/media.ts`
- **Description:** `/api/media/[id]` checked only that the caller was signed in. Any staff account, including a Community Moderator with no content responsibility, could fetch every uploaded image or document by ID. Uploaded files are intentionally outside the public root, but this route undermined the distinction between content roles and moderation-only roles.
- **Reproduction (before fix):** Sign in as a `COMMUNITY_MODERATOR`, obtain or guess an uploaded media ID, and request `/api/media/<id>`. The file was returned inline.
- **Recommended correction:** Require the media-read capability in the route before reading the file, and keep the unauthenticated public route limited to images referenced by published content.
- **Fixed:** **Yes.** The route now calls `requireCapability(user, "media.read")` inside the authorized read path. Unauthenticated requests return 401; a signed-in caller without `media.read` receives 404 from the route's existing concealment behavior. The public image route remains limited to published content and course images. The media list service has the same capability check.

### P11-05 — Learner identities exposed to every course manager

- **Severity:** Medium
- **Affected:** `src/app/admin/learning/page.tsx`; `src/server/courses.ts`
- **Description:** `/admin/learning` is described as aggregate completion data, but `listRecentCourseEnrollments()` selected every learner's name and email and rendered them to anyone with course access. Course managers legitimately need aggregate completion data; they do not automatically need learner identities. This was a sensitive-information disclosure and an unnecessary authorization expansion.
- **Reproduction (before fix):** Sign in as a Content Manager or another role with course access, open `/admin/learning`, and inspect “Recent enrollments.” Names and email addresses were displayed.
- **Recommended correction:** Gate identity selection on `users.manage`, keep aggregate data available to `courses.manage`, and show an explicit “learner identity hidden” label otherwise.
- **Fixed:** **Yes.** The page now requires `courses.manage`; only callers with `users.manage` request identity fields. Other course managers see `Learner identity hidden` with the course, status, and timestamps. Account administrators still see names and emails. The service returns identity only when explicitly requested.

### P11-06 — Community moderator could suspend the sole owner of an organization

- **Severity:** Medium
- **Affected:** `src/server/community.ts`
- **Description:** The administrator suspension path (`updatePublicAccountStatus` in `src/server/public-accounts.ts`) prevents suspending a public account that is the only owner of an organization. The community moderation path (`setCommunityUserStatus`) did not perform that check. A moderator could suspend the sole owner, leaving the organization without an active owner able to manage membership or settings.
- **Reproduction (before fix):** Create a public account, create an organization with that account as its only owner, sign in as a Community Moderator, and suspend the owner through community moderation. The account was suspended.
- **Recommended correction:** Apply the same sole-owner check before any suspension through community moderation. Check only `SUSPENDED` operations, since reactivation is safe.
- **Fixed:** **Yes.** `setCommunityUserStatus` now loads the target account's owner memberships and rejects suspension when any organization would have no other owner, with a message naming the organization. A regression test creates a sole owner, attempts suspension through a moderator, expects `ValidationError`, and verifies the account remains active.

### P11-07 — Password change left other sessions active

- **Severity:** Medium
- **Affected:** `src/server/actions/account.ts`
- **Description:** `changePasswordAction` called Better Auth with `revokeOtherSessions: false`. If an attacker had a stolen session, changing the password did not invalidate that session, which is contrary to expected password-change behavior and to the account's separate “revoke other sessions” control.
- **Reproduction (before fix):** Sign in with the same account in two browsers, change the password in one, then use the other browser. The second session continued to work.
- **Recommended correction:** Set `revokeOtherSessions: true` and tell the user that other sessions were signed out.
- **Fixed:** **Yes.** The call now uses `revokeOtherSessions: true`, and the success message states that other sessions were signed out while the current session remains active. This was verified by code inspection and typechecking; a full two-browser exercise was not performed in this audit.

### P11-08 — Account reports had no rate limit

- **Severity:** Low
- **Affected:** `src/server/account.ts`
- **Description:** Community posts and community reports enforce database-backed rate limits, but the separate account-report form did not. A signed-in account could create unlimited reports and audit entries.
- **Reproduction (before fix):** Submit account reports repeatedly from one account. Every request was accepted.
- **Recommended correction:** Count reports created by the reporter in the previous hour and reject beyond a small limit, using the existing server-side `ValidationError` path.
- **Fixed:** **Yes.** `createAccountReport` rejects the sixth report in a rolling hour with an actionable message. A regression test submits five reports and verifies the sixth is rejected and only five records exist.

---

## Follow-up findings and residual risks

### P11-09 — CSP does not restrict script execution

- **Severity:** Medium
- **Affected:** `next.config.ts`
- **Description:** The new CSP deliberately sets only `base-uri`, `form-action`, and `frame-ancestors`. It does not define `default-src` or `script-src`; Next.js emits inline bootstrap scripts, and a nonce/hash policy has not been implemented. The header therefore improves clickjacking, base-URL, and form-target protection but does not provide a second line of defense against a future XSS bug.
- **Reproduction:** Inspect the CSP response header. `script-src` is absent.
- **Recommended correction:** Implement a nonce-based CSP through middleware or the Next.js-supported approach, test it against server actions, inline bootstrap scripts, uploaded images, PDF previews, and approved YouTube/Vimeo iframes, then add `default-src 'self'` with explicit `img-src`, `frame-src`, `connect-src`, and `style-src` allowances. Do not deploy a restrictive policy without exercising those flows.
- **Fixed:** **No.** Baseline headers were added; a script-restricting CSP remains open.

### P11-10 — Rate limiting was process-local for auth endpoints

- **Severity:** Medium
- **Affected:** `src/lib/auth.ts`; `prisma/schema.prisma` (`RateLimit`); `prisma/migrations/20261112230000_phase11_rate_limit_and_grant_index`
- **Description:** Better Auth's configured limiter (10 requests per 60 seconds) originally ran in process memory. A multi-instance or serverless deployment would enforce the limit per instance, making distributed attempts easier. Community and account-report limits already used database counts.
- **Reproduction (before fix):** Start two application instances behind a load balancer and alternate sign-in attempts; each instance maintained a separate counter.
- **Recommended correction:** Use a shared rate-limit store for authentication and any future sensitive endpoint, or enforce limits at the edge/gateway.
- **Fixed:** **Yes.** Better Auth now uses `storage: "database"`, backed by a `RateLimit` table and `lastRequest` index. A built-server test sent five invalid sign-in requests from the same client: the first three returned `401`, the fourth and fifth returned `429`, and the database contained one bucket with `count: 3`. This is shared across application instances using the same database. A future move to a multi-region database or edge limiter is still a deployment choice, not an application gap.

### P11-11 — No scheduled off-host backup or restore drill

- **Severity:** High (operational)
- **Affected:** `AGENTS.md`, deployment operations
- **Description:** Local backups are a manual copy of `prisma/dev.db` and `storage/uploads/` while the server is stopped. There is no scheduled backup, retention policy, encryption, off-host copy, or restore drill. The two artifacts must be backed up together or uploads will not match database records.
- **Reproduction:** No automated backup job or restore test exists in the repository.
- **Recommended correction:** Before production, use managed PostgreSQL point-in-time recovery and versioned object storage, document the recovery point objective and recovery time objective, encrypt backups, restrict access, and perform a restore drill. Do not claim recovery readiness until a restore has been observed.
- **Fixed:** **Partially.** Added `npm run backup:local` (`scripts/backup-local.mjs`), which uses SQLite `VACUUM INTO` for a consistent database snapshot, copies `MEDIA_STORAGE_DIR`, writes a manifest, and documents the restore procedure. This is a local/manual safeguard only. Scheduled off-host backups, encryption, retention, monitoring, and an observed restore drill remain open.

### P11-12 — SQLite and local filesystem uploads remain deployment blockers

- **Severity:** High (production readiness)
- **Affected:** `prisma/schema.prisma`; `src/server/media.ts`; deployment architecture
- **Description:** SQLite and a single local uploads directory are appropriate for this workstation but not for concurrent multi-instance production. SQLite has limited concurrent-write behavior, and local files do not follow a server across instances. Database and upload backups are also coupled to one machine.
- **Reproduction:** Deploy more than one application instance without shared storage; an upload written by one instance is unavailable to another.
- **Recommended correction:** Migrate to PostgreSQL and shared object storage with versioning and lifecycle rules before launch. Keep private objects private and preserve the current authorized delivery routes. This is already recorded as a launch blocker in the repository documentation.
- **Fixed:** **No** (accepted development limitation; must be resolved before production).

### P11-13 — Missing index on `GrantApplication.grantId`

- **Severity:** Low
- **Affected:** `prisma/schema.prisma` (`GrantApplication`); `prisma/migrations/20261112230000_phase11_rate_limit_and_grant_index`
- **Description:** `GrantApplication` has indexes on `userId/status` and `personalDeadline`, plus the unique `userId/grantId` index, but no standalone index on `grantId`. Deleting a `GrantOpportunity` cascades to applications and must find them by `grantId`; this is a likely table scan as application volume grows.
- **Reproduction:** Inspect the SQLite index list for `GrantApplication`; no `grantId` index exists. The Prisma schema has no `@@index([grantId])` on that model.
- **Recommended correction:** Add `@@index([grantId])` and generate a migration. Test the cascade behavior on a copy of the database before applying it to shared data.
- **Fixed:** **Yes.** Added `@@index([grantId])` and migration `20261112230000_phase11_rate_limit_and_grant_index`. `npx prisma migrate deploy` applied it successfully; the test database is created from the current schema.

### P11-14 — Unbounded administrative lists and discussion replies

- **Severity:** Low
- **Affected:** `src/server/media.ts`; `src/server/downloads.ts`; `src/server/courses.ts`; `src/server/users.ts`; `src/server/public-accounts.ts`; `src/server/account.ts`; `src/server/community.ts` (`getDiscussionForViewer`); `src/app/(site)/community/discussions/[slug]/page.tsx`
- **Description:** Several administrative lists returned every matching row without pagination, including media, downloads, courses, staff accounts, and public accounts. `getDiscussionForViewer` loaded all visible replies for a discussion. These are acceptable at the current small data volume but will produce large responses and memory use as the library and community grow.
- **Reproduction:** Seed or import thousands of media rows or replies, then open the corresponding admin or discussion page and inspect response size/query time.
- **Recommended correction:** Add cursor or offset pagination with stable ordering to administrative lists, and paginate discussion replies or cap the returned page with a “load more” path. Keep counts as separate aggregate queries.
- **Fixed:** **Yes (bounded).** Administrative media, download, course, staff, public-account, account-report, session, reminder, and revision lists now have explicit row caps (100–200; grants already capped at 500). Discussion replies use offset pagination at 50 per page with a total count and Newer/Older links. The admin list caps are safety bounds rather than full pagination; very large libraries should still add paginated admin navigation (tracked as a follow-up).

### P11-15 — Uploaded images were served without Next image optimization

- **Severity:** Low
- **Affected:** `src/components/learning/course-card.tsx`; `src/app/(site)/learning-center/[slug]/page.tsx`; `src/app/(site)/library/[slug]/page.tsx`; `src/components/directory/logo.tsx`; protected admin previews remain unoptimized
- **Description:** Six `<Image>` uses were marked `unoptimized`. Uploaded media was therefore served at its original dimensions and format. This avoided asking the Next image optimizer to fetch protected routes, but it increased transfer size and layout work for large uploads.
- **Reproduction:** Upload a large JPEG, attach it to published content or a course, and inspect the network response and dimensions.
- **Recommended correction:** Generate bounded derivative images at upload time (or via a trusted image service), store them alongside the original, and serve appropriately sized variants through the existing authorized routes. Do not simply point the optimizer at a route that requires a staff session.
- **Fixed:** **Yes for public assets; protected admin previews remain unoptimized by design.** Public course cards, course detail, library detail, and directory logos now use the Next image optimizer through the unauthenticated public media/logo routes. Admin media and content preview keep `unoptimized` because those routes are staff-authenticated. No public image existed in the fixture data, so the optimizer response itself was not runtime-verified; the build passes.

### P11-16 — Audit log visibility was broad across staff roles

- **Severity:** Low
- **Affected:** `src/lib/permissions.ts`; `src/app/admin/activity/page.tsx`; `tests/phase11-security.test.ts`; `tests/phase9-directory-community.test.ts`
- **Description:** `audit.view` was granted to Editors, Content Managers, and Community Moderators, and `/admin/activity` shows the latest 100 entries across all action types. Entries can include actor emails and summaries that mention public-account emails or administrative decisions. This is read-only and staff-only, but broader than the minimum needed for content or moderation work.
- **Reproduction (before fix):** Sign in as an Editor or Community Moderator and open `/admin/activity`; account and community administration summaries were visible alongside content activity.
- **Recommended correction:** Either restrict the full activity page to `users.manage`/Super Administrators, or filter entries by the viewer's responsibilities and redact target emails. If broad visibility is intentional, record that decision explicitly.
- **Fixed:** **Yes.** `audit.view` is now limited to Administrator and Super Administrator. Editors, Content Managers, and Community Moderators no longer see `/admin/activity` or its navigation entry. Community moderators still have a scoped moderation history through `listModerationHistory`, which only reads `community.*` actions and remains part of the moderation workflow. Regression tests cover the capability change.

### P11-17 — Local email outbox exposed one-time links to every account administrator

- **Severity:** Medium (local/development risk)
- **Affected:** `src/app/admin/outbox/page.tsx`; `src/lib/permissions.ts`; `src/lib/admin-navigation.ts`; `src/server/email.ts`
- **Description:** When Resend is not configured, verification, password-reset, and invitation messages are stored in the database and displayed at `/admin/outbox`. Those bodies contain single-use tokens. The page was limited to `users.manage`, which includes ordinary Administrators, so any administrator could use a link to take over another account. This is an intentional local development fallback, not a production email design.
- **Reproduction (before fix):** Register an account without `RESEND_API_KEY`/`EMAIL_FROM`, sign in as an Administrator, and open `/admin/outbox`; verification and reset links were present.
- **Recommended correction:** Do not enable the outbox as a production recovery path. Require verified transactional email in production, avoid retaining delivered message bodies, restrict local outbox access to development, and consider expiring/redacting displayed tokens after first use.
- **Fixed:** **Yes (restricted).** Added an `outbox.view` capability granted only to Super Administrator. Ordinary Administrators no longer see the navigation entry or pass the page guard. The warning now tells the reader to treat the links as credentials and clear the outbox after testing. Residual risk: a compromised Super Administrator session can still read queued tokens; production should use real email delivery.

### P11-18 — Some enum-valued form actions relied on type assertions instead of runtime validation

- **Severity:** Low
- **Affected:** `src/lib/cms-schemas.ts`; `src/server/actions/users.ts`; `src/server/actions/public-accounts.ts`; `src/server/actions/account.ts`; `src/server/courses.ts`; `src/server/downloads.ts`; `src/server/public-accounts.ts`
- **Description:** Several server actions cast `FormData` strings directly to `AdminRole`, `UserStatus`, `ReportStatus`, or `OrganizationRole`. A crafted request with an invalid value reached Prisma and produced a database validation error rather than a clean validation message. No privilege escalation was found: the affected operations still require `users.manage` or organization ownership, and valid values are constrained by the UI.
- **Reproduction (before fix):** Submit an invalid role/status value through the corresponding server action. The request failed at the data layer instead of returning an actionable validation message.
- **Recommended correction:** Parse every enum-valued action field with Zod (`z.enum(...)`) or a shared runtime guard before calling the service, and return a field-level error. Keep the existing authorization checks.
- **Fixed:** **Yes.** Added shared `adminRoleSchema`, `userStatusSchema`, and `reportStatusSchema` guards; staff role/status, public-account status, report review status, and organization member role actions now parse before calling services. Course and download admin filters also validate status/category values. The public-account member-role filter now accepts only known roles. Invalid-action behavior is covered by the schema guards and typechecking rather than a browser submission.

### P11-19 — Miscellaneous authenticated writes had no rate limits

- **Severity:** Low
- **Affected:** `src/server/rate-limit.ts`; `src/server/account.ts`; `src/server/organizations.ts`
- **Description:** Tasks, reminders, bookmarks, learning marks, saved calculators, organization resources, and invitations had validation and ownership checks but no per-account rate limit. A valid account could create large volumes of records and audit entries. Community posting and reports, account reports, and auth endpoints already had limits.
- **Reproduction (before fix):** Repeatedly submit a valid create action from one account and observe that all requests were accepted.
- **Recommended correction:** Add a small shared write-rate limiter keyed by account and action class, using a shared store in production. Do not apply a single global limit that would break legitimate bulk work without a clear UX.
- **Fixed:** **Yes (high-volume create paths).** Added `enforceAccountWriteLimit()`, backed by the same shared `RateLimit` table. Personal tasks and compliance reminders are capped at 60/hour; organization creation at 10/hour; invitations at 20/hour; organization tasks and shared resources at 60/hour. Idempotent toggles (bookmarks, learning marks, calculators, reactions) are not separately throttled because they do not accumulate rows. A regression test exercises the shared bucket and rejection path.

### P11-20 — Public download counter can be inflated with GET requests

- **Severity:** Low
- **Affected:** `src/app/api/downloads/[id]/route.ts`; `src/server/downloads.ts`
- **Description:** Each successful `GET /api/downloads/[id]` increments `downloadCount`. The record must be published, so this is not an access-control issue, but automated requests can inflate a public metric. The preview route correctly does not increment the counter.
- **Reproduction:** Request a published download URL repeatedly and observe the counter increase each time.
- **Recommended correction:** Decide whether the metric is “files served” (current behavior) or “unique downloads.” If uniqueness matters, deduplicate by a privacy-preserving signal or count only confirmed browser navigation, and document the meaning. Do not present an inflatable number as audited usage.
- **Fixed:** **No.**

### P11-21 — No automated accessibility audit or browser keyboard pass

- **Severity:** Medium (quality process gap)
- **Affected:** Application-wide
- **Description:** Static review found the expected structural features, but there is no automated axe/Lighthouse check, no browser keyboard walkthrough, and no screen-reader verification in the repository. A passing build and link crawl cannot establish WCAG 2.2 AA conformance.
- **Reproduction:** No accessibility test command or stored browser evidence exists.
- **Recommended correction:** Add automated accessibility checks for representative public, dashboard, and admin pages; perform keyboard-only passes for navigation, menus, dialogs, forms, tables, and the admin shell at 360/768/1024/1440 px; and record known exceptions. Do not claim conformance without observed results.
- **Fixed:** **No.**

### P11-22 — No MFA or breached-password screening

- **Severity:** Low
- **Affected:** `src/lib/auth.ts`; account settings
- **Description:** Authentication uses email/password with a 10-character minimum and Better Auth rate limiting, but no second factor and no breached-password check. This is a feature/risk decision rather than a broken control.
- **Reproduction:** Sign in with a password-only account; no MFA challenge is offered.
- **Recommended correction:** Add MFA for staff accounts first, then optionally for public accounts. If breached-password screening is added, use a privacy-preserving range query and do not send plaintext passwords to a third party.
- **Fixed:** **No.**

### P11-23 — No production monitoring or alerting

- **Severity:** Medium (operational)
- **Affected:** Deployment architecture
- **Description:** There is no error monitoring, failed-authentication alerting, audit anomaly alerting, uptime check, or backup-failure alert. Security incidents and data-loss conditions could go unnoticed.
- **Reproduction:** No monitoring integration or alert configuration exists in the repository.
- **Recommended correction:** Add error tracking, uptime checks, authentication/rate-limit alerts, backup verification alerts, and a documented incident-response contact. Keep secrets in the deployment secret store, never in client code.
- **Fixed:** **No.**

### P11-24 — Transactional email delivery was not verified in this environment

- **Severity:** High (functional/production readiness)
- **Affected:** `src/server/email.ts`; registration, verification, password recovery, invitations
- **Description:** Better Auth requires email verification before sign-in. The code supports Resend when `RESEND_API_KEY` and `EMAIL_FROM` are both set; otherwise verification, reset, and invitation messages are queued in the server-only outbox. A normal public user cannot read that outbox, so without a configured delivery path, self-service registration and password recovery cannot complete without an administrator retrieving the link. The automated tests exercise the outbox token flow, not real inbox delivery.
- **Reproduction:** If both email variables are absent or delivery fails, register a new public account and attempt to verify or reset the password without administrator access to `/admin/outbox`. If delivery is configured, independently verify the message arrives and the link works before relying on it.
- **Recommended correction:** Configure and verify a transactional email provider before enabling public registration in production. Test delivery to a real inbox, link expiry, bounce handling, and reset-token single use. Keep the outbox as a local development aid, not a production dependency.
- **Fixed:** **No** (delivery not verified; configuration-dependent, documented in the repository).

---

## Security category results

| Category | Result |
|---|---|
| SQL injection | **No finding.** Application queries use Prisma; the only raw SQL is in the local backup script (`PRAGMA database_list` and a fixed, generated `VACUUM INTO` path), with no user-controlled SQL. Audit-only diagnostic SQL was read-only except for test fixtures. |
| XSS | **One confirmed stored-XSS issue, fixed (P11-01).** Markdown uses `react-markdown` without raw HTML; community bodies are normalized plain text rendered by React; no other `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `new Function` was found in `src`. |
| CSRF | **No confirmed CSRF vulnerability.** State-changing operations use Next.js server actions or Better Auth, both of which validate origins. Better Auth `trustedOrigins` is limited to the configured app URL. The only state-changing GET is the download counter, a low-impact metric (P11-20). |
| Broken authentication | **No authentication bypass found.** Better Auth uses database sessions, email verification, password reset with session revocation, a suspended-session creation hook, and exact trusted origins. Password-change revocation and shared database rate limiting were fixed (P11-07, P11-10). MFA remains open (P11-22). |
| Broken authorization | **Several admin-read gaps fixed (P11-03, P11-04, P11-05, P11-06, P11-16, P11-17).** Organization, content, grant, compliance, document, and learning services were reviewed for actor/membership checks. Audit history is now administrator-only and the token-bearing outbox is Super Administrator-only. Residual detail-helper architecture is documented. |
| Insecure direct object references | **No confirmed cross-tenant object read.** Organization queries resolve membership first; public directory queries use the public projection; certificates are owner-scoped; downloads require published status; media now requires `media.read`. |
| Privilege escalation | **No confirmed escalation.** Public accounts are explicitly `accountType = PUBLIC` and `getCurrentUser` requires `accountType = STAFF` plus a valid role. Self-role changes, self-suspension, non-Super-Admin management of Super Administrators, and last-Super-Admin removal are protected. Enum-valued actions now parse before reaching Prisma (P11-18), and the outbox is Super Administrator-only (P11-17). |
| Insecure file uploads | **No confirmed bypass.** MIME allowlist, magic-byte checks, size limits, randomized storage keys, path containment, and non-public storage are present. SVG/HTML/executables are rejected. Media delivery now has a role boundary. |
| Exposed API keys / database credentials | **No secret found in source.** `.env` is ignored; `.env.example` contains names and descriptions only. Runtime configuration is read from environment variables. No secret was printed during the audit. |
| Insecure session management | **One issue fixed (P11-07).** Sessions are database-backed, expire after 12 hours, refresh hourly, are revoked on suspension/reset/status changes, and can be listed and revoked by the account owner. Shared rate-limit storage and MFA remain open. |
| Missing rate limits | **Fixed (P11-08, P11-10, P11-19).** Auth uses shared database buckets; community and account reports use database counts; high-volume create actions now use a shared per-account throttle. Download-count inflation remains an accepted low-impact metric issue (P11-20). |
| Sensitive information disclosure | **Four issues fixed (P11-04, P11-05, P11-16, P11-17).** Audit history is administrator-only; the local outbox is Super Administrator-only. Public directory projection excludes EINs, budgets, counts, internal records, and memberships. |
| Insecure administrative endpoints | **Admin pages, media route, audit history, and outbox hardened (P11-03, P11-04, P11-16, P11-17).** All admin routes are `noindex`; unauthenticated `/admin` redirects to sign-in; admin navigation filters by capability. The authenticated role-level browser walkthrough was not run because seed credentials were unavailable. |
| Inadequate input validation | **Broad Zod coverage at CMS/account boundaries.** Enum-valued staff, account, report, organization, course, and download fields now parse before Prisma (P11-18). All IDs are resolved through scoped service queries rather than trusted as proof of access. |

---

## Authorization verification

| Test | Result | Evidence |
|---|---|---|
| Users cannot access another organization's private data | **Pass (automated)** | Phase 6 organization tests cover six roles, membership resolution, masked EINs, task/resource isolation, and invitation lifecycle. |
| Contributors cannot publish without permission | **Pass (automated)** | `tests/permissions.test.ts` rejects contributor publish and delete attempts while allowing drafts. |
| Editors cannot access Super Administrator functions | **Pass (capability matrix and service checks)** | Editors lack `users.manage`, `taxonomy.manage`, `grants.manage`, `courses.manage`, and `downloads.manage`; user services enforce hierarchy and protect the last active Super Administrator. No browser role walkthrough was performed. |
| Unauthorized users cannot access administrative APIs | **Pass for the only privileged API route** | Unauthenticated `/api/media/...` returned 401 on the built server. A Community Moderator is rejected by `listMedia` in the regression test. All other API routes are public-by-design file or certificate routes with their own scoping. |
| Suspended users cannot continue restricted features | **Pass (automated)** | Phase 6 blocks a suspended account from creating a session; Phase 9 rejects community posting after suspension. `getCurrentAccount` rejects non-ACTIVE accounts, and suspension deletes sessions. |
| Admin page guards | **Implemented, not browser-tested per role** | Guards use `requireAdmin()` plus the specific capability. The audit did not have seed credentials for `npm run smoke:admin`, so this is a code/test result rather than an observed role-by-role browser result. |

---

## Functionality audit

The following table separates automated coverage from manual/browser verification. “Automated” means a test or HTTP request was actually run in this phase; it does not mean every UI state was exercised.

| Area | Result | Verification / limitation |
|---|---|---|
| Navigation and internal links | **Pass** | Production link crawl checked 248 pages; no broken internal links, missing anchors, or metadata problems. |
| Search | **Route pass; behavior not re-tested** | `/search` returned 200. The public search index is static; no query-level browser test was run in this phase. |
| Article/content management | **Automated pass** | `tests/content.test.ts`, `tests/admin-services.test.ts`, and `tests/permissions.test.ts` cover workflow, revisions, publishing, taxonomy, and role boundaries. |
| Document uploads | **Automated pass** | Phase 4 tests cover allowlist, magic bytes, storage, replacement, and rejected types. |
| Document downloads | **Automated pass** | Phase 4 tests cover counted downloads, PDF previews, unpublished denial, and favorites isolation. |
| User registration | **Automated pass with email limitation** | Phase 6 signs up, reads the local verification message, verifies, and signs in. Real inbox delivery was not verified (P11-24). |
| Login | **Automated pass** | Phase 6 covers valid login, suspended-session rejection, and foreign-origin rejection. |
| Password recovery | **Automated pass with email limitation** | Phase 6 creates a reset message and accepts only the real token. Delivery depends on configuration (P11-24). |
| Organization profiles | **Automated pass** | Phase 6 and Phase 9 cover private profiles, public projection, roles, membership, and last-owner protection. |
| Startup roadmaps | **Automated pass** | Phase 5 and Phase 6 cover roadmap calculations and account persistence. |
| Calculators | **Automated pass** | Phase 5 covers formulas, invalid input, dates, and all ten tools. |
| Grant directory | **Automated pass** | Phase 7 covers sourced records, filters, expiration, saves, applications, and permissions. |
| Compliance calendar | **Automated pass** | Phase 8 covers dates, CRUD, filtering, reminders, roles, and audit behavior. |
| Forums/community | **Automated pass** | Phase 9 covers posting, replies, edits, reactions, follows, saves, reporting, moderation, privacy, and suspension. |
| Learning center | **Automated pass** | Phase 10 covers enrollment, progress, quizzes, completion, certificates, and answer-key exclusion. |
| Administrative panel | **Build and guard review pass; authenticated walkthrough not run** | All admin routes compile; administrative read surfaces now have a page-level capability guard or an actor-aware service check, and unauthenticated `/admin` redirects. `npm run smoke:admin` was not run because it requires seed credentials. |
| Mobile responsiveness | **Not re-tested** | Static responsive classes and table overflow wrappers were reviewed. No browser session at 360/768/1024/1440 px was performed in this audit. |

---

## Database audit

- **Migrations:** 9 committed migrations; `npx prisma migrate status` reports the database schema is up to date. The Phase 11 migration adds shared `RateLimit` storage and the `GrantApplication.grantId` index.
- **Migration safety:** Five migrations contain `DROP TABLE` because SQLite table redefinitions require creating a new table, copying rows, dropping the old table, and renaming the new one. The copies were inspected and preserve the existing data. No migration deletes rows as a business operation.
- **Foreign keys:** `PRAGMA foreign_keys` returned `1`; `PRAGMA foreign_key_check` returned no violations on the development database.
- **Duplicate records:** Queries for duplicate `User.email`, `Content.slug`, `DownloadAsset.slug`, `Course.slug`, `GrantOpportunity.slug`, and `GlossaryTerm.slug` returned zero duplicate groups.
- **Data access controls:** Organization, compliance, grant, document, learning, and directory reads resolve ownership/membership or publication state before returning data. Tests cover the highest-risk paths.
- **Indexes:** Foreign-key and query indexes are broadly present. Added `GrantApplication.grantId` and a `RateLimit.lastRequest` index (P11-13). The `AccountReport` and `CommunityReport` rate-limit queries use `reporterId` indexes; a composite `(reporterId, createdAt)` index would be a reasonable future optimization if volume grows.
- **Backup/recovery:** `npm run backup:local` now creates a consistent SQLite snapshot and copies uploads with a manifest. Scheduled off-host backup, retention, encryption, monitoring, and an observed restore drill remain open (P11-11). SQLite and local uploads remain production blockers (P11-12).

---

## Performance review

- The production build succeeded with 102 prerendered routes. Shared first-load JavaScript is approximately 103 kB; the largest route is the tools detail route at approximately 142 kB first load. These are build measurements, not load-test results.
- The 248-page link crawl completed without failures.
- No database query timing, load test, or Lighthouse performance run was performed. No speedup is claimed.
- The missing `GrantApplication.grantId` index was added (P11-13).
- Administrative lists now have explicit row caps and discussion replies are paginated at 50 per page (P11-14). The admin caps are safety bounds, not full pagination; very large libraries should add paged admin navigation.
- Public uploaded images now use Next image optimization; protected admin previews remain unoptimized because those routes require a staff session (P11-15). The optimizer path was not runtime-verified because the fixture data has no public image.
- Public search uses a server-built static index; it is appropriate for the current catalog but has no fuzzy/full-text index or load test.
- Mobile responsiveness was not visually re-verified in this audit.

---

## Accessibility review

Static review found:

- A skip link and a single `main` landmark on the public site (`#main-content`) and a skip link plus `main` target in the admin shell.
- Semantic navigation with `aria-label`, `aria-current` on active public navigation, labeled form controls, field hints, and visible focus outlines (`:focus-visible`).
- `prefers-reduced-motion` handling globally.
- Responsive tables wrapped in overflow containers; admin tables declare minimum widths and scroll.
- No color-only status indicators were introduced in the reviewed pages.
- Key text/background contrast measurements: `ink-600` on white ≈ 5.51:1, `ink-600` on `surface-50` ≈ 5.22:1, `green-700` on white ≈ 6.29:1, and white at 65% opacity over navy-900 ≈ 7.25:1. These pass the 4.5:1 body-text target for those combinations.

This is not an accessibility conformance statement. The audit did not run axe/Lighthouse, a screen reader, or a keyboard-only browser walkthrough (P11-21). No WCAG 2.2 AA certification is claimed.

---

## Verification performed

| Check | Result |
|---|---|
| `npm run typecheck` | Passed |
| `npm run lint` | Passed with zero warnings |
| `npm test` | **114/114 tests passed** across 11 files (6 Phase 11 regressions, including shared rate-limit and capability checks) |
| `npm run build` | Passed; Next.js 15.5.29 production build; 102 prerendered routes |
| `CHECK_BASE_URL=http://localhost:3102 npm run check:links` | **248 pages checked**; one `<h1>`, title, and description per page; no broken internal links, missing anchors, or metadata problems |
| Security headers on built server | Observed on HTML and API responses: nosniff, SAMEORIGIN, strict-origin-when-cross-origin, Permissions-Policy, baseline CSP, production HSTS |
| Unauthenticated `/api/media/...` | `401` |
| Auth rate limiting | Built-server test: 3 × `401`, then 2 × `429`; one database bucket with `count: 3` |
| Local backup command | `npm run backup:local` created a consistent database snapshot and manifest |
| Unauthenticated `/admin` | `307` redirect to `/sign-in?next=/admin` |
| Public route smoke requests | `/`, `/library`, `/library/downloads`, `/directory`, `/community`, `/learning-center`, `/funding`, `/compliance`, `/tools`, `/search` all returned `200` |
| `npx prisma migrate status` | 9 migrations; schema up to date |
| Foreign keys | Enabled; `foreign_key_check` returned no violations |
| Duplicate-record checks | Zero duplicate groups for the checked unique fields |
| Public image optimizer | **Not runtime-verified** — no published content/course with a featured image exists in the fixture data; build passes |
| `npm run smoke:admin` | **Not run** — requires `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`; credentials were not available |
| Browser visual/UI checks | **Not performed** — no screenshots or role walks; no claim is made that the pages “look right” |
| Accessibility automation | **Not run** — no axe/Lighthouse or screen-reader pass |
| Performance/load testing | **Not run** |

No production data was modified. Test fixtures were written only to the dedicated test database. The one local database inspection used read-only queries. No user information was deleted.

---

## Remaining issues: launch blockers and follow-ups

The following must be addressed before this application is described as production-ready:

1. Configure and verify transactional email for verification, reset, and invitations (P11-24).
2. Move to PostgreSQL and shared object storage, with private access and versioned backups (P11-12).
3. Establish scheduled off-host backup, retention, encryption, and a tested restore drill (P11-11).
4. Add production monitoring and alerting (P11-23).
5. Implement and test a nonce-based CSP that does not break Next.js, PDF previews, or approved video embeds (P11-09).
6. Add an automated accessibility and keyboard-navigation test pass (P11-21).
7. Add full paged admin navigation for very large libraries; the current row caps are safety bounds (P11-14 residual).
8. Decide whether to count unique downloads or relabel the counter as “files served,” and decide whether MFA is required for staff (P11-20, P11-22).

## Conclusion

The confirmed high-risk findings in this audit — stored XSS via JSON-LD, missing admin read-capability checks, and broad access to the authenticated media route — were fixed and covered by automated regression tests. The sole-owner suspension gap, password-session revocation, learner-identity exposure, account-report rate limit, audit/outbox visibility, enum validation, missing grant index, unbounded list/reply loading, public image optimization, and shared auth/write throttling were also addressed. The application still has production blockers around email delivery, PostgreSQL/object storage, off-host backup and restore drills, monitoring, a script-restricting CSP, and accessibility verification.

**No security certification is claimed.**
