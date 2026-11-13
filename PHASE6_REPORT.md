# Phase 6 Report — Accounts, Organizations, and Personalized Dashboards

**Date:** 2026-11-12  
**Version:** 0.7.0  
**Status:** Implemented and verified locally. Production infrastructure remains a
launch blocker.

## 1. What was delivered

Phase 6 extends the existing Better Auth/Prisma application; it does not replace it.

### Authentication and account lifecycle

- Public registration at `/register` with server-side Zod validation.
- Email verification required before sign-in; verification links expire after one hour.
- Sign-in, sign-out, and 12-hour database sessions with hourly refresh.
- Password reset by single-use email token; a successful reset revokes existing sessions.
- Password change from Account Settings, retaining the current session.
- Session list with revocation of every other session.
- A six-value profile label: Individual user, Nonprofit founder, Organization
  administrator, Organization staff, Organization board member, Volunteer.
- Explicit `accountType` separation: `STAFF` accounts may enter `/admin`;
  `PUBLIC` accounts may use `/dashboard` only.

### Organization profiles and workspaces

- Private profile: name, optional EIN, website, mission, state, city, type,
  tax-exempt status, incorporation date, size, annual operating budget range,
  employee count, and volunteer count.
- EIN values are never public. Owners and administrators with `organization.edit`
  can read the full value; other roles receive a masked display value.
- Multiple organizations per account, sorted by membership role, with a switcher.
- Membership roles are `OWNER`, `ADMIN`, `STAFF`, `BOARD_MEMBER`, `VOLUNTEER`,
  and `VIEWER`. These are the only source of organization permission.
- Owners can change roles and remove members. Admins can edit the profile, invite,
  create tasks, and share resources but cannot manage members.
- Invitations use random raw tokens, store only SHA-256 hashes, expire after seven
  days, are single-use, and require the signed-in account's email to match.
- The last owner cannot be removed, demoted, or suspended.
- Shared tasks and link/document resources are scoped to the organization and
  checked against current membership on every request.

### Personalized dashboard

1. **Overview** — organization summary, open tasks, due-soon reminders, saved
   resources, roadmap percentage, learning percentage, recent saves, and quick links.
2. **My Organization** — profile, team, invitations, shared tasks, resources,
   profile/task/resource progress, and organization switcher.
3. **Startup Roadmap** — 12 saved startup steps, checkboxes, private notes, and
   calculated completion percentage.
4. **My Tasks** — personal tasks plus shared tasks in organizations the account
   currently belongs to; completion toggles and deletion are scoped.
5. **Saved Articles** — bookmarks of published CMS guides/articles.
6. **Saved Documents** — favorited published templates/downloads.
7. **My Calculators** — pinned browser tools; entered numbers are never stored.
8. **Compliance Reminders** — user-created dates and notes, explicitly not legal
   deadlines or a determination.
9. **Learning Progress** — completed published guides and percentage of the
   published library.
10. **Account Settings** — name, profile role, password, active sessions, report
    form, and account-data explanation.

### Administrative oversight

- `/admin/members`: search public accounts, filter by status/profile role, inspect
  organization memberships and report counts, suspend/reactivate, with last-owner
  protection.
- `/admin/reports`: review or dismiss conduct reports with a mandatory resolution
  note; the reviewer and timestamp are recorded.
- `/admin/outbox`: local-only inspection of verification, reset, and invitation
  messages when Resend is not configured.
- Every account-status, organization, membership, task/resource, and report-review
  mutation writes an `AuditLog` entry.

## 2. Security properties

- Every public input is validated with Zod at the server boundary.
- Organization access is resolved from `OrganizationMember` using the session
  account, never from a client-supplied role or profile label.
- A non-member receives a generic not-found result for an organization; the API
  does not confirm that another tenant's organization exists.
- Organization tasks/resources are filtered by `organizationId`; assignees must be
  current members. A removed member cannot see the organization's shared tasks.
- Public accounts hold the historical required CMS `role = CONTRIBUTOR` but are
  rejected by `getCurrentUser()` because `accountType !== STAFF`.
- Suspended accounts have all sessions deleted and cannot create new ones.
- Verification, reset, and invitation links are single-use and expiring. Raw
  invitation tokens are never stored.
- Better Auth rate limiting (10 requests per 60 seconds), trusted-origin checks,
  HTTP-only cookies, and hashed passwords remain in force.
- Public organization data does not appear in any public route or sitemap.
- `robots.txt` excludes `/dashboard`, `/admin`, `/invite/`, `/sign-in`,
  `/forgot-password`, `/reset-password`, and `/verify-email`.

## 3. Email delivery

Two paths exist:

1. **Resend:** when both `RESEND_API_KEY` and `EMAIL_FROM` are set, verification,
   password-reset, and invitation messages are sent through Resend.
2. **Local outbox:** otherwise, formatted messages are stored in the server-only
   `EmailMessage` table and rendered at `/admin/outbox`.

The local outbox path was exercised end to end. **Real inbox delivery was not
tested** because no provider credentials or verified sending domain are configured
here. This is the principal remaining Phase 6 verification gap.

## 4. Automated verification

`npm test` — **69 passing tests across 6 files**:

| Area | Tests |
|---|---|
| Phase 6 auth, organizations, permissions, admin | 9 |
| CMS/admin services | 14 |
| Document library | 6 |
| Content workflow | 7 |
| Staff permissions | 7 |
| Phase 5 tools | 26 |

The Phase 6 suite (`tests/phase6-accounts.test.ts`) exercises:

- Signup creates an unverified `PUBLIC` account and a queued verification message;
  the real token verifies the account; sign-in then creates a database session.
- Password reset rejects a forged token, accepts the real token, and the new
  password signs in.
- A suspended account cannot create a session.
- Organization creation, owner role, EIN masking, and non-member denial.
- All six organization membership roles can view; admin edit succeeds; admin cannot
  manage members; staff/board/volunteer task creation; viewer task creation denied;
  viewer cannot complete another member's task; board resource sharing succeeds;
  volunteer resource sharing denied; sole owner cannot be removed.
- A profile role of `ORG_ADMIN` does not grant access without a membership.
- Invitation token is hashed, wrong-email acceptance is denied, the correct account
  accepts, and re-use is rejected.
- All six public profile roles persist; roadmap notes/percentage persist; personal
  tasks, reminders, calculator pins, article bookmarks, and learning marks persist.
- Administrators cannot suspend a sole owner; report review stores reviewer and
  resolution note.
- Revoking other sessions leaves the current session.

Other checks run for this phase:

- `npm run typecheck` — passed.
- `npm run lint` — passed with zero warnings.
- `npm run build` — passed; all dashboard, auth, invitation, and admin routes built.
- Production server started on port 3000 and answered HTTP 200.

## 5. Browser journey observed

The production build was exercised in the local browser at 1440 px:

1. `/register` accepted a new public account and redirected to the "check your
   email" state.
2. The local outbox verification link verified the email and redirected to
   `/dashboard?verified=1`.
3. The dashboard rendered all ten navigation sections and real zero states.
4. `/dashboard/organization` created "Riverbend Community Studio" with a private
   EIN, mission, city, and state; the owner saw the full EIN.
5. A shared task with a due date and notes was created and appeared in the
   organization workspace.
6. The roadmap accepted two completed steps and a private note; saving changed the
   dashboard to "2 of 12 steps complete" and 17%.
7. Account Settings saved the "Nonprofit founder" profile label; the sidebar
   updated immediately.
8. The owner invited a second account. The invitation page showed the correct
   organization, invited email, role, expiry, and inviter. After the second account
   registered and verified, accepting the invitation added it as Staff.
9. The Staff member could view the organization and could add/complete shared tasks
   but saw a **masked EIN** and no invitation controls.
10. A Super Administrator session reached `/admin`; public-account search showed
    both accounts and their organization roles; a conduct report was reviewed with
    a resolution note and the reviewed state was persisted.
11. The dashboard was checked at 390, 768, 1024, and 1440 CSS pixels. No horizontal
    page overflow was found. The mobile dashboard navigation was corrected to scroll
    horizontally instead of stacking the entire dashboard menu, and the organization
    summary card now stacks its action at narrow widths.

Screenshots captured during this journey:

- `phase6-organization-top.png` — owner organization workspace, full EIN, team,
  shared task creation.
- `phase6-member-org.png` — Staff workspace with masked EIN and accepted-invitation
  notice.
- `phase6-admin-reports.png` — reviewed account report with administrator attribution.
- `phase6-dashboard-390-fixed.png` — corrected 390 px dashboard layout.

The screenshots include a browser overlay badge; it is not part of the application.

## 6. Known limitations

- Real email delivery is unconfigured and therefore unverified.
- SQLite and local filesystem uploads remain development-only. The application is
  not production-ready until PostgreSQL, shared object storage, and verified email
  are in place.
- Account email changes and account deletion are not implemented.
- Organization deletion and ownership-transfer screens are not implemented; sole
  owners are protected by refusing suspension/removal.
- Organization invitations cannot be resent from the UI; create a new invitation.
- Entered calculator values are never saved; only the tool pin is stored.
- The compliance reminders are user-created planning notes, not a verified
  regulatory deadline engine.
- The manual browser journey is not yet a CI browser test; the automated suite
  covers the same authorization boundaries at the service layer.
- The fixed 390 px layout was rechecked after the navigation and summary-card
  corrections; the browser screenshot is visual evidence, not a CI regression test.

## 7. Production follow-ups

1. Migrate to PostgreSQL and rerun the full suite.
2. Configure Resend (or another provider) with a verified domain; test real
   verification, reset, and invitation delivery, including failure handling.
3. Move uploads to shared object storage.
4. Add monitoring, backups, restore drills, and an audit-retention policy.
5. Add a dedicated end-to-end browser runner before relying on the manual journey
   for release regression testing.
