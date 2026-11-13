# AGENTS.md — Permanent Project Instructions

**Project:** Nonprofit Resource Hub
**Purpose:** A nationwide nonprofit information and management platform that helps people start a nonprofit, obtain and maintain 501(c)(3) status, operate an organization, manage employees and volunteers, find funding, stay compliant, and grow.

These instructions apply to every future development session. Read this file, then `PROJECT_PLAN.md`, `ARCHITECTURE.md`, and `DATABASE_SCHEMA.md` before writing code.

---

## 1. Current state (as of 2026-11-13)

Phases 1–12 are implemented and deployed on Freebuff Sites with D1 and R2: the public website, the content management system and admin panel, the nonprofit knowledge center, the searchable document and template library, the interactive nonprofit tools, public accounts with organization workspaces, the nonprofit grant and funding center, the federal/state compliance resource center with a private organization compliance calendar, the nonprofit directory and moderated community, the nonprofit learning and training center, and the Phase 12 launch-readiness work. Phase 11 is a security and quality audit documented in `SECURITY_AUDIT.md`; it is not a claim of certification and leaves the production blockers listed there. The audit follow-up added shared database auth/write rate limiting, narrowed audit and outbox access, added runtime enum validation, the missing grant index, administrative list caps, reply pagination, public image optimization, and a local backup command. Phase 12 adds contact and newsletter workflows, consent-gated first-party analytics, cookie controls, launch SEO/discovery controls, retention tooling, and deployment/backup/launch runbooks. Production is https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page and Preview is https://site-2786b2e694bd48878128c16c4b46f750.freebuff.page. Both are published and seeded; the one-time bootstrap route was removed. `DEPLOYMENT.md` is the current runbook. Remaining gaps are operational: verified email delivery, D1/R2 backups and a restore drill, monitoring/alerting, scheduled jobs, and legal/editorial review.

The public site includes the homepage, About, eleven static resource guides, resource library, glossary, contact, privacy, terms, Learning Center, search, and honest account-status pages. `/library` is the nonprofit knowledge center, grouped into seven categories; `/library/category/[slug]` lists a category; `/library/[slug]` renders a published guide. `/library/downloads` is the searchable document library across ten categories; `/library/downloads/[slug]` shows a document's preview, metadata, instructions, disclaimer, and download; and `/library/downloads/favorites` shows a signed-in staff member's saved documents. The sitemap includes published CMS, category, and document URLs.

The CMS includes six staff roles, a dashboard, full CRUD for articles, guides, tutorials, resource pages, state resources, announcements, glossary terms, templates, downloads, courses, categories, and tags; a Markdown article editor; Draft → In review → Approved → Published → Archived workflow; scheduling; revisions and restore; bulk publish; media uploads; users; and an audit log. Authentication is Better Auth email/password. CMS staff accounts are administrator-provisioned and explicitly marked `accountType = STAFF`; public accounts are self-registered and cannot enter the CMS.

Phase 3 adds exactly 50 published `GUIDE` records sourced from typed seed files in `prisma/content/`. The validated, idempotent importer (`npm run content:import`) upserts the seven categories and tags, publishes/updates the guides as the seeded Super Administrator, appends the educational note and review date, and writes revisions and audit entries. Every guide has official references, a last-reviewed date, SEO metadata, related links, and a unique practical example. `PHASE3_REPORT.md` records all 50 titles, statuses, and sources.

Phase 4 adds exactly 50 published template records across ten `DocumentCategory` records. Typed definitions in `prisma/documents/`, real DOCX/XLSX/PDF generation in `scripts/document-builders.ts`, and the validated, idempotent importer (`npm run documents:import`) create the files and publish the records as the seeded Super Administrator. Every record has a category, description, version, last-updated date, usage instructions, preview text, disclaimer, and real downloadable file. Admins can upload or replace a file and edit all library metadata. Favorites are stored per signed-in account; public and staff accounts can save published documents.

Phase 5 adds ten browser-only tools at `/tools`: a startup roadmap, nonprofit budget calculator, grant budget calculator, donation calculator, volunteer value calculator, employee cost calculator, sustainability calculator, board meeting planner, policy generator, and startup cost estimator. Pure logic lives in `src/lib/tools/` and is covered by `tests/phase5-tools.test.ts`; UI components live in `src/components/tools/`. Every tool validates inputs, explains its formula, resets, prints, and exports a CSV or text summary. No tool result is saved to the database. `PHASE5_REPORT.md` documents every formula and limitation.

Phase 6 adds self-service public accounts and private organization workspaces. Public accounts use the same Better Auth `User` table with `accountType = PUBLIC` and a separate `memberRole` profile label; the six profile roles are self-descriptions and never grant organization or CMS access. Public signup, email verification, sign-in, logout, password reset, password change, session listing/revocation, and account settings are live. A signed-in account can save articles and documents, track a 12-step startup roadmap with notes and completion percentage, create personal tasks and reminders, pin tools, record learning progress, create a private organization, invite members with hashed single-use tokens, share tasks and resources, and switch among organizations it belongs to. Organization roles (`OWNER`, `ADMIN`, `STAFF`, `BOARD_MEMBER`, `VOLUNTEER`, `VIEWER`) come only from `OrganizationMember` and are enforced in the data layer. EINs are private: full values are returned only to roles with `organization.edit`, and other members see a masked value; no organization data appears on public pages. Administrators get `/admin/members` and `/admin/reports` for account suspension and report review; local email inspection at `/admin/outbox` is limited to Super Administrators because queued messages contain one-time links. `PHASE6_REPORT.md` documents the implementation and verification.

Phase 7 adds a manually curated grant and funding center under `/funding`, with six directory sections, a sourced and verification-aware opportunity model, filters, detail pages, a personal saved-grant shortlist, and application tracking through all seven statuses. The directory starts empty by design: no grant listings are seeded, and every public record requires an official source URL. Expiration is derived at read time, so a passed deadline can never render as open. Unverified records are labeled, flagged records are withheld from public results, and administrators manage records at `/admin/grants` with audit entries. Seven static funding-education guides live at `/funding/education`, and fundraising resources at `/funding/resources`. `PHASE7_REPORT.md` documents the implementation, limitations, and verification.

Phase 8 adds the nationwide compliance center at `/compliance`, an eleven-section federal guide at `/compliance/federal`, dedicated official-link profiles for all 50 states and Washington, DC at `/state-resources/[state]`, and a fully reviewed Pennsylvania profile at `/state-resources/pennsylvania`. Pennsylvania covers incorporation, the Department of State, BCO-10 charitable registration and verified fee tiers, Department of Revenue treatment, the separate REV-72 sales-tax exemption application, annual reporting, employer requirements, and charity resources. Every other jurisdiction is explicitly an official-link directory: it links the state filing, charity, tax, and workforce offices but does not state unverified thresholds, fees, or deadlines. Washington, DC additionally carries one verified charity-license fee from its licensing agency. The public content lives in typed files under `src/content/`; it does not seed compliance obligations. Signed-in organization members record their own compliance calendar entries at `/dashboard/compliance`, with add, edit, in-app reminder, complete/reopen, delete, month navigation, and organization filtering. A legal-requirement entry requires an official source URL; staff and above may manage entries and every member may view. No deadline is generated automatically and no email or push reminder is sent. `PHASE8_REPORT.md` records sources, limitations, and verification.

Phase 9 adds `/directory`, a searchable public directory of published organization profiles. An owner or administrator manages the profile at `/dashboard/directory`; the public record is a separate `OrganizationPublicProfile` projection containing only the chosen name, logo, mission, website, city, state, category, service types, voluntarily shared size, public contact details, social links, and an explicitly disclosed tax-exempt status. Private `Organization` fields (`ein`, budget range, employee and volunteer counts, incorporation date, internal records, and memberships) are never selected by public directory queries. Public profiles can be unpublished at any time, and only published profiles appear in search or the sitemap. Logos use the validated raster-image pipeline and a published-profile-only route at `/api/directory/[slug]/logo`.

Phase 10 adds the nonprofit learning and training center. `/learning-center` lists ten real published courses across the requested ten categories, with search and category/difficulty filters. `/learning-center/[slug]` renders course objectives, target audience, modules, lessons, enrollment, progress, resume, and certificate state. `/learning-center/[slug]/lessons/[lessonSlug]` renders safe Markdown, approved YouTube/Vimeo embeds only, reading materials, related published articles and templates, previous/next navigation, lesson completion, and an optional knowledge check. Learning records are private: `CourseEnrollment`, `CourseLessonProgress`, `CourseQuizAttempt`, and `CourseCertificate` are scoped to the signed-in account. A certificate is issued only when every lesson is complete and every attached quiz is passed; it is a participation record and must never claim licensure, accreditation, legal qualification, or competence. `/dashboard/learning` shows enrolled courses, progress, resume links, certificates, and the older self-reported guide history. Admins author courses, modules, lessons, quizzes, featured images, and related material at `/admin/courses` and review aggregate completion data at `/admin/learning`; all authoring requires `courses.manage`. The initial catalog is imported by `npm run learning:import` from `prisma/learning/courses.ts`; the importer is idempotent and preserves learner progress and attempts. Quiz answer keys are never returned to learners.

The Phase 9 community lives under `/community`: discussion forums, questions and answers, resource sharing, nonprofit technology, grant writing, leadership, volunteer management, and announcements. Signed-in active accounts can create discussions, reply, edit their own posts and replies, react, follow discussions or categories, save discussions, and report content. Bodies are normalized plain text, rendered escaped by React, and never executed as HTML or Markdown; resource links are separately validated `http(s)` URLs. Server-side posting and report limits, duplicate checks, link-count checks, and all-caps/repeated-character checks provide basic spam prevention. Every public post uses the separate community display name, or “Community member”; legal names, emails, and organization memberships are never shown automatically. Users opt into a public community profile in account settings, and can hide it without deleting their posts.

Community moderation uses the new `COMMUNITY_MODERATOR` staff role and the `community.moderate` capability. Moderators see the report queue at `/admin/community`, review or dismiss reports with a note, remove or restore discussions and replies, suspend or reactivate public accounts with sessions revoked on suspension, and inspect the recorded moderation history. Staff accounts cannot be suspended through community moderation; staff access remains governed by `users.manage` and the staff role hierarchy. Organization owners and administrators cannot moderate other organizations' directory profiles, and directory publication does not expose organization membership. `PHASE9_REPORT.md` records the implementation, tests, and limitations.

Local development uses **SQLite** (`prisma/dev.db`) because this workstation has no PostgreSQL service or Docker. SQLite is not a production target. Local uploads are written to `storage/uploads`, which is also not suitable for multi-instance production. Email delivery is optional locally: with `RESEND_API_KEY` and `EMAIL_FROM`, the app sends verification, reset, invitation, contact, newsletter, and account-notice mail through Resend; without them, formatted messages are queued in the server-only `EmailMessage` table and can be read at `/admin/outbox` by a Super Administrator. Actual inbox delivery is not verified in this environment. The public contact form persists inquiries and the newsletter uses double opt-in; both attempt provider delivery and keep the stored record when delivery is unavailable. First-party analytics is consent-gated, stores aggregate events and irreversibly hashed visitor keys, and is pruned with `npm run analytics:prune`.

Do not describe planned systems as existing. When a document and the code disagree, the code is the truth and the document must be corrected in the same change.

---

## 2. Non-negotiable rules

1. **Inspect before changing.** Read the relevant files and confirm the actual state before editing. Never assume a library, table, or route exists.
2. **Do not replace working technology** because another stack is preferred. Framework, ORM, auth, or database migrations are separate, explicitly approved projects.
3. **Do not rebuild the application for each phase.** Extend what exists.
4. **Preserve existing behavior and design** unless the request explicitly changes them. If a change would break existing behavior, stop and report it.
5. **No fake functionality.** No stub endpoints, no seeded "demo" results presented as real, no buttons that do nothing, no placeholder integrations, no invented statistics, no fabricated legal or tax guidance.
6. **No secrets in the repository.** No keys, passwords, tokens, or connection strings in source, docs, tests, fixtures, commit history, or client bundles. All secrets come from environment variables. `.env*` files are never committed; `.env.example` contains names and descriptions only. Never print the seed password.
7. **Validate all input** at the boundary with Zod. Never trust `params`, `searchParams`, form data, headers, file metadata, or client-supplied IDs.
8. **Authorize on the server, in the data layer.** Hiding UI is not authorization. Every read and write re-checks the session and the caller's CMS capability. Contributor access is additionally scoped to the author's own records.
9. **Use migrations** for every schema change. Never edit an applied migration. Never run destructive database commands (reset, drop, truncate, force-push) against shared or production data, and never reset the local CMS database without explicit permission.
10. **Do not delete or reset user data** without explicit, specific permission. Content deletion in the CMS is soft and audited; do not hard-delete records outside the provided services.
11. **Do not claim a feature works** unless it was exercised and the result observed. Report unverified work as unverified.
12. **Keep scope tight.** Implement what was asked. Do not add dependencies, abstractions, or "improvements" that were not requested.
13. **Uploads are untrusted.** Keep the MIME + magic-byte + size allowlist, randomized storage keys, path checks, and protected access routes. Never serve uploaded files from the public directory or accept SVG/HTML/executables.
14. **Audit every administrative mutation.** New privileged operations must write an `AuditLog` entry with actor and entity details.

---

## 3. Stack (installed)

| Concern | Choice | Notes |
|---|---|---|
| Framework | Next.js 15.5.29 (App Router), React 19.3, TypeScript 5.9 strict | One deployable app; server components by default |
| Styling | Tailwind CSS 3.4 + tokens in `tailwind.config.ts` and `globals.css` | Tailwind 4 was rejected because Node 20.17 cannot `require()` the ESM build its PostCSS pipeline needs |
| Database | SQLite (local development and tests) | `prisma/dev.db`, gitignored. Must move to PostgreSQL before production |
| ORM / migrations | Prisma 6.19.3, ten committed migrations | `prisma migrate`; never `db push` against a real database |
| Auth | Better Auth 1.7.21, email/password, Prisma adapter, DB sessions | Staff CMS and public accounts separated by `accountType` |
| Authorization | Staff capabilities in `src/lib/permissions.ts` + organization capabilities in `src/lib/organization-permissions.ts` | Enforced in services, not only UI |
| Validation | Zod 4.6 | CMS inputs and user creation |
| Markdown | `react-markdown` + `remark-gfm`, raw HTML disabled | Article rendering and previews |
| Tests | Vitest 3.2 + `scripts/smoke-admin.mjs` | 119 tests; HTTP smoke requires a running server |
| Package manager | npm 10.8, lockfile committed | Node 20.17.0 is the installed baseline |

Pin exact versions at install time; do not guess version numbers in documentation or code.

---

## 4. Design system

Professional, trustworthy, knowledge-center feel. Navy, white, muted green.

Tokens (verify contrast with tooling before shipping new combinations):

```
navy-950  #071B33    navy-900  #0B2545    navy-800  #123A63    navy-700  #1B4E7E
green-900 #1E4634    green-800 #27573F    green-700 #2F6B4F    green-600 #3D8562
green-200 #B7D3C2    green-100 #E8F0EB    green-50  #F3F8F5
ink-900   #1A2027    ink-600   #5A6B78    ink-300   #C9D3DB    ink-100  #EDF1F4
surface   #FFFFFF    surface-50 #F7F9FA   warning   #B45309
```

Rules:
- Body text is `ink-900` on white/`surface-50`; never light gray body copy.
- Navy is the primary brand and navigation color; green is for primary actions, success, and accents. Do not use green for errors.
- Minimum 4.5:1 contrast for text, 3:1 for UI borders and icons. Focus rings must be visible on every interactive element.
- Type scale: one UI sans (Inter), 1.25 ratio steps; article prose max 72ch; tabular numbers for financial figures.
- Cards: 1px `ink-100`/`ink-300` border, `radius-lg`, subtle shadow, generous padding. No heavy gradients or glows.
- Spacing on a 4px scale; consistent page gutters; max content width for reading pages, full-width for dashboards.
- Icons from one consistent set (Lucide), 16/20/24px, never decorative-only for meaning.

Accessibility requirements (not optional): semantic landmarks, one `h1` per page, labeled form controls with inline error text, keyboard-operable menus and dialogs, skip-to-content link, `prefers-reduced-motion` respected, no color-only status indicators, dialogs trap focus and restore it. Target WCAG 2.2 AA.

Responsive: design mobile-first; verify 360, 768, 1024, 1440 widths. Tables must scroll or restructure on small screens, not clip. Verify the admin shell and mobile navigation at 390 px.

---

## 5. Architecture conventions

- **Route groups:** `src/app/(site)` for public pages, `src/app/(auth)` for sign-in, `src/app/admin` for the protected CMS. There is no separate API-only backend.
- **Server-first:** fetch data in server components and server actions. Client components only where interactivity requires them (`content-form`, navigation, confirmation buttons, sign-in form).
- **Layering:** page → server action (`src/server/actions/*`) or route handler → service module (`src/server/*.ts`) → Prisma. Business rules and authorization live in services, not in components.
- **One permissions module** (`src/lib/permissions.ts`). No ad-hoc role string comparisons scattered through the codebase.
- **Actor resolution:** `getCurrentUser()` reads the session from request headers; actions build an `Actor`; services call `requireCapability`. Never accept a role or actor ID from the client.
- **Organization tenancy is membership-scoped.** A public account may belong to multiple organizations. Every organization read/write resolves `OrganizationMember` from the session account first; queries are filtered by that membership. A profile `memberRole` is not authorization. Organization owners alone manage member roles and removal; the last owner cannot be removed, demoted, or suspended. Never accept `organizationId` as proof of access.
- **Errors:** services throw `ForbiddenError`, `NotFoundError`, or `ValidationError`; actions convert expected failures into form messages. Never leak stack traces or database errors. User-facing messages are actionable.
- **No duplicate endpoints, services, or tables.** Search before creating. Extend the existing resource.
- **Forms:** server actions with server-side Zod validation, pending states, preserved input on error, and a visible success notice. Do not rely on client-side validation alone.
- **Dates:** stored as UTC `DateTime`; formatted at the edge. Scheduling compares server time. If timezones become configurable, convert at the boundary rather than storing local times.
- **Naming:** TypeScript `camelCase`, components `PascalCase`, files `kebab-case`. Prisma model names are `PascalCase`; Better Auth tables are mapped to lowercase. Do not rename auth fields.
- **Content types:** use the `ContentType` enum and shared `Content` model. Do not create a parallel table for a sixth editorial type.
- **Deletion:** content is soft-deleted and audited. Glossary, downloads, courses, and media use hard deletes with reference checks. Never delete a `MediaAsset` that is referenced. Deleting a download cascades its `DownloadFavorite` rows; deleting a category sets a download's `categoryId` to null. Deleting a course cascades its modules, lessons, enrollments, lesson progress, quiz attempts, and certificates; warn the administrator before using that action.
- **Revisions:** every content save, restore, bulk publish, and scheduled publish creates a `Revision`. Restore appends a new revision; never rewrite history.
- **Publication:** public queries must require `status = PUBLISHED`, `deletedAt = null`, and `publishedAt <= now`. Scheduled items are promoted by the request-driven sweep; production should add a cron.
- **Uploads:** allowlist in `src/lib/media-validation.ts` is the single source of truth. Keep files outside the public root and access them through the authorized routes.
- **Audit:** write an `AuditLog` entry for every administrative mutation, with actor name/email denormalized.

---

## 6. Commands

```
npm install
npm run dev                 # development server
npm run build               # production build (typechecks and lints)
npm start                   # serve the production build
npm run lint                # ESLint, zero warnings
npm run typecheck           # tsc --noEmit
npm test                    # Vitest integration and permission suite
npm run smoke:admin         # HTTP smoke test; server must be running
npm run check:links         # crawl public routes on a running server
npm run analytics:prune    # delete analytics beyond ANALYTICS_RETENTION_DAYS
npm run db:migrate          # create/apply migrations in development
npm run db:deploy           # apply committed migrations
npm run db:seed             # create/confirm the initial Super Administrator
npm run content:import      # validate and publish/update the 50 knowledge-center guides
npm run documents:import    # build real files and import/update the 50 document templates
npm run db:studio           # Prisma Studio
```

`npm run check:links` uses `CHECK_BASE_URL` (default `http://localhost:3000`).
`npm run smoke:admin` uses `SMOKE_BASE_URL` and the seed credentials from `.env`.

Tests use `prisma/test-cms.db` and `storage/test-uploads`; both are gitignored. Tests
run with `fileParallelism: false` because they share one SQLite database. Do not
point the test suite at the development database.

---

## 7. Definition of done

A change is done only when all of the following are true:

1. It implements the requested behavior end to end, with real data and real persistence.
2. Input is validated and authorization is enforced server-side.
3. Loading, empty, error, and unauthorized states exist.
4. Responsive at all four breakpoints; keyboard navigable; labels and focus states present.
5. Public pages have correct metadata, canonical URL, and structured data where relevant; admin pages remain noindex.
6. Typecheck passes; lint passes; `npm run build` succeeds; relevant tests and, when public routes changed, `npm run check:links` pass. Report anything that could not be run.
7. `CHANGELOG.md` records the change and `TODO.md` reflects what remains.
8. No secrets, no dead code, no unused dependencies, no `console.log` in committed paths.
9. New mutations write audit entries and new schema changes have a committed migration.
10. Uploads, if touched, still reject disallowed types and remain outside the public root.

---

## 8. Content integrity (highest-risk area)

Nonprofit compliance content is consequential. Someone may rely on it to keep tax-exempt status.

- Every compliance or legal statement must trace to an authoritative source (IRS, state charity regulator, statute) recorded on the record (`sources`, `lastReviewedAt`).
- Never invent deadlines, thresholds, form numbers, or fees. If a value is unknown, mark the record as unverified rather than filling a plausible number.
- Show a clear, non-dismissible "informational, not legal or tax advice" notice on compliance content and the site footer.
- Distinguish federal from state obligations, and evergreen guidance from year-specific rules. State resources must carry a valid two-letter code.
- Outbound links open in a new tab with `rel="noopener noreferrer"` and an accessible indication.
- Do not treat publishing rights as editorial review: publishing does not verify accuracy. Review dates and sources are editorial requirements.

---

## 9. Environment and repository hygiene

- `main` must always be deployable. Work in phases; each phase is a reviewable unit.
- Commit messages describe the behavior change, not the file list.
- `.env.example` is the single source of truth for required configuration names. Update it in the same change that adds a variable.
- `.gitignore` excludes `.env*`, `node_modules`, `.next`, build output, coverage, test artifacts, SQLite databases, and `storage/`.
- Local database backups require both `prisma/dev.db` and `storage/uploads/`; back them up together while the server is stopped.
- Production data is never modified during development. Use a separate database and object bucket per environment.
- Before production: move to PostgreSQL, shared object storage, transactional email, HTTPS origins, a publication cron, error monitoring, and tested backups. These are not optional follow-ups; they are launch blockers.
