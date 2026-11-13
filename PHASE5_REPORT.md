# Phase 5 — Interactive Nonprofit Tools

**Status:** Complete locally on 2026-11-12
**Route:** `http://localhost:3000/tools`
**Scope:** ten browser-only calculators, planners, and generators. No database migration was needed.

## 1. Delivered tools

| # | Tool | Route | Output |
|---|---|---|---|
| 1 | Nonprofit Startup Roadmap | `/tools/startup-roadmap` | Customized, prioritized checklist with progress |
| 2 | Nonprofit Budget Calculator | `/tools/budget-calculator` | Annual total, monthly average, line shares |
| 3 | Grant Budget Calculator | `/tools/grant-budget-calculator` | Direct, indirect, and total grant request |
| 4 | Donation Calculator | `/tools/donation-calculator` | One-time, recurring, and combined projections |
| 5 | Volunteer Value Calculator | `/tools/volunteer-value-calculator` | Estimated service value, explicitly not income |
| 6 | Employee Cost Calculator | `/tools/employee-cost-calculator` | Salary, benefits, taxes, total, loaded hourly cost |
| 7 | Nonprofit Sustainability Calculator | `/tools/sustainability-calculator` | Monthly net, runway, reserve coverage |
| 8 | Board Meeting Planner | `/tools/board-meeting-planner` | Timed agenda and action list |
| 9 | Policy Generator | `/tools/policy-generator` | Editable draft policy with approval section |
| 10 | Nonprofit Startup Cost Estimator | `/tools/startup-cost-estimator` | Structure- and state-aware first-year estimate |

The `/tools` index groups the six calculators and four planning tools. The homepage tools preview and the main navigation and footer link to it. All ten routes are in the sitemap.

## 2. Formulas and rules

### 2.1 Startup Roadmap

This is a rules-based generator, not an arithmetic calculator. Twelve answers determine which checklist items appear, their priority, and whether an existing document is marked complete:

- Entity stage changes the first legal task: choose a structure, finish formation, or preserve formation records.
- Board, bylaws, EIN, bank account, and budget answers mark those items complete when the answer is yes.
- Exemption status changes the federal task: review eligibility, prepare an application, maintain an approved exemption, or document a decision not to seek exemption.
- Fundraising, staff, volunteer, space, and data answers add the relevant solicitation, people, insurance, lease, privacy, and security tasks.
- Progress = checked tasks ÷ total generated tasks. The user can check or clear any task in the browser.

### 2.2 Budget Calculator

Annual total = personnel + rent + utilities + insurance + supplies + software subscriptions + fundraising expenses + other operating costs.

Monthly average = annual total ÷ 12.

Line monthly amount = line annual amount ÷ 12.

Line share = line annual amount ÷ annual total × 100, rounded to one decimal place. Shares can fail to add to exactly 100% because of rounding.

The eight annual amounts start at $0 and are visible; no inflation, in-kind support, or hidden line is added.

### 2.3 Grant Budget Calculator

Total direct costs = personnel + equipment + program expenses + other direct costs.

Indirect costs = total direct costs × (indirect rate ÷ 100).

Total grant request = total direct costs + indirect costs.

The indirect rate defaults to 15% as a visible planning value and is editable. This model applies the rate to the whole direct-cost total. A funder may exclude equipment or another line from the base or cap the rate; the interface tells the user to confirm the funder's rules.

### 2.4 Donation Calculator

Recurring monthly total = average recurring gift × number of recurring donors.

Recurring projection = recurring monthly total × projection months.

Combined total = one-time donations + recurring projection.

The model projects gross gifts and does not model payment fees, refunds, pledge loss, donor churn, or gift increases. Donors and months must be whole numbers; months are limited to 1–120.

### 2.5 Volunteer Value Calculator

Estimated service value = volunteer hours × hourly valuation.

The user supplies the hourly valuation. The page labels the output as an estimate of contributed service value and explicitly says it is not cash income, revenue, or available funds. A zero or negative rate is rejected; zero hours are accepted.

### 2.6 Employee Cost Calculator

Benefits = annual salary × (benefits rate ÷ 100).

Payroll taxes = annual salary × (payroll tax rate ÷ 100).

Total annual employment cost = salary + benefits + payroll taxes + other annual costs.

Monthly cost = total annual employment cost ÷ 12.

Paid hours per year = paid hours per week × paid weeks per year.

Loaded hourly cost = total annual employment cost ÷ paid hours per year.

Benefits (20%), payroll taxes (10%), paid hours (40/week), and paid weeks (52/year) are visible defaults. They must be replaced with actual assumptions where needed. The tool does not calculate withholding, unemployment insurance, workers' compensation, or local taxes.

### 2.7 Nonprofit Sustainability Calculator

Adjusted annual revenue = annual revenue × (1 + revenue change ÷ 100) + additional annual funding.

Adjusted annual expenses = annual expenses × (1 + expense change ÷ 100).

Monthly revenue and expenses = the adjusted annual amounts ÷ 12.

Monthly net = monthly revenue − monthly expenses.

Reserve coverage = cash reserves ÷ monthly expenses.

Operating runway = cash reserves ÷ monthly deficit when monthly net is negative. When monthly net is zero or positive, the tool reports **no depletion at this rate** instead of inventing a finite runway.

Negative revenue assumptions that produce negative revenue, zero expenses, and negative reserves are rejected.

### 2.8 Board Meeting Planner

The first agenda item starts at the entered start time. Each subsequent item starts when the previous item ends.

Item end = item start + item duration.

Meeting end = start time + sum of all agenda durations.

Each agenda item requires a title and a whole-number duration of at least one minute. The total agenda is limited to under 24 hours. Action items with any content require a description; owner and due date are optional. The output includes a timed agenda and action list.

### 2.9 Policy Generator

The selected policy type supplies the purpose, policy statements, and section headings. The generator inserts:

- organization name;
- document title;
- effective date;
- revision date;
- policy owner/responsible role;
- review frequency;
- approval body;
- user-entered scope;
- optional organization-specific practices;
- an approval signature block.

Every generated document is labeled **DRAFT — REQUIRES ORGANIZATIONAL REVIEW** and says it is not legal advice and does not guarantee compliance. Revision date cannot be earlier than effective date. The result is an editable textarea and can be downloaded as `.txt` or printed.

Available policy types: conflict of interest, document retention, technology acceptable use, volunteer management, and financial controls.

### 2.10 Startup Cost Estimator

The selected structure changes the cost model:

- **Nonprofit corporation:** state filing fee + registered agent + entered first-year cost lines.
- **Fiscal sponsorship:** fiscal sponsor administrative fee = first-year program budget × sponsor fee percentage; no state filing or registered-agent line.
- **Unincorporated association:** entered first-year cost lines only; no state filing or sponsor fee line.

Subtotal = sum of all included line items.

Contingency = subtotal × (contingency percentage ÷ 100).

Estimated total = subtotal + contingency.

Selecting a state pre-fills its nonprofit incorporation filing fee from a 2026 planning snapshot (source: [getalignmint.org's state guide](https://www.getalignmint.org/blog/nonprofit-incorporation-state-by-state), updated 2026-05-25). The amount is visible and editable, the result labels it as a planning default, and the UI requires verification with the official state filing office. If no default is available (currently DC), the field stays blank and must be entered. No state fee is silently assumed.

## 3. Validation and input behavior

- Required fields reject blank values with inline messages and `aria-invalid`.
- Numeric parsing rejects malformed values, negative amounts where not allowed, non-finite results, rates outside 0–100%, and out-of-range months/hours/weeks.
- Whole-number fields reject fractions rather than rounding silently.
- Zero is accepted where zero is meaningful. Zero is rejected for values that would make a result meaningless, such as an hourly valuation of $0, annual expenses of $0, or a $0 salary in the employee tool.
- Every tool clears its result when an input changes, so a displayed result always matches the current inputs.
- Every tool has a Reset action that clears inputs, errors, and results.
- Every tool has Print / save PDF and a real text/CSV download. Result buttons are disabled until a result exists.
- Print CSS hides the site header/footer and the input form, leaving the result for printing.

## 4. Testing

**Automated:** `tests/phase5-tools.test.ts` adds 26 tests. The full suite is **60 tests across 5 files**, all passing.

Independently calculated examples:

| Check | Inputs | Expected | Observed |
|---|---|---|---|
| Budget total | 60,000 + 12,000 + 2,400 + 1,800 + 3,000 + 1,200 + 4,000 + 2,000 | 86,400 annual / 7,200 monthly | Pass |
| Grant request | 50,000 + 5,000 + 20,000 + 5,000 direct, 15% indirect | 80,000 direct / 12,000 indirect / 92,000 total | Pass |
| Donation projection | 1,000 one-time; 50 × 10 donors × 12 months | 500 monthly / 6,000 recurring / 7,000 total | Pass |
| Volunteer value | 120.5 hours × $34.79 | 4,192.20 | Pass |
| Employee cost | 60,000 salary, 20% benefits, 10% payroll, 3,000 other, 2,080 hours | 81,000 total / 6,750 monthly / 38.94 hourly | Pass |
| Sustainability deficit | 90,000 revenue, 120,000 expenses, 30,000 reserves | 2,500 monthly deficit / 12-month runway / 3-month coverage | Pass |
| Startup cost | 500 filing + 100 agent + 3,000 other lines, 10% contingency | 3,500 subtotal / 350 contingency / 3,850 total | Pass |
| Meeting schedule | 9:00 start; 15 + 30 + 10 minutes | 9:55 AM end / 55 minutes | Pass |
| Policy output | Organization, dates, scope, policy type | Contains title, organization, dates, draft label, approval section, disclaimer | Pass |

Tests also cover negative values, NaN, fractional donors/months, zero rates, zero expenses, impossible weeks, invalid dates (including February 30), empty agenda items, partial action rows, missing organization details, revision-before-effective dates, invalid states, and the difference between corporation, fiscal-sponsorship, and unincorporated cost models.

**Manual browser checks:** all ten tools were opened and exercised at `http://localhost:3000` with the production build. Observed outputs matched the expected values above. The tool index rendered all ten links; the main navigation and footer link to `/tools`; a
tool result page was checked at 390 px with no horizontal overflow; the console had no
errors. Blank volunteer inputs produced two inline errors, and Reset cleared the result.
The startup cost CSV download was captured and contained the expected filename and line
items.

**Checks:** `npm run typecheck`, `npm run lint`, `npm test` (60/60), and `npm run build` pass. `npm run smoke:admin` passes 33/33 checks and `npm run check:links` crawls 100 pages with no metadata or link failures. All ten tool routes returned HTTP 200 with one `h1`, a title, and a description, and `/sitemap.xml` contains `/tools` plus all ten tool URLs.

## 5. Limitations

- Tools run entirely in the browser; inputs and results are not saved, not emailed, and not associated with an account.
- The tools are planning aids, not legal, tax, accounting, payroll, investment, or fundraising advice.
- State filing fees are planning defaults, not official quotes. Fees and rules change; verify with the state before filing.
- The grant model is a simple percentage-on-direct-costs model. Funder-specific bases, caps, and negotiated rate agreements require manual adjustment.
- Sustainability runway assumes constant monthly net and unrestricted reserves; it is not a cash-flow forecast.
- The policy generator produces editable drafts, not legally reviewed policies, and does not guarantee compliance.
- The volunteer value is an estimate of service, not revenue or a claim on funding.
- Meeting times are local wall-clock times; no timezone conversion is performed.
