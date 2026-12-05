# Phase 1 — Implementation backlog

12 October 2026. Planning items only; no application functionality has been implemented. All listed epics are required for the initial release unless explicitly marked conditional. P0 means dependency/security foundation; P1 means required delivery, not optional.

| Epic | Priority | Deliverable | Depends on | Roadmap phase | Acceptance IDs |
| --- | --- | --- | --- | --- | --- |
| B01 | P0 | Source/content/asset inventory, operational approvals, redaction and legacy route map | Phase 1 baseline | 2 | AC08–11, AC16, AC30 |
| B02 | P0 | Selected public/admin designs, component system and journey prototypes | B01 working inventory | 3 | AC18, AC23 |
| B03 | P0 | Repository, TypeScript, build/test/CI, local/staging separation, public SSR | Phase 1 baseline; hosting decision before provisioning | 4 | AC15, AC27 |
| B04 | P0 | Schemas, indexes, validation, API contracts, migration framework | B03, module contracts | 5 | AC01–08 |
| B05 | P0 | Invitations, auth/MFA/sessions, roles/grants, audit | B04 | 6 | AC02, AC13–14, AC25 |
| B06 | P0 | Signed media uploads, rights register, private PDF handling, usage references | B01, B04–05 | 7 | AC06–07, AC11–12 |
| B07 | P0 | Rich-text editor, revisions, reviews, separated publication, scheduling and preview | B02, B04–06 | 8 | AC02–07 |
| B08 | P1 | Articles CRUD/taxonomy/related content/SEO | B07 | 9 | AC01–05, AC15, AC17 |
| B09 | P1 | Statistics CRUD/source linkage/approved chart data | B07, B01 source evidence | 9 | AC01–05, AC08 |
| B10 | P1 | Team CRUD/portrait permission/profile ordering | B07; actual records depend on B01 approval | 9 | AC01–05, AC09 |
| B11 | P1 | Case-study CRUD/evidence/client disclosures | B07, B01 | 9 | AC01–05, AC09 |
| B12 | P1 | Reports CRUD/public-private classification/versioned downloads | B06–07, B01 | 9 | AC01–07, AC14 |
| B13 | P1 | Relationship CRUD/rights/effective dates/order/deduplication | B06–07, B01 | 9 | AC01–05, AC10 |
| B14 | P1 | Controlled page/service content, contacts/navigation/footer and settings | B07, B01 | 9 | AC03, AC15, AC30 |
| B15 | P1 | Public templates, content libraries, approved team/relationship views and search | B02, B08–14 | 10 | AC06, AC15, AC17, AC23 |
| B16 | P1 | Metadata/schema/sitemap/indexation/redirect management and migration checks | B14–15 | 11 | AC15–16 |
| B17 | P1 | Freight, five aviation and general contact forms; consent/validation | B02, B04–05, B14; recipient/policy decisions | 12 | AC18–20, AC22 |
| B18 | P0 | Durable enquiry/outbox, reference/deduplication, Resend templates/retries/webhooks | B17 | 12 | AC20–21, AC27 |
| B19 | P1 | Restricted enquiry dashboard, assignment/status/notes and authorized export | B05, B18 | 12 | AC14, AC22 |
| B20 | P0 | Security/privacy review, performance profiling, logs/monitoring/alerts | Incremental from B03, final after B15–19 | 13 | AC22–25 |
| B21 | P0 | Backups, source/media/rights recovery, restore drill and runbooks | Selected hosting, B04, B06, B18 | 13 | AC26 |
| B22 | P1 | Integrated functional/accessibility/browser/load/SEO/migration QA and company UAT | B08–21 | 14 | AC01–30 |
| B23 | P0 | Production configuration, approved import, rollback rehearsal, launch/smoke checks | B22; hosting, domain, recipients and approval ready | 15 | AC27–28, AC30 |
| B24 | P1 | Staff training, documentation, maintenance/incident ownership | B22–23 | 16 | AC29 |

## Required user stories

1. As a visitor, I can understand the six services and submit the correct enquiry without creating an account.
2. As a visitor, I can discover and read published articles/case studies and download public approved reports.
3. As an editor, I can create/edit/preview content, save safely and submit a specific revision for review.
4. As an approver, I can inspect evidence, return feedback and publish another person's approved revision.
5. As an editor, I can amend a published item without changing the live revision until approval.
6. As a permitted staff member, I can access authorized private reports without making them public.
7. As Charles/the approver, I can ensure public statistics, biographies, relationship claims and case outcomes have evidence.
8. As an authorized handler, I can find, assign and follow up enquiries without relying solely on email delivery.
9. As an administrator, I can invite/revoke staff, inspect audit events and operate recovery while respecting separate data grants.
10. As the company, I can withdraw incorrect/confidential content quickly and recover from accidental edits/deletion.

## Before estimating implementation

Confirm content volume, selected design, hosting/budget, editor/admin identities, report confidentiality and recipient/retention decisions. Break epics into small implementation tasks after data/API design; estimate using those tasks rather than an invented fixed launch date.
