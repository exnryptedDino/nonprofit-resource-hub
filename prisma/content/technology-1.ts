import type { GuideSeed } from "./types";

export const technologyGuides1: GuideSeed[] = [
  {
    slug: "choosing-nonprofit-software",
    title: "Choosing Nonprofit Software",
    summary:
      "Choose software by defining the workflow, total cost, data ownership, security, integrations, support, and exit path before signing a multi-year contract.",
    seoTitle: "Choosing Nonprofit Software: A Buyer's Checklist",
    seoDescription:
      "How nonprofits should choose software: requirements, total cost, security, integrations, vendor due diligence, implementation, training, and exit planning.",
    category: "technology-and-security",
    tags: ["software", "technology", "operations"],
    sources: ["techsoup", "nistQuickStart", "cisaSmb"],
    body: `## Introduction

Nonprofits buy software to solve a problem: track donors, manage clients, run programs, schedule volunteers, or keep the books. The wrong system wastes money, creates duplicate data, and locks the organization into a workflow that does not fit.

A good selection process starts with the work, not the demo. Define the requirements, compare the total cost, check security and data ownership, and plan for implementation and exit before signing.

## Start with requirements

Write down what the software must do, who will use it, and how often. Separate must-haves from nice-to-haves. Include:

- Current workflow and pain points
- Number of users and roles
- Data that must be imported or exported
- Required integrations (accounting, email, payment processing, website)
- Reporting needs
- Accessibility and mobile use
- Security, privacy, and retention requirements
- Budget for licensing, implementation, training, and support

## Step-by-step

1. **Map the process.** Draw the current workflow and identify where data is entered twice or lost.
2. **Define requirements and success measures.** What will improve: hours saved, fewer errors, faster reporting?
3. **Shortlist vendors.** Ask peer nonprofits, look for sector-specific tools, and check nonprofit discount programs.
4. **Demo with a script.** Ask the vendor to perform the organization's actual tasks, not a generic tour.
5. **Calculate total cost of ownership.** Include setup, migration, training, add-ons, support, payment processing, and staff time.
6. **Review security and contracts.** Data ownership, breach notification, uptime, termination, export rights, and confidentiality.
7. **Check references.** Ask about implementation, support responsiveness, and hidden costs.
8. **Pilot before rolling out.** Test with a small group and a defined period.
9. **Train and document.** Name an owner and create internal procedures.
10. **Plan the exit.** Know how to export data and what happens at contract end.

## Important considerations

- **Data ownership must be explicit.** The organization's donor and client data should remain its own and be exportable.
- **Cheap software can be expensive.** Staff time, workarounds, and migration costs matter.
- **Integration is not automatic.** Confirm the exact sync direction and which system is the source of truth.
- **Security is part of selection.** Ask about encryption, access controls, backups, incident response, and subprocessors.
- **Accessibility matters.** Public-facing tools should be usable by people with disabilities; ask vendors for their accessibility documentation.

## Common mistakes

- **Buying from a demo without a requirements list.** The flashiest tool may not fit the workflow.
- **Ignoring implementation time.** A new donor database can take months to configure and migrate.
- **No data export clause.** Leaving a vendor becomes impossible or expensive.
- **No internal owner.** The software is purchased and then abandoned.
- **Skipping training.** Staff revert to spreadsheets.

## Practical example

A nonprofit uses three spreadsheets and an email inbox to manage volunteers. It defines requirements: online sign-up, shift reminders, waiver tracking, hour reporting, and export to the CRM. It shortlists three tools, demos each with the same scenario, and compares total three-year cost.

One vendor is cheapest but charges for data export and lacks role-based access. Another costs more but includes training and a clear export clause. The organization pilots the second with one program, trains two coordinators, and writes a one-page procedure. The software solves the workflow problem rather than creating a new one.

## Related resources

- [Nonprofit Technology Discounts](/library/nonprofit-technology-discounts)
- [Cybersecurity for Small Nonprofits](/library/cybersecurity-for-small-nonprofits)
- [Data Backup Strategies](/library/data-backup-strategies)`,
  },
  {
    slug: "nonprofit-technology-discounts",
    title: "Nonprofit Technology Discounts",
    summary:
      "Use TechSoup, Microsoft, Google, and other nonprofit programs to reduce software costs, while checking eligibility, administration fees, and total cost.",
    seoTitle: "Nonprofit Technology Discounts and Donations",
    seoDescription:
      "Find nonprofit software discounts from TechSoup, Microsoft, Google, and other programs, verify eligibility, and avoid hidden costs and compliance traps.",
    category: "technology-and-security",
    tags: ["technology", "discounts", "software"],
    sources: ["techsoup", "microsoftNonprofit", "googleNonprofit"],
    body: `## Introduction

Technology companies often offer nonprofits discounted or donated software, cloud services, and hardware. These programs can stretch a small budget, but they are not automatic. Each has eligibility rules, application processes, usage limits, and sometimes administrative fees.

The goal is not to collect every free tool. It is to reduce the cost of the tools the organization actually needs, with a clear owner and a plan for renewal.

## Common programs

- **TechSoup:** a nonprofit technology marketplace that offers donated and discounted products from multiple vendors, often with an administrative fee. Eligibility and product availability vary.
- **Microsoft for Nonprofits:** nonprofit offers for productivity, collaboration, and cloud services. Eligibility and plan names change; verify the current terms.
- **Google for Nonprofits:** access to selected Google products and advertising programs for eligible nonprofits. Eligibility and program availability vary by country.
- **Vendor-specific programs:** many software companies offer nonprofit pricing directly, especially for fundraising, accounting, and case management tools.

## Step-by-step

1. **Confirm legal eligibility.** Most programs require a recognized charitable status and may exclude certain organization types.
2. **Create a technology inventory.** List current tools, licenses, renewal dates, users, and costs.
3. **Match needs to offers.** Do not adopt a tool only because it is free.
4. **Read the terms.** Check user limits, data storage, support, renewal, and whether the discount ends.
5. **Calculate total cost.** Include administrative fees, implementation, training, add-ons, and staff time.
6. **Apply through the official program.** Avoid third-party resellers that charge for free applications.
7. **Assign an administrator.** Track renewals, user access, and compliance with license terms.
8. **Review annually.** The cheapest option may change as the organization grows.

## Important considerations

- **Eligibility can change.** A fiscal sponsorship, a for-profit subsidiary, or a change in tax status can affect eligibility.
- **Donated licenses may have restrictions.** Some prohibit use for unrelated business activities or require the organization to be the end user.
- **Free tiers can create lock-in.** Moving data later may be difficult or expensive.
- **Google Ad Grants has compliance rules.** If the organization participates, it must follow the program's website and account policies.
- **Discounts are not a security strategy.** Free tools still need passwords, updates, and backups.

## Common mistakes

- **Applying for every program.** The organization ends up with overlapping tools and no owner.
- **Ignoring renewal dates.** A discount expires and the full price appears on the card.
- **Using a donated license for the wrong entity.** This can violate the terms.
- **No inventory.** Staff buy duplicate subscriptions because no one knows what exists.
- **Assuming support is included.** Free and discounted plans may have limited support.

## Practical example

A nonprofit pays full price for email, office software, and a design tool. The operations lead inventories the subscriptions and confirms the organization's eligibility for Microsoft and Google nonprofit programs. It moves email and collaboration to a donated plan, keeps the design tool because the discount is small and the team depends on it, and cancels two duplicate services.

The annual savings fund a password manager and security training. The operations lead records renewal dates and reviews the programs each year. The discount is useful because it supports a deliberate technology plan, not because it was free.

## Related resources

- [Choosing Nonprofit Software](/library/choosing-nonprofit-software)
- [Cybersecurity for Small Nonprofits](/library/cybersecurity-for-small-nonprofits)
- [Creating Operating Procedures](/library/creating-operating-procedures)`,
  },
  {
    slug: "cybersecurity-for-small-nonprofits",
    title: "Cybersecurity for Small Nonprofits",
    summary:
      "Reduce risk with multi-factor authentication, patching, least privilege, phishing awareness, backups, and a simple incident response plan scaled to a small team.",
    seoTitle: "Cybersecurity for Small Nonprofits",
    seoDescription:
      "Practical nonprofit cybersecurity: MFA, updates, password managers, least privilege, phishing, vendor risk, backups, and incident response on a small budget.",
    category: "technology-and-security",
    tags: ["cybersecurity", "technology", "risk"],
    sources: ["cisaSmb", "nistQuickStart", "cisaRansomware", "ftcSecurity"],
    body: `## Introduction

Small nonprofits are attractive targets because they hold donor financial information, client records, and email accounts, and often have limited security staff. A ransomware attack, business email compromise, or lost laptop can interrupt programs and damage trust.

Good security is not a single product. It is a set of basic practices: strong authentication, timely updates, limited access, backups, trained people, and a plan for what to do when something goes wrong.

## The highest-value basics

- **Multi-factor authentication (MFA):** require it for email, banking, accounting, donor databases, and remote access.
- **Password management:** use a password manager, unique passwords, and no shared logins.
- **Patching:** enable automatic updates for operating systems, browsers, and applications; replace unsupported software.
- **Least privilege:** give people only the access they need; remove access at offboarding.
- **Phishing awareness:** train staff to recognize suspicious messages and verify payment or login requests through a second channel.
- **Backups:** keep offline or immutable copies and test restoration.
- **Endpoint protection:** use reputable antivirus and device encryption.
- **Vendor review:** know which vendors hold data and what security terms apply.

## Step-by-step

1. **Inventory devices, accounts, and data.** Include staff laptops, phones, cloud apps, and vendor systems.
2. **Turn on MFA everywhere it is supported.** Start with email and financial systems.
3. **Deploy a password manager.** Require unique credentials and secure sharing.
4. **Patch and encrypt.** Enable automatic updates and full-disk encryption.
5. **Review access.** Remove former staff and volunteer accounts; limit admin rights.
6. **Train staff quarterly.** Use short, realistic phishing examples and a clear reporting path.
7. **Back up and test.** Follow the 3-2-1 approach: three copies, two media, one offsite.
8. **Write an incident response plan.** Who to call, how to isolate devices, how to notify affected people, and how to communicate.
9. **Review insurance.** Confirm whether cyber coverage exists and what it requires.
10. **Repeat annually.** Security is a routine, not a project.

## Important considerations

- **MFA is not optional for financial accounts.** Email account takeover is a common path to fraudulent payments.
- **Ransomware is a business interruption, not just an IT problem.** Decide in advance whether to pay, who communicates, and how programs continue.
- **Client data may be regulated.** Health, financial, and education records can carry specific legal obligations; get advice.
- **Free tools can help.** CISA and NIST publish small-business guidance, but someone must own implementation.
- **Insurance may require controls.** A policy may deny a claim if basic safeguards were absent.

## Common mistakes

- **One shared password for everything.** A single breach exposes every system.
- **No offboarding checklist.** Former employees retain email and database access.
- **Backups connected to the network.** Ransomware can encrypt them too.
- **Training once a year.** Phishing tactics change; short refreshers work better.
- **No incident plan.** Staff improvise and lose time.

## Practical example

A six-person nonprofit adopts MFA for email, banking, and the donor database. It moves passwords into a shared password manager, removes admin rights from daily-use accounts, and enables automatic updates. The operations lead tests a backup restore and discovers the backup was incomplete; the vendor fixes the configuration.

When a staff member clicks a phishing link, she reports it immediately. The team resets credentials, checks mailbox rules, and confirms no payment was made. The incident is contained because the basics were in place and people knew how to report.

## Related resources

- [Protecting Donor and Client Information](/library/protecting-donor-and-client-information)
- [Website Security](/library/website-security)
- [Data Backup Strategies](/library/data-backup-strategies)`,
  },
];
