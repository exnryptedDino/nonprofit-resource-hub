# Phase 8 Report — State Resources and Nonprofit Compliance Center

**Version:** 0.9.0
**Completed:** 2026-11-12
**Scope:** federal compliance education, all 50 states plus Washington, DC, a fully
developed Pennsylvania profile, and an organization-scoped compliance calendar.

---

## 1. What shipped

### Public compliance center

| Route | Purpose |
|---|---|
| `/compliance` | Hub linking the federal guide, the 51-jurisdiction state directory, and the compliance calendar |
| `/compliance/federal` | Eleven source-backed federal compliance sections with requirements, recommended practices, audience, sources, and review date |
| `/state-resources` | State directory with all 50 states plus DC, coverage labels, and a featured Pennsylvania profile |
| `/state-resources/[state]` | One statically generated page per jurisdiction |
| `/dashboard/compliance` | Membership-scoped month calendar, organization filter, upcoming/past-due list, and add form |
| `/dashboard/compliance/[id]` | Deadline detail, edit, complete/reopen, and delete |

The public pages are static or statically generated. The authenticated calendar is
dynamic and every request re-checks organization membership.

### Federal guide

`src/content/federal-compliance.ts` contains exactly eleven sections:

1. IRS tax-exempt status
2. 501(c)(3) organizations
3. EIN requirements
4. Form 1023
5. Form 1023-EZ
6. Form 990
7. Form 990-EZ
8. Form 990-N
9. Unrelated business income
10. Federal employment requirements
11. Federal grant compliance

Each section has a summary, a “who this applies to” explanation, a list of legal or
regulatory requirements, a separate list of recommended practices, optional fee
notes, at least one official source, and the shared review date. The page links the
IRS, eCFR, DOL, USCIS, OSHA, and Grants.gov, and carries the informational-not-legal-
advice notice. Requirement and practice columns are visually and textually distinct.

### All 51 jurisdictions

`src/content/state-links.ts` contains one record per state and DC. Each record has a
two-letter code, name, slug, optional state filing/charity/tax links, an IRS
state-specific page, and an employment link. `src/content/state-resources.ts`
produces seven sections per jurisdiction:

1. Nonprofit incorporation
2. Secretary of State and business filing resources
3. State charitable solicitation registration
4. State tax exemption
5. Annual filing obligations
6. State employment resources
7. State-specific nonprofit guidance

Every section carries:

- the applicable jurisdiction (the state page and IRS record);
- a “who this applies to” statement;
- an official source link, or an explicit IRS fallback when a direct state link is
  not available;
- a last-reviewed date;
- a coverage label.

**Only Pennsylvania is a reviewed legal summary.** The other 50 jurisdictions are
labeled **official-link directory**. Their copy explicitly says the platform has not
verified the state’s incorporation rules, charity thresholds, tax exemptions, annual
deadlines, or fees, and directs the reader to the official office. No fee amount or
deadline is invented for a directory-only state. Washington, DC carries one verified
charity-license fee from the DC Department of Licensing and Consumer Protection and
is otherwise directory-only.

### Pennsylvania profile

Pennsylvania is the first fully developed state profile. It covers:

- **Incorporation:** Articles of Incorporation — Nonprofit (DSCB:15-5306/7102), the
  docketing statement, the official **$125** nonrefundable filing fee, and the
  newspaper-publication requirement.
- **Department of State:** Bureau of Corporations and Charitable Organizations,
  business filing portal and entity search, and the separate charities system.
- **Charitable solicitation:** Solicitation of Funds for Charitable Purposes Act,
  Form BCO-10, initial-registration timing, fiscal-year-based renewal, the certificate
  and automatic extension, and the verified **$15 / $100 / $150 / $250** fee tiers.
  The section also explains BCO-23 and BCO-9 and the scaled financial-statement
  requirements.
- **Department of Revenue:** state tax administration and the warning that federal
  501(c)(3) recognition does not automatically establish every Pennsylvania
  exemption.
- **Sales-tax exemption:** the separate **REV-72** application through myPATH or
  paper, supporting documents, and the limited scope of the exemption. The page does
  not claim a blanket exemption from every state or local tax.
- **Annual reporting:** the January 1–June 30 corporate annual-report window, the
  **$0** nonprofit fee, the first-report rule, and the separate charity renewal and
  purely-public-charity registration.
- **Employer requirements:** UC registration within 30 days after covered services
  are first performed, quarterly UC filing, new-hire reporting within 20 days,
  workers’ compensation under the Workers’ Compensation Act, the reimbursable-employer
  option, and separate federal employment obligations.
- **Charitable resources:** Department of State charity guides, the PA Business
  One-Stop Shop, and the IRS Pennsylvania page.

Every statement is tied to a stored official URL, and the verified fees each carry a
source URL. The profile is informational, not legal or tax advice.

### Organization compliance calendar

`ComplianceDeadline` is organization-owned. It records:

- title and optional notes;
- one of eight types: federal tax, state reporting, charitable solicitation,
  insurance renewal, board meeting, grant reporting, policy review, or other;
- a date-only UTC due date;
- one of three classifications: legal requirement, recommended practice, or
  organizational date;
- an optional in-app reminder interval (0–365 days before);
- an optional official source URL;
- completion timestamp, creator, and timestamps.

Calendar features:

- month grid with previous, next, and “this month” navigation;
- every day shows up to three entries and a remaining count;
- add, edit, complete/reopen, and delete;
- upcoming/past-due list for the next 90 days plus anything overdue;
- organization filter across all organizations the account belongs to;
- open, overdue, this-month, reminders-due, and completed counts;
- visual distinction for completed items and deadline types;
- legal-requirement entries are rejected without an `http(s)` official source URL.

**No obligations are generated.** A new organization’s calendar is empty. The
platform does not read a state profile, infer a filing, copy another organization’s
dates, or assign a deadline based on tax status, revenue, employees, grants, or
location. Every entry is a date the organization chose to record.

**Permissions.** `organization.compliance.view` is granted to every organization
role. `organization.compliance.manage` is granted to `OWNER`, `ADMIN`, and `STAFF`.
Board members, volunteers, and viewers can read but cannot add, edit, complete, or
delete. Non-members receive a generic not-found response. Reads and writes resolve
the membership in the service layer; a client-supplied organization ID is not proof
of access. Every mutation writes an `AuditLog` entry.

**Reminders.** The calendar computes a reminder date and highlights it in the UI.
It does not send email, SMS, or push notifications. Personal reminders remain a
separate account-scoped feature and are not used for organization deadlines.

### Data model and migration

Migration: `20261112203407_phase8_compliance`

- `ComplianceDeadlineType`
- `ComplianceClassification`
- `ComplianceDeadline` with organization and creator relations, indexes on
  `(organizationId, dueDate)`, `(organizationId, completedAt)`, and
  `(organizationId, type)`

`ComplianceDeadline` cascades when its organization is deleted. The creator relation
is restrictive, consistent with the application’s account-suspension policy.

---

## 2. Source and editorial standard

- Federal statements link the IRS, eCFR, DOL, USCIS, OSHA, or Grants.gov.
- Pennsylvania statements link the current `pa.gov` Department of State, Department
  of Revenue, or Department of Labor & Industry page or the official form.
- Directory-only states begin with the IRS State Links directory and the official
  state filing, charity, tax, and workforce destinations.
- The platform does not present a secondary blog, law firm, or commercial service as
  an official source.
- A legal requirement in the calendar needs a source URL; a recommended practice or
  organizational date does not.
- Review dates are visible on the public pages and every state/calendar record.

### External-link audit

A one-off audit extracted **299 unique URLs** from the federal and state source
files. Dead links found during the audit were replaced, including:

- the IRS Form 1023 and 1023-EZ pages;
- the IRS employment-tax page;
- the Alaska, Iowa, Montana, Nebraska, and Tennessee tax destinations;
- state filing, charity, and workforce links for Arkansas, Iowa, Kansas, Louisiana,
  Maine, Michigan, Montana, New Hampshire, New Mexico, Utah, Virginia, West
  Virginia, North Carolina, and Missouri;
- the Wyoming workforce destination.

After the fixes, the checker reported only responses from government sites that block
automated HEAD requests (403/999) or sites whose HEAD response differs from a normal
browser GET. Those URLs remain official destinations; no automated browser monitor
runs on a schedule. This is recorded as a limitation rather than claiming every
government server returned 200 to a bot.

---

## 3. Verification

Performed against the production build on 2026-11-12:

| Check | Result |
|---|---|
| `npm run typecheck` | Passed |
| `npm run lint` | Passed, zero warnings |
| `npm run build` | Passed; 98 static pages generated, including all 51 state profiles |
| `npm test` | Passed, **89 tests across 8 files** |
| `npm run check:links` | Passed, **214 public pages** with one `h1`, title, description, and no broken internal links or anchors |
| `npm run smoke:admin` | Passed, **43 HTTP checks**, including compliance hub, federal guide, state index, Pennsylvania, California, and signed-in `/dashboard/compliance` |
| Sitemap | Contains the compliance hub, federal guide, state index, and exactly **51 state profile URLs** |
| Database migration status | Six migrations found; database schema up to date |
| Authenticated populated-calendar rendering | Passed against the production server with a temporary organization and legal deadline; the title, calendar grid, add form, legal classification, official source, reminder badge, and no-auto-assignment notice all rendered. Temporary records were removed. |

The Phase 8 tests cover:

- 51 unique jurisdictions and route slugs, including DC;
- seven sections and at least one source per jurisdiction section;
- Pennsylvania detail, verified fee tiers, BCO-10, REV-72, annual-report window,
  and employer timing;
- directory-only labeling and an explicit no-unverified-rules statement;
- eleven federal sections with requirements, practices, audience, and official
  sources;
- UTC month ranges, six-week grids, leap year, invalid dates, and month shifting;
- due today, overdue, upcoming, completed, and reminder-date calculations;
- empty-calendar behavior and no automatic assignment;
- create, edit, reminder, complete/reopen, delete, organization filtering, and audit
  entries;
- staff management and board/volunteer/viewer read-only permissions;
- non-member denial and cross-organization isolation;
- legal-requirement source validation, invalid dates, and reminder bounds;
- separation from the existing personal reminder service.

### What was not done

- No full visual browser click-through or screenshot review of every state page.
  Public navigation and metadata were checked with the crawler; the authenticated
  calendar’s rendered HTML was inspected against the production server.
- No email/SMS/push reminder delivery.
- No external-link monitoring cron.
- Only Pennsylvania has an editorially developed legal summary.

---

## 4. Known limitations and next work

1. **State coverage is intentionally uneven.** Fifty jurisdictions are official-link
   directories. Developing another state requires the same source review as
   Pennsylvania, including fees and deadlines; do not fill gaps from memory.
2. **No automatic obligation engine.** A future requirement library would need a
   reviewed jurisdiction/category/frequency model and a product decision about
   whether to generate per-organization instances. Phase 8 deliberately does not.
3. **In-app reminders only.** Transactional email or push delivery is deferred.
4. **Compliance content is code-managed.** It is not editable in the CMS. This keeps
   sources and review dates under code review but means a content editor needs a
   deploy.
5. **SQLite and the local filesystem remain development-only.** PostgreSQL, shared
   object storage, transactional email, HTTPS, monitoring, and tested backups remain
   production launch blockers.
6. **Government sites can block bots.** Link checks should use a browser-capable
   monitor if continuous external verification is required.

---

## 5. Files added or changed

**Added**

- `src/content/federal-compliance.ts`
- `src/content/state-links.ts`
- `src/content/state-resources.ts`
- `src/lib/compliance/constants.ts`
- `src/lib/compliance/dates.ts`
- `src/lib/compliance/schemas.ts`
- `src/server/compliance.ts`
- `src/server/actions/compliance.ts`
- `src/components/compliance/compliance-calendar.tsx`
- `src/components/compliance/deadline-fields.tsx`
- `src/app/(site)/compliance/page.tsx`
- `src/app/(site)/compliance/federal/page.tsx`
- `src/app/(site)/state-resources/page.tsx`
- `src/app/(site)/state-resources/[state]/page.tsx`
- `src/app/dashboard/compliance/page.tsx`
- `src/app/dashboard/compliance/[id]/page.tsx`
- `tests/phase8-compliance.test.ts`
- `prisma/migrations/20261112203407_phase8_compliance/migration.sql`
- `PHASE8_REPORT.md`

**Changed**

- `prisma/schema.prisma`
- `src/lib/organization-permissions.ts`
- `src/server/organizations.ts`
- `src/app/sitemap.ts`
- `src/lib/navigation.ts`
- `src/lib/dashboard-navigation.ts`
- `src/components/layout/header.tsx`
- `src/components/layout/footer.tsx`
- `tests/helpers.ts`
- `scripts/check-links.mjs`
- `scripts/smoke-admin.mjs`
- `AGENTS.md`, `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`,
  `ADMIN_GUIDE.md`, `CHANGELOG.md`, `TODO.md`
- `package.json`, `package-lock.json`
