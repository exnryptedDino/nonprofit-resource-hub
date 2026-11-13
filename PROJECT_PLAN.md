# PROJECT_PLAN.md — Development Phases

**Project:** Nonprofit Resource Hub
**Status:** Phase 0 complete (inspection and documentation). Phase 1 complete (public website foundation). Phase 2 complete (content management system and admin panel). Phase 3 complete (nonprofit knowledge center). Phase 4 complete (document and template library). Phase 5 complete (interactive nonprofit tools). Phase 6 complete locally (public accounts, organizations, memberships, and personalized dashboards). Phase 7 complete locally (nonprofit grant and funding center). Phase 8 complete locally (federal and state compliance resource center and organization compliance calendar). Phase 9 complete locally (nonprofit directory and moderated community). Phase 10 complete locally (nonprofit learning and training center); PostgreSQL, managed object storage, verified inbox delivery, and a live official grant feed remain production blockers. The requested document-library, tools, funding, compliance, directory/community, and learning-center phases were inserted after Phase 3, so the later planned phases are renumbered below.

## Guiding principles

- **Sequential, shippable phases.** Each phase leaves the application working. No phase leaves `main` broken.
- **Vertical slices.** A phase delivers schema, service, authorization, UI, and tests for its feature, not a horizontal layer of stubs.
- **Public value first.** The resource library and published guidance are the SEO and trust foundation.
- **No invented content or functionality.** A feature that cannot be implemented honestly is deferred and labeled, not faked.
- **Schema changes only through Prisma migrations.** No phase rewrites a previous phase's migration.
- **Local development must be runnable here.** SQLite and local filesystem uploads are accepted for development only and are explicit production blockers.

## Phase map

| Phase | Name | Depends on | Status |
|---|---|---|---|
| 0 | Discovery and documentation | — | COMPLETE |
| 1 | Public website foundation | 0 | COMPLETE |
| 2 | Content management system and admin panel | 1 | COMPLETE |
| 3 | Nonprofit knowledge center | 2 | COMPLETE |
| 4 | Document and template library | 3 | COMPLETE |
| 5 | Interactive nonprofit tools | 4 | COMPLETE |
| 6 | Public accounts, organizations, and memberships | 5 | COMPLETE (local; production blockers noted) |
| 7 | Funding and grants | 6 | COMPLETE (local; manual curation, production blockers noted) |
| 8 | State resources and compliance center | 7 | COMPLETE (local; directory-only coverage outside Pennsylvania) |
| 9 | Nonprofit directory and moderated community | 8 | COMPLETE (local; production blockers noted) |
| 10 | Nonprofit learning and training center | 6, 9 | COMPLETE (local; participation certificates only) |
| 11 | Documents and organization files | 7 | Not started |
| 12 | Cross-entity search, notifications, hardening | 5–11 | Not started |

---

## Phase 0 — Discovery and documentation (COMPLETE)

**Delivered:** repository inspection; `AGENTS.md`, `PROJECT_PLAN.md`,
`ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `CHANGELOG.md`, `TODO.md`;
`.env.example`; `.gitignore`.

**Findings:** empty workspace; Node 20.17.0 and npm 10.8.2; no Docker, local
PostgreSQL, or Python; no git repository at inspection time.

---

## Phase 1 — Public website foundation (COMPLETE)

**Goal:** a professional, responsive, indexable public site that explains the
platform and publishes real introductory guidance — with no simulated features.

**Delivered**
1. Next.js 15.5 App Router, React 19, TypeScript strict, Tailwind CSS 3.4, ESLint.
2. Design system: navy/white/muted-green tokens, Inter typography, cards, badges,
   buttons, notices, section headings, page heroes, breadcrumbs, focus states.
3. Responsive header, Resources mega-menu, Funding menu, Learning Center, About,
   Sign in, Register, mobile disclosure menu, and footer.
4. Homepage: hero with search, twelve category cards, featured guides, formation
   steps, funding center, library preview, planned tools, learning preview.
5. Eighteen page types: homepage, About, eleven resource guides, Resource Library,
   Glossary, Contact, Privacy, Terms, Learning Center, Search, Sign in, Register.
6. Static guides, a 25-term glossary, planned templates, and learning paths, with
   unpublished items clearly labeled.
7. Search across guides, glossary, templates, and pages; `/search?q=` with empty
   and no-result states.
8. SEO and accessibility foundations: metadata, canonicals, sitemap, robots,
   structured data, skip link, landmarks, one `h1` per page, labeled controls.
9. Error handling: custom 404 and error boundary.
10. Verification: typecheck, lint, production build, a 22-page link/metadata
    crawler, and browser checks at desktop, tablet, and mobile widths.

**Explicitly not included:** database, authentication, real accounts, email
delivery, contact form, newsletter signup, downloadable templates, interactive
calculators, funding listings, dashboards, analytics, payments.

**Exit criteria (met):** build, lint, and typecheck pass; every internal link and
anchor resolves; every page has one `h1`, a title, and a description; layouts hold
at 390/980/1440 without horizontal overflow; nothing claims a capability that does
not exist.

---

## Phase 2 — Content management system and admin panel (COMPLETE)

**Goal:** replace hand-authored public content with a secured, role-based CMS that
staff can use without a deploy.

**Delivered**
1. **Authentication:** Better Auth email/password, Prisma adapter, 12-hour database
   sessions, rate limiting, origin validation, real `/sign-in`, sign-out, and a
   protected `/admin` layout. Public registration intentionally closed.
2. **Roles:** Super Administrator, Administrator, Content Manager, Editor,
   Contributor. A single capability matrix in `src/lib/permissions.ts`; every
   service enforces it server-side. Contributor access is limited to own content;
   only Super Administrators manage Super Administrators; last active Super
   Administrator protected.
3. **Dashboard:** total articles, published, drafts, pending reviews, total resource
   downloads, staff accounts, recent activity, and recently updated content.
4. **Content management:** CRUD for articles, guides, tutorials, resource pages,
   state-specific resources, announcements, glossary terms, templates, downloads,
   courses, categories, and tags. Search and status filters, pagination, edit
   previews, and soft delete.
5. **Article editor:** title, slug, short description, Markdown body with preview,
   featured image, category, tags, author, SEO title/description, status,
   publication date, schedule, last reviewed date, state code, and sources.
6. **Workflow:** Draft → In review → Approved → Published → Archived, with
   role-appropriate transitions, publish validation, scheduling, and bulk publish.
7. **Revisions:** every save creates a version; history lists editor, timestamp,
   status, and note; restore appends a new revision instead of rewriting history.
8. **Media library:** image/document upload with MIME + magic-byte + size
   validation, randomized storage keys, protected staff access, public access only
   for featured images of published content, and reference-safe deletion.
9. **Downloads:** templates and downloads tied to media documents, public download
   page, and atomic download counting through the serving route.
10. **Audit trail:** durable administrative log with actor, action, entity, and
    summary; read-only activity page.
11. **Public integration:** dynamic `/library`, `/library/[slug]`,
    `/library/downloads`; published-only queries; 404 for unpublished content;
    CMS URLs in the sitemap; admin and preview pages noindex.
12. **Verification:** typecheck, lint, production build, 28 Vitest integration
    tests across every role and major operation, 25/25 HTTP smoke checks, browser
    sign-in, create/edit/publish/delete, public rendering, audit entries, and
    mobile admin navigation.

**Database:** SQLite/Prisma for local development; four committed migrations; one
idempotent seed account; no demonstration content. PostgreSQL is required before
production.

**Explicitly not included:** public accounts, organizations, memberships, email
delivery, password reset, public glossary/course delivery, media object storage,
Postgres deployment, scheduled-job infrastructure, analytics, monitoring.

**Exit criteria (met):** unauthorized visitors cannot reach `/admin`; each role's
allowed and denied operations are tested server-side; content can be created,
reviewed, published, scheduled, revised, restored, and audited; uploads reject
dangerous types; unpublished content is unreachable publicly.

---

## Phase 3 — Nonprofit knowledge center (COMPLETE)

**Goal:** publish the first comprehensive educational library covering the nonprofit
lifecycle, using the CMS rather than hand-authored pages.

**Delivered**
1. Seven categories and exactly 50 published `GUIDE` records: Starting a Nonprofit
   (12), Governance and Leadership (8), Finance and Accounting (8), Daily
   Operations (6), Grants and Funding (6), Technology and Security (6), and Growth
   and Fundraising (4).
2. Typed seed content under `prisma/content/` with unique slugs, summaries, SEO
   titles and descriptions, tags, official references, and Markdown bodies. Every
   guide includes an introduction, explanation, steps where appropriate,
   considerations, common mistakes, a practical example, related resources, and a
   last-reviewed date.
3. `scripts/import-phase3.ts` / `npm run content:import`: validates the full set
   before writing, upserts categories and tags, publishes `GUIDE` records with the
   seeded Super Administrator as author, creates revisions and audit entries, and
   is idempotent.
4. Public knowledge-center navigation: `/library` grouped by category,
   `/library/category/[slug]` category pages, linked category badges, clickable
   official references, and category URLs in the sitemap.
5. `PHASE3_REPORT.md` with all 50 titles, publication status, references, and
   verification results.

**Explicitly not included:** public accounts, organizations, a compliance tracker,
people or funding records, and migration of the eleven Phase 1 static guides into
the CMS.

**Exit criteria (met):** exactly 50 guides are published and reachable; category
counts match the brief; every guide carries official references and a review date;
the importer is validated and idempotent; public category and detail pages render;
the crawler, smoke suite, tests, typecheck, lint, and production build pass.

---

## Phase 4 — Document and template library (COMPLETE)

**Goal:** provide a searchable, organized library of practical nonprofit documents
with real editable files, admin management, previews, and saved favorites.

**Delivered**
1. Ten `DocumentCategory` records and exactly 50 published `TEMPLATE` records:
   Startup Documents (6), Board and Governance (7), Finance and Accounting (7),
   Human Resources (4), Volunteer Management (3), Grant Applications (6),
   Fundraising (2), Operations (6), Technology and IT (6), and Legal and
   Compliance (3).
2. Real files generated by `scripts/document-builders.ts`: 35 DOCX, 11 XLSX, and
   4 PDF documents. Each file contains usable instructions, fields, tables,
   checklists, formulas, or sample language. Legal samples carry explicit
   “example, not universally valid form” disclaimers and none is presented as an
   official IRS or government form.
3. Schema additions: `DocumentCategory`, document metadata on `DownloadAsset`, and
   `DownloadFavorite`, with a committed migration.
4. Public search and filtering at `/library/downloads`; document detail and preview
   at `/library/downloads/[slug]`; inline PDF preview route; and saved documents at
   `/library/downloads/favorites` for signed-in staff accounts.
5. Admin upload and replacement through the existing validated media pipeline, plus
   category, version, usage instructions, preview text, disclaimer, and last-updated
   fields.
6. `scripts/import-phase4.ts` / `npm run documents:import`: validates the catalog,
   generates and validates every file, upserts categories and published records, and
   writes audit entries. It reuses existing files on a normal rerun.
7. Six Phase 4 integration tests (34 total), and document URLs in the sitemap.

**Explicitly not included:** public accounts, per-visitor favorites without a staff
account, organization-specific document storage, and e-signature or form-submission
workflows.

**Exit criteria (met):** all 50 documents are published with real downloadable
files; every category is populated; admin can upload and replace files; search,
category/format filters, previews, instructions, disclaimers, and staff favorites
work; file validation remains enforced; typecheck, lint, tests, production build,
smoke test, and crawler pass.

---

## Phase 5 — Interactive nonprofit tools (COMPLETE)

**Goal:** give visitors working calculators, planners, and generators that produce
real results without requiring an account or storing their information.

**Delivered**
1. A `/tools` index and ten browser-only tools: startup roadmap, nonprofit budget,
   grant budget, donation projection, volunteer value, employee cost,
   sustainability/runway, board meeting planner, policy generator, and startup cost
   estimator.
2. Pure calculation and generation modules in `src/lib/tools/` with shared input
   validation, so formulas can be tested independently of the UI.
3. All ten tools validate required and numeric inputs, explain their formulas,
   support reset, print/save-PDF, and real CSV or text downloads, and work at mobile
   widths.
4. The startup roadmap is customized by twelve organizational answers; the meeting
   planner produces timed agendas and action lists; the policy generator produces
   editable drafts with organization details, dates, scope, and an approval section.
5. The startup cost estimator models corporation, fiscal-sponsorship, and
   unincorporated structures, with state-specific fee defaults that remain visible,
   editable, and explicitly marked for verification.
6. Twenty-six Phase 5 tests (60 total) cover the independent calculations, validation,
   generation rules, dates, unusual values, and structure/state differences.
7. Navigation, footer, homepage preview, sitemap, metadata, print styles, and
   `PHASE5_REPORT.md` documentation.

**Explicitly not included:** saved tool results, organization accounts, email delivery,
legal review, and live official fee lookups. The tools are planning aids and clearly
say so.

**Exit criteria (met):** all ten tools calculate, validate, reset, print, and export;
formulas are documented; automated and browser checks pass; invalid and unusual
inputs are rejected or handled explicitly; mobile layouts do not overflow.

---

## Phase 6 — Public accounts, organizations, and memberships

**Goal:** real public accounts and multi-tenant organization records, while keeping
the CMS staff-only.

**Scope**
1. Provision PostgreSQL and migrate the schema before adding tenant tables.
2. Configure a transactional email provider with a verified sending domain.
3. Enable public sign-up with email verification and password reset; keep the CMS
   account space separate from public accounts.
4. Organization onboarding (name, mission, EIN format validation, type, state,
   fiscal year), slug generation, and settings.
5. Membership roles (`OWNER` → `VIEWER`), invitations with single-use hashed
   tokens, expiry, acceptance, and last-owner protection.
6. Organization switching and an authenticated dashboard shell resolved from the
   session plus verified membership.
7. Account settings: profile, password change, session revocation.
8. Audit organization and membership changes.
9. Tests: cross-tenant access denial, role escalation, invitation lifecycle, and an
   end-to-end auth flow.
10. Add a cron/worker for scheduled CMS publication and database backups.

**Delivered locally (2026-11-12)**
1. Public signup, email verification, login, logout, password reset, password
   change, session listing/revocation, and account settings on Better Auth.
2. Six self-described profile roles; a separate `accountType STAFF|PUBLIC`
   boundary so public accounts cannot enter the CMS.
3. Organization profiles with name, private EIN, website, mission, state, city,
   type, tax status, incorporation date, size, budget range, employee count, and
   volunteer count.
4. Private organization workspaces, membership roles, invitations (hashed,
   single-use, seven-day expiry), last-owner protection, shared tasks, shared
   links/documents, progress views, and organization switching.
5. Ten dashboard areas: Overview, My Organization, Startup Roadmap, My Tasks,
   Saved Articles, Saved Documents, My Calculators, Compliance Reminders, Learning
   Progress, and Account Settings.
6. Admin public-account search, suspension with last-owner protection, account
   report review, and a server-only email outbox for local testing.
7. Tests: 69 total, including signup/verification/login, reset, suspension,
   organization isolation, every membership role, invite lifecycle, personal
   dashboard records, and administrator review. Browser journey recorded in
   `PHASE6_REPORT.md`.

**Exit criteria met locally**
- A new user can sign up, verify, sign in, create an organization, invite a
  colleague, and sign out.
- A user without membership cannot read or mutate another organization's records;
  proven by automated tests and a browser check.
- Role changes are authorized server-side, audited, and cannot remove the last owner.
- No secret is committed; `.env.example` matches every variable the app reads.
- The dashboard, organization, auth, and admin routes pass typecheck, lint, build,
  and targeted tests.

**Still required before production:** PostgreSQL migration, shared object storage,
verified-domain transactional email, HTTPS origin, error monitoring, and tested
backups. SQLite and the local outbox are development-only.

---

## Phase 7 — Funding and grants (COMPLETE locally)

**Goal:** a trustworthy, searchable funding directory with private application
tracking, without inventing opportunities or implying guaranteed funding.

**Delivered**
1. Six public funding sections plus the main grant directory: Federal, State,
   Foundation, Corporate, Local Community, and Sponsorship, with fundraising
   resources and seven grant-writing guides.
2. A sourced `GrantOpportunity` model with official source and application URLs,
   amount range, eligibility requirements, required documents, geography, dates,
   recurrence, verification state, and editorial status. The directory starts empty;
   there are no seeded or fabricated listings.
3. Search and filters for state, geographic coverage, category, organization type,
   funding amount, application status, deadline, and eligibility keyword.
4. A grant detail page with all known information, official links, verification
   state and date, a closed-opportunity warning, and no funding guarantee.
5. Account-private saves, a personal shortlist, seven application statuses,
   personal deadlines, notes, requested funding, awarded funding, and a dashboard at
   `/dashboard/grants`.
6. Admin curation at `/admin/grants`: add, edit, verify, update deadlines, archive,
   restore, and flag incorrect information. Audit entries are written for each
   privileged mutation; flagged records are withheld from public results.
7. Expiration is derived at read time. A stored `OPEN` status cannot display a
   passed deadline as open.
8. Tests: 78 total, including 9 Phase 7 tests covering search, filters, saving,
   shortlist isolation, application tracking, permissions, expiration, verification,
   flagging, and archival. `PHASE7_REPORT.md` records the implementation.

**Exit criteria met locally:** an administrator can add a real sourced opportunity;
visitors can search and filter it; signed-in users can save, shortlist, and track it
without exposing another account's records; a passed deadline always resolves to
closed; unverified and flagged records are distinguishable or withheld; typecheck,
lint, build, tests, and public-route checks pass.

**Limitations:** no external grant API or feed; listings must be entered manually.
SQLite and the local email outbox remain development-only. A live feed would require
an approved source and terms review, and is not implemented.

---

## Phase 8 — State resources and compliance center (COMPLETE locally)

**Goal:** a trustworthy federal and state compliance resource center plus a calendar
where each organization records the dates its team has confirmed, without inventing
obligations or assigning a filing automatically.

**Delivered**
1. Public compliance hub at `/compliance` and an eleven-section federal guide at
   `/compliance/federal`: IRS tax-exempt status, 501(c)(3), EIN, Forms 1023 and
   1023-EZ, Forms 990, 990-EZ, and 990-N, unrelated business income, federal
   employment, and federal grant compliance. Each section states who it applies to,
   separates legal requirements from recommended practices, and links official
   sources.
2. Dedicated `/state-resources` profiles for all 50 states and Washington, DC, with
   incorporation, Secretary of State, charitable solicitation, state tax, annual
   filing, employment, guidance, official links, verified fees where available, and
   a last-reviewed date.
3. Pennsylvania is the first fully developed state profile: nonprofit
   incorporation and the $125 filing fee, Department of State filings and BCO-10
   charitable registration with tiered fees, Department of Revenue treatment, the
   separate REV-72 sales-tax exemption application, annual reporting, UC and
   new-hire employer requirements, workers' compensation, and charity resources.
   All other jurisdictions are explicitly labeled official-link directories rather
   than summarized legal guides.
4. Organization-scoped compliance calendar at `/dashboard/compliance` with federal,
   state, solicitation, insurance, board, grant, policy, and other date types; add,
   edit, in-app reminder, complete/reopen, delete, month navigation, upcoming view,
   and organization filter. Legal-requirement entries require an official source
   URL. Staff and above manage entries; every organization member can view. No
   deadline is auto-generated and no email or push notification is sent.
5. Tests: 89 total, including 11 Phase 8 tests for the 51-jurisdiction dataset and
   route keys, Pennsylvania and directory-only content, official source presence,
   month-grid and leap-year date math, due/overdue/reminder calculations,
   organization filtering, all role permissions, source validation, empty-calendar
   behavior, audit entries, and separation from personal reminders.

**Exit criteria met locally:** all 51 jurisdiction routes exist; Pennsylvania has
source-cited detail and verified fees; other states do not claim unverified rules;
the calendar starts empty, isolates organizations, denies viewers and outsiders,
and never presents a stored or generated obligation as legally applicable. Typecheck,
lint, build, tests, and public-route checks pass.

**Limitations:** only Pennsylvania is editorially developed. Directory-only states
link official offices but do not summarize filing thresholds or deadlines. Reminder
delivery is in-app only. The public compliance content is code-managed, not editable
in the CMS. No external link monitor runs on a schedule.

---

## Phase 9 — Nonprofit directory and moderated community (COMPLETE locally)

**Goal:** help nonprofit professionals find public organization profiles and talk
with peers in a moderated space without exposing private organization, account, or
conversation data.

**Delivered**
1. Searchable public directory at `/directory` and one profile per published
   organization at `/directory/[slug]`, with name, logo, mission, website, city and
   state, category, service types, optional organization size, public contact,
   public social links, and optional tax-exempt disclosure.
2. Organization-scoped profile management at `/dashboard/directory`. Owners and
   administrators can save drafts, publish, unpublish, replace/remove a validated
   raster logo, and preview the public URL. Private EINs, budgets, financial details,
   addresses, internal records, and memberships are excluded by an explicit public
   projection.
3. Search by name/mission/city, state, category, service type, and voluntarily
   shared size, with pagination and a truthful empty state. No sample organizations
   are seeded.
4. Moderated community at `/community` with all eight requested categories:
   discussion forums, questions and answers, resource sharing, nonprofit technology,
   grant writing, leadership, volunteer management, and announcements.
5. Signed-in account functionality: create discussions, reply, edit own posts and
   replies, like/helpful/celebrate reactions, follow discussions and categories, save
   discussions, report content, and a private activity dashboard at
   `/dashboard/community`.
6. Community moderation with a new `COMMUNITY_MODERATOR` staff role and
   `community.moderate` capability: report queue, review/dismiss decisions with
   notes, content removal and restoration, public-account suspension/reactivation
   with session revocation, community guidelines, and durable moderation history.
7. Privacy controls: a separate opt-in community display name and bio, no automatic
   publication of legal name, email, or organization membership, and no public
   exposure of removed content.
8. Anti-abuse controls: service-layer posting/report rate limits, duplicate-content
   rejection, excessive-link and repeated-character checks, normalized plain text,
   escaped rendering, validated resource/social URLs, and reporting on every
   discussion and reply.
9. Tests: 9 new Phase 9 tests (98 total) covering directory draft/publish/unpublish,
   explicit public fields, search filters, organization permission boundaries,
   posting/replies/edits, reactions/follows/saves, reports, moderator decisions,
   content removal/restoration, account suspension, profile privacy, spam/rate
   limits, and role capabilities.

**Exit criteria met locally:** private organization fields do not appear in public
queries; only published profiles are searchable; community posting/editing and
moderation are server-authorized; public profile visibility is opt-in; reports,
removals, suspensions, and restorations are audited; no fake users, discussions, or
replies are seeded. Typecheck, lint, build, full tests, HTTP smoke, and public link
crawling pass.

**Limitations:** no email or push notifications for followed discussions; no
full-text/fuzzy search beyond SQLite `contains`; no scheduled moderation; no
attachment uploads in community posts; account appeal and content-export flows are
not built. SQLite/local storage remain development-only.

**Deferred:** people records, volunteer-hour logging, staff directories, and CSV
export remain future work; they are not represented as part of this Phase 9.

---

## Phase 10 — Nonprofit learning and training center (COMPLETE locally)

**Goal:** give founders, staff, board members, and volunteers a structured,
progress-aware learning center with real courses, practical lessons, knowledge
checks, and honest participation certificates.

**Delivered**
1. Ten categories and ten published initial courses: Starting a Nonprofit;
   Nonprofit Governance; Financial Management; Grant Writing; Fundraising;
   Volunteer Management; Human Resources; Nonprofit Technology; Legal and
   Compliance; and Organizational Growth.
2. Course pages with title, description, optional featured image, difficulty,
   target audience, learning objectives, ordered modules, lessons, estimated time,
   enrollment, resume, progress, and certificate state.
3. Lesson pages with safe Markdown, approved YouTube/Vimeo embeds, reading
   materials, related published articles, downloadable templates, previous/next
   navigation, and an optional knowledge check.
4. Private learner records: enrollment, lesson completion and reopening, unfinished
   lesson resume, quiz attempts, course completion, learning history, and
   participation certificates at `/dashboard/learning`.
5. Certificates require all lessons complete and every attached quiz passed. They
   store recipient/course snapshots and a unique number, render privately, and
   download as an authenticated PDF. They explicitly do not claim licensure,
   accreditation, legal qualification, or competence.
6. Admin authoring for courses, modules, lessons, related material, quizzes,
   featured images, and publish/unpublish validation, plus aggregate completion
   data at `/admin/learning`.
7. The initial catalog contains 20 substantial lessons and 20 quizzes with 40
   published article links and 35 template links. `npm run learning:import`
   validates and imports it idempotently without erasing progress or attempts.
8. Tests: 10 Phase 10 tests (108 total) covering enrollment, progress, quizzes,
   certificate gating, PDF generation, learner scoping, answer-key exclusion, and
   approved video parsing.

**Exit criteria met locally:** the catalog serves ten real courses; enrollment,
progress, quiz scoring, completion, certificate issuance, and PDF generation are
tested; unpublished courses are unavailable; quiz answer keys are not returned;
certificates are scoped to the learner and state their limits; no fake learners are
seeded. Typecheck, lint, production build, full tests, HTTP checks, and browser
inspection of the catalog, course, and lesson pages pass.

**Limitations:** no public certificate verification or email delivery; no cohorts,
instructor accounts, discussions, timed exams, proctoring, video uploads, or CSV
export. Video embeds are limited to approved YouTube and Vimeo URLs. SQLite and
local storage remain development-only.

---

## Phase 11 — Documents and organization files

**Scope:** per-organization document storage with categories and expiry reminders;
metadata in PostgreSQL, bytes in object storage; short-lived signed URLs; upload
validation; audit trail. The CMS media pipeline provides the validation and
authorization pattern to reuse.

**Exit criteria:** a signed URL from organization A cannot read organization B's
object; oversized and disallowed types are rejected server-side; deletes are soft
and auditable.

---

## Phase 12 — Search, notifications, hardening

**Scope:** cross-entity search for signed-in users; transactional email for
invitations, deadlines, and reminders; rate limiting on auth and public forms;
contact form and double opt-in newsletter; accessibility audit; performance budget;
error monitoring; backup and restore drill; deployment runbook; social profiles and
Open Graph images. Migrate the Phase 1 static guides and glossary into the CMS and
connect `/glossary` to CMS records.

**Exit criteria:** documented audit results with remaining issues listed honestly;
monitoring receives a test error; restore verified in a non-production database.

**Implementation status (2026-11-12):** the launch scope was narrowed to what was
requested for Phase 12. Contact, double opt-in newsletter, consent-gated first-party
analytics, cookie controls, SEO/discovery controls, retention tooling, and the
deployment/backup/launch runbooks are implemented and locally verified. No public
deployment occurred. Cross-entity signed-in search, deadline/reminder email,
external error monitoring, a non-production restore drill, and the CMS glossary
migration remain open and are recorded in `TODO.md` and `PRODUCTION_CHECKLIST.md`.
A passing local build does not satisfy the original production exit criteria.
