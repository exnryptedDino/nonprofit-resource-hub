# TODO.md

**Last updated:** 2026-11-13 · Phases 0–12 complete · deployed to Freebuff Sites with D1/R2 · operational launch gaps remain

## Hosted deployment

- [x] Publish preview and production on Freebuff Sites.
- [x] Migrate Prisma to the D1 adapter and bundle the query compiler WASM for Workers.
- [x] Provision D1 and R2 in both environments.
- [x] Seed 1,014 rows and 50 media objects in each environment.
- [x] Pass `npm run smoke:admin` against preview and production.
- [x] Correct canonical, Open Graph, sitemap, and robots URLs to each deployed origin.
- [x] Remove the one-time bootstrap route and seed payload after seeding.
- [x] Confirm the final post-removal deployment on preview and production; the bootstrap route returns 404.
- [ ] Configure verified transactional email and test delivery to real inboxes.
- [ ] Configure D1/R2 backups, retention, and an observed restore drill.
- [ ] Add uptime, error, and usage alerting.
- [ ] Schedule publication promotion and analytics retention.
- [ ] Complete legal/editorial review before unrestricted public launch.

## Completed in Phase 11

- [x] Audit authentication, authorization, routes, server actions, uploads/downloads, public projections, database relationships, migrations, and build output.
- [x] Fix stored XSS in all eight JSON-LD sites with an escaping serializer and regression coverage.
- [x] Add baseline security headers, including a limited CSP and production-only HSTS.
- [x] Add missing capability checks to admin pages and administrative read services; add `media.read` and protect `/api/media/[id]`.
- [x] Limit learner identity on `/admin/learning` to `users.manage`.
- [x] Prevent community moderators from suspending a sole organization owner.
- [x] Revoke other sessions on password change and rate-limit account reports.
- [x] Move auth rate limiting to shared database storage; add per-account write throttles for tasks, reminders, organization creation, invitations, organization tasks, and shared resources.
- [x] Restrict the audit log to Administrator/Super Administrator and the token-bearing local outbox to Super Administrator.
- [x] Add runtime enum validation for staff roles/statuses, public-account status, report review status, organization member roles, and course/download filters.
- [x] Add the `GrantApplication.grantId` index; cap administrative lists and paginate discussion replies.
- [x] Enable Next image optimization for public course, library, and directory images.
- [x] Add `npm run backup:local` for consistent local SQLite and upload snapshots.
- [x] Record findings, open risks, database checks, and verification in `SECURITY_AUDIT.md`.

## Completed in Phase 12

- [x] Add canonical URLs, Open Graph/Twitter images, generated social image, breadcrumb JSON-LD, sitemap/robots updates, and private-route noindex headers.
- [x] Add a validated and rate-limited contact form with durable inquiries, optional Resend notification, and an administrator queue.
- [x] Add a double opt-in newsletter with hashed confirmation/unsubscribe tokens and administrator consent-state visibility.
- [x] Add consent-gated first-party analytics for page views, searches, downloads, registrations, returning visitors, and tool views, with aggregate admin reporting and `analytics:prune`.
- [x] Add cookie preferences, a consent banner, and updated privacy/terms disclosures.
- [x] Add Phase 12 migration `20261113100000_phase12_launch`, five tests (119 total), and launch operations documentation.
- [x] Add public image caching, lazy/async raw images, optimized package imports, and knowledge-center ISR.
- [x] Run a read-only browser/mobile launch review at 390 and 1440 px: public navigation, contact/newsletter/cookie pages, consent gating, search-term analytics, and admin analytics/noindex.

## Remaining launch work

- [ ] Verify real inbox delivery for contact, newsletter, verification, reset, invitation, and account notices; provider credentials and a verified domain are required.
- [ ] Run the full authenticated staff smoke test (`npm run smoke:admin`) with seed credentials.
- [ ] Complete production PostgreSQL/object-storage migration, monitoring, off-host backups, and a restore drill.

## Remaining security/quality work

- [ ] Configure and verify transactional email before production; the local outbox is not a public recovery path.
- [ ] Move to PostgreSQL and shared object storage, with scheduled encrypted off-host backups and an observed restore drill.
- [ ] Add production monitoring/alerting and a tested nonce-based CSP.
- [ ] Add automated accessibility checks and keyboard/screen-reader verification.
- [ ] Add full paged navigation for very large administrative lists (current caps are safety bounds).
- [ ] Decide whether to count unique downloads or relabel the public counter, and whether staff MFA is required.

## Completed in Phase 10

- [x] Add the public learning center with ten categories, search, difficulty filters, progress-aware cards, and an honest certificate explanation.
- [x] Add course detail pages with objectives, modules, lessons, enrollment, resume, and completion state.
- [x] Add lesson pages with Markdown, approved YouTube/Vimeo embeds, reading materials, related published articles and templates, and previous/next navigation.
- [x] Add private enrollment, lesson completion/reopening, resume points, quiz attempts, completion gating, and `/dashboard/learning` history.
- [x] Add one optional knowledge check per lesson with server-side scoring, retakes, passing scores, and no answer key in learner responses.
- [x] Add participation-only certificates with unique numbers, recipient/course snapshots, private view, and authenticated PDF generation.
- [x] Add admin course, module, lesson, quiz, publication, featured-image, related-resource, and completion-data workflows under `courses.manage`.
- [x] Import 10 published courses, 20 lessons, 20 quizzes, 40 article links, and 35 template links without fake learners; preserve learning records on re-import.
- [x] Add 10 Phase 10 tests (108 total), migration `20261112215926_phase10_learning_center`, sitemap/search/home/navigation coverage, documentation, and version `0.11.0`.

## Completed in Phase 9

- [x] Add the public nonprofit directory with name/mission/city, state, category, service-type, and voluntary-size search.
- [x] Add organization-managed public profiles with draft/publish/unpublish and an explicit public-field projection that excludes EINs, budgets, counts, internal records, and memberships.
- [x] Add validated public logo upload/replacement/removal and a published-profile-only logo route.
- [x] Add the eight community categories, create/reply/edit-own, reactions, discussion/category follows, saves, reporting, and `/dashboard/community`.
- [x] Add opt-in community display name/bio and privacy-safe post author display; never expose legal names, emails, or organization membership automatically.
- [x] Add `COMMUNITY_MODERATOR` and `community.moderate`; build report review, content removal/restoration, public-account suspension/reactivation, guidelines, and audit-backed moderation history.
- [x] Add server-side rate limits, duplicate/spam checks, normalized plain text, escaped rendering, and validated public URLs.
- [x] Add 9 Phase 9 tests (98 total), migration `20261112213512_phase9_directory_community`, smoke coverage, documentation, and version `0.10.0`.
- [x] Keep the platform free of fake users, fake posts, and sample directory organizations.

## Completed in Phase 8

- [x] Add the public compliance hub and eleven-section federal guide with jurisdiction, audience, requirements, recommended practices, official sources, and review dates.
- [x] Add dedicated state resource pages for all 50 states and Washington, DC, with coverage labels, official links, verified fees where available, and last-reviewed dates.
- [x] Build Pennsylvania as the first fully reviewed state profile: incorporation, Department of State, BCO-10 charity registration and fees, Department of Revenue, REV-72 sales-tax exemption, annual reporting, employer requirements, and charity resources.
- [x] Label every other jurisdiction as an official-link directory; do not summarize unverified thresholds, fees, or deadlines.
- [x] Add the organization-scoped compliance calendar with eight deadline types, add/edit, in-app reminders, complete/reopen, delete, month navigation, upcoming view, and organization filtering.
- [x] Require an official source URL for legal-requirement calendar entries; keep recommended practices and organizational dates distinct.
- [x] Enforce `organization.compliance.view` for all members and `.manage` for staff and above; audit every mutation.
- [x] Ensure the calendar starts empty and never generates or copies obligations.
- [x] Add 11 Phase 8 tests (89 total) for the 51-state dataset, navigation keys, content/source coverage, date math, calendar CRUD, filtering, reminders, permissions, validation, and audits.
- [x] Update sitemap, navigation, documentation, and version to `0.9.0`; add `PHASE8_REPORT.md`.

## Completed in Phase 7

- [x] Add the searchable grant directory and six funding sections, plus fundraising resources and grant-writing education.
- [x] Model sourced opportunities with official application/source URLs, eligibility, geography, amounts, dates, recurrence, required documents, verification, status, and review flags.
- [x] Add filters for state, coverage, category, organization type, amount, application status, deadline, and eligibility.
- [x] Add grant detail pages with official links, verification state/date, expiration enforcement, and no funding guarantee.
- [x] Add account-private saves, shortlists, seven application statuses, personal deadlines, notes, requested funding, awarded funding, and `/dashboard/grants`.
- [x] Add admin add/edit/verify/archive/restore/flag controls with `grants.manage` and audit entries.
- [x] Derive expiration at read time so expired records cannot display as open; withhold flagged listings.
- [x] Keep the directory empty until real official opportunities are added; no seeded or fabricated grants.
- [x] Add 9 Phase 7 tests (78 total) and `PHASE7_REPORT.md`.

## Completed in Phase 6

- [x] Add account types and six public profile roles without granting CMS access.
- [x] Enable public registration, email verification, login, logout, password reset, password change, and session revocation.
- [x] Add private organization profiles with EIN masking and no public organization routes.
- [x] Add organization memberships, invitations with hashed single-use tokens, role changes, removal, and last-owner protection.
- [x] Add the ten-section personalized dashboard: overview, organization, roadmap, tasks, saved articles, saved documents, calculators, reminders, learning progress, and settings.
- [x] Add organization switching, shared tasks, shared links/documents, and organization progress.
- [x] Add administrator public-account search, suspension, account-report review, and the local email outbox.
- [x] Audit organization, membership, task, resource, report, and account-status mutations.
- [x] Add Phase 6 tests for auth, recovery, suspension, all six membership roles, organization isolation, invitation lifecycle, personal records, and admin review (69 tests total).
- [x] Record the browser user journey and known limitations in `PHASE6_REPORT.md`.

## Completed in Phase 5

- [x] Add a `/tools` index and ten browser-only calculators, planners, and generators.
- [x] Add pure calculation modules under `src/lib/tools/` with shared numeric validation.
- [x] Build the customized startup roadmap, timed board meeting planner, and editable policy generator.
- [x] Build budget, grant budget, donation, volunteer value, employee cost, sustainability, and startup cost calculators.
- [x] Add structure-aware and state-aware startup cost defaults with visible verification labels.
- [x] Add formula explanations, reset, print/save-PDF, CSV/text exports, responsive layouts, navigation, sitemap, and homepage links.
- [x] Add 26 Phase 5 tests covering independent examples, invalid inputs, unusual values, and generator rules.
- [x] Document formulas, limitations, and browser verification in `PHASE5_REPORT.md`.

## Completed in Phase 4

- [x] Add ten `DocumentCategory` records and document metadata to the schema with a committed migration.
- [x] Create exactly 50 real templates: 35 DOCX, 11 XLSX, and 4 PDF files across all ten categories.
- [x] Add preview text, version, last-updated date, usage instructions, disclaimers, and category to every document.
- [x] Build the searchable and filterable `/library/downloads` page with category navigation and real download links.
- [x] Add `/library/downloads/[slug]` details, PDF inline preview, DOCX/XLSX outlines, source metadata, and related documents.
- [x] Add authenticated staff favorites and `/library/downloads/favorites` with database persistence.
- [x] Add direct upload and replacement in the admin template/download editor, with validated media handling and category assignment.
- [x] Add a validated, idempotent `npm run documents:import` generator/importer and audit entries.
- [x] Mark every legal sample as an example, not a universally valid form or official government form.
- [x] Add six Phase 4 integration tests for generation, uploads, downloads, filters, favorites, permissions, and validation.

## Completed in Phase 3

- [x] Author and publish exactly 50 nonprofit lifecycle guides across seven categories.
- [x] Add typed, sourced content under `prisma/content/` with SEO slugs, titles, descriptions, tags, examples, and official references.
- [x] Add a validated, idempotent `npm run content:import` importer with revisions and audit entries.
- [x] Group `/library` by category and add `/library/category/[slug]` category pages.
- [x] Add clickable official references, linked category badges, and category sitemap URLs.
- [x] Record publication status, sources, and verification in `PHASE3_REPORT.md`.

## Completed in Phase 2

- [x] Add Prisma, the SQLite development schema, and two committed migrations.
- [x] Seed one Super Administrator from environment variables; no demo content.
- [x] Add Better Auth email/password, sessions, rate limiting, origin checks, and `/sign-in`.
- [x] Protect `/admin` and every child route; keep public registration closed.
- [x] Define five roles and a server-enforced capability matrix.
- [x] Build the dashboard with live counts, recent activity, and recently updated content.
- [x] Full CRUD for six editorial content types, glossary, templates, downloads, courses, categories, and tags.
- [x] Article editor with slug, summary, Markdown body, preview, featured image, category, tags, SEO fields, dates, state code, and sources.
- [x] Draft / In review / Approved / Published / Archived workflow with role restrictions.
- [x] Schedule publication, bulk publish, search, filters, and pagination.
- [x] Revision history, modifier tracking, and restore.
- [x] Media library with MIME + magic-byte + size validation and protected/public routes.
- [x] Download page with atomic download counting.
- [x] Durable audit log and activity page.
- [x] Public `/library`, `/library/[slug]`, `/library/downloads`, and dynamic sitemap integration.
- [x] 28 Vitest integration tests and a 25-check HTTP smoke test.
- [x] Update `ADMIN_GUIDE.md`, `AGENTS.md`, `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `CHANGELOG.md`, and `.env.example`.
- [x] Remove the temporary end-to-end test article; the CMS contains only the seeded administrator.

## Learning center follow-ups

- [ ] Add a public certificate-verification flow if certificates should be checkable outside the learner's account; do not expose a learner's private records.
- [ ] Add transactional email delivery for certificate issuance and course completion if notification is wanted.
- [ ] Decide whether cohorts, instructor accounts, discussions, timed exams, proctoring, or multiple quiz types are in scope; none are implemented.
- [ ] Add CSV export for aggregate completion data if staff reporting requires it, with the same privacy boundary.
- [ ] Assign an editorial owner and review cadence for the ten seeded courses; re-verify legal, tax, and compliance-sensitive language at each review.
- [ ] Consider an approved video-hosting pipeline if self-hosted video becomes a requirement; only YouTube/Vimeo embeds are accepted now.

## Next: production readiness (before launch)

- [ ] Provision PostgreSQL and change the Prisma provider; create a new baseline migration.
- [ ] Run the full test suite against PostgreSQL; add `mode: "insensitive"` to search filters.
- [ ] Move uploads to shared object storage; keep validation and authorization; add signed URLs.
- [ ] Add and verify a transactional-email domain; set `RESEND_API_KEY` and `EMAIL_FROM` and test real inbox delivery.
- [ ] Replace the local `EmailMessage` outbox with real delivery in every environment before launch.
- [ ] Add staff invitation emails if administrator-provisioned staff onboarding should become self-service.
- [ ] Add a cron/worker for scheduled publication instead of relying on request-driven sweeps.
- [ ] Add error monitoring, uptime checks, and structured server logging.
- [ ] Set up database and object-storage backups; complete a restore drill.
- [ ] Add real grant opportunities from official sources and assign an editorial owner for periodic verification. The directory is intentionally empty until then.
- [ ] Add transactional notifications for followed discussions and moderation outcomes; current Phase 9 notifications are in-app only.
- [ ] Add a rate-limit store suitable for multi-instance production; Phase 9 limits are database counts and work with the current single SQLite deployment.
- [ ] Add a moderator escalation/appeal policy and retention policy for moderation history before launch.
- [ ] Assign an editorial owner and review cadence for federal and Pennsylvania compliance content; re-check official links and fees at each review.
- [ ] Add scheduled external-link monitoring for official compliance sources; government sites that block bots need browser-based verification.
- [ ] Develop additional state profiles only after full official-source review; keep all unreviewed states labeled directory-only.
- [ ] Define audit-log retention/export.
- [ ] Run an accessibility audit (axe plus screen-reader pass) on public and admin pages.
- [ ] Resolve legal-page review, contact domain, and social/Open Graph assets.
- [ ] Re-run `npm run check:links` and the smoke test against the production build and HTTPS origin.

## Content and public delivery

- [ ] Migrate the eleven Phase 1 static guides into CMS records through a reviewed import; keep URLs stable.
- [ ] Connect `/glossary` to CMS glossary terms and add a public glossary index/detail route.
- [ ] Extend search to include published CMS records and the static compliance/state resource center.
- [ ] Add citations and review dates to remaining compliance-sensitive Phase 1 guidance that still lacks them.
- [ ] Recruit an editorial reviewer with nonprofit legal or accounting experience.

## Phase 6 follow-ups

- [ ] Production PostgreSQL migration and full-suite rerun.
- [ ] Shared object storage for organization files when uploaded organization documents are added.
- [ ] Add an end-to-end browser test runner if the manual journey needs to become CI.
- [ ] Add organization deletion/transfer flow; neither is enabled in this phase.
- [ ] Add account email-change flow with verification; not enabled in this phase.

## Deferred compliance work

- [ ] A curated requirement library with reviewed jurisdiction/category/frequency rules remains deferred. Do not generate per-organization obligations from it without a product decision and a source-verification workflow; the Phase 8 calendar is intentionally manual.
- [ ] Transactional email or push delivery for reminders. Phase 8 reminders are in-app only.
- [ ] People records, volunteer hours, approvals, CSV export.
- [ ] Organization document storage with signed URLs.
- [ ] Contact form, newsletter double opt-in, analytics, and monitoring.
- [ ] End-to-end browser suite covering auth and CMS workflows.
- [ ] Evaluate an approved external grant source or API. This is not implemented; it requires a terms review, a stable data contract, source attribution, and a re-verification process before any feed is enabled.

## Launch blockers

- [ ] Production database, storage, and email are not configured.
- [ ] Legal review of Privacy Policy and Terms; finalize operating entity and governing law.
- [ ] Confirm the contact domain and mailbox (`hello@nonprofitresourcehub.org` is unverified).
- [ ] Replace "social channels launching soon" with real profiles or remove it.
- [ ] Add a real Open Graph image and verify social previews.
- [ ] Decide hosting and set `NEXT_PUBLIC_APP_URL` to the live HTTPS origin.
- [ ] Add monitoring, backups, and a documented restore procedure.

## Open decisions

| # | Decision | Options | Recommendation |
|---|---|---|---|
| 1 | Production database | Neon, Tiger Cloud, Crunchy Bridge, Aiven | Neon (serverless Postgres, branching, free tier) |
| 2 | Hosting | Vercel, Cloudflare via OpenNext, other Node host | Vercel for Next.js parity |
| 3 | Email provider | Resend, Postmark, SES | Resend adapter is implemented; choose the production provider and verify a sending domain |
| 4 | Object storage | S3, Cloudflare R2, Vercel Blob | Decide before production deployment |
| 5 | Public account boundary | Reuse staff `User` table or separate public identity | Resolved: shared identity with `accountType` plus separate public profile role |
| 6 | State coverage | All 50 states at launch, or federal + staged states | Federal at launch; add states only when verified |
| 7 | CMS search | Keep Phase 1 static index or index CMS records | Index published CMS records when migrating content |
| 8 | Audit retention | Indefinite, 2 years, or regulatory schedule | Define before launch; export before pruning |

## Risks

1. **Content accuracy.** Incorrect compliance guidance could cause real harm. Mitigation: citations, review dates, unverified values marked, legal review gate, explicit disclaimer.
2. **SQLite/local uploads in production.** Data loss or broken media across instances. Mitigation: treat PostgreSQL and object storage as launch blockers.
3. **Email delivery is not verified.** Verification, reset, and invitation messages work in tests and the local outbox, but real inbox delivery requires Resend credentials and a verified domain. Mitigation: configure and test before launch.
4. **Request-driven scheduling.** A completely idle site delays publication. Mitigation: add a cron worker.
5. **Upload abuse.** Even with validation, documents can contain malware. Mitigation: size limits, type allowlist, antivirus scanning in production, attachment download headers.
6. **Audit growth.** Logs are unbounded. Mitigation: retention policy and archival.
7. **Placeholder brand details.** Contact domain, legal entity, and social profiles must be resolved before launch.
8. **Scope.** Phases 8–11 remain a large program; each phase must meet its exit criteria before the next begins.
9. **Grant data freshness.** A manually curated listing can become stale between reviews. Mitigation: official source required, visible verification date, unverified labels, review flags that remove listings from public results, and read-time expiration. No external feed is implemented.
