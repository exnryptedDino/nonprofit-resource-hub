# CHANGELOG.md

All notable changes to Nonprofit Resource Hub are recorded here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); the project uses semantic versioning once releases begin.

## [Unreleased]

### Deployed — Freebuff Sites

- Published preview and production on Freebuff Sites at `https://site-2786b2e694bd48878128c16c4b46f750.freebuff.page` and `https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page`.
- Migrated Prisma to `engineType = "client"` with `@prisma/adapter-d1` on Workers; bundled the query compiler WASM and patched the OpenNext handler to import it statically.
- Provisioned D1 for application data and R2 for media/documents in both environments; seeded 1,014 rows and 50 media objects, then removed the one-time bootstrap route and seed payload.
- Added `scripts/patch-prisma-worker.mjs` and `scripts/trim-sites-manifest.mjs`, required after each OpenNext preparation to keep Prisma working and the upload under the size limit.
- Verified preview and production with the full HTTP smoke suite: auth, foreign-origin rejection, unpublished-content 404, DOCX download, and PDF preview all pass. Canonical, Open Graph, sitemap, and robots URLs use the deployed origins.
- Updated `DEPLOYMENT.md`, `PRODUCTION_CHECKLIST.md`, `LAUNCH_GUIDE.md`, `PHASE12_REPORT.md`, and `TODO.md` for the hosted architecture and remaining operational gaps.

### Added — Phase 12 launch readiness

- **Discovery and metadata:** per-page canonical URLs, Open Graph/Twitter images, a generated branded 1200×630 image, breadcrumb JSON-LD, and noindex metadata on private surfaces. `sitemap.xml` and `robots.txt` cover the new public pages and exclude private areas. Private route groups also emit `X-Robots-Tag: noindex, nofollow`.
- **Contact:** a validated, consent-gated contact form with a honeypot, shared database rate limiting, durable `ContactSubmission` records, optional Resend notification with reply-to, and an administrator queue with handled state and audit entries.
- **Newsletter:** double opt-in subscriptions with hashed, single-use confirmation tokens, unsubscribe links, consent-state administration, and an optional provider delivery path. Campaign sending is intentionally out of scope.
- **Analytics:** consent-gated first-party page, search, download, registration, returning-visitor, and tool events; aggregate admin reporting; cookie preferences; and a retention command. No IP address, user agent, referrer, account ID, or advertising identifier is stored.
- **Privacy controls:** a cookie settings page, footer preference control, consent banner, and updated privacy/terms disclosures for accounts, correspondence, newsletters, analytics, retention, and choices.
- **Operations:** `DEPLOYMENT.md`, `PRODUCTION_CHECKLIST.md`, `LAUNCH_GUIDE.md`, `npm run analytics:prune`, and Phase 12 database migration `20261113100000_phase12_launch`.
- **Performance:** long-lived public image caching, lazy/async raw images, optimized package imports, and ISR for the knowledge-center index and category pages.

### Tests and verification

- Phase 12 adds five tests for contact handling, newsletter double opt-in/unsubscribe, analytics consent and aggregation, and capability enforcement. The suite is 119/119 across 12 files.
- Final local verification: typecheck, lint, production build (109 rendered static pages/routes), and a 249-page public crawl with single `h1`, title, description, and no broken internal links or anchors. Private-route headers, sitemap exclusions, the 1200×630 Open Graph image, mobile/desktop layouts, consent behavior, and search analytics were exercised. Real inbox delivery, PostgreSQL/object storage, monitoring, and a restore drill were not available and remain launch blockers.

### Security

- **Phase 11 audit:** completed a source, authorization, database, build, and public-route audit; the findings and remaining risks are recorded in `SECURITY_AUDIT.md`.
- **Stored XSS fixed:** all public JSON-LD now uses an escaping serializer so CMS values cannot terminate the inline script element.
- **Admin read boundaries fixed:** course, learning, glossary, download/template, media, and grant-authoring surfaces now require their specific capability in both the page and the administrative list service. Media reads use the new `media.read` capability; the authenticated media route no longer serves every staff role.
- **Privacy and session fixes:** learner names/emails at `/admin/learning` are limited to account administrators; community moderators can no longer suspend a sole organization owner; password changes revoke other sessions; account reports are rate-limited.
- **Baseline headers:** added nosniff, frame, referrer, permissions, limited CSP, and production HSTS headers. A script-restricting CSP remains open.
- **Follow-up hardening:** moved auth rate limiting to a shared database store and added per-account write throttles; restricted audit history to Administrator/Super Administrator and the local outbox to Super Administrator; added runtime enum validation; added the `GrantApplication.grantId` index; capped administrative lists and paginated discussion replies; enabled image optimization for public media; added `npm run backup:local`.
- **Regression coverage:** six Phase 11 tests plus expanded community moderation coverage; suite is now 114/114. Typecheck, lint, production build, and the 248-page link crawl pass.

### Audit limitations

- No authenticated browser walkthrough, `npm run smoke:admin`, accessibility automation, or load test was run. Real inbox email delivery and production infrastructure remain unverified. See `SECURITY_AUDIT.md`.

Next: production readiness (PostgreSQL, shared object storage, verified transactional
email, publication cron, monitoring, and backups), editorial development of
additional state profiles, and the remaining Phase 12 launch blockers. See `TODO.md` and
`PROJECT_PLAN.md`.

## [0.11.0] — 2026-11-12

Phase 10: nonprofit learning and training center.

### Added

- **Public learning center:** `/learning-center` with search, category and
  difficulty filters, ten categories, course cards, progress-aware catalog state,
  and an honest completion-certificate explanation.
- **Course delivery:** `/learning-center/[slug]` with featured image support,
  description, difficulty, target audience, learning objectives, and an ordered
  module/lesson outline; `/learning-center/[slug]/lessons/[lessonSlug]` with safe
  Markdown, approved YouTube/Vimeo embeds, reading materials, related published
  articles, downloadable templates, previous/next navigation, and knowledge checks.
- **Learner records:** private enrollment, lesson completion and reopening, next
  unfinished lesson resume points, quiz attempts, course completion, and learning
  history at `/dashboard/learning`. Course progress is separate from the older
  self-reported guide reading marks retained on the same dashboard.
- **Knowledge checks:** one optional quiz per lesson, server-scored single-choice
  questions, configurable passing score, retakes, best-attempt display, and no
  answer key in the learner payload. Course completion requires every lesson marked
  complete and every attached quiz passed.
- **Certificates:** participation-only `CourseCertificate` records with a unique
  `NRH-YYYY-XXXXXXXXXX` number and recipient/course snapshots; private certificate
  view at `/dashboard/learning/certificates/[id]` and an authenticated PDF at
  `/api/learning/certificates/[id]`, generated with the existing `pdf-lib`
  dependency. The certificate states explicitly that it is not licensure,
  accreditation, a legal qualification, or proof of competence.
- **Admin authoring:** course creation/editing, featured-image selection through the
  validated media pipeline, modules, lessons, related published articles/templates,
  downloadable resources, quiz editor, publish/unpublish validation, and aggregate
  completion data at `/admin/learning`.
- **Initial catalog:** ten published courses covering all requested categories,
  20 substantial Markdown lessons, 20 knowledge checks, and links to 40 published
  guides and 35 published templates. The typed catalog lives in
  `prisma/learning/courses.ts`; `npm run learning:import` validates and imports it
  idempotently without deleting learner progress or attempts.
- **Data model:** `CourseCategory`; course target audience, objectives, featured
  image, estimated minutes, and certificate flag; `CourseLesson`, related-content
  joins, `CourseEnrollment`, `CourseLessonProgress`, `CourseQuiz`,
  `CourseQuizQuestion`, `CourseQuizOption`, `CourseQuizAttempt`, and
  `CourseCertificate`; migration `20261112215926_phase10_learning_center`.
- **Tests:** 10 Phase 10 tests (108 total) covering enrollment idempotency,
  enrollment requirements, lesson progress/resume, unpublished-course denial,
  quiz scoring and retakes, completion gating, certificate scoping, real PDF
  generation, answer-key exclusion, and approved video parsing.

### Changed

- Dashboard navigation names `/dashboard/learning` the learning center; admin
  navigation adds learning completion data. Sitemap, search index, homepage
  preview, and public/admin documentation now reflect the published catalog.
- Version advances to `0.11.0` with an eighth committed migration.

### Limitations

- Certificates are private participation records, not public credentials or
  verifiable accreditation. There is no external certificate-verification page or
  email delivery.
- Video support is limited to approved YouTube and Vimeo embeds; no video upload or
  hosting pipeline is implemented.
- Courses currently use one optional knowledge check per lesson and single-choice
  questions. There are no timed exams, proctoring, cohorts, discussions, or
  instructor accounts.
- Aggregate completion data is admin-only; there is no CSV export. SQLite and local
  storage remain development-only.

## [0.10.0] — 2026-11-12

Phase 9: nonprofit directory and moderated community.

### Added

- **Public directory:** `/directory` with search by name/mission/city, state,
  category, service type, and voluntarily shared organization size, plus
  `/directory/[slug]` public profiles. Only published profiles appear.
- **Public-field projection:** `OrganizationPublicProfile` stores the public name,
  logo, mission, website, city/state, category, service types, optional size, public
  contact details, public social links, and optional tax-exempt disclosure. Private
  EINs, budgets, counts, internal records, addresses, and memberships are never
  selected by public directory queries.
- **Organization profile management:** `/dashboard/directory` lets owners and
  administrators save drafts, publish/unpublish, edit public fields, and upload or
  remove a validated raster logo. Public logos are served only for published
  profiles through `/api/directory/[slug]/logo`.
- **Community:** `/community` with discussion forums, questions and answers,
  resource sharing, nonprofit technology, grant writing, leadership, volunteer
  management, and announcements; create, reply, edit own content, react, follow
  discussions/categories, save, report, and view activity at `/dashboard/community`.
- **Moderation:** `COMMUNITY_MODERATOR` staff role and `community.moderate`
  capability; `/admin/community` report queue, review/dismiss notes, content
  removal/restoration, public-account suspension/reactivation with session
  revocation, community guidelines, and moderation history from the audit log.
- **Privacy controls:** opt-in community display name/bio and profile visibility;
  posts show only the chosen display name or “Community member”; legal names, emails,
  and organization memberships are never shown automatically.
- **Anti-abuse:** server-side posting and report rate limits, duplicate checks,
  excessive-link/repeated-character checks, normalized plain text, escaped React
  rendering, and validated `http(s)` resource/social links.
- **Data model and tests:** migration `20261112213512_phase9_directory_community`;
  9 Phase 9 tests (98 total) covering public projection, search, permissions,
  posting/replies/edits, reactions/follows/saves, reports, moderation, suspension,
  privacy, spam limits, and role capabilities. `PHASE9_REPORT.md` records the result.

### Changed

- Public browse navigation, footer, dashboard navigation, admin navigation, sitemap,
  and HTTP smoke coverage include the directory and community.
- Version advances to `0.10.0` with a seventh committed migration.
- `ActionForm` now displays successful server-action messages as well as errors.

### Limitations

- No email or push notifications for followed discussions or moderation decisions.
- Community search uses SQLite `contains`; no fuzzy or full-text index yet.
- Community posts do not accept attachments, and moderation/link monitoring is not
  scheduled.
- SQLite and local filesystem storage remain development-only.

## [0.9.0] — 2026-11-12

Phase 8: state resources and nonprofit compliance center.

### Added

- **Compliance hub:** `/compliance` with links to the federal guide, the 51-page
  state directory, and the organization calendar.
- **Federal guide:** `/compliance/federal`, with eleven source-backed sections for
  IRS tax-exempt status, 501(c)(3), EIN, Forms 1023 and 1023-EZ, Forms 990,
  990-EZ, and 990-N, unrelated business income, federal employment, and federal
  grant compliance. Each section states who it applies to, separates legal
  requirements from recommended practices, and links official sources.
- **State resource center:** `/state-resources` and `/state-resources/[state]` for
  all 50 states and Washington, DC, using typed official-link records. Each profile
  covers incorporation, Secretary of State resources, charitable solicitation,
  state tax, annual filings, employment, guidance, official links, verified fees
  where available, and a last-reviewed date. Non-Pennsylvania profiles are
  explicitly labeled official-link directories and do not state unverified fees or
  deadlines.
- **Pennsylvania first:** a fully reviewed profile covering Articles of
  Incorporation and the verified $125 fee, Department of State filings, BCO-10
  charitable registration and tiered fees, Department of Revenue treatment, the
  separate REV-72 sales-tax exemption application, annual reporting, UC and
  new-hire employer requirements, workers' compensation, and charity resources.
- **Organization compliance calendar:** `/dashboard/compliance` with federal tax,
  state reporting, charitable solicitation, insurance, board meeting, grant
  reporting, policy review, and other deadline types; add, edit, in-app reminder,
  complete/reopen, delete, month navigation, upcoming/past-due view, and
  organization filtering. Legal-requirement entries require an official source URL.
  Staff and above manage entries; all organization members can view. No deadline is
  generated automatically and no email or push notification is sent.
- **Data model:** `ComplianceDeadline`, `ComplianceDeadlineType`, and
  `ComplianceClassification` with migration `20261112203407_phase8_compliance`;
  `organization.compliance.view` and `.manage` capabilities.
- **Tests and documentation:** 11 new Phase 8 tests (89 total) covering the
  51-jurisdiction dataset, source links, Pennsylvania detail, directory-only
  coverage, date calculations, calendar CRUD/filtering, role permissions, reminders,
  validation, and audit behavior. `PHASE8_REPORT.md` records sources and limits.

### Changed

- Public navigation, the header, footer, dashboard navigation, and sitemap include
  the compliance center, federal guide, state directory, and calendar.
- Version advances to `0.9.0` with a sixth committed migration.
- The internal link crawler limit increases from 100 to 250 pages so all 51 state
  profiles are checked.

### Limitations

- Only Pennsylvania is editorially developed. The other 50 jurisdictions are
  official-link directories, not legal summaries.
- Compliance content is code-managed and is not editable through the CMS.
- Reminders are in-app only; no email or push delivery is implemented.
- SQLite and local filesystem storage remain development-only. External links are
  not monitored on a schedule; some government sites block automated checks while
  remaining available in a browser.

## [0.8.0] — 2026-11-12

Phase 7: nonprofit grant and funding center.

### Added

- **Grant directory:** `/funding` and six category sections for federal, state,
  foundation, corporate, local community, and sponsorship funding, plus dedicated
  fundraising resources and grant-writing education sections.
- **Sourced opportunity model:** official source and application URLs, funder,
  category, description, amount range, opening/deadline dates, recurrence,
  geographic scope and states, eligible organization types, eligibility
  requirements, required documents, verification state/date, status, review flag,
  and audit metadata.
- **Search and filters:** keyword, state, geographic coverage, category,
  organization type, funding amount, application status, deadline window, and
  eligibility keyword.
- **Grant detail pages:** complete opportunity information, official links,
  verification and source records, status warnings, and a clear no-guarantee
  notice.
- **Private grant workspace:** save, shortlist, and track applications through
  Researching, Preparing, Submitted, Under Review, Awarded, Declined, and Withdrawn,
  with personal deadlines, notes, requested funding, and awarded funding at
  `/dashboard/grants`.
- **Administration:** add, edit, verify, update deadlines, archive/restore, flag
  incorrect information, and clear flags at `/admin/grants`, with audit entries and
  a new `grants.manage` capability restricted to Administrators and Super
  Administrators.
- **Data-quality controls:** listings cannot be seeded from invented data; an
  official source URL is required; unverified listings are labeled; flagged records
  are withheld from public results; deadlines are evaluated at read time; verified
  records must carry a verification date.
- **Education:** seven static guides covering finding funding, approaching
  foundations, proposals, budgets, letters of inquiry, award management, and
  outcome reporting.
- **Tests and documentation:** 9 new Phase 7 tests (78 total), `PHASE7_REPORT.md`,
  and updated architecture, schema, admin, plan, TODO, and agent documentation.

### Changed

- The header Funding menu and footer now link to the funding center; the sitemap
  includes funding sections, education guides, and public opportunity pages.
- The admin navigation and dashboard navigation include grant management and the
  private grant workspace.
- Version advances to `0.8.0` with a fifth committed migration.

### Limitations

- The directory launches empty by design. Opportunities must be added manually by
  an administrator from official sources; no external API, feed, or scraping is
  implemented.
- SQLite and local filesystem storage remain development-only. Real email delivery
  remains unverified in this environment.

## [0.7.0] — 2026-11-12

Phase 6: public accounts, private organizations, and personalized dashboards.

### Added

- **Public accounts:** self-service registration, email verification, login, logout,
  password reset, password change, 12-hour database sessions, session listing and
  revocation, and a six-role profile selector. Public accounts cannot enter the CMS.
- **Organization profiles:** private name, optional EIN, website, mission, state, city,
  type, tax status, incorporation date, size, budget range, employee count, and
  volunteer count. EIN values are masked for members without edit permission and
  organization data is never public.
- **Memberships and invitations:** owner/admin/staff/board member/volunteer/viewer
  roles, hashed single-use seven-day invitations, email matching, organization
  switching, role management, removal, and last-owner protection.
- **Dashboard:** Overview, My Organization, Startup Roadmap, My Tasks, Saved Articles,
  Saved Documents, My Calculators, Compliance Reminders, Learning Progress, and
  Account Settings. The roadmap stores completed steps, notes, and a calculated
  percentage; shared tasks/resources and organization progress are membership-scoped.
- **Integrations:** save articles and documents, mark learning complete, pin tools,
  create personal tasks and reminders, and open an account-scoped report form.
- **Administrative oversight:** public-account search and suspension, account-report
  review with resolution notes, and a server-only email outbox at `/admin/outbox`.
- **Email:** Resend delivery when `RESEND_API_KEY` and `EMAIL_FROM` are configured;
  otherwise formatted messages are persisted locally and shown to administrators.
- **Security:** server-side membership checks, Zod validation, Better Auth rate limits,
  verified-origin checks, suspended-session rejection, generic tenant-404 behavior,
  and audit entries for privileged mutations.
- **Tests and documentation:** 9 new Phase 6 tests (69 total), browser journey evidence,
  `PHASE6_REPORT.md`, and updated architecture, schema, admin, plan, and environment docs.

### Changed

- Public header, library, document favorites, tools, and guide pages now support both
  staff and public accounts.
- CMS staff creation and seeding explicitly set `accountType = STAFF`;
  existing users were migrated as staff.
- `/register` is now a real public registration page; `/dashboard` is no longer a staff
  CMS screen.

### Limitations

- SQLite and local filesystem uploads remain development-only.
- Real inbox delivery is unverified; the local outbox is the tested path.

## [0.6.0] — 2026-11-12

Phase 5: interactive nonprofit tools.

### Added

- **Ten browser-only tools at `/tools`:** startup roadmap, nonprofit budget, grant
  budget, donation projection, volunteer value, employee cost, sustainability and
  runway, board meeting planner, policy generator, and startup cost estimator.
- **Real calculations and generators:** pure modules in `src/lib/tools/`; customized
  checklists from twelve answers; timed agendas and action lists; editable draft
  policies with organization details, dates, scope, and approval sections.
- **Structure- and state-aware startup costs:** corporation, fiscal sponsorship, and
  unincorporated models, with visible/editable state filing-fee planning defaults
  and a verification warning.
- **Usable output:** every tool explains its formula, validates required inputs,
  resets, prints/saves PDF, and downloads CSV or text where appropriate. Inputs and
  results stay in the browser and are not saved.
- **Coverage and discoverability:** navigation, footer, homepage preview, metadata,
  sitemap entries, mobile layouts, and `PHASE5_REPORT.md` with formulas and limits.
- **Tests:** 26 new tests (60 total) cover independent examples, invalid and unusual
  inputs, dates, whole-number rules, and all ten tools.

## [0.5.0] — 2026-11-12

Phase 4: nonprofit document and template library.

### Added

- **Fifty real templates across ten categories:** Startup Documents (6), Board and
  Governance (7), Finance and Accounting (7), Human Resources (4), Volunteer
  Management (3), Grant Applications (6), Fundraising (2), Operations (6),
  Technology and IT (6), and Legal and Compliance (3).
- **Editable files generated in the repository:** 35 DOCX documents, 11 XLSX
  workbooks, and 4 PDFs. Each file contains usable instructions, fields, tables,
  checklists, formulas, or sample language; none is a placeholder or a dead button.
- **Document metadata and categories:** `DocumentCategory`, category relations,
  version, last-updated date, usage instructions, preview text, and disclaimer on
  `DownloadAsset`. Every legal sample is marked as an example, not a universally
  valid form or an official IRS/government form.
- **Searchable public library:** `/library/downloads` with text search, category
  filters, format filters, category navigation, previews, real download links, and
  responsive cards. `/library/downloads/[slug]` adds an in-page PDF preview,
  DOCX/XLSX outline, file details, instructions, disclaimer, and related documents.
- **Favorites:** `/library/downloads/favorites` and save/remove controls for any
  signed-in active staff account, backed by `DownloadFavorite`. Public registration
  remains closed, so visitors cannot create a favorites list yet.
- **Admin upload and replacement:** the template/download editor now supports direct
  file upload through the validated media pipeline, media-library selection, category
  assignment, usage instructions, preview text, disclaimers, versions, and last-updated
  dates. The admin list shows the category.
- **Importer:** `scripts/import-phase4.ts` / `npm run documents:import` validates the
  catalog, generates and validates every file, upserts categories and published
  records, writes audit entries, and is idempotent.
- **Tests:** 6 new integration tests cover catalog integrity, real DOCX/XLSX/PDF
  signatures, upload/download of generated files, category and format filters,
  favorites isolation, category requirements, and unpublished-record protection.

### Changed

- `/api/downloads/[id]/preview` serves inline PDF previews without incrementing the
  download counter; `/api/downloads/[id]` remains the counted attachment download.
- Sitemap now includes all 50 document detail URLs and the document library page.
- Navigation and footer expose the document library; the knowledge center keeps its
  guide-focused navigation.

## [0.4.0] — 2026-11-12

Phase 3: nonprofit knowledge center.

### Added

- **Fifty published guides** across seven lifecycle categories: Starting a Nonprofit
  (12), Governance and Leadership (8), Finance and Accounting (8), Daily Operations
  (6), Grants and Funding (6), Technology and Security (6), and Growth and
  Fundraising (4). Each is a CMS `GUIDE` record with a unique slug, summary, SEO
  title and description, tags, Markdown body, official references, related links,
  and a 2026-11-12 last-reviewed date.
- **Typed seed content** under `prisma/content/`: a source registry, category and
  guide types, and category-specific guide modules. Content covers the requested
  topics with steps, considerations, common mistakes, and a distinct practical
  example for each guide.
- **Validated importer** (`scripts/import-phase3.ts`, `npm run content:import`) that
  checks exactly 50 guides, exact category counts, unique slugs, required sections,
  minimum depth, SEO lengths, and source counts before writing. It upserts
  categories and tags, creates or refreshes published records, appends the
  educational note and review date, and writes revisions and audit entries. Reruns
  skip unchanged guides.
- **Knowledge-center UX:** `/library` now groups guides by category, shows category
  counts and descriptions, and links to `/library/category/[slug]`. Category pages
  list their guides and provide cross-category navigation. Category badges on guide
  pages link to the category, official references are clickable, and category URLs
  are included in the sitemap.
- **`PHASE3_REPORT.md`:** all 50 titles, category, publication status, reference
  counts, the unique official sources used, and verification results.
- **Tests/tooling:** `npm run content:import`; updated the smoke test's `/library`
  expectation for the new knowledge-center heading.

### Changed

- `listPublishedContent` accepts a category slug and up to 100 records, with stable
  publication ordering.
- Header and browse navigation expose the Knowledge Center.
- Editorial publication and review dates use a UTC date-only formatter so a
  midnight-UTC publication does not display as the previous day in western
  timezones.

### Verified

- `npm run typecheck`, `npm run lint`, `npm test` (28 tests), and `npm run build`
  pass.
- `npm run smoke:admin`: 25/25 checks pass against the production build.
- `npm run check:links`: 80 pages crawled; no broken internal links, missing
  anchors, or metadata problems.
- Database sweep: all 50 guide URLs and all 7 category URLs return HTTP 200.
- Importer rerun reports 50 unchanged, confirming idempotency.

### Known limitations

- Content is educational and sourced, but has not been reviewed by counsel or a
  CPA. Legal, tax, and financial rules vary by state and change over time.
- Some official pages block command-line requests; the URLs were confirmed through
  browser/search results where necessary.
- The eleven Phase 1 static guides remain separate from these CMS guides.

## [0.3.0] — 2026-11-12

Phase 2: content management system and admin panel.

### Added

- **Authentication:** Better Auth email/password with the Prisma adapter, 12-hour
  database sessions refreshed hourly, rate limiting (10 requests/60 seconds),
  trusted-origin validation, real `/sign-in` form, sign-out, and a protected
  `/admin` layout. Public registration remains closed.
- **Roles and permissions:** Super Administrator, Administrator, Content Manager,
  Editor, and Contributor; a single capability matrix in `src/lib/permissions.ts`
  and framework-independent guards in `src/server/authorization.ts`. Contributor
  access is scoped to own content; only Super Administrators manage Super
  Administrators; the last active Super Administrator is protected; self-role
  changes and self-suspension are rejected; suspension revokes sessions.
- **Dashboard:** total articles, published count, drafts, pending reviews, total
  resource downloads, registered staff accounts, recent activity, and recently
  updated content. All values are live database queries.
- **Content management:** full CRUD for articles, guides, tutorials, resource pages,
  state-specific resources, announcements, glossary terms, templates, downloads,
  courses, categories, and tags. Search, status filters, pagination, empty states,
  and soft delete.
- **Article editor:** title, slug, short description, Markdown body with rendered
  preview, featured image, category, tags, author, SEO title and description,
  status, publication date, schedule time, last reviewed date, state code, and
  sources/references.
- **Editorial workflow:** Draft, In review, Approved, Published, Archived, with
  role-appropriate transitions. Publishing requires a 10-character description and
  a 20-character body. Scheduled publication uses Approved plus a future
  `scheduledFor`; a throttled sweep promotes due items on admin and public library
  requests. Bulk publish handles up to 100 selected items and reports skipped ones.
- **Revisions:** every save, restore, bulk publish, and scheduled publish creates a
  version with editor, status, timestamp, and note. History is visible per item;
  restore appends a new revision rather than overwriting history.
- **Media library:** image and document upload with a MIME allowlist, magic-byte
  verification, size limits (10 MB images, 25 MB documents), randomized storage
  keys, and path traversal protection. SVG, HTML, executables, and mismatched files
  are rejected. Staff access is authenticated; public access is limited to featured
  images of published content. Referenced assets cannot be deleted.
- **Downloads:** templates and downloads tied to media documents, a public
  `/library/downloads` page, and an atomic download counter incremented only when a
  published file is served.
- **Audit trail:** durable entries with actor name/email, action, entity type and
  ID, summary, and timestamp for content, taxonomy, media, glossary, download,
  course, and user operations; read-only activity page showing the latest 100.
- **Public library:** dynamic `/library`, `/library/[slug]`, and
  `/library/downloads` backed by published CMS records, with type/category/state
  badges, review dates, Markdown rendering, featured images, related reading,
  sources, JSON-LD, and a disclaimer. Unpublished and deleted items return 404.
  Published content is included in the dynamic sitemap.
- **Database:** Prisma 6.19 schema and two migrations:
  `20261112030949_cms_foundation` and `20261112031358_revision_editor_optional`.
  Idempotent seed creates the initial Super Administrator from environment
  variables; no demonstration content is seeded.
- **Documentation:** `ADMIN_GUIDE.md` with setup, roles, workflow, content, media,
  security, backup, recovery, production, and troubleshooting instructions; updated
  `AGENTS.md`, `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`,
  `TODO.md`, and `.env.example`.
- **Tests and tooling:** Vitest integration suite (28 tests) covering every role,
  workflow, revisions/restore, scheduling, bulk publish, slug uniqueness, taxonomy,
  upload validation and disk storage, downloads, glossary, courses, and user
  hierarchy. `scripts/smoke-admin.mjs` performs 25 HTTP checks against a running
  server. Added `npm run smoke:admin` and database scripts.

### Changed

- `/sign-in` is now a working credential form; the Phase 1 informational status
  page is gone. `/register` continues to state that public registration is closed.
- `/resources` links to the published library; the site footer exposes it.
- The dashboard greeting was corrected to "Welcome back".
- The sitemap is dynamic and includes published CMS content, with a safe fallback
  if the database is unavailable.
- Admin pages and private previews are `noindex, nofollow`.
- Scheduled publication now also runs when the public library is visited, not only
  when an administrator opens the CMS.

### Security

- All CMS reads and mutations authorize in services, not only in the UI.
- Server actions re-resolve the actor; route handlers check authentication.
- Auth endpoints reject foreign origins (verified: an `Origin: https://attacker.example`
  login attempt returns 403).
- Uploads use an allowlist, magic bytes, size limits, random filenames, and
  `X-Content-Type-Options: nosniff`; uploads are never served from the public root.
- Markdown rendering disables raw HTML.
- Passwords are stored only as Better Auth hashes; no plaintext password is logged
  or documented.
- Sensitive files (`.env`, SQLite databases, uploads) are gitignored.

### Verified

- `npm run typecheck`, `npm run lint`, and `npm run build` pass.
- `npm test`: 28 tests across 3 files pass.
- `npm run smoke:admin`: 25/25 checks pass — signed-out redirect, real login, all
  admin routes, public library, signed-in sign-in redirect, foreign-origin
  rejection, and unpublished-content 404.
- Browser: signed in with the seed administrator; dashboard and editor inspected at
  1440 px; created, edited, published, unpublished, and deleted a real article;
  verified it appeared on `/library` and its detail page with rendered Markdown,
  then disappeared after deletion; verified the audit entries and empty state.
- Browser: mobile admin navigation at 390 px opens, lists all 16 destinations, and
  has no horizontal overflow.
- Media upload storage and deletion exercised by the integration test.

### Known limitations

- **SQLite and local filesystem uploads are development-only.** Production must
  migrate to PostgreSQL and shared object storage before deployment.
- No email provider: no verification, password reset, or invitation delivery.
  Public registration stays closed until those exist.
- No public accounts, organizations, or multi-tenancy yet.
- CMS glossary and courses are not rendered publicly; `/glossary` still uses the
  Phase 1 static content. Search does not cover CMS records.
- Scheduled publication is request-driven; a cron should be added in production.
- No analytics, error monitoring, automated accessibility audit, or end-to-end
  browser test suite.
- Legal pages and contact details remain Phase 1 drafts/placeholders.

## [0.2.0] — 2026-11-12

Phase 1: public website foundation.

### Added
- Next.js 15.5 (App Router) + React 19 + TypeScript strict application, with npm scripts for `dev`, `build`, `start`, `lint`, `typecheck`, and `check:links`.
- Tailwind CSS 3.4 design system: navy/white/muted-green palette, Inter typography, card and shadow tokens, focus-visible rings, reduced-motion handling, and prose styles for long-form guidance.
- Reusable components: `Button` (link and button modes), `Card`, `Badge`, `IconTile`, `Container`, `Section`, `SectionHeading`, `Breadcrumbs`, `PageHero`, `InDevelopmentNotice`, `DisclaimerNotice`, `Logo`, `Header`, `Footer`.
- Header with an accessible Resources mega-menu, Funding dropdown, keyboard and Escape handling, and a mobile disclosure menu; footer with navigation, contact, legal links, and newsletter status.
- Homepage with hero + working search, twelve category cards, featured guides, formation sequence, funding center, library preview, planned tools, and learning center preview.
- Eighteen page types: `/`, `/about`, `/resources`, eleven `/resources/[slug]` guides, `/glossary`, `/contact`, `/privacy`, `/terms`, plus `/learning-center`, `/search`, `/sign-in`, and `/register`.
- Resource content model (`src/content/categories.ts`) with eleven guides, sections, checklists, related links, and review dates; a 25-term glossary; and twelve planned templates plus three learning paths, all labeled "In development".
- Client-side search over a server-built index of guides, glossary terms, templates, and pages, with query prefill, result counts, common searches, and an empty state.
- SEO: per-page metadata and canonicals, metadataBase, Open Graph and Twitter fields, `sitemap.xml`, `robots.txt`, Organization/WebSite and BreadcrumbList JSON-LD, and `noindex` on account-status pages.
- Accessibility: skip link, landmarks, single `h1` per page, labeled controls, visible focus styles, keyboard-operable menus, and semantic tables/lists.
- `scripts/check-links.mjs`: crawls internal routes against a running server, verifies status codes, titles, meta descriptions, exactly one `h1`, anchor targets, and a real 404.
- Global error boundary (`src/app/error.tsx`) with retry, and a 404 page with navigation back to real content.

### Changed
- Adopted Tailwind CSS 3.4 instead of 4: Tailwind 4's PostCSS pipeline failed on this machine's Node 20.17 with `ERR_REQUIRE_ESM` (`magic-string`), and pinning the project to an experimental Node flag was not acceptable.
- Re-scoped `PROJECT_PLAN.md` so Phase 1 is the public foundation and database/authentication move to Phase 2.

### Verified
- `npm run typecheck`, `npm run lint`, and `npm run build` pass; the production build serves 22 crawler-visible pages.
- `npm run check:links` passes: 22 pages, no broken internal links, no missing anchors, all pages have one `h1`, title, and description; `/this-page-should-not-exist` returns 404.
- Browser checks at 1440, 980, and 390 CSS px: no horizontal overflow, desktop/mobile navigation, mega-menu, mobile menu, search submission to `/search?q=grant` (6 results), a guide page, and the 404 page.

### Known limitations
- No database, authentication, organization records, or dashboards. Sign-in and Register are informational status pages, not forms.
- No email delivery, so no contact form and no newsletter subscription; both are clearly marked and link to email contact.
- Templates, tools, learning modules, and funding listings are not available and are labeled accordingly.
- Privacy Policy and Terms of Service are drafts pending legal review; the operating entity and governing jurisdiction are not finalized.
- The contact address (`hello@nonprofitresourcehub.org`) is the intended brand address but the domain and mailbox are not confirmed.
- No Open Graph image, no social profiles, no analytics, and no automated unit or end-to-end test framework yet.

## [0.1.0] — 2026-11-12

### Added
- `AGENTS.md`: permanent engineering, design, security, and content-integrity instructions for future sessions.
- `PROJECT_PLAN.md`: eight-phase roadmap (0–8) with scope, dependencies, and exit criteria per phase.
- `ARCHITECTURE.md`: verified current-state inventory plus the proposed stack, layering, auth/authorization model, multi-tenancy approach, SEO and accessibility strategy, configuration, testing, and deployment plan.
- `DATABASE_SCHEMA.md`: proposed PostgreSQL/Prisma model covering identity, tenancy, resource library, compliance, people and volunteers, funding and grants, operations, audit, and public inbound records, with per-phase mapping and migration/data-safety rules.
- `TODO.md`: outstanding work, open decisions, and risks.
- `.env.example`: required configuration variable names with descriptions and no values.
- `.gitignore`: exclusions for environment files, dependencies, and build/test artifacts.

### Findings (inspection of 2026-11-12)
- The workspace contained documentation only (`.freebuff/` tooling metadata); there was no application, framework, database, or authentication.
- Not a git repository at the time of inspection.
- Environment: Windows, Node 20.17.0, npm 10.8.2, git 2.56.0. No Docker, no local PostgreSQL, no Python.
- No managed database or auth service had been provisioned.

### Notes
- No features were implemented and no application code was generated, per instruction to inspect and document only.
