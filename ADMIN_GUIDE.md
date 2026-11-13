# Administrator Guide

**Application:** Nonprofit Resource Hub content management system
**Audience:** Site administrators and editorial staff
**Last verified:** 2026-11-12 (local development, Windows, Node 20.17)

This guide covers the CMS that ships with the public website. It is written for the
person responsible for running the site, not for developers. Database and security
summaries are at the end.

---

## 1. What the CMS manages

| Area | Where | Notes |
|---|---|---|
| Articles | Admin → Articles | The main long-form content type |
| Guides | Admin → Guides | Same editor, `GUIDE` type |
| Tutorials | Admin → Tutorials | Same editor, `TUTORIAL` type |
| Resource pages | Admin → Resource pages | Evergreen landing/reference pages |
| State-specific resources | Admin → State resources | Requires a two-letter state code |
| Announcements | Admin → Announcements | Time-sensitive updates |
| Glossary | Admin → Glossary | Terms with definitions and optional source |
| Templates | Admin → Templates | Downloadable documents (`TEMPLATE`) |
| Downloads | Admin → Downloads | Downloadable documents (`DOWNLOAD`) |
| Courses | Admin → Courses | Course details, ordered modules, lessons, quizzes, related material, and publish/unpublish |
| Learning data | Admin → Learning data | Read-only aggregate enrollment/completion totals and recent enrollments |
| Categories | Admin → Categories | One category per content item |
| Tags | Admin → Tags | Many tags per content item |
| Media | Admin → Media library | Images and documents used by the above |
| Staff accounts | Admin → Staff accounts | CMS accounts and roles |
| Grant directory | Admin → Grant directory | Add, edit, verify, archive, and flag sourced funding opportunities |
| Compliance resources | Public → Compliance | Federal guide and 51 jurisdiction profiles; only Pennsylvania is editorially developed. Edit the typed files under `src/content/`, not the CMS. |
| Public accounts | Admin → Public accounts | Search, inspect, suspend, or reactivate public accounts |
| Account reports | Admin → Account reports | Review or dismiss platform-conduct reports |
| Email outbox | Admin → Email outbox | Local-only view of verification, reset, and invitation messages |
| Activity log | Admin → Activity log | Read-only audit trail |

Published content appears automatically in the public **Published library**
(`/library`), on article pages (`/library/[slug]`), and in `/library/downloads`
for published templates and downloads. The document library has ten categories,
search and format filters, document detail pages, inline PDF previews, and saved
documents for signed-in staff accounts. The public sitemap includes published
content and document URLs.

There is no hardcoded demonstration content. The database starts with one
administrator account and no content. The public grant directory also starts empty:
add only real opportunities from official sources. Never seed or fabricate a grant to
make the directory look populated. The compliance resource center is code-managed:
it contains official-source federal and state starting points, not a seeded filing
checklist, and the organization calendar always starts empty.

---

## 2. First-time setup (local development)

### Requirements

- Node.js 20.9 or newer (verified on 20.17.0)
- npm 10
- No Docker or PostgreSQL is required for local development; the app uses SQLite.

### Steps

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env` in the project root. Use `.env.example` as the template and set:

   | Variable | Purpose | Example |
   |---|---|---|
   | `DATABASE_URL` | SQLite file for Prisma | `file:./dev.db` |
   | `BETTER_AUTH_SECRET` | Session signing secret, 32+ random bytes | output of `openssl rand -base64 32` |
   | `BETTER_AUTH_URL` | Origin used for auth callbacks | `http://localhost:3000` |
   | `NEXT_PUBLIC_APP_URL` | Canonical public origin | `http://localhost:3000` |
   | `MEDIA_STORAGE_DIR` | Upload directory | `./storage/uploads` |
   | `SEED_ADMIN_EMAIL` | First administrator email | your address |
   | `SEED_ADMIN_PASSWORD` | First administrator password, 10+ characters | a unique password |
   | `SEED_ADMIN_NAME` | Display name | `Site Administrator` |
   | `RESEND_API_KEY` | Optional transactional email key | from Resend |
   | `EMAIL_FROM` | Optional verified sender | `Nonprofit Resource Hub <noreply@example.org>` |

   Without `RESEND_API_KEY` and `EMAIL_FROM`, verification, reset, and invitation
   messages are stored in the server-only outbox instead of being sent. This is the
   tested local path. Never use production credentials in local development.

   `DATABASE_URL` is resolved relative to `prisma/schema.prisma`, so
   `file:./dev.db` creates `prisma/dev.db`.

3. Create the database schema:

   ```bash
   npm run db:migrate
   ```

   This applies the seven committed migrations and generates the Prisma client.

4. Create the first Super Administrator:

   ```bash
   npm run db:seed
   ```

   The seed is idempotent. If the email already exists, it confirms that account
   is an active `SUPER_ADMIN` and leaves its password unchanged.

5. Start the application:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:3000/sign-in` and sign in with the seed credentials.
   Staff accounts are created by an administrator. Public accounts can register at
   `/register`; they cannot enter `/admin` even if their profile role is
   "Organization administrator".

### Useful commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint, zero warnings allowed |
| `npm test` | Vitest integration and permission suite |
| `npm run smoke:admin` | HTTP smoke test of auth, admin routes, and public pages (server must be running) |
| `npm run db:migrate` | Create/apply migrations in development |
| `npm run db:deploy` | Apply committed migrations without generating new ones |
| `npm run db:seed` | Create or confirm the initial Super Administrator |
| `npm run db:studio` | Open Prisma Studio |
| `npm run check:links` | Crawl public routes for links, metadata, headings, and 404 behavior |

`npm run smoke:admin` reads `SMOKE_BASE_URL` (default `http://localhost:3000`)
and signs in with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.

---

## 3. Staff accounts and roles

Go to **Staff accounts → New user**. Every staff account needs a name, email,
initial password (minimum 10 characters), and role, and is explicitly stored with
`accountType = STAFF`. Deliver the initial password through a secure channel.
Staff can use the normal sign-in page and the CMS. Public accounts are a separate
account type and can never be promoted by changing a profile label.

### Role summary

| Capability | Super Admin | Administrator | Content Manager | Editor | Contributor |
|---|---|---|---|---|---|
| View dashboard and audit log | Yes | Yes | Yes | Yes | Dashboard only |
| Read all content | Yes | Yes | Yes | Yes | Own content only |
| Create content | Yes | Yes | Yes | Yes | Yes |
| Edit any content | Yes | Yes | Yes | Yes | No — own drafts/reviews only |
| Submit for review | Yes | Yes | Yes | Yes | Yes |
| Approve (`APPROVED`) | Yes | Yes | Yes | Yes | No |
| Publish / bulk publish / schedule | Yes | Yes | Yes | Yes | No |
| Archive / delete / restore revisions | Yes | Yes | Yes | No | No |
| Categories and tags | Yes | Yes | Yes | No | No |
| Glossary, templates, downloads, courses | Yes | Yes | Yes | No | No |
| Media upload | Yes | Yes | Yes | Yes | No |
| Delete media | Yes | Yes | Yes | No | No |
| Manage grant directory (`grants.manage`) | Yes | Yes | No | No | No |
| Manage users | Yes | Yes | No | No | No |
| Manage other Super Administrators | Yes | No | No | No | No |

Additional account rules:

- An Administrator cannot create, edit, suspend, or promote a Super Administrator.
- Nobody can change their own role or suspend their own account.
- At least one active Super Administrator must always remain.
- Suspending an account deletes all of its sessions immediately.
- Every account action is written to the activity log.

These rules are enforced in `src/server/users.ts`, not only by hiding buttons.
The capability matrix lives in `src/lib/permissions.ts`.

**Community Moderator.** A sixth staff role, `COMMUNITY_MODERATOR`, can open the
administration shell, view the community moderation queue and history, review or
dismiss reports, remove/restore community content, and suspend/reactivate public
accounts. It cannot read or edit CMS content, manage staff users, manage grants, or
suspend staff accounts. Create the account under **Staff accounts** and assign the
Community Moderator role; every moderation action is audited. Keep the role limited
to people who have agreed to the community guidelines and escalation process.

### Public accounts and organization oversight

Public registration creates an account with `accountType = PUBLIC`. Public users
can save content, use the dashboard, and create or join organizations, but they
have no CMS capability. Their dashboard profile role (Individual user, Nonprofit
founder, Organization administrator, Organization staff, Board member, Volunteer)
is only a self-description. Organization permissions are controlled separately by
the membership role assigned inside that organization.

Administrators with `users.manage` can use **Public accounts** to search by name or
email, filter by status or profile role, inspect memberships, and suspend or
reactivate an account. Suspension immediately deletes all sessions and prevents new
sessions. An account that is the sole owner of an organization cannot be suspended
until ownership is transferred.

**Account reports** shows user-submitted conduct reports. Closing a report as
Reviewed or Dismissed requires a short resolution note. A report is not a legal
finding; record what was checked and what action, if any, was taken. Reports are
audited and tied to the reviewing administrator.

**Email outbox** is a local-development aid, visible only to administrators. When
Resend is not configured, verification, password-reset, and organization invitation
messages are stored here. Treat the links as passwords: they are single-use and
expire. Never copy an outbox link into a public channel. When Resend is configured,
this table is not used for those messages.

Organization records are private and are never linked from public pages. EINs are
optional and masked for staff, board members, volunteers, and viewers; only owners
and administrators can see the full value. Owners manage member roles and removal,
and the last owner is protected from demotion, removal, and suspension.

### Public directory and community moderation

Owners and administrators publish an organization's directory profile at
**My dashboard → Public directory profile**. The form contains only public fields:
public name, logo, mission, website, city/state, category, service types, optional
organization size, public contact details, public social links, and an optional
tax-exempt disclosure. The private EIN, budget, employee/volunteer counts, internal
records, and membership list are never copied into the directory. Unpublishing the
profile returns it to a private draft; it does not delete the organization.

Community reports appear at **Community → Moderation** for Administrators, Super
Administrators, and Community Moderators. The queue shows the reported content,
reporter display name, target author account, and report reason. Record a decision
note when reviewing or dismissing. Remove content with a specific reason; restore
it only after review. Suspending a public account ends its sessions immediately and
blocks new ones; staff accounts must be handled through **Staff accounts**. The
moderation history is append-only in the audit log and includes content removals,
restorations, report decisions, and account status changes. Do not use moderation to
resolve legal, employment, or billing disputes.

---

## 4. Editorial workflow

Statuses: **Draft → In review → Approved → Published**, plus **Archived**.

| Status | Meaning | Who may assign it |
|---|---|---|
| Draft | Work in progress; private to authorized staff | Contributor and above |
| In review | Submitted for editorial review | Contributor and above |
| Approved | Accepted and ready to publish or schedule | Editor and above |
| Published | Live on the public site once `publishedAt` has passed | Editor and above |
| Archived | Removed from active work and public lists | Content Manager and above |

Contributors can see and edit only their own items. Editors and above can see and
edit everything, including other people's drafts.

### Publishing rules

- Published items require a short description of at least 10 characters and body
  content of at least 20 characters. The server rejects incomplete items.
- Publishing sets `publishedAt` automatically. A date in the future is rejected
  unless the item uses scheduling.
- To schedule: set status **Approved**, choose a future **Schedule for** time, and
  save. Due items are promoted to Published by a sweep that runs on admin requests
  and on visits to the public library (throttled to once per minute). No external
  cron is configured, so a completely idle site will publish on the next visit.
- Unpublishing sets `publishedAt` to null; the public URL immediately returns 404.
- Bulk publish is on every content list. It publishes up to 100 selected items
  with statuses Draft, In review, or Approved, skipping incomplete, archived, or
  inaccessible items. The result reports how many were published and skipped.

### Preview and history

- **Preview** opens a private rendering of the current saved content; it requires
  a staff session and is excluded from search engines.
- **History** lists every revision with version number, editor, timestamp, status,
  and note. **Restore** copies an older revision into a new revision and updates
  the content record; history is never rewritten.
- Every save creates a revision. Editors are recorded by user ID and name, and
  each mutation is also written to the activity log.

---

## 5. Editing content

The article editor includes:

- Title and URL slug (blank slug is generated from the title; duplicates get a
  numeric suffix).
- Short description used on cards and as the SEO description fallback.
- Markdown main content with a live preview. Raw HTML is not rendered.
- Content type, category, tags, featured image, and 2-letter state code.
- One author: the account that created the item. It is not reassigned through
  the editor.
- SEO title (70 characters) and SEO description (180 characters).
- Status, publication date, schedule time, last reviewed date, and sources.
- Sources and references, one per line.

Categories and tags must exist before they can be assigned. Create them under
**Organize**, then return to the editor.

Deleting content is a soft delete: the item disappears from admin lists and the
public site, the row and revisions remain in the database for audit, and there is
no restore-from-delete screen. Confirm the title before deleting. Archiving is the
reversible option for content you may want later.

### Templates, downloads, and courses

- A template or download can use a file already in the **Media library** or upload
  a new one directly from the editor. Images cannot be attached as downloads.
- The editor includes title, slug, description, library category, version, status,
  last-updated date, usage instructions, “what's inside” preview text, disclaimer,
  and the file. Templates require a category; the category is checked on the server.
- Uploads pass the same MIME, magic-byte, and 25 MB size validation as the media
  library. Replacing a file creates a new media asset; the old file remains in the
  library. The public link always serves the currently attached file.
- A published template/download appears at `/library/downloads` and has a detail
  page at `/library/downloads/[slug]`. The download link points at
  `/api/downloads/[id]`, which verifies the item is published, increments
  `downloadCount` atomically, and streams the file with `Content-Disposition:
  attachment` and `no-store`. PDF detail pages use
  `/api/downloads/[id]/preview`, which does not increment the counter.
- Any signed-in account, staff or public, can save documents from the library or
  detail page. Saved items appear at `/library/downloads/favorites` and in the
  account dashboard. Anonymous visitors are prompted to sign in.
- `npm run documents:import` builds and imports the seeded 50-document library. Use
  it only for the seeded catalog; admin uploads are the normal path for other files.
- **Courses** are delivered publicly at `/learning-center`. The editor supports
  title, slug, description, category, difficulty, target audience, learning
  objectives, estimated minutes, certificate enablement, featured image (validated
  media only), status, and ordered modules.
- Inside a course, add **modules**, then **lessons**. A lesson has a title, slug,
  summary, Markdown content, reading materials, estimated minutes, position, an
  optional approved YouTube or Vimeo URL, related published articles, related
  published templates, and additional downloadable resources. Do not paste a raw
  embed or an unapproved video host; the server rejects it.
- Use **Manage quiz** on a lesson to add an optional knowledge check. Every question
  needs at least two options and exactly one correct answer. The passing score is
  configurable. Editing or replacing a quiz deletes its prior attempts, so do this
  deliberately.
- A course can be published only when it has at least one module and every module
  has at least one lesson. Unpublishing removes public course and lesson access but
  retains learner records.
- **Learning data** shows enrollment, completion, certificate counts, completion
  rate, and recent enrollments. It is aggregate staff data; learner quiz answers
  and private activity are not shown.
- `npm run learning:import` loads the ten seeded courses. It updates the seed
  content, creates missing modules/lessons/quizzes, and preserves existing learner
  progress and quiz attempts. Normal course edits should be made in the admin.

### Glossary

Glossary terms have term, slug, definition, category label, source URL, and status.
They are managed in the CMS; the public `/glossary` page still renders the
Phase 1 static glossary and is not yet connected to these records.

### Grant directory

**Admin → Grant directory** manages the public `/funding` center. The directory is
manually curated and starts empty. Add a record only after reading the opportunity
on the funding organization's official page.

1. **Add grant.** Complete the official title, funder, category, factual
description, funding range, dates, recurrence, geography, eligible states and
organization types, eligibility requirements, required documents, and official
links. The official source URL is required; the application URL is optional when
the funder routes applicants through its main page.
2. **Set the correct status.** `Open`, `Upcoming`, `Closed`, or `Archived`. A past
deadline always displays as closed at read time, even if the stored status is stale.
Use `Archived` only when the listing should disappear from public search and detail
pages.
3. **Verify only after checking the source.** Marking a listing verified requires a
last-verified date. The quick verification action records today's date and clears a
review flag. An unverified listing remains public but carries a visible warning.
4. **Update deadlines through Edit.** Save the grant listing after changing the
deadline or deadline note. Do not leave an expired opportunity marked open.
5. **Flag incorrect information.** A review note hides the record from public search
and detail pages until the flag is cleared. Use this when the official page changed
or the listing cannot be confirmed. Clearing the flag restores the record; verifying
a corrected record also clears the flag.
6. **Archive expired records.** Archive removes a record from public view while
retaining it for administrative history. Restoring returns it to public view, where
read-time expiration still applies.

Every add, edit, verify, unverify, archive, restore, flag, and clear-flag operation
writes an audit entry. Only Administrators and Super Administrators have
`grants.manage`; Content Managers, Editors, Contributors, and public accounts do not.

Do not invent a grant, deadline, award range, eligibility rule, or application link.
Do not scrape a site in violation of its terms. A listing is informational and never
a guarantee of funding. Self-service applicant saves, shortlists, notes, requested
amounts, and awarded amounts are private to the account and are not visible in the
admin directory.

### Compliance resources and organization calendar

**Public compliance center.** `/compliance` links the federal guide and the state
directory. `/compliance/federal` carries eleven source-backed sections. Each one
states who the rule applies to, separates legal requirements from recommended
practices, and links an official source. `/state-resources` has a page for all 50
states and Washington, DC. Pennsylvania is the only fully reviewed profile; the
other pages are explicitly labeled official-link directories and must not be
described as legal summaries.

**Editing compliance content.** The public content lives in typed files:
`src/content/federal-compliance.ts`, `src/content/state-links.ts`, and
`src/content/state-resources.ts`. A content change is a code change with review.
When updating a rule, fee, or deadline:

1. Read the official government page or form instructions; record the exact URL.
2. Update the summary, `whoItAppliesTo`, details, review date, and fee source
   together. Do not add a fee without a source that states the amount.
3. Run `npm test` and `npm run check:links`; the tests assert 51 unique
   jurisdictions, seven sections per state, source URLs, and Pennsylvania fees.
4. Do not turn a directory-only state into a legal summary without a full review.

**Organization calendar.** Signed-in organization members use
`/dashboard/compliance`. Staff, administrators, and owners can add, edit, complete,
reopen, and delete entries; board members, volunteers, and viewers can view. The
calendar supports federal tax, state reporting, charitable solicitation, insurance,
board, grant, policy, and other dates. A legal-requirement entry requires an official
source URL. Reminders are in-app only. The platform never pre-fills an obligation or
copies one organization's dates into another organization.

---

## 6. Media library

Upload at **Media library → Upload**. Accepted types are validated twice: by the
declared MIME type and by the file's magic bytes.

| Type | Extensions | Maximum |
|---|---|---|
| Images | JPG, PNG, WebP, GIF | 10 MB |
| Documents | PDF, DOCX, XLSX, PPTX, CSV, TXT | 25 MB |

SVG, HTML, JavaScript, executables, archives, and files whose bytes do not match
their declared type are rejected. Empty files are rejected. Stored filenames are
random UUIDs; the original name is kept only as metadata.

Files live outside the public directory in `storage/uploads` (gitignored) and are
never served statically:

- Staff preview/download: `/api/media/[id]` — requires a signed-in account.
- Public featured image: `/api/public/media/[id]` — only for an image referenced
  as the featured image of published content.

Media referenced by content, a download, or a template cannot be deleted; remove
the reference first. Deleting media removes the database row and the file.

Uploads are stored on the local filesystem. This is suitable for one server only;
production needs shared object storage (see §9).

---

## 7. Security model

- **Authentication:** Better Auth email/password, Prisma adapter, 12-hour sessions
  refreshed hourly, HTTP-only cookies, origin validation. The rate limiter allows
  10 requests per 60 seconds per client. Public signup requires email verification;
  verification and reset links expire after one hour.
- **Two account types:** `STAFF` accounts may enter `/admin` when they hold an
  administrative role; `PUBLIC` accounts may use `/dashboard` but never the CMS.
  The public profile role is not authorization.
- **Route protection:** `/admin` and every child route require an active staff
  account; unauthenticated requests redirect to `/sign-in`. `/dashboard` requires
  any active session. Server actions and route handlers re-check independently.
- **Authorization:** every service call requires a staff capability from
  `src/lib/permissions.ts` or organization capability from
  `src/lib/organization-permissions.ts`. Client-supplied IDs and roles are never
  trusted. Organization queries require a current membership; contributors are
  scoped to their own content.
- **Suspension:** deleting all sessions and rejecting new sessions; a suspended
  account's dashboard requests resolve as signed out.
- **CSRF:** server actions are same-origin; auth endpoints reject foreign origins
  (verified: a login attempt with `Origin: https://attacker.example` returns 403).
- **Uploads:** allowlist + magic-byte validation + size limits + path traversal
  checks + randomized storage keys + `X-Content-Type-Options: nosniff`.
- **Audit trail:** logins are handled by Better Auth; CMS mutations write actor
  name, email, action, entity, summary, and timestamp. The activity page shows the
  latest 100 entries. Audit rows are not editable in the UI.
- **Safe rendering:** Markdown is rendered by `react-markdown` with raw HTML
  disabled; React escapes text.
- **No secrets in source:** all configuration is read from environment variables;
  `.env` is gitignored.

### Known security limitations

- Real inbox delivery is unverified in this environment. Without Resend
  credentials, only the local outbox is available; a real user cannot complete
  verification or reset until email is configured.
- No two-factor authentication.
- Account and organization deletion are not enabled. Organization records, reports,
  and audit history are retained.
- No per-account login lockout beyond the global rate limit.
- Audit rows are retained indefinitely with no export or retention policy.
- The app trusts its reverse proxy for HTTPS; deploy behind TLS.

---

## 8. Routine administration

### Add a staff member

1. **Staff accounts → New user**; choose the least-privileged role that fits.
2. Deliver the initial password securely.
3. Review the account at the next access review; suspend immediately on departure.

### Publish an article

1. **Articles → New article**.
2. Complete title, description, body, category, and at least one tag if desired.
3. Use **Preview** to check rendering.
4. Set status **In review** (Contributor) or **Published** (Editor and above).
5. Confirm it appears at `/library` and the public detail page.

### Correct a published article

1. Open the article, edit, and save; it stays published and the public page updates.
2. If the change is substantial, restore the previous revision from **History**.

### Remove something from the public site

- Preferred: set status **Archived** (Content Manager and above) or **Draft**.
- **Delete content** hides it from every list and keeps the audit record.

### Recover the administrator account

- If the seed account still exists: its password cannot be recovered, only replaced.
- Create a new Super Administrator: set `SEED_ADMIN_EMAIL` to a new address and a
  new `SEED_ADMIN_PASSWORD`, run `npm run db:seed`, then sign in and create/
  reassign accounts as needed. The seed never demotes existing accounts.
- Never delete `prisma/dev.db` to "reset a password"; that destroys all content.

### Back up

With the server stopped, copy both:

- `prisma/dev.db` (database)
- `storage/uploads/` (media and documents)

Restore by placing both back and running `npm run db:deploy`. Test a restore on a
copy before relying on it.

---

## 9. Before production

The local configuration is deliberately honest, not production-ready.

1. **Move to PostgreSQL.** Change the Prisma datasource provider, create a new
   baseline migration against an empty Postgres database, and verify every query
   and test. Do not edit the applied SQLite migrations. See `DATABASE_SCHEMA.md`.
2. **Move uploads to object storage.** The filesystem is not shared across
   instances or serverless deployments. Keep the same validation and authorization
   checks, and serve private files through signed, short-lived URLs.
3. **Configure email.** Password reset, verification, and invitations need a
   transactional provider and a verified sending domain. Until then, keep public
   registration closed.
4. **Run migrations as a deploy step:** `prisma migrate deploy`; seed only the
   initial administrator, through a one-time controlled job.
5. **Set a strong secret and HTTPS origin:** `BETTER_AUTH_SECRET` (32+ random
   bytes), `BETTER_AUTH_URL`, and `NEXT_PUBLIC_APP_URL`.
6. **Schedule the publication sweep.** The built-in sweep runs on requests; add a
   cron/worker that calls the same function for reliable scheduled publishing.
7. **Add monitoring and backups.** Error tracking, uptime checks, database
   backups with restore drills, and audit-log retention.
8. **Review roles and the audit log** after launch, and remove unused accounts.

The application does not claim these are done. The public site still carries the
Phase 1 draft legal pages and placeholder contact details; resolve those before
launch.

---

## 10. Troubleshooting

| Symptom | Cause / action |
|---|---|
| `/sign-in` says the email or password is wrong | Use the seed credentials from `.env`; passwords are case-sensitive. Check that the account is `ACTIVE`. |
| Redirected to `/sign-in` in a loop | `BETTER_AUTH_URL` must match the origin in the browser, including port. Restart after changing `.env`. |
| `BETTER_AUTH_SECRET is not set` | Add it to `.env` and restart. |
| Scheduled item did not publish | The sweep runs at most once per minute on admin or library requests; open `/admin` or `/library`, then check the item. |
| Upload rejected | Check type and size. The declared MIME type must match the file contents; rename alone does not convert a file. |
| Cannot delete media | It is used by content or a download; remove those references first. |
| `EPERM ... .next\trace` on Windows | A stale Next process is holding the build directory. Stop only the exact Next Node processes, then retry. |
| Content saved but the browser still shows "Saving…" | Fast Refresh rebuilt the page during submission. Reload; the database write and redirect target are correct. |
| Test database is stale | Tests recreate `prisma/test-cms.db` in global setup; run `npm test` again. |

---

## 11. Database and test summary

**Database:** SQLite for local development, Prisma 6.19, eight migrations, latest
`20261112215926_phase10_learning_center`.
Tables include `user`, `session`, `account`, `verification`, `category`, `tag`,
`content_tag`, `content`, `revision`, `glossary_term`, `media_asset`,
`document_category`, `download_asset`, `download_favorite`, `course`,
`course_module`, `course_lesson`, `course_lesson_article`,
`course_lesson_template`, `course_lesson_resource`, `course_enrollment`,
`course_lesson_progress`, `course_quiz`, `course_quiz_question`,
`course_quiz_option`, `course_quiz_attempt`, `course_certificate`,
`organization`, `organization_member`,
`organization_invitation`, `task`, `organization_resource`, `content_bookmark`,
`roadmap_step`, `compliance_reminder`, `compliance_deadline`, `learning_progress`,
`saved_calculator`, `account_report`, `grant_opportunity`, `grant_eligible_state`,
`grant_eligible_organization`, `grant_save`, `grant_application`,
`email_message`, and `audit_log`. Details and relationships are in
`DATABASE_SCHEMA.md`.

**Tests:** `npm test` runs Vitest integration tests against a separate SQLite
database. The suite covers each role, contributor ownership boundaries, workflow
transitions, publishing validation, revisions and restore, scheduling, bulk
publish, slug uniqueness, taxonomy, media storage/validation, downloads, document
categories, generated file signatures, library filters, favorites, glossary,
courses, course enrollment/progress, quizzes, certificate issuance and PDFs, user hierarchy, signup/verification/login, password reset, suspension,
organization isolation, all six organization roles, invitation lifecycle, personal
dashboard records, administrator report review, grant search and filters, saving and
shortlists, application tracking, grant expiration, verification, flags, archive
state, grant permissions, the 51-jurisdiction compliance dataset, compliance date
math, organization calendar CRUD/filtering, role permissions, and source validation.
`npm run smoke:admin` exercises real HTTP auth, redirects, all admin routes, public
library pages, origin rejection, and unpublished-content 404s against a running
server.

**Verified locally on 2026-11-12:** typecheck, lint, production build, 98 tests, and
47 HTTP smoke checks pass. Phase 9 also passed a 218-page public link/metadata crawl.
Earlier checks covered browser signup, outbox verification, organization creation,
shared task, roadmap save, invitation acceptance with masked EIN, settings update,
admin report review, public rendering, document-library downloads, tools, grant
search/filter behavior, and prior CMS checks. The Phase 9 implementation and
limitations are recorded in `PHASE9_REPORT.md`; the Phase 7 grant workflow is in
`PHASE7_REPORT.md`, and Phase 6 browser checks are in `PHASE6_REPORT.md`.
