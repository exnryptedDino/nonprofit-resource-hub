# Phase 9 Report — Nonprofit Directory and Moderated Community

**Version:** 0.10.0
**Completed:** 2026-11-12
**Scope:** searchable public organization profiles, a moderated community, opt-in
community privacy controls, reporting, moderation, and public-account suspension.

---

## 1. What shipped

### Public nonprofit directory

| Route | Purpose |
|---|---|
| `/directory` | Search and filter published organization profiles |
| `/directory/[slug]` | Public profile with mission, logo, location, contact, socials, and optional tax-status disclosure |
| `/api/directory/[slug]/logo` | Serves a logo only while its profile is published |
| `/dashboard/directory` | Organization-scoped draft, publish, unpublish, logo, and public-field editor |

Search supports name/mission/city text, state, one of twelve organization
categories, service type, and a voluntarily disclosed organization size. Results are
limited to `published = true`; a draft or unpublished profile returns 404. An empty
directory stays empty: no sample organizations were created.

The public page uses only `OrganizationPublicProfile` fields. The following private
`Organization` fields are absent from public selects and pages:

- EIN
- annual budget range
- employee and volunteer counts
- incorporation date
- internal organization ID
- memberships and invitations
- private tasks, resources, and compliance records

A profile may publish a tax-exempt disclosure only when the organization explicitly
checks the disclosure control and chooses a status. Otherwise the public page says
“Not publicly disclosed.” The logo path reuses the existing MIME/magic-byte/size
validation and accepts raster images only.

**Permissions:** the organization must have a workspace. `OWNER` and `ADMIN` have
`organization.edit` and can manage the public profile. Other members can view the
organization status but receive a read-only message and cannot save. Outsiders get a
generic not-found response. Publishing also requires a real organization type, a
mission, a city, a category, and at least one public contact method.

### Community

| Route | Purpose |
|---|---|
| `/community` | Topic overview, recent activity, guidelines summary |
| `/community/discussions` | Search, category filters, sort, pagination, topic follow |
| `/community/discussions/new` | Create a discussion |
| `/community/discussions/[slug]` | Post, replies, reactions, follow, save, report, reply |
| `/community/discussions/[slug]/edit` | Author-only discussion editing |
| `/community/members/[id]` | Opt-in public community profile |
| `/community/guidelines` | Rules, reporting, moderation, privacy, and rate limits |
| `/dashboard/community` | Private list of own posts, saves, follows, and categories |

All eight requested categories are present: General discussion, Questions and
answers, Resource sharing, Nonprofit technology, Grant writing, Leadership,
Volunteer management, and Announcements. Only accounts with `community.moderate` can
create an Announcement; ordinary members can read and reply to one.

Signed-in active accounts can:

- create discussions and replies;
- edit their own discussion or reply;
- react with Like, Helpful, or Celebrate;
- follow or unfollow a discussion;
- follow or unfollow a category;
- save or unsave a discussion; and
- report a discussion or reply with a category and explanation.

### Privacy

`User` now has three community-only fields:

- `communityDisplayName` — the name shown on community content;
- `communityBio` — an optional public profile bio; and
- `communityProfileVisible` — explicit opt-in to a public member page.

Account settings explain the boundary. If no display name is set, posts show
“Community member.” If the profile is hidden, there is no member page and author
links disappear; the chosen display name can still appear on the author's posts.
Legal account names, email addresses, and organization memberships are never selected
for a public post, member page, or directory profile. Community authors are not
linked to organizations automatically.

### Moderation

A new staff role, `COMMUNITY_MODERATOR`, has `dashboard.view`,
`community.moderate`, and `audit.view`. It has no content, grant, or user-management
capability. Administrators and Super Administrators also hold
`community.moderate` through the full capability matrix.

`/admin/community` provides:

- counts for open reports, removed discussions, removed replies, and suspended public
  accounts;
- a report queue filtered by Open, Reviewed, or Dismissed;
- the reported plain-text content, content author account, reporter display name,
  report category, and report explanation;
- review/dismiss decisions with a required note;
- content removal with a required reason and restoration;
- public-account suspension or reactivation with a required reason;
- the current list of suspended public accounts; and
- a moderation history sourced from `AuditLog` entries beginning `community.`.

Suspending a public account updates `User.status` and deletes all its sessions.
Staff accounts cannot be suspended from community moderation. Removed content is
soft-hidden; the record, reports, and audit history remain. Removal does not delete
private conversations because the community has no private-message system.

### Anti-abuse and safe rendering

- Bodies are normalized to plain text; control characters and excessive blank lines
  are removed.
- React renders user text as escaped text nodes. No raw HTML or Markdown execution is
  used for community content.
- Resource links and directory social/website fields must be complete `http(s)` URLs.
- The service layer limits accounts to 5 discussions/replies per ten minutes and 10
  reports per hour. Limits are enforced in `src/server/community.ts`, not just in the
  UI.
- Exact duplicate discussions/replies within 24 hours are rejected; duplicate open
  reports for the same target are rejected.
- More than three URLs, long repeated-character patterns, and all-caps posts over 200
  characters are rejected.
- Self-reports are rejected; reporting does not grant control over the author's
  account.
- Every moderation mutation writes an audit entry.

### Data model

Migration: `20261112213512_phase9_directory_community`

- `OrganizationCategory`, `NonprofitServiceType`
- `CommunityCategory`, `CommunityReactionType`, `CommunityReportCategory`,
  `CommunityReportStatus`
- `OrganizationPublicProfile`
- `CommunityDiscussion`, `CommunityReply`
- `CommunityDiscussionReaction`, `CommunityReplyReaction`
- `CommunityDiscussionFollow`, `CommunityCategoryFollow`, `CommunityDiscussionSave`
- `CommunityReport`
- Community privacy fields on `User`; `COMMUNITY_MODERATOR` on `AdminRole`

The migration is committed. The test database is recreated and migrated by
`tests/global-setup.ts`.

---

## 2. Verification

| Check | Result |
|---|---|
| `npm run typecheck` | Passing |
| `npm run lint` | Passing, zero warnings |
| `npm run build` | Passing; 103 pages generated |
| `npm test` | 98 tests across 9 files passing |
| Phase 9 tests | 9 passing |
| `npm run smoke:admin` | 47 HTTP checks passing |
| `npm run check:links` | 218 public pages; one h1/title/description each; no broken links, anchors, or metadata |
| Public HTTP | `/directory`, `/community`, and `/community/guidelines` returned 200 |
| Admin HTTP | `/admin/community` returned 200 for the seeded administrator |

Phase 9 tests cover:

- draft invisibility, publish, search, and unpublish;
- public projection excludes EIN, budget, counts, and organization ID;
- search by name, city, state, category, service type, and size;
- read-only organization members and outside-organization denial;
- unclassified organization publication denial;
- public contact and tax-disclosure validation;
- create, reply, edit-own, cross-author denial, reactions, follows, saves, and
  privacy-hidden/hidden profiles;
- duplicate/spam/announcement/rate-limit behavior;
- reports, duplicate reports, self-reports, moderator queue access, and decision
  notes;
- removed-content hiding and restoration;
- public-account suspension, session blocking, restoration, and staff-account
  rejection; and
- role capability separation.

No fake users, fake posts, fake conversations, or sample directory organizations
were seeded.

---

## 3. Limitations and follow-up

- Community search uses SQLite `contains`; no fuzzy search or full-text index.
- Followed discussions do not send email or push notifications.
- Community posts do not accept attachments. Resource links are separate validated
  URLs.
- Users cannot delete their own posts outright; they can edit them and moderators can
  remove them. There is no account-deletion flow.
- Moderation history is audit-backed and capped to the newest 100 entries in the
  admin UI; retention/export policy is not defined.
- Report and posting limits are database-count based and suited to the current
  single-instance SQLite deployment; a shared rate-limit store is required before
  horizontal production deployment.
- Directory logos remain in local storage after replacement/removal until a cleanup
  job is added. They are no longer served once unlinked.
- SQLite and local filesystem storage remain development-only, as in earlier phases.
- No scheduled moderation, link monitoring, appeals workflow, or notification
  delivery exists yet.

See `CHANGELOG.md`, `TODO.md`, and `PROJECT_PLAN.md` for the production-readiness
follow-ups.
