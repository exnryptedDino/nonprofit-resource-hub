# Phase 4 — Nonprofit Document and Template Library

**Status:** Complete and verified locally on 2026-11-12.

**50 published documents across 10 categories.**

Every document below is a real, generated file stored through the media pipeline and served by
the published download route. The links use the local verification origin
`http://localhost:3000`; they are not production URLs.

The requested 45 templates are all present. Five additional original templates — Fundraising
Plan, Sponsorship Proposal, Charitable Solicitation Compliance Checklist, Privacy Policy, and
Contract Review Checklist — fill out the Fundraising and Legal and Compliance categories.

## Verification

- Catalog: 50 unique documents, 10 non-empty categories.
- Formats: 35 DOCX, 11 XLSX, 4 PDF; every file passed magic-byte validation and is at least 500 bytes.
- Importer rerun: 0 files written, 50 reused, 0 records changed, 50 published in the database.
- Tests: 34 Vitest integration tests pass, including 6 Phase 4 tests for generation, uploads,
  downloads, filters, favorites, permissions, and validation.
- Production build, lint, typecheck, 33/33 HTTP smoke checks, and the public crawler pass.
- All 50 document detail URLs and all 50 download URLs returned HTTP 200 after the production build.
- Download route: real attachment with `Content-Disposition: attachment`; PDF preview is inline
  and does not increment the download counter.
- Favorites: saved per active signed-in staff account; signed-out visitors are redirected to sign-in.
  Public account registration is closed, so anonymous visitors cannot create a favorites list.
- Browser check: the library rendered, a document was saved, the favorites page showed it, and it was
  removed successfully. The admin editor rendered the category, metadata, preview, disclaimer, and
  upload controls.

## Important limits

These are original Nonprofit Resource Hub educational templates, not official IRS or government
forms. Sample legal documents are examples, not universally valid legal forms. Every document
carries a disclaimer and should be reviewed by qualified counsel, an accountant, or another
appropriate professional before adoption or signature.

## Startup Documents (6)

Planning checklists and worksheets for testing the idea, incorporating, and preparing federal recognition.

- **501(c)(3) Application Preparation Checklist** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/501c3-application-preparation-checklist) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d59j00179jmotknh5raa)
- **Articles of Incorporation Planning Worksheet** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/articles-of-incorporation-planning-worksheet) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d565000v9jmogw07d9yx)
- **EIN Application Preparation Checklist** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/ein-application-preparation-checklist) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d57v00119jmofwm7mqky)
- **Mission and Vision Worksheet** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/mission-and-vision-worksheet) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d547000p9jmo9hit6vtq)
- **Nonprofit Business Planning Worksheet** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/nonprofit-business-planning-worksheet) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d52b000j9jmoy1vp0jns)
- **Nonprofit Startup Checklist** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/nonprofit-startup-checklist) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d50e000d9jmo8qkogggz)

## Board and Governance (7)

Sample governance documents, board agreements, agendas, minutes, resolutions, and director recruitment forms.

- **Board Meeting Agenda** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/board-meeting-agenda) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5fz001v9jmojnhpts35)
- **Board Meeting Minutes** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/board-meeting-minutes) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5gw00219jmo7icwxeda)
- **Board Member Agreement** — PDF, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/board-member-agreement) · [Download PDF](http://localhost:3000/api/downloads/cmwd2d5dp001j9jmo8he6elm1)
- **Board Member Application** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/board-member-application) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5j5002d9jmo8hr4k9es)
- **Board Resolution Template** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/board-resolution-template) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5hw00279jmoyu346soe)
- **Conflict-of-Interest Policy** — PDF, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/conflict-of-interest-policy) · [Download PDF](http://localhost:3000/api/downloads/cmwd2d5ez001p9jmo7v3ojs01)
- **Sample Nonprofit Bylaws** — PDF, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/sample-nonprofit-bylaws) · [Download PDF](http://localhost:3000/api/downloads/cmwd2d5cf001d9jmo8ob4qn47)

## Finance and Accounting (7)

Budget workbooks, transaction trackers, reimbursement forms, reporting templates, and internal-control checklists.

- **Annual Nonprofit Budget Spreadsheet** — XLSX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/annual-nonprofit-budget-spreadsheet) · [Download XLSX](http://localhost:3000/api/downloads/cmwd2d5kf002j9jmotokeekzf)
- **Donation Tracking Spreadsheet** — XLSX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/donation-tracking-spreadsheet) · [Download XLSX](http://localhost:3000/api/downloads/cmwd2d5n000319jmo81sw268y)
- **Financial Reporting Template** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/financial-reporting-template) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5oz003d9jmocd9qkfpp)
- **Income and Expense Tracker** — XLSX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/income-and-expense-tracker) · [Download XLSX](http://localhost:3000/api/downloads/cmwd2d5m6002v9jmojgs300dm)
- **Internal Financial Controls Checklist** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/internal-financial-controls-checklist) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5px003j9jmoqxzllbwl)
- **Monthly Budget Tracker** — XLSX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/monthly-budget-tracker) · [Download XLSX](http://localhost:3000/api/downloads/cmwd2d5la002p9jmo1ifuqv80)
- **Reimbursement Form** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/reimbursement-form) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5o200379jmo62fdakec)

## Human Resources (4)

Hiring, onboarding, evaluation, handbook, and employee-administration templates for small nonprofits.

- **Employee Evaluation Form** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/employee-evaluation-form) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5sm00419jmoqkr74qtj)
- **Employee Handbook Outline** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/employee-handbook-outline) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5qu003p9jmoevi6j4pz)
- **Employee Onboarding Checklist** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/employee-onboarding-checklist) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5th00479jmofp4h47fc)
- **Job Description Template** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/job-description-template) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5rq003v9jmosg65g4y9)

## Volunteer Management (3)

Applications, handbooks, and hour trackers for recruiting, supporting, and supervising volunteers.

- **Volunteer Application** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/volunteer-application) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5uc004d9jmoe1czf900)
- **Volunteer Handbook** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/volunteer-handbook) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5v9004j9jmoq5jm28wd)
- **Volunteer Hours Tracker** — XLSX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/volunteer-hours-tracker) · [Download XLSX](http://localhost:3000/api/downloads/cmwd2d5wd004p9jmobovk9zhb)

## Grant Applications (6)

Proposal, budget, tracking, reporting, and letter-of-inquiry templates for foundation and government grants.

- **Grant Application Checklist** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/grant-application-checklist) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5xa004v9jmovl4g3kl1)
- **Grant Budget Spreadsheet** — XLSX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/grant-budget-spreadsheet) · [Download XLSX](http://localhost:3000/api/downloads/cmwd2d5z200579jmor3dbzwol)
- **Grant Proposal Template** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/grant-proposal-template) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d5y700519jmonf08dl6b)
- **Grant Reporting Template** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/grant-reporting-template) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d60t005j9jmopf8atv7h)
- **Grant Tracking Spreadsheet** — XLSX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/grant-tracking-spreadsheet) · [Download XLSX](http://localhost:3000/api/downloads/cmwd2d5zu005d9jmoesh43mpm)
- **Letter of Inquiry Template** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/letter-of-inquiry-template) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d61p005p9jmosj6u38lj)

## Fundraising (2)

Planning and sponsor-proposal templates for individual giving, campaigns, and corporate relationships.

- **Fundraising Plan Template** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/fundraising-plan-template) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d62o005v9jmotn3jt1qu)
- **Sponsorship Proposal Template** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/sponsorship-proposal-template) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d63h00619jmobr8oc5jq)

## Operations (6)

Procedure, retention, incident, inventory, equipment, and facility forms for reliable day-to-day work.

- **Document Retention Policy** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/document-retention-policy) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d65a006d9jmoe6srstvf)
- **Equipment Management Sheet** — XLSX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/equipment-management-sheet) · [Download XLSX](http://localhost:3000/api/downloads/cmwd2d67w006v9jmovt2vxwa1)
- **Facility Inspection Checklist** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/facility-inspection-checklist) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d68u00719jmoe99hzt2o)
- **Incident Report Form** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/incident-report-form) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d665006j9jmoq4h8mc48)
- **Inventory Tracking Spreadsheet** — XLSX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/inventory-tracking-spreadsheet) · [Download XLSX](http://localhost:3000/api/downloads/cmwd2d672006p9jmoqo155rxp)
- **Standard Operating Procedure Template** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/standard-operating-procedure-template) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d64d00679jmox4rul3ty)

## Technology and IT (6)

Asset inventories, acceptable-use and password policies, backup checklists, incident plans, and purchasing worksheets.

- **Cybersecurity Incident Response Plan** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/cybersecurity-incident-response-plan) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d6dk007v9jmoxxadq95d)
- **Data Backup Checklist** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/data-backup-checklist) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d6cp007p9jmo19gtvd3f)
- **IT Asset Inventory** — XLSX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/it-asset-inventory) · [Download XLSX](http://localhost:3000/api/downloads/cmwd2d69t00779jmoz4ab9zdj)
- **Password Management Policy** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/password-management-policy) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d6bs007j9jmo5hxb1k3a)
- **Technology Acceptable Use Policy** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/technology-acceptable-use-policy) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d6az007d9jmoql78m5mr)
- **Technology Purchasing Worksheet** — XLSX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/technology-purchasing-worksheet) · [Download XLSX](http://localhost:3000/api/downloads/cmwd2d6ef00819jmoevdc4rlv)

## Legal and Compliance (3)

Educational checklists and policy examples. These are not official forms or a substitute for legal advice.

- **Charitable Solicitation Compliance Checklist** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/charitable-solicitation-compliance-checklist) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d6fg00879jmo39ehrjqc)
- **Contract Review Checklist** — DOCX, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/contract-review-checklist) · [Download DOCX](http://localhost:3000/api/downloads/cmwd2d6hb008j9jmoc3v2v0ug)
- **Privacy Policy Template** — PDF, v1.0, updated Nov 12, 2026
  [Details](http://localhost:3000/library/downloads/privacy-policy-template) · [Download PDF](http://localhost:3000/api/downloads/cmwd2d6gd008d9jmosz90dpsn)

## Admin workflow

Admins can create or edit a template at `/admin/templates`, upload a replacement file directly,
attach an existing media-library file, assign a category, and edit the version, last-updated date,
usage instructions, preview text, and disclaimer. Uploads retain the MIME + magic-byte + size
allowlist and the 25 MB document limit.

## Commands

```bash
npm run documents:import   # build/import the seeded 50-document catalog
npm test                   # integration and permission suite
npm run smoke:admin        # HTTP smoke test; server must be running
npm run check:links        # public crawler; server must be running
```
