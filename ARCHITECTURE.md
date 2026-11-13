# ARCHITECTURE.md — Application Architecture

> **Status (2026-11-13):** Phases 1–12 are implemented and deployed on Freebuff Sites
> with D1 and R2. The public website,
> the content management system and admin panel, the nonprofit knowledge center, the
> document and template library, ten interactive nonprofit tools, public accounts
> with private organization workspaces, the grant and funding center, the
> federal/state compliance resource center with an organization compliance calendar,
> the public nonprofit directory with a moderated community, the nonprofit learning
> and training center, and launch-readiness discovery, contact, newsletter, privacy,
> and analytics controls are live at
> https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page.
> Public accounts use the same Better Auth infrastructure as staff but are separated
> by `accountType`; the six profile labels never grant access. Organization access
> comes only from `OrganizationMember` and is enforced in services. Funding
> opportunities are curated manually; no external feed or scraper is implemented.
> Compliance obligations are never generated or assigned automatically. Public
> directory profiles are a separate projection from private `Organization` records;
> community bodies are plain text and are rendered escaped. Learning courses are
> delivered publicly, while enrollment, lesson progress, quiz attempts, completion,
> and certificates are private to each learner.

## 1. Current state

| Area | Finding |
|---|---|
| Framework | Next.js 15.5.29 (App Router), React 19.3, TypeScript 5.9 strict |
| Styling | Tailwind CSS 3.4 with tokens in `tailwind.config.ts` and `src/app/globals.css` |
| Database | SQLite (`prisma/dev.db`) through Prisma 6.19; local development only |
| Migrations | Ten migrations, latest `20261113100000_phase12_launch` |
| Authentication | Better Auth 1.7.21, email/password, verification, reset, database sessions; staff and public accounts |
| Authorization | Staff matrix in `src/lib/permissions.ts`; organization matrix in `src/lib/organization-permissions.ts`; both enforced in services |
| Backend | Server actions for CMS mutations; route handlers for auth, media, downloads |
| File storage | Local filesystem under `storage/uploads` (gitignored), validated allowlist |
| Public content | `/library`, `/library/category/[slug]`, `/library/[slug]`, `/library/downloads`, and `/library/downloads/[slug]` read published CMS records; 50 sourced guides and 50 generated document templates. `/funding` and its six category pages read curated grant records; `/funding/opportunity/[slug]` renders a detail page. Seven static funding guides live under `/funding/education`. `/compliance`, `/compliance/federal`, `/state-resources`, and `/state-resources/[state]` render typed federal and 51-jurisdiction resources; only Pennsylvania is editorially developed. `/learning-center`, `/learning-center/[slug]`, and `/learning-center/[slug]/lessons/[lessonSlug]` render ten published courses with safe Markdown, approved video embeds, related published articles/templates, and knowledge checks; learner records stay private. |
| Email | Resend when `RESEND_API_KEY` and `EMAIL_FROM` are set; otherwise server-only outbox inspected at `/admin/outbox` |
| Tests | Vitest 3.2 (119 integration tests) and an HTTP smoke script |
| Hosting | Not configured; verified locally with `next dev` |
| Environment | Windows, Node 20.17.0, npm 10.8.2; no Docker, no local PostgreSQL |

## 2. Architecture

```
Browser
  ├── Public site (server components; no account required)
  │     ├── Phase 1 static guides, glossary, search, legal pages
  │     └── /library (dynamic) ── published CMS content + downloads
  ├── /register, /verify-email, /forgot-password, /reset-password
  │     └── Better Auth email/password + verification/reset tokens
  ├── /dashboard (any active public or staff session)
  │     ├── personal roadmap, tasks, reminders, saves, learning, settings
  │     ├── /dashboard/organization ── OrganizationMember-scoped workspace
  │     └── /dashboard/compliance ── OrganizationMember-scoped manual calendar
  ├── /learning-center ── published course catalog, course detail, lesson detail
  │     └── enrollment, progress, quiz attempts, and certificates require an account
  └── /admin (staff session + capability required)
        ├── Server components: dashboard, lists, editors, history, users, audit,
        │   public accounts, reports, email outbox
        └── Server actions
              └── src/server/* services
                    ├── requireCapability / membership checks  server-side authorization
                    ├── Prisma ── SQLite (prisma/dev.db)
                    ├── storage/uploads (images and documents)
                    └── AuditLog (durable administrative trail)

Route handlers
  /api/auth/[...all]        Better Auth (sign-in, sign-out, session)
  /api/media/[id]           authenticated file access
  /api/public/media/[id]    featured image of published content only
  /api/downloads/[id]       published download, increments count, streams file
  /api/downloads/[id]/preview  published PDF, inline preview, no count increment
  /api/learning/certificates/[id]  authenticated learner certificate PDF
```

No client component makes an authorization decision. The UI uses the same
capability helpers to hide unavailable navigation and controls, but every read and
mutation re-checks the session and capability on the server.

### Why these choices

| Decision | Rationale | Alternatives considered |
|---|---|---|
| Next.js App Router | Public SEO pages and authenticated administration in one deployable app; server components keep database code off the client | Separate CMS application (more deployment and auth surface); SPA (worse SEO) |
| SQLite for local development | This workstation has no PostgreSQL service or Docker; SQLite allows real persistence and tests immediately | Managed Postgres (requires an account and network); in-memory data (not real) |
| Prisma | Typed schema, migrations, relations, and a path to PostgreSQL | Hand-written SQL (more error-prone); another ORM (no advantage here) |
| Better Auth | Email/password, DB sessions, rate limiting, Prisma adapter, no vendor lock-in | Auth.js (less built-in rate limiting); managed auth (external dependency) |
| Admin-provisioned staff accounts; self-service public accounts | Staff access remains deliberately provisioned; public accounts verify their email before sign-in | A single open account pool (public users could inherit CMS access) |
| Unified `Content` model | Six editorial types share one workflow, editor, revision, and audit implementation; a type discriminator prevents six copies | One table per type (duplicated logic, harder cross-type lists) |
| Separate `DownloadAsset` | Downloads have a file, version, and download counter, unlike articles | Reusing `Content` with polymorphic files (weaker constraints) |
| Markdown, no raw HTML | Editors need structure without allowing script injection | Rich-text HTML (sanitizer required); plain text (poor structure) |
| Local filesystem for uploads | Honest single-server implementation with real validation and authorization | Fake object-storage integration; base64 in the database (poor fit) |

## 3. Directory structure (actual)

```
/
├── ADMIN_GUIDE.md  AGENTS.md  PROJECT_PLAN.md  ARCHITECTURE.md
├── DATABASE_SCHEMA.md  CHANGELOG.md  TODO.md
├── .env.example  .gitignore  eslint config  next.config.ts  package.json
├── prisma/
│   ├── schema.prisma               # source of truth
│   ├── seed.ts                     # idempotent initial Super Administrator
│   ├── content/                    # typed Phase 3 guide seeds, sources, categories
│   ├── documents/                  # typed Phase 4 document catalog and categories
│   ├── migrations/                 # ten committed migrations
│   ├── dev.db                      # gitignored local database
│   └── test-cms.db                 # gitignored test database
├── scripts/
│   ├── check-links.mjs             # public route crawler
│   ├── import-phase3.ts            # validated, idempotent knowledge-center import
│   ├── import-phase4.ts            # validated document generator/importer
│   ├── document-builders.ts        # real DOCX, XLSX, and PDF generation
│   └── smoke-admin.mjs             # HTTP auth/admin smoke test
├── storage/uploads/                # gitignored media and documents
├── tests/
│   ├── global-setup.ts             # recreates and migrates the test DB
│   ├── permissions.test.ts
│   ├── content.test.ts
│   ├── phase4-documents.test.ts
│   ├── phase5-tools.test.ts
│   ├── phase6-accounts.test.ts
│   ├── phase7-grants.test.ts
│   ├── phase8-compliance.test.ts
│   ├── phase9-directory-community.test.ts
│   ├── phase10-learning.test.ts
│   ├── phase11-security.test.ts
│   ├── phase12-launch.test.ts
│   └── admin-services.test.ts
└── src/
    ├── app/
    │   ├── (site)/                 # public layout and pages
    │   │   ├── library/            # dynamic published library and downloads
    │   │   ├── tools/              # ten browser-only calculators and planners
    │   │   ├── funding/            # directory, category pages, detail, education
    │   │   ├── compliance/          # federal guide and compliance hub
    │   │   ├── state-resources/     # 51 jurisdiction profiles
    │   │   ├── directory/           # public organization profiles and search
    │   │   ├── community/           # moderated discussions, guidelines, members
    │   │   ├── resources/          # Phase 1 static guides
    │   │   └── glossary/ search/ about/ contact/ privacy/ terms/
    │   ├── (auth)/sign-in/         # sign-in, verification, password recovery
    │   ├── (site)/register/        # public registration
    │   ├── (site)/invite/[token]/  # invitation review and acceptance
    │   ├── dashboard/              # account and organization workspace
    │   ├── admin/                  # protected CMS
    │   │   ├── layout.tsx          # session guard and admin shell
    │   │   ├── page.tsx            # dashboard
    │   │   ├── articles/ guides/ tutorials/ resource-pages/
    │   │   ├── state-resources/ announcements/
    │   │   ├── content/new/ content/[id]/ content/[id]/preview/
    │   │   ├── content/[id]/history/
    │   │   ├── glossary/ templates/ downloads/ courses/
    │   │   ├── grants/               # curated funding directory and review
    │   │   ├── community/            # report queue, removal, suspension, history
    │   │   ├── categories/ tags/ media/ users/ activity/
    │   │   └── actions are imported from src/server/actions
    │   ├── api/
    │   │   ├── auth/[...all]/route.ts
    │   │   ├── media/[id]/route.ts
    │   │   ├── public/media/[id]/route.ts
    │   │   ├── directory/[slug]/logo/route.ts
    │   │   └── downloads/[id]/route.ts
    │   ├── sitemap.ts  robots.ts  not-found.tsx  error.tsx
    ├── components/
    │   ├── admin/                  # shell, nav, forms, lists, badges, Markdown
    │   ├── tools/                  # calculator and generator interfaces
    │   ├── auth/  layout/  ui/  home/  search/
    ├── content/                    # Phase 1 guides, glossary, library data, funding,
    │                                # and Phase 8 federal/state compliance resources
    ├── lib/
    │   ├── auth.ts  auth-client.ts  permissions.ts
    │   ├── cms-schemas.ts          # Zod input schemas
    │   ├── compliance/             # date math, constants, and Zod schemas
    │   ├── funding/                # grant constants, category catalog, Zod schemas
    │   ├── media-validation.ts     # MIME + magic bytes + size
    │   ├── tools/                  # pure calculators, roadmap, policy, meeting, cost logic
    │   ├── prisma.ts  slug.ts  format.ts  seo.ts  site.ts
    └── server/
        ├── auth.ts                 # current user from request headers
        ├── authorization.ts        # Actor, requireCapability, ownership
        ├── content.ts  taxonomy.ts  media.ts  glossary.ts
        ├── downloads.ts  documents.ts  courses.ts  users.ts  dashboard.ts  audit.ts
        ├── grants.ts               # public search, tracking, admin curation
        ├── compliance.ts           # organization-scoped calendar CRUD and stats
        ├── errors.ts
        └── actions/                # content, taxonomy, media, glossary, grants,
                                    # compliance, downloads, courses, users, auth
```

## 4. Rendering and data flow

| Route | Rendering | Data source | Protection |
|---|---|---|---|
| `/`, `/resources`, `/resources/[slug]`, `/glossary`, `/about`, `/privacy`, `/terms` | Static | TypeScript modules and JSX | Public |
| `/search` | Server-rendered per request | Static search index filtered in the browser | Public |
| `/library` | ISR, 5-minute revalidate | Published `Content` + published download count | Public |
| `/library/category/[slug]` | On-demand ISR, 5-minute revalidate | Category + published guides in it | Public; unknown category → 404 |
| `/library/[slug]` | `force-dynamic` | Published content by slug, related content | Public; unpublished → 404 |
| `/library/downloads` | `force-dynamic` | Published categorized `DownloadAsset` records, categories, search/filter | Public |
| `/library/downloads/[slug]` | `force-dynamic` | Published document, file, category, related documents | Public; unpublished → 404 |
| `/library/downloads/favorites` | `force-dynamic` | `DownloadFavorite` for the signed-in staff account | Signed-in staff; otherwise redirect to sign-in |
| `/funding`, `/funding/[category]` | `force-dynamic` | Public `GrantOpportunity` records, excluding archived, expired-as-open, and flagged records | Public; derived status and filters |
| `/funding/opportunity/[slug]` | `force-dynamic` | One public grant, official links, verification, and viewer-private tracking state | Public; archived/flagged -> 404 |
| `/funding/education`, `/funding/education/[slug]`, `/funding/resources` | Static | Typed funding guide and resource modules | Public |
| `/compliance`, `/compliance/federal` | Static | Typed federal compliance sections and source links | Public |
| `/state-resources`, `/state-resources/[state]` | Static with `generateStaticParams` | 51 typed jurisdiction records; Pennsylvania detail and directory-only profiles | Public; unknown state -> 404 |
| `/directory`, `/directory/[slug]` | `force-dynamic` | Published `OrganizationPublicProfile` records only; explicit public-field select | Public; unpublished -> 404 |
| `/community`, `/community/discussions`, `/community/discussions/[slug]` | `force-dynamic` | Non-removed discussions, replies, reactions, follows, saves, and reports | Public reads; posting and reactions require an active account |
| `/community/members/[id]` | `force-dynamic` | Opted-in community display name and bio only | Public; hidden profile -> 404 |
| `/dashboard/directory` | `force-dynamic` | Membership-verified organization's public profile | `organization.view`; owners/admins may edit and publish |
| `/dashboard/community` | `force-dynamic` | Account-private posts, saves, follows, and categories | Signed-in active account |
| `/admin/community` | `force-dynamic` | Community report queue, content removal state, suspended accounts, audit history | Staff account type + `community.moderate` |
| `/api/directory/[slug]/logo` | Route handler | Logo referenced by a published directory profile | Public; unpublished or non-image -> 404 |
| `/dashboard/compliance` | `force-dynamic` | `ComplianceDeadline` scoped to one membership-verified organization | Any active member; staff+ can mutate |
| `/dashboard/compliance/[id]` | `force-dynamic` | One organization deadline plus edit/complete/delete controls | Any active member; staff+ can mutate |
| `/dashboard/grants` | `force-dynamic` | `GrantSave` + `GrantApplication` scoped to the signed-in account | Signed-in active account; ownership rechecked |
| `/admin/grants`, `/admin/grants/new`, `/admin/grants/[id]` | `force-dynamic` | Curated grant records, states, audiences, flags, verification | Staff account type + `grants.manage` |
| `/sitemap.xml` | `force-dynamic` | Static routes + published content, document, and public grant detail URLs | Public |
| `/register`, `/verify-email`, `/forgot-password`, `/reset-password` | Server actions + Better Auth endpoints | Better Auth + `EmailMessage`/Resend | Public |
| `/sign-in` | Client form, server auth endpoint | Better Auth | Public |
| `/dashboard/**` | Dynamic server components | Account-scoped services and `OrganizationMember` for organization data | Any active session; each service re-checks ownership |
| `/invite/[token]` | Dynamic server component | Hashed invitation | Public page; acceptance requires the invited signed-in account |
| `/admin/**` | Dynamic server components | Services scoped by the current staff actor | Staff account type + role + layout guard |
| `/api/media/[id]` | Route handler | `MediaAsset` + file | Any signed-in staff member |
| `/api/public/media/[id]` | Route handler | Image used by published content | Public, published reference required |
| `/api/downloads/[id]` | Route handler | Published `DownloadAsset`; increments counter and records consenting download analytics | Public; unpublished → 404 |
| `/api/analytics/event` | Route handler | Validated aggregate analytics event | Same-origin + analytics consent |
| `/contact` | Server action with service | Durable `ContactSubmission` + optional notification email | Public; honeypot + rate limit |
| `/newsletter`, `/newsletter/confirm`, `/newsletter/unsubscribe` | Server action/route handlers | Double opt-in `NewsletterSubscriber` with hashed tokens | Public; rate limit + consent |
| `/cookies` | Static page + client preferences | Analytics consent choice | Public |
| `/admin/contact`, `/admin/newsletter`, `/admin/analytics` | Dynamic admin pages | Inquiries, subscriber consent state, aggregate events | Staff + specific capability |
| `/api/downloads/[id]/preview` | Route handler | Published PDF `DownloadAsset`; no counter increment | Public; non-PDF or unpublished → 404 |
| `/api/auth/[...all]` | Better Auth handler | `user`, `session`, `account` | Origin-checked |

Public library reads require `status = PUBLISHED`, `deletedAt = null`, and
`publishedAt <= now`. Direct slug access cannot bypass this. Public grant reads
require `archivedAt = null`, `status != ARCHIVED`, and `needsReview = false`; their
effective status is derived from dates at read time, so an expired record cannot
render as open. Saved grants and application records are account-private and never
appear in public queries.

## 5. Authentication and authorization

### Authentication

- Better Auth is mounted at `/api/auth/[...all]` with the Prisma adapter.
- Email/password only; minimum 10 characters; sessions expire after 12 hours and
  refresh hourly.
- Session cookies are HTTP-only and set by Better Auth. `nextCookies()` is the last
  plugin so server actions can set cookies.
- Rate limit: 10 requests per 60 seconds per client. Better Auth applies it to
  sign-up, sign-in, verification, and reset endpoints.
- Trusted origin is `BETTER_AUTH_URL` (fallback `NEXT_PUBLIC_APP_URL`). Foreign
  origins are rejected by Better Auth.
- `requireEmailVerification` is true for public signup. Verification and reset
  tokens expire after one hour; reset revokes existing sessions.
- A `session.create` database hook rejects suspended accounts. Suspension also
  deletes all existing sessions.
- `accountType = STAFF` plus an administrative role is required for `/admin`.
  Public accounts retain the historical default CMS role `CONTRIBUTOR` but can
  never pass `getCurrentUser()`.
- Email delivery uses Resend when both `RESEND_API_KEY` and `EMAIL_FROM` are set;
  otherwise messages are stored in `EmailMessage` for local testing.

### Roles and capabilities

Defined once in `src/lib/permissions.ts`:

`SUPER_ADMIN`, `ADMIN`, `COMMUNITY_MODERATOR`, `CONTENT_MANAGER`, `EDITOR`,
`CONTRIBUTOR`.

Capabilities cover dashboard viewing, content read/create/edit/review/publish/
delete/restore, taxonomy, glossary, downloads, courses, media upload/delete, user
management, `grants.manage`, `community.moderate`, and audit viewing. The role-to-capability matrix is
documented in `ADMIN_GUIDE.md` §3 and enforced by `requireCapability` in every
service. Only Administrators and Super Administrators have `grants.manage`; public
accounts and content roles are denied. `COMMUNITY_MODERATOR` receives dashboard,
community moderation, and audit viewing only; it has no content, user-management, or
grant capability.

Additional rules:

- Contributors see and edit only their own content (`canAccessContent`).
- Editors and above can access all content.
- Only Super Administrators can create or manage other Super Administrators.
- Administrators cannot change their own role or suspend themselves.
- At least one active Super Administrator must remain.
- Suspension revokes all sessions.

### Enforcement layers

1. `src/app/admin/layout.tsx` redirects unauthenticated requests to `/sign-in`.
2. Each page resolves the current user and checks the capability needed to render.
3. Each server action resolves the actor again and calls a service.
4. Each service calls `requireCapability` and scopes queries; route handlers check
   authentication themselves.
5. Hiding a link is presentation only and is never the security boundary.

### Organization authorization

`OrganizationMember.role` is the only source of organization access. The matrix
in `src/lib/organization-permissions.ts` controls viewing, profile editing, member
invitations/management, task creation/management, resource sharing/management, and
compliance calendar viewing/management (`organization.compliance.view` for all
members, `organization.compliance.manage` for staff and above).
Every service resolves the membership by `(organizationId, accountId)` and returns
a generic not-found error when the account is not a member. Owners are the only
role that can change roles or remove members. Removing, demoting, or suspending the
last owner is rejected. The profile label (`memberRole`) chosen in account settings
is self-description only and is never consulted for authorization.

EIN values are stripped before a workspace is returned unless the membership role
has `organization.edit`; other members receive a masked display value. Organization
records never appear in public routes. Invitation tokens are random, stored only as
SHA-256 hashes, expire after seven days, are single-use, and must match the signed-in
account's verified email.

## 6. Editorial workflow and revisions

- Statuses: `DRAFT`, `IN_REVIEW`, `APPROVED`, `PUBLISHED`, `ARCHIVED`.
- Contributors may assign Draft and In review; Editors add Approved and Published;
  Content Managers and above also add Archived.
- Published content requires a description of at least 10 characters and a body of
  at least 20 characters.
- Publishing sets `publishedAt`; unpublishing clears it.
- Scheduling stores a future `scheduledFor` with status Approved. A sweep promotes
  due items, throttled to once per minute. It runs on admin requests and on public
  library visits, so scheduled content does not require an external cron (adding
  one is still recommended in production).
- Every save writes a `Revision`. Restoring an old revision writes a new revision;
  history is append-only from the interface's perspective.
- Bulk publish handles up to 100 items, skips ineligible or incomplete records, and
  reports published/skipped counts.
- Soft-deleted content keeps its row, revisions, and audit trail but is excluded
  from all lists and public routes.

## 7. Media and downloads

1. The upload form posts a `File` plus alt text to a server action.
2. `validateUpload` checks declared MIME type, magic bytes, size, and filename.
3. The buffer is written under a random UUID filename inside `MEDIA_STORAGE_DIR`.
4. A `MediaAsset` row records the original filename, MIME type, size, alt text, and uploader.
5. Content can reference an image as its featured image; downloads reference a
   document. The Phase 4 admin editor can upload a new file directly or select an
   existing media-library file.
6. Staff access goes through `/api/media/[id]`; public featured images go through
   `/api/public/media/[id]`, which requires a published referencing item.
7. `/api/downloads/[id]` atomically increments `downloadCount` only for published
   items, then streams the file as an attachment with `no-store`.
8. `/api/downloads/[id]/preview` streams a published PDF inline for the detail-page
   iframe and does not increment the counter.
9. Deletion is blocked while a media asset is referenced by content, a template,
   or a download. A deleted download cascades its favorites; a deleted document
   category sets the download's category to null.

## 8. Audit trail

`AuditLog` stores denormalized actor name/email (so history survives account
deletion), action, entity type, entity ID, human-readable summary, and timestamp.
Services write entries for content create/update/publish/delete/restore/schedule,
taxonomy, media, glossary, downloads, courses, and user changes. The activity page
shows the latest 100. Audit rows are not mutable through the UI.

## 9. SEO and accessibility

**SEO:** per-page metadata and canonicals; published library metadata from CMS SEO
fields with fallbacks; `Article` JSON-LD on CMS content; `DigitalDocument` JSON-LD on
document details; `BreadcrumbList` JSON-LD from the shared page hero; a generated
Open Graph image and Twitter card; dynamic sitemap including published guides,
categories, documents, grants, directory profiles, discussions, courses, and tools;
previews are private and noindex; unpublished content returns 404. `/admin`,
`/dashboard`, `/api`, `/search`, `/invite`, `/newsletter`, favorites, member profiles,
and discussion edit/new routes are excluded from the sitemap and emit
`X-Robots-Tag: noindex, nofollow`.

**Accessibility:** skip link, landmarks, one `h1` per page, labeled controls, visible
focus rings, keyboard-operable mobile navigation, status text in addition to color,
responsive tables/lists, and reduced-motion support. The CMS was visually checked at
1440 px and its navigation at 390 px. No automated axe audit has been run.

**Gaps:** no formal screen-reader review, no automated accessibility audit, and the
public Phase 1 glossary is not yet connected to CMS glossary records.

## 10. Configuration

| Variable | Purpose | Exposure |
|---|---|---|
| `DATABASE_URL` | Prisma SQLite connection | server |
| `BETTER_AUTH_SECRET` | Session signing secret (32+ bytes) | server |
| `BETTER_AUTH_URL` | Auth origin and trusted origin | server |
| `NEXT_PUBLIC_APP_URL` | Canonical public origin for metadata/sitemap | public |
| `MEDIA_STORAGE_DIR` | Upload directory | server |
| `RESEND_API_KEY` | Transactional email provider key | server |
| `EMAIL_FROM` | Verified sender address | server |
| `CONTACT_EMAIL` | Contact notification destination | server |
| `ANALYTICS_RETENTION_DAYS` | First-party analytics retention (30–3650) | server |
| `SEED_ADMIN_EMAIL` | Initial administrator email (seed only) | server |
| `SEED_ADMIN_PASSWORD` | Initial administrator password (seed only) | server |
| `SEED_ADMIN_NAME` | Initial administrator display name (seed only) | server |

`.env.example` is the source of truth. `.env` is gitignored. Production-only names
(PostgreSQL, email, object storage, monitoring) are listed there as not yet read.

## 11. Error handling and observability

- `src/app/not-found.tsx` and `src/app/error.tsx` provide styled fallbacks.
- Services throw typed `ForbiddenError`, `NotFoundError`, and `ValidationError`;
  actions convert expected failures into user-facing form messages.
- Server actions never expose stack traces or database errors.
- First-party, consent-gated analytics writes aggregate `AnalyticsEvent` rows and
  irreversible visitor-key hashes; it does not store IP addresses, user agents,
  referrers, account IDs, or advertising identifiers. `npm run analytics:prune`
  enforces retention.
- Contact and newsletter failures are caught so a provider outage does not lose the
  persisted inquiry or subscription. Account-status changes also remain valid when
  notification email is unavailable.
- No error monitoring or structured request logging is installed.
- `console.error` is used only for sitemap database failure, the analytics prune
  script, and Next's own output.

## 12. Testing and verification

| Check | Command | Result |
|---|---|---|
| Type safety | `npm run typecheck` | Passing |
| Lint | `npm run lint` | Passing |
| Production build | `npm run build` | Passing |
| Integration/permission and tool tests | `npm test` | 119 passing |
| HTTP auth/admin smoke | `npm run smoke:admin` | Prior phase: 47/47; not rerun in Phase 12 |
| Public crawler | `npm run check:links` | Public pages passing (title, description, one h1, links, anchors) |
| Browser | Manual at 1440/390 px | Phase 12 public navigation, contact/newsletter/cookie pages, consent, search analytics, admin analytics, and noindex verified; earlier phase journeys remain recorded |

The test suite uses `prisma/test-cms.db` and `storage/test-uploads`, both gitignored.
Tests call services directly with real database records, so authorization is tested
at the layer that enforces it. The smoke script additionally proves the HTTP
redirects, session cookie, origin rejection, and unpublished 404s.

## 13. Deployment

Deployed on Freebuff Sites (Cloudflare Workers via OpenNext) at
https://site-7073b2bb840a4b45bf2a115b006f86c8.freebuff.page, with a published preview at
https://site-2786b2e694bd48878128c16c4b46f750.freebuff.page.

- D1 (`DB`) stores application data and R2 (`FILES`) stores uploads and documents.
- Prisma uses `engineType = "client"` with `@prisma/adapter-d1`; local development uses
  SQLite with `@prisma/adapter-better-sqlite3`.
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `NEXT_PUBLIC_APP_URL` are configured per
  environment. `NEXT_PUBLIC_APP_URL` is inlined at build time.
- Both environments were seeded once through a temporary protected bootstrap route. The
  route and its seed payload were removed and return 404.

Remaining operational work:

1. A verified transactional email provider; the Resend adapter is implemented but real inbox delivery is unverified.
2. D1/R2 backups, retention, and an observed restore drill.
3. Error monitoring, uptime checks, and alerting.
4. A scheduled publication job (the request-driven sweep is a fallback) and a scheduled `analytics:prune` job.
5. Legal/editorial review before unrestricted public launch.

See `DEPLOYMENT.md`, `PRODUCTION_CHECKLIST.md`, and `LAUNCH_GUIDE.md` for the
hosted deployment runbook and remaining launch gates.

## 14. Known limitations

1. SQLite and local filesystem storage are single-instance development choices.
2. Email delivery is unverified. Verification, password reset, invitations,
   contact notifications, newsletters, and account notices use the local outbox
   until Resend is configured and a domain is verified.
3. Account and organization deletion/transfer are not implemented. Organization
   invitations cannot be resent from the interface; create a fresh invitation.
4. The glossary remains the Phase 1 static page; CMS glossary terms are managed but
   not yet connected to a public glossary route.
5. Search covers the static index, including the ten seeded course titles, but not
   CMS records or every course created later.
6. Scheduled publication is request-driven, not a guaranteed cron.
7. Legal pages require review by counsel before launch; they are not a substitute
   for entity-specific advice.
8. No production monitoring, automated accessibility audit, or end-to-end browser
   test suite. Analytics is first-party and consent-gated.
9. Interactive tool inputs/results are browser-only. Accounts can pin a tool and see
   it in the dashboard, but the numbers entered are never saved.
10. State filing-fee defaults in the startup cost estimator are a 2026 planning
    snapshot, not a live official fee lookup. Users must verify current fees.
