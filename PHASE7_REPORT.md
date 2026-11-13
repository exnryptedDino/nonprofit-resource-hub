# Phase 7 Report — Nonprofit Grant and Funding Center

**Date:** 2026-11-12
**Version:** 0.8.0
**Status:** Implemented locally and verified. Production infrastructure and real grant
data remain outside this phase.

## 1. What was built

The funding center is a manually curated directory at `/funding` with six funding
sections, fundraising resources, seven grant-writing guides, account-private
shortlists and application tracking, and an administrator curation console.

### Public routes

| Route | Purpose |
|---|---|
| `/funding` | Full searchable grant directory, summary counts, all-filter view |
| `/funding/federal` | Federal funding section and guidance |
| `/funding/state` | State funding section |
| `/funding/foundations` | Foundation grants |
| `/funding/corporate` | Corporate grants |
| `/funding/local-community` | Local community grants |
| `/funding/sponsorships` | Sponsorship opportunities |
| `/funding/resources` | Fundraising resources, tools, templates, official guidance |
| `/funding/education` | Seven grant-writing guides |
| `/funding/education/[slug]` | Individual funding guide |
| `/funding/opportunity/[slug]` | Grant detail, official links, verification, private tracking panel |

### Account routes

| Route | Purpose |
|---|---|
| `/dashboard/grants` | Private saved grants, shortlist, application status, deadlines, notes, requested and awarded funding |

### Admin routes

| Route | Purpose |
|---|---|
| `/admin/grants` | Search, filter, and review all records, including archived and flagged records |
| `/admin/grants/new` | Add a manually sourced opportunity |
| `/admin/grants/[id]` | Edit, verify, update deadlines, archive/restore, flag, and clear flags |

## 2. Data model

Five tables and six enums were added in migration
`20261112195208_phase7_grants`:

- `GrantOpportunity` — title, slug, funder, category, description, geographic scope
  and eligibility, amount range and note, opening/deadline dates and deadline note,
  recurrence, eligibility requirements, required documents, official application
  and source URLs, verification state/date, stored status, review flag, archive
  date, timestamps, creator/updater/flagger.
- `GrantEligibleState` — normalized state eligibility.
- `GrantEligibleOrganization` — normalized applicant-type eligibility.
- `GrantSave` — account save and shortlist state, composite `(userId, grantId)`.
- `GrantApplication` — one private tracker per account and grant with all seven
  statuses, personal deadline, notes, requested amount, awarded amount, submission
  and decision timestamps.

Enums: `GrantCategory`, `GrantStatus`, `GrantRecurrence`,
`GrantGeographicScope`, `GrantOrganizationType`, `GrantApplicationStatus`.

## 3. Directory and filtering

The directory supports:

- Keyword search across title, funder, and description.
- State filter, including national opportunities and normalized state eligibility.
- Geographic coverage (national, multi-state, statewide, regional, local).
- Grant category.
- Eligible organization type.
- Funding amount bands.
- Application status (`Open`, `Upcoming`, `Closed`).
- Deadline window (next 30 days, next 90 days, rolling/no deadline).
- Eligibility keyword search.

The filter form uses a GET request so results are linkable and refresh-safe. Each
category page fixes its category server-side rather than trusting a query string.

## 4. Expiration and data quality

- Public opportunities require an official source URL. The form and Zod schema
  reject missing or malformed URLs.
- `effectiveGrantStatus()` derives status at read time. A deadline before the
  current UTC day is always `CLOSED`, regardless of the stored status.
- Archived records are removed from public search and detail pages.
- Records flagged for incorrect information are withheld from public search and
  detail pages. Verifying a corrected record clears the flag.
- Unverified records are visible but carry an explicit warning. Verified records
  show their last-verified date.
- A verified record must have `lastVerifiedAt`; an unverified record must not.
- The directory is not seeded. No fake opportunities, amounts, deadlines, or
  application links exist in the development database.
- Official links open in a new tab with `rel="noopener noreferrer"`.
- Detail pages and listing cards state that a listing is not a guarantee of funding.
- There is no scraping integration or external feed.

## 5. Personal tracking and permissions

- Saves, shortlists, application status, personal deadlines, notes, requested
  funding, and awarded funding are account-private and never included in public or
  admin directory queries.
- The workspace is scoped by the authenticated account ID; another account cannot
  see the records. Phase 7 tests verify two-account isolation.
- Application statuses are exactly: Researching, Preparing, Submitted, Under
  Review, Awarded, Declined, Withdrawn.
- Removing a saved grant does not destroy an existing application record; tracking
  history remains available.
- Grant administration uses a new `grants.manage` capability. Only Administrator
  and Super Administrator roles receive it. Content Manager, Editor, Contributor,
  and public accounts are denied.
- Administrative mutations are audited: create, update, verify, unverify, archive,
  restore, flag, and clear flag.

## 6. Tests

`tests/phase7-grants.test.ts` adds 9 tests to the existing suite (78 total):

1. Search and every required filter.
2. Stale open record with a passed deadline resolves closed and is excluded from
   open results.
3. Archived and flagged records are hidden publicly while retained for admins.
4. Invalid grant records are rejected (verification without date, expired open,
   missing source, invalid multi-state coverage).
5. Saves, shortlist state, and account isolation.
6. All seven application statuses, deadlines, notes, requested and awarded funding.
7. Application tracking remains after removing the saved grant.
8. `grants.manage` role restrictions.
9. Full administration lifecycle, verification, flagging, and audit entries.

`tests/helpers.ts` deletes Phase 7 tables before test users so reset ordering stays
valid with foreign keys.

## 7. Verification actually run

| Check | Result |
|---|---|
| `npm run typecheck` | Passed |
| `npm run lint` | Passed, zero warnings |
| `npm test` | Passed, 78 tests across 7 files |
| `npm run build` | Passed; all funding routes compiled, seven education guides statically generated |
| `npm run check:links` | Passed, 100 pages; single h1/title/description; no broken links or anchors |
| `npm run smoke:admin` | Passed 37/37 HTTP checks, including `/funding`, `/funding/education`, `/admin/grants`, and `/admin/grants/new` |
| Route statuses | 200 for all six category pages, resources, education, and first guide; 404 for a nonexistent granting slug; 307 for signed-out `/dashboard/grants` |
| Production server | Running at `http://localhost:3000`; preview registered at `/funding` |

The production server uses the development database. It was not reseeded with grant
records. The grant detail page compiled and its data/service behavior is covered by
tests, but no populated detail page was loaded in the browser because that would
require creating a fake opportunity, which this phase explicitly forbids. The admin
create/edit forms were rendered through HTTP smoke checks, but a full browser form
submission was not exercised. These are the remaining verification limitations.

## 8. Files added or changed

**Added**

- `prisma/migrations/20261112195208_phase7_grants/migration.sql`
- `src/lib/funding/constants.ts`
- `src/lib/funding/schemas.ts`
- `src/content/funding-guides.ts`
- `src/server/grants.ts`
- `src/server/actions/grants.ts`
- `src/components/funding/grant-card.tsx`
- `src/components/funding/grant-filters.tsx`
- `src/components/funding/grant-results.tsx`
- `src/components/funding/grant-status-badge.tsx`
- `src/components/funding/grant-tracking.tsx`
- `src/components/admin/grant-form.tsx`
- `src/app/(site)/funding/page.tsx`
- `src/app/(site)/funding/[category]/page.tsx`
- `src/app/(site)/funding/opportunity/[slug]/page.tsx`
- `src/app/(site)/funding/resources/page.tsx`
- `src/app/(site)/funding/education/page.tsx`
- `src/app/(site)/funding/education/[slug]/page.tsx`
- `src/app/dashboard/grants/page.tsx`
- `src/app/admin/grants/page.tsx`
- `src/app/admin/grants/new/page.tsx`
- `src/app/admin/grants/[id]/page.tsx`
- `tests/phase7-grants.test.ts`
- `PHASE7_REPORT.md`

**Changed**

- `prisma/schema.prisma`
- `src/lib/permissions.ts`
- `src/lib/navigation.ts`
- `src/lib/dashboard-navigation.ts`
- `src/lib/admin-navigation.ts`
- `src/components/layout/footer.tsx`
- `src/components/home/funding-center.tsx`
- `src/app/sitemap.ts`
- `tests/helpers.ts`
- `scripts/smoke-admin.mjs`
- `AGENTS.md`, `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`,
  `ADMIN_GUIDE.md`, `CHANGELOG.md`, `TODO.md`
- `package.json`, `package-lock.json`

## 9. Remaining limitations

1. **No live grant source.** The directory must be populated manually from official
   sources. There is no API, feed, or scraper. Any future feed requires a terms
   review, a stable data contract, source attribution, and a re-verification plan.
2. **Empty launch state.** No real opportunities were added in this phase. The
   administrator must add and verify them before the directory is useful.
3. **SQLite/local storage.** Production still requires PostgreSQL, shared object
   storage, verified transactional email, monitoring, and backups.
4. **No automated freshness reminders.** A verification date is visible, but there
   is no scheduled job notifying an editor when a listing is old. This belongs with
   the later notification phase.
5. **No populated browser detail check.** See §7.
6. **No bulk import/export or external integrations.** Deliberately out of scope.
