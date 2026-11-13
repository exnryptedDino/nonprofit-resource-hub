# Phase 10 Report — Nonprofit Learning and Training Center

**Version:** 0.11.0
**Completed:** 2026-11-12
**Scope:** public courses and lessons, private learner progress, knowledge checks,
participation certificates, admin authoring, aggregate completion data, and an
initial ten-course catalog.

---

## 1. What shipped

### Public routes

| Route | Purpose |
|---|---|
| `/learning-center` | Ten-category catalog with search, category/difficulty filters, course cards, and certificate explanation |
| `/learning-center/[slug]` | Course objectives, audience, modules, lessons, enrollment, progress, resume, and certificate state |
| `/learning-center/[slug]/lessons/[lessonSlug]` | Markdown lesson, approved video, reading materials, related articles/templates, navigation, completion, and knowledge check |
| `/api/learning/certificates/[id]` | Authenticated learner's certificate PDF; 401 when signed out, 404 for another learner's certificate |

### Learner routes and records

| Route / model | Purpose |
|---|---|
| `/dashboard/learning` | Enrolled courses, active/completed counts, progress, resume links, certificates, and older guide-reading history |
| `/dashboard/learning/certificates/[id]` | Private certificate view with print and PDF actions |
| `CourseEnrollment` | One private enrollment per account/course |
| `CourseLessonProgress` | One completion mark per account/lesson; reopening deliberately removes the mark |
| `CourseQuizAttempt` | Stored score, pass state, answers, and timestamp |
| `CourseCertificate` | Participation record with recipient/course snapshots and unique number |

The learner flow is:

1. Enroll from a course or lesson.
2. Mark lessons complete or reopen them.
3. Resume the first unfinished lesson from the course, dashboard, or catalog.
4. Take an optional knowledge check for any lesson that has one.
5. Complete every lesson and pass every attached quiz.
6. Receive the course completion timestamp and, when enabled, a certificate.

Course progress counts lesson completion. A course can show 100% lessons complete
while a quiz is still unpassed; the completion timestamp and certificate remain
locked until every quiz passes. The lesson page explains this state rather than
inventing completion.

### Admin routes

| Route | Purpose |
|---|---|
| `/admin/courses` | Course list with status/category management |
| `/admin/courses/new` | Create a draft course |
| `/admin/courses/[id]` | Course details, featured image, modules, lessons, publication |
| `/admin/courses/[id]/lessons/new` | Create a lesson |
| `/admin/courses/[id]/lessons/[lessonId]` | Edit a lesson, related materials, and video |
| `/admin/courses/[id]/lessons/[lessonId]/quiz` | Create/replace a knowledge check |
| `/admin/learning` | Aggregate enrollment, completion, certificate, and recent-enrollment data |

Publishing requires at least one module, and every module must have at least one
lesson. All authoring requires the existing `courses.manage` capability. The course
featured image uses the existing validated media pipeline and is served only through
`/api/public/media/[id]` while the course is published.

### Categories and initial catalog

All ten requested categories are present:

1. Starting a Nonprofit
2. Nonprofit Governance
3. Financial Management
4. Grant Writing
5. Fundraising
6. Volunteer Management
7. Human Resources
8. Nonprofit Technology
9. Legal and Compliance
10. Organizational Growth

| Course | Category | Level | Lessons | Minutes |
|---|---|---|---|---|
| Starting a Nonprofit: From Idea to First Steps | Starting a Nonprofit | Beginner | 2 | 40 |
| Board Governance That Makes Decisions | Nonprofit Governance | Beginner | 2 | 35 |
| Financial Management for Small Nonprofits | Financial Management | Beginner | 2 | 45 |
| Grant Writing: A Fundable Case and Budget | Grant Writing | Intermediate | 2 | 45 |
| Fundraising Strategy and Donor Stewardship | Fundraising | Intermediate | 2 | 35 |
| Volunteer Management Essentials | Volunteer Management | Beginner | 2 | 30 |
| Human Resources for Nonprofit Teams | Human Resources | Intermediate | 2 | 40 |
| Practical Nonprofit Technology | Nonprofit Technology | Beginner | 2 | 35 |
| Legal and Compliance Foundations | Legal and Compliance | Beginner | 2 | 40 |
| Growing Capacity Without Breaking the Mission | Organizational Growth | Advanced | 2 | 35 |

**Catalog totals:** 10 published courses, 20 published lessons, 20 quizzes,
40 published article links, and 35 published template links. Every course has a
target audience, objectives, one module, two substantial Markdown lessons, reading
materials, related resources, and a knowledge check on each lesson.

No fake learners, enrollments, attempts, or certificates were seeded. The importer
attributes the courses to the existing seeded administrator. The initial catalog is
typed in `prisma/learning/courses.ts` and loaded with:

```text
npm run learning:import
```

The importer validates unique slugs, minimum lesson depth, objectives, module/lesson
presence, and exactly one correct answer per question. It updates seed content and
creates missing modules/lessons/quizzes, but does not delete learner enrollments,
lesson progress, or quiz attempts. It also resolves only published articles and
templates, so a private or missing resource is not exposed through a lesson.

---

## 2. Certificate policy

A certificate is a **record of educational participation**. The certificate page,
PDF, catalog, and course page state that it is not:

- professional licensure;
- government accreditation;
- a legal qualification; or
- proof of competence.

The PDF is generated locally with the existing `pdf-lib` dependency. It includes the
recipient name, course title, issue date, unique certificate number, and the same
limitation statement. It uses standard PDF fonts and normalizes unsupported glyphs
rather than embedding an external font.

Certificates are private to the signed-in learner. The PDF route uses the session
account and `getCertificateForUser`; it never accepts a learner ID from the URL. A
different learner receives a 404.

---

## 3. Data and security

### Schema

Migration `20261112215926_phase10_learning_center` adds:

- `CourseCategory`;
- course category, target audience, learning objectives, featured image, estimated
  minutes, and certificate enablement;
- `CourseLesson` with safe Markdown content, reading materials, optional video URL,
  timing, position, and quiz;
- related article, template, and additional resource joins;
- `CourseEnrollment`, `CourseLessonProgress`, `CourseQuiz`, `CourseQuizQuestion`,
  `CourseQuizOption`, `CourseQuizAttempt`, and `CourseCertificate`.

### Authorization and privacy

- Public reads require `status = PUBLISHED` and `publishedAt <= now`.
- Enrollment and progress require an active account.
- Lesson completion and quiz submission require an enrollment in that course.
- Learners can only read their own enrollment, progress, attempts, and certificates.
- Quiz responses omit `isCorrect` and explanations; scoring happens on the server.
- Related articles must be published and not deleted. Related templates and resources
  must be published.
- Video URLs are parsed and normalized to `youtube-nocookie.com` or
  `player.vimeo.com`; arbitrary URLs and `javascript:` values are rejected.
- Admin reads and mutations re-check `courses.manage`; aggregate learning data is
  limited to staff with that capability.
- Deleting a course cascades its learning records. The UI labels deletion as
  destructive; do not use it casually.

---

## 4. Verification

| Check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm run lint` | Pass, no warnings |
| `npm run build` | Pass; production routes generated |
| `npm test` | 108 tests pass across 10 files |
| Phase 10 targeted tests | 10 tests pass |
| `npm run learning:import` | 10 courses, 20 lessons, 20 quizzes imported; rerun updates 10/20 and creates no duplicates |
| HTTP `/learning-center` | 200 |
| HTTP course and lesson URLs | 200 |
| Signed-out certificate PDF route | 401 |
| Unknown course and lesson URLs | 404 |
| `sitemap.xml` learning URLs | 30 (10 courses + 20 lessons) |
| `npm run check:links` | 248 pages checked; all have one `h1`, title, and description; no broken internal links, anchors, or metadata problems |
| Browser catalog | Rendered 10 courses, all ten category filters, and the certificate explanation |
| Browser course page | Rendered objectives, module, two lessons, enrollment state, and certificate policy |
| Browser lesson page | Rendered Markdown, reading materials, 3 related articles, 2 templates, quiz enrollment gate, and next navigation |

Phase 10 tests cover:

- idempotent enrollment;
- enrollment required before progress;
- progress tracking, 50%/100% math, and resume selection;
- unpublished course denial;
- wrong and correct quiz scoring;
- completion gating until all lessons and quizzes are done;
- certificate creation, number format, course/recipient snapshots, and learner scoping;
- real PDF signature generation;
- unanswered-quiz rejection;
- absence of answer keys in learner payloads;
- approved YouTube/Vimeo parsing and rejected arbitrary URLs.

---

## 5. Limitations and deferred work

- No public certificate-verification endpoint; certificates are private records.
- No certificate or completion email delivery.
- One optional knowledge check per lesson, single-choice questions only.
- No cohorts, instructor accounts, discussions, timed exams, proctoring, or video
  uploads.
- Video support is limited to approved YouTube and Vimeo embeds.
- No CSV export for completion data.
- The initial ten courses are educational summaries, not legal, tax, accounting, or
  financial advice. Their compliance-sensitive statements include review warnings.
- SQLite and local filesystem media remain development-only.
- The older self-reported guide reading marks remain separate from course progress;
  they do not award a certificate.

---

## 6. Follow-up recommendations

1. Assign an editorial owner and review cadence for all ten courses.
2. Re-verify legal, tax, and compliance-sensitive lesson language with a qualified
   reviewer before treating the catalog as a mature curriculum.
3. Decide whether certificate verification and completion notifications are product
   requirements; if so, implement them with explicit privacy boundaries.
4. Add a CSV export only if staff reporting needs it; keep it aggregate and
   capability-protected.
5. Expand quiz formats and cohort features only through a separately scoped phase.
