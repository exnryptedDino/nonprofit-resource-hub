import type { GuideSeed } from "./types";

export const technologyGuides2: GuideSeed[] = [
  {
    slug: "protecting-donor-and-client-information",
    title: "Protecting Donor and Client Information",
    summary:
      "Collect only what you need, classify sensitive data, control access, vet vendors, encrypt records, and respond quickly when information is exposed.",
    seoTitle: "Protecting Donor and Client Data in Nonprofits",
    seoDescription:
      "How nonprofits protect donor and client information: data minimization, access controls, encryption, vendor agreements, retention, and breach response.",
    category: "technology-and-security",
    tags: ["privacy", "data protection", "technology"],
    sources: ["ftcSecurity", "ftcBreach", "cisaSmb", "nistQuickStart"],
    body: `## Introduction

Nonprofits collect sensitive information: donor payment details, volunteer contact information, client case notes, health information, immigration status, and household data. Donors and clients trust the organization to use that information carefully. A breach can expose people to harm and damage the organization's reputation.

Data protection is not only an IT issue. It is a policy and culture issue: what is collected, who can see it, how long it is kept, and what happens when something goes wrong.

## Collect less and know why

Every data field should have a purpose. If the organization does not need a birth date, home address, or documentation status to deliver the service, do not collect it. Data that is never collected cannot be leaked.

Classify information by sensitivity:

- **Public:** published program information.
- **Internal:** operational information not intended for public release.
- **Confidential:** donor contact and giving history, personnel records, contracts.
- **Highly sensitive:** client case files, health information, financial account data, identification documents.

Access should follow the classification: only people who need the data for their role should see it.

## Step-by-step

1. **Map data flows.** Where is data collected, stored, shared, and deleted?
2. **Minimize collection.** Remove unnecessary fields from forms and intake processes.
3. **Set access controls.** Use role-based permissions, unique accounts, and MFA.
4. **Encrypt.** Use HTTPS, encrypted devices, and encrypted storage for sensitive files.
5. **Vet vendors.** Require confidentiality, security, breach notification, and data return or deletion terms.
6. **Write a privacy notice.** Explain what is collected, why, how it is used, and who to contact.
7. **Set retention and deletion rules.** Keep records only as long as needed for service, legal, and funder requirements.
8. **Train staff and volunteers.** Explain confidentiality, phishing, and incident reporting.
9. **Prepare a breach response plan.** Identify who investigates, who notifies, and how to communicate.
10. **Review annually.** Update the map, access list, and vendor inventory.

## Important considerations

- **Donor privacy matters.** Donors may expect their names not to be sold or shared; honor the organization's promises and applicable law.
- **Client consent is not a substitute for security.** Consent does not make an insecure system safe.
- **Some data is regulated.** Health, financial, education, and children's data may trigger specific federal or state obligations. Get qualified advice.
- **Payment card data should not be stored.** Use a reputable payment processor and avoid handling card numbers on paper or spreadsheets.
- **Breach notification laws vary by state.** A response plan should include legal counsel and a notification decision process.

## Common mistakes

- **Collecting data "just in case."** Extra data creates extra risk.
- **Shared logins for the client database.** Accountability and access control disappear.
- **Sensitive files in personal email or unencrypted spreadsheets.** This is one of the most common exposure paths.
- **No vendor review.** A vendor's breach becomes the organization's problem.
- **Keeping records forever.** Old files create unnecessary liability.

## Practical example

A nonprofit reviews its client intake form and removes three fields that are not used in service delivery. It moves client notes from a shared spreadsheet to a role-based case management system with MFA. Staff receive training on phishing and confidentiality, and the organization adds a vendor confidentiality clause to its interpreter contract.

When a laptop is stolen, the organization confirms full-disk encryption was enabled, remotely wipes the device, and assesses whether notification is required. The incident is contained because the data was minimized, encrypted, and governed by a plan.

## Related resources

- [Cybersecurity for Small Nonprofits](/library/cybersecurity-for-small-nonprofits)
- [Data Backup Strategies](/library/data-backup-strategies)
- [Document Retention](/library/document-retention)`,
  },
  {
    slug: "website-security",
    title: "Website Security",
    summary:
      "Keep the public website trustworthy with HTTPS, timely updates, strong admin access, safe forms, backups, monitoring, and a plan for compromise.",
    seoTitle: "Nonprofit Website Security Checklist",
    seoDescription:
      "Secure a nonprofit website: HTTPS, CMS and plugin updates, admin MFA, least privilege, forms, payment processing, backups, monitoring, and recovery.",
    category: "technology-and-security",
    tags: ["website", "security", "technology"],
    sources: ["cisaSmb", "ftcSecurity", "cisaRansomware"],
    body: `## Introduction

A website is often the first place people encounter the organization. It collects donations, volunteer applications, event registrations, and client inquiries. If it is compromised, attackers can steal payment information, deface the site, redirect visitors, or use the organization's domain to send phishing email.

Website security is a maintenance discipline. Most small nonprofit sites do not need a dedicated security team, but they do need someone responsible for updates, access, backups, and monitoring.

## The essentials

- **HTTPS everywhere.** Use a valid TLS certificate and redirect HTTP to HTTPS.
- **Keep the platform updated.** Update the CMS, plugins, themes, and server software promptly; remove abandoned plugins.
- **Strong admin access.** Use unique accounts, MFA, and least privilege. Do not share the admin login.
- **Safe forms.** Validate input, use spam protection, and avoid collecting sensitive data unless necessary.
- **Payment processing.** Use a reputable hosted checkout or payment processor; do not store card numbers on the site.
- **Backups.** Keep offsite backups and test restoration.
- **Monitoring.** Watch for downtime, malware, unexpected admin changes, and suspicious traffic.
- **Domain and DNS security.** Use strong registrar credentials, MFA, and registrar lock.

## Step-by-step

1. **Inventory the site.** Platform, hosting, plugins, integrations, forms, and who has access.
2. **Update and patch.** Establish a monthly schedule and a process for urgent security releases.
3. **Harden access.** Remove unused accounts, require MFA, and limit admin roles.
4. **Review forms and data collection.** Collect only what is needed and secure the transmission.
5. **Configure backups.** Automate offsite backups and test a restore.
6. **Add monitoring and alerts.** Uptime, malware scanning, and login notifications.
7. **Write a response plan.** Who takes the site offline, who contacts the host, and how donors and users are informed.
8. **Review annually.** Remove unused plugins and pages, and confirm ownership of the domain and hosting accounts.

## Important considerations

- **A website compromise can be a data breach.** If user or donor data was accessible, assess notification obligations.
- **Search engine warnings damage trust.** Monitor the site and your Search Console account.
- **Third-party widgets carry risk.** Every plugin, chat widget, and embed is code you are trusting.
- **Accessibility and security are compatible.** Do not sacrifice usability for security theater.
- **The domain is a critical asset.** Losing control of the registrar account can take the organization offline.

## Common mistakes

- **Abandoned plugins.** They are a common entry point.
- **One shared admin password.** No accountability and easy credential theft.
- **No backups.** Recovery from a compromise becomes a rebuild.
- **Storing payment data on the server.** Use a processor-hosted checkout.
- **Ignoring alerts.** Monitoring is useless without someone responding.

## Practical example

A nonprofit's site runs on an older CMS with several unused plugins. The operations lead removes the plugins, updates the remaining software, enables MFA for administrator accounts, and sets up automated offsite backups. The donation page uses a hosted payment processor, so card data never touches the site.

A vulnerability scanner alerts the host to a compromised plugin. The site is restored from a clean backup, the plugin is replaced, and passwords are reset. The organization informs users only after an assessment shows no personal data was exposed. The response is calm because the plan and backups existed before the incident.

## Related resources

- [Data Backup Strategies](/library/data-backup-strategies)
- [Cybersecurity for Small Nonprofits](/library/cybersecurity-for-small-nonprofits)
- [Protecting Donor and Client Information](/library/protecting-donor-and-client-information)`,
  },
  {
    slug: "data-backup-strategies",
    title: "Data Backup Strategies",
    summary:
      "Protect critical data with the 3-2-1 approach, immutable copies, tested restores, clear recovery targets, and coverage for cloud and SaaS systems.",
    seoTitle: "Data Backup Strategies for Nonprofits",
    seoDescription:
      "Build a nonprofit backup strategy: 3-2-1 copies, offline and immutable backups, recovery targets, testing, encryption, SaaS data, and ransomware resilience.",
    category: "technology-and-security",
    tags: ["backups", "security", "technology"],
    sources: ["cisaSmb", "cisaRansomware", "nistQuickStart"],
    body: `## Introduction

Backups are the organization's insurance against ransomware, accidental deletion, hardware failure, and theft. A backup that has never been tested is a hope, not a plan. The goal is to restore the data and keep operating, not merely to have a copy somewhere.

Start by identifying critical systems: accounting, donor records, client case management, email, payroll, website, and shared files. Then decide how much data the organization can afford to lose and how long it can operate without each system.

## The 3-2-1 approach

- **Three copies** of important data.
- **Two different media or storage types.**
- **One copy offsite** and isolated from the primary network.

For ransomware resilience, add an **immutable or offline** copy that cannot be altered or encrypted by an attacker. Cloud storage helps, but a synced cloud drive is not a backup if ransomware encrypts the local files and syncs the encrypted versions.

## Step-by-step

1. **Inventory critical data and systems.** Include cloud applications, not just local files.
2. **Set recovery targets.** Define the recovery point objective (how much data loss is acceptable) and recovery time objective (how long the system can be down).
3. **Choose the backup method.** Automated cloud backup, local external drives, or a combination, depending on the system.
4. **Encrypt backups.** Protect data at rest and in transit.
5. **Separate credentials.** Backup accounts should not use the same administrator password as production.
6. **Automate and monitor.** A backup that silently fails is worse than no backup because it creates false confidence.
7. **Test restoration.** Restore a sample file and a full system at least annually; document the result.
8. **Document the recovery plan.** Who does what, in what order, and how staff communicate during an outage.
9. **Review coverage.** Add new systems and remove retired ones.

## Important considerations

- **Cloud providers back up infrastructure, not necessarily your data.** Understand the shared responsibility model and whether deleted files are recoverable.
- **SaaS data needs an export plan.** Donor databases and case management systems may require a third-party backup or regular export.
- **Retention protects against silent corruption.** Keep multiple versions, not just the latest.
- **Ransomware can reach connected drives.** Disconnect or use immutable storage.
- **Insurance may ask for proof.** Keep backup logs and restoration test records.

## Common mistakes

- **Backing up only to a synced folder.** Deletion and encryption propagate.
- **Never testing a restore.** The backup may be incomplete or unusable.
- **One person knows the process.** If that person is unavailable, recovery stalls.
- **No offsite copy.** Fire, theft, or a local disaster destroys both the original and the backup.
- **Ignoring SaaS.** The donor database is critical data even if it lives in someone else's cloud.

## Practical example

A nonprofit stores files on a shared drive and a cloud sync service. The operations lead adds an automated cloud backup with version history and an immutable retention period. The finance system and donor database are configured for weekly exports, stored in a separate account with MFA.

Twice a year, the team restores a sample folder and a deleted donor record. The first test reveals that the export omitted custom fields; the vendor fixes the configuration. When a staff member accidentally deletes a program folder, the team restores it in under an hour. The backup plan is proven, not assumed.

## Related resources

- [Cybersecurity for Small Nonprofits](/library/cybersecurity-for-small-nonprofits)
- [Website Security](/library/website-security)
- [Protecting Donor and Client Information](/library/protecting-donor-and-client-information)`,
  },
];
