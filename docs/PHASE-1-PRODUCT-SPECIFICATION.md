# Phase 1 — Product definition and acceptance criteria

Version 1.0 · 12 October 2026 · Long Wing Express

Status: planning deliverables prepared; user-confirmed scope and workflow recorded. Proposed technical targets are planning defaults, not measured results or company commitments. Hosting, budget, launch date and certain operating policies remain TBD. This specification authorizes no production publication by itself.

## 1. Confirmed decisions

| ID | Decision | Authority |
| --- | --- | --- |
| D01 | Public aviation/logistics site plus authenticated admin platform | User |
| D02 | CRUD for articles, statistics, team members, case studies and company reports | User |
| D03 | MERN, Vite, Tailwind CSS, Resend and Cloudinary | User |
| D04 | SEO-ready public pages | User |
| D05 | Editors submit; a separate approver publishes | User reply, 12 October 2026 |
| D06 | Public report library plus private internal reports | User reply, 12 October 2026 |
| D07 | Charles Simiyu is the accountable owner for final content approval and enquiry handling | User reply “Charles Simiyu” to ownership question |
| D08 | Production assets need documented rights for intended use | User |
| D09 | Existing partners/client representations are research inputs, with relationship and logo rights verified before reuse | User request plus evidence review |

Charles's named ownership does not establish an approved mailbox, service hours, day-to-day handler or response-time commitment. Assignments to other staff must be explicit.

## 2. Product objective and success measures

Deliver a credible public aviation/logistics resource that generates actionable service enquiries, while enabling authorized staff to maintain evidence-based content without a developer deployment for every update.

Primary business measure: successfully accepted service enquiries, reported separately from qualified leads and eventual bookings. Content measures: published-content discovery, article/case-study engagement and public report downloads. Operations measures: time to publish approved content, review backlog, notification delivery failures and unresolved enquiries. Establish numerical commercial targets after launch baselines; do not invent conversion or delivery targets.

Platform boundaries: this release manages content and enquiries. Live shipment tracking, instant quotes, aircraft bookings/reservations, payments, customer accounts, ecommerce, newsletter campaigns, multilingual authoring, mobile apps and report generation from financial systems are outside the confirmed scope. Public reports are managed/uploaded documents with HTML summaries; private reports are staff-restricted documents, not a customer portal. Case-study metrics are evidence-backed editorial claims, not live operational telemetry.

## 3. Audiences and journeys

| Audience | Task | Required journey |
| --- | --- | --- |
| Shipper/importer/exporter/freight forwarder | Assess freight suitability and enquire | Home/service → cargo information → shared freight form → accepted reference |
| Charter customer/organisation | Discuss a flight requirement | Charter → category/requirements → conditional enquiry → acknowledgement without booking confirmation |
| Airline representative | Assess GSA services | GSA → appointment scope context → business enquiry |
| Aircraft operator | Request support or leasing | Relevant service → operational details/time zones → dedicated enquiry |
| Logistics/transport decision maker | Discuss consultancy | Consultancy → capabilities → business challenge enquiry |
| Researcher/prospect | Find useful content and evidence | Articles/case studies/reports → filters/search → detail → related service or public PDF |
| Editor | Maintain content | Login → create/edit draft → preview → submit for review |
| Approver | Publish accurate content | Review queue → inspect revision/evidence → approve/publish or return with comments |
| Enquiry handler | Follow up safely | Restricted queue → inspect/assign → update status and internal notes |
| Administrator | Operate platform access/settings | Login/MFA → users/settings/audit/health → authorized changes |

Visitors can browse, search, download approved public reports and submit enquiries without registering. Internal reports, evidence, editorial notes and enquiries require authentication and appropriate permission.

## 4. Release scope and module contracts

All content modules support list/read, draft creation, validated editing, preview, review, authorized publication, archive/unpublish, trash and restore. Permanent purge is restricted and audited. Published edits create a new draft revision; the last approved revision remains live until a separately authorized replacement is published.

| Module | Required fields/capabilities | Specific boundary |
| --- | --- | --- |
| Articles | Title, unique slug, excerpt, structured body, cover/alt, author, categories/tags, dates, related links, SEO | No arbitrary executable HTML or embeds |
| Statistics | Label, numeric value, unit, period, source, calculation/rounding, qualifier, placement/order, approver | Every public claim needs evidence and reporting period |
| Team | Name, role, biography, portrait/alt, approved links, display order, active/public status | Private contacts excluded; approved profiles only |
| Case studies | Title/slug, client disclosure/anonymization, service, geography/period, challenge, approach, outcome, media, SEO | Client permission and result evidence required |
| Company reports | Title/slug, period/type, summary, PDF/version, public/private visibility, dates, author, SEO | Confidential reports and derivatives stay private |
| Media | Original/variants, alt/caption/focal point, source, rights/attribution, approval, usage references | No unresolved-rights asset in production |
| Relationships | Organisation, relationship type/scope, evidence, dates, logo rights, description, status/order | Logo presence is not a verified current partnership |
| Taxonomy | Category/tag names, slugs, descriptions, usage | Merge/delete must preserve references |
| Pages/services | Structured approved sections, images, links, metadata, revision/review history | Layout controlled; locked copy preserved unless authorized correction |
| Site settings | Verified contacts, navigation/footer, social links, organization data, SEO defaults | Contact/recipient changes are restricted and audited |
| Redirects | Source/target/status, history and validation | Avoid duplicate sources, chains/loops and unapproved external targets |
| Enquiries | Reference, service, validated payload, consent, attribution, delivery state, owner/status, internal notes | Separate access/export rights; no PII in analytics |
| Users/audit | Invitations, roles/grants, sessions/MFA, deactivate/revoke, audit inspection | Protect last administrator and sensitive logs |

Admin dashboard: counts of drafts/reviews/scheduled items, authorized enquiry workload and failed notification jobs. It must not expose confidential counts or data to unauthorized users. Include an internal-report library; do not publish internal report summaries by default.

## 5. Permissions and ownership

Roles are Administrator, Editor and Approver. Enquiry handling and confidential-report access are separate grants; a content role does not automatically receive customer data or internal documents. Charles is the designated initial Approver and accountable enquiry owner. Technical Administrator and Editor identities are TBD.

| Action | Editor | Approver | Administrator |
| --- | --- | --- | --- |
| Read public content and permitted editorial drafts | Yes | Yes | Yes |
| Create/edit drafts and SEO fields | Yes | Yes, own changes still require another approver | Yes, own changes still require another approver |
| Upload/manage permitted media | Yes, no purge of referenced assets | Yes, no purge of referenced assets | Yes, subject to references/rights |
| Submit draft/revision for review | Yes | Yes | Yes |
| Inspect internal evidence | For assigned content only | For assigned review only | Only with explicit permission |
| Approve/publish/schedule | No | Yes, only another person's revision | Only if separately granted Approver permission; no own-revision approval |
| Return review with comments | No | Yes | Only with Approver permission |
| Request withdrawal/archive | Yes | Yes | Yes |
| Withdraw live content | No | Yes | Yes for urgent operational/security withdrawal; audited |
| Trash/restore unpublished content | Own drafts if unreferenced | Assigned unpublished items if unreferenced | Yes, respecting references |
| Permanently purge | No | No | Explicit purge permission; references/retention checked |
| Manage users, grants and technical settings | No | No | Yes; changes audited |
| Change production email routing | No | No | Explicit routing permission; verified destination |
| View/update enquiries | Only with Enquiry Handler grant | Only with Enquiry Handler grant | Only with Enquiry Handler grant |
| Export enquiries | Separate export grant | Separate export grant | Separate export grant |
| Read private reports | Explicit report/folder grant | Explicit report/folder grant | Explicit report/folder grant |
| Change report public/private classification | Request only | Approve another person's change | Must use approval workflow |

Authors cannot approve their own current revision even if their account has multiple roles. A material edit after approval invalidates that approval. If Charles authors a change, another designated approver must review it; no silent exception. Role administration remains auditable. Emergency unpublishing is allowed to remove sensitive/incorrect content quickly, with reason and subsequent review; republishing still requires approval.

Ownership by function:

- Charles: final editorial/operational approval and enquiry accountability.
- Editor(s), TBD: content entry, rights/evidence collection, draft preparation.
- Technical Administrator, TBD: accounts, deployment, incident coordination and service credentials.
- Day-to-day enquiry handler(s), TBD: assigned follow-up under Charles's accountability.
- Privacy/retention and rights review owner: Charles accountable; qualified reviewer/handler TBD.
- Maintenance, billing, monitoring and backup-recovery contacts: TBD.

## 6. Content lifecycle and report confidentiality

Draft → submitted → review → approved → scheduled or published. Rejection returns to draft with comments. Archive/unpublish removes public visibility. Trash is reversible deletion, distinct from editorial state. Restore of an old revision creates a new draft, rather than bypassing approval.

Approved publication uses an immutable revision reference. Slug changes create tested redirects when needed. Publication updates metadata, sitemap, search and caches. Withdrawal removes public copies under our control and stops new access; external search engines and downloaded public PDFs cannot be guaranteed to forget an already-public document.

Report visibility is independent of editorial status. A published private report is available only to authorized staff; it is excluded from public lists/search/sitemaps/HTML and delivery derivatives. Making a private report public requires a separately reviewed redacted public version. Public-to-private reclassification triggers delivery/cache revocation, but cannot retrieve external copies. Default new reports to private draft until explicitly classified and approved.

Private report access is staff-only and authenticated; no public bearer-share links in release one. Editorial previews use short-lived authorized access and noindex in addition to authentication. Evidence attachments remain private even when the corresponding statistic or case study is public.

## 7. Public route inventory

Public pages use clean, human-readable routes without `.html` extensions. Existing `.html` URLs permanently redirect to their clean equivalents, preserving query strings. Newly proposed content-library routes remain as listed below.

| Route | Source/status | Planned treatment |
| --- | --- | --- |
| `/` | Existing homepage; prior browser inspection | Canonical homepage, seven approved baseline sections, quote at #request-quote |
| `/index.html` | Existing verified homepage | Permanent redirect to `/`, preserving query and fragment behavior |
| `/air-freight` | Clean route; old `/airfreight.html` redirects | Approved freight page; quote links to /request-quote |
| `/air-charter` | Clean route; old `/aircharter.html` redirects | Charter page with service-specific quote request |
| `/airline-representation` | Clean route; old `/GSA.html` redirects | Airline representation/GSA page |
| `/flight-support` | Clean route; old `/flightsupport.html` redirects | Dedicated service/enquiry |
| `/aircraft-leasing` | Clean route; old `/aircraftleasing.html` redirects | Dedicated service/enquiry |
| `/transport-consultancy` | Clean route; old `/transportconsultancy.html` redirects | Dedicated service/enquiry |
| `/services` | Clean route; old `/solutions.html` redirects | Hub linking all six services; aviation entries distinct from freight |
| `/about-us` | Clean route; old `/aboutus.html` redirects | Approved company story, qualified history and approved team presentation |
| `/contact` | Clean route; old `/contact.html` redirects | Verified contacts plus general contact enquiry; no unsupported response guarantee |
| `/destinations.html` | Existing homepage navigation; retrieval failed | Preserve in migration inventory; proposed historical-destination page only after content review, no live schedules |
| `/articles` and `/articles/:slug` | New | Public article library/detail |
| `/case-studies` and `/case-studies/:slug` | New | Public case-study library/detail |
| `/reports` and `/reports/:slug` | New | Public approved reports only; PDF download from approved version |
| `/team` | New proposed | Team listing if approved profiles exist; integrate profiles in About Us too |
| `/search?q=...` | New proposed | Public content search, noindex by default |
| `/privacy` | New required supporting page | Company-reviewed privacy notice linked by forms |
| `/terms` | New proposed supporting page | Company-reviewed website terms; content drafting belongs to Phase 2 |
| `/sitemap.xml`, `/robots.txt` | Technical | Generated from publication/indexation policy |
| Unknown route | Technical | True HTTP 404 with useful recovery links |

Separate public partner page and individual team pages are optional refinements, not required to manage their records. Empty/unapproved team or content libraries must not manufacture content to fill space. A missing source page does not establish that the production URL is a 404.

Admin route families (proposed): `/admin/login`, `/admin/dashboard`, `/admin/articles`, `/admin/statistics`, `/admin/team`, `/admin/case-studies`, `/admin/reports`, `/admin/media`, `/admin/relationships`, `/admin/taxonomy`, `/admin/pages`, `/admin/reviews`, `/admin/enquiries`, `/admin/seo/redirects`, `/admin/settings`, `/admin/users`, `/admin/audit`. Each resource supplies list/create/edit/detail views as authorized. Admin routes never enter public sitemaps.

## 8. Existing-site migration discoveries

Additional text retrieval on 12 October 2026 covered About Us, Contact and all six service pages. This was content inspection, not a full screenshot/accessibility or form-delivery audit.

- [About Us](https://www.longwingexpress.com/aboutus.html) contains company history, mission/values and profiles for Vivian Nekesa (Flight Support and Travel Executive) and Branislav Omolo (Cargo Sales Manager). Preserve these only as migration candidates until names, current roles, portraits and permission are confirmed. The site's combined-experience wording differs from the newer founder-experience draft; do not combine them into a new claim.
- [Contact](https://www.longwingexpress.com/contact.html) lists a general contact form and office details, and states a 24-hour response intention. Confirm ownership/capacity before carrying that statement forward. The source handover uses the Cargo@ mailbox for freight; reconcile service routing separately.
- Retrieved service pages use a generic Contact Us browser title and quote links to the general contact page. Replace with the supplied page-specific SEO and service enquiry journeys.
- Destinations retrieval failed, so content and migration disposition remain an open evidence item.
- Prior homepage inspection identified nineteen distinct names in twenty logo files. No relationship record becomes public solely from that inventory.

## 9. SEO/content ownership

Editors prepare titles, descriptions, slugs, excerpts, alt text and social images. Approvers authorize the published revision including SEO and claims. Administrators control canonical host, redirect policy and technical settings; published route changes follow the same approval process.

Every indexable public detail page has its own initial-HTML title, description, canonical, heading and body. Public APIs and rendering use published revisions only. Search/filter/admin/preview indexation is controlled. Schema must match actual visible content. There is no promised search ranking.

## 10. Statistics and reporting definitions

- Store base numeric data separately from display text, with unit and reporting period required.
- Approved historical presentation: 2023 41.35 tonnes; 2024 231.67 tonnes; 2025 316.37 tonnes; cumulative 2023–2025 589.39 tonnes; annual-volume growth approximately 665% from 2023 to 2025.
- Underlying referenced kilogram values: 41,353.40; 231,667.51; 316,372.95. Calculate growth from unrounded source values and round for display; never imply revenue or punctuality growth.
- The supplied handover cites the performance report; the original report still needs collection in Phase 2. Public statistic approval requires source verification.
- Enquiry accepted: server durable acceptance, not a booking and not inbox delivery. Qualified: authorized handler records assessment. Booked: separately confirmed downstream outcome. Avoid automatically deriving these from email opens or CTA clicks.
- Report downloads measure authorized download events under our control; they are not proof that a person read a report. Bot filtering and analytics consent apply where relevant.

## 11. Proposed nonfunctional targets

These are proposed acceptance budgets to validate in architecture/QA, not assurances about unselected hosting.

| Area | Proposed target and measurement |
| --- | --- |
| Accessibility | WCAG 2.2 AA target for delivered public/admin templates; manual keyboard/screen-reader checks plus automated checks; any exception recorded with remediation |
| Responsive | 320px reflow; representative 360, 375, 768, 1024 and 1440px checks; tables may scroll within labelled containers |
| Browsers | Current and previous stable Chrome, Edge, Firefox and Safari at release; current iOS Safari and Android Chrome |
| Public performance | Prelaunch mobile lab LCP ≤2.5s and CLS ≤0.1 on agreed test profile; after sufficient real traffic, target p75 INP ≤200ms/LCP ≤2.5s/CLS ≤0.1 |
| Page delivery | Initial route JS ≤250KB compressed where practical; primary hero ≤250KB; avoid automatic video; exceptions justified by measurement |
| API responsiveness | p95 public cached reads ≤500ms, CMS lists ≤1s, accepted enquiries ≤2s excluding asynchronous email; 50 concurrent users under defined staging workload |
| Publication freshness | Authorized changes visible and public caches/search updated within 60s under normal operation; privacy withdrawals revoke origin access immediately and managed cache exposure within 60s |
| Scheduling | Publish/unpublish within 60s of intended time under normal operation; missed jobs recover after restart |
| Availability | Proposed 99.9% monthly service objective, provider/SLA and monitoring cost to validate before launch |
| Recovery | Proposed database RPO ≤24h and RTO ≤4h; tighter objectives require hosting/backup decisions; verify in restore drill |
| Security | No unresolved critical/high findings in agreed checks at release; unauthorized actions denied; privileged MFA; redacted logs |

WCAG reference: [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/). Test profiles, load dataset and exact browser versions must be recorded with results; an automated score alone is not a conformance claim.

## 12. Planning scale, uploads and retention

Provisional QA sizing, not a prediction of company activity: 10 staff accounts; 1,000 articles; 250 case studies; 100 team records; 1,000 statistics; 500 reports; 5,000 media records; 10,000 enquiries. Generate synthetic test records without real confidential/customer data. No fake records in public production.

Initial upload proposals: images up to 10MB, PDFs up to 25MB, video up to 100MB. Allowed types to be narrowed during secure upload design. Use type/content validation and approved variants. Calculate actual storage and delivery costs after Phase 2 inventory; no account plan or spend is selected here.

Retention decisions to resolve with Charles before production:

| Data | Required decision | Interim design behavior |
| --- | --- | --- |
| Enquiries/internal notes | Purpose, retention period, export/access and deletion owner | Restricted; no automatic purge until reviewed policy configured |
| Private reports/evidence | Per-report classification, authorized readers, retention/hold | Private by default; preserve evidence and versions |
| Public content/revisions | Revision retention, withdrawn-version policy | Retain audit/revision references; archive/trash first |
| Audit/security logs | Retention, access and redaction | Collect minimal structured events; exclude secrets and narratives |
| Trash | Proposed 30-day window, company decision pending | Manual restore/purge with reference checks until policy approved |
| Backups/media copies | Retention, encryption, deletion expiry and recovery owner | Document propagation and verify deletion behavior during architecture |

This is a policy design queue, not an assertion that indefinite retention is acceptable. Final privacy notice and implementation must agree with the actual selected periods.

## 13. Acceptance criteria

The linked `PHASE-1-BACKLOG.md` maps implementation epics to these IDs. Every criterion needs test evidence; no criteria are implemented yet.

| ID | Acceptance condition |
| --- | --- |
| AC01 | All five core modules support authorized create/read/update/archive/trash/restore with validation and pagination |
| AC02 | Author cannot approve own revision; material changes invalidate approval; unauthorized API publication is denied |
| AC03 | Published editing creates a draft; live content stays on last approved revision until replacement approval |
| AC04 | Review comments, rejection, revision diff and restore-as-draft work and identify responsible actors |
| AC05 | Scheduled jobs, cache invalidation and search/sitemap publication updates meet recorded freshness tests |
| AC06 | Private/draft content absent from public APIs, HTML/hydration, search, sitemaps, originals and derivatives |
| AC07 | Report publication requires explicit classification and rights/redaction approval; private reports require appropriate grants |
| AC08 | Statistics require source/unit/period; unrounded calculations and displayed qualifications are verified |
| AC09 | Team details and case-study claims/clients have documented approval; withdrawal behaves correctly |
| AC10 | Partner labels reflect actual relationships and approved logo rights; duplicate entries are rejected/merged |
| AC11 | Assets have rights records and accurate alt text; invalid/oversize/unsafe uploads are rejected or quarantined |
| AC12 | Referenced-media deletion is blocked; replacement/restore and provider-failure recovery preserve references |
| AC13 | Privileged MFA/session revocation and password recovery work; each action's role/grant denial is tested |
| AC14 | Customer enquiries/private reports remain inaccessible to staff without corresponding grants |
| AC15 | Every indexable page has initial-HTML content, unique metadata/canonical and accurate visible-data schema |
| AC16 | Legacy routes/redirects preserve destinations; no loops/soft 404s; sitemap excludes private/unpublished URLs |
| AC17 | Public listings/search/filter/pagination/related content expose only authorized published records |
| AC18 | Shared freight form and dedicated aviation/general forms accept valid input and reject invalid input server-side |
| AC19 | Charter type change drops irrelevant data; flight-support dates carry explicit time zones |
| AC20 | Repeated enquiry submission produces one durable record/reference; success appears only after acceptance |
| AC21 | Email outages do not lose enquiries; retries/webhook replay/order/bounces are tested; recipient mapping is restricted |
| AC22 | Analytics/logs exclude PII, shipment/mission narratives and secrets; consent/retention behavior matches selected policy |
| AC23 | Public and admin representative journeys meet documented accessibility, responsive and browser checks |
| AC24 | Defined dataset/load/profile demonstrates performance budgets or an explicitly reviewed exception |
| AC25 | Injection/XSS/CSRF/access-control/upload/privacy checks have no unresolved release-blocking findings |
| AC26 | Backup restore meets agreed RPO/RTO and recovers files, references, rights evidence and publication state |
| AC27 | Staging cannot accidentally notify customers; environments/secrets/provider namespaces are separated |
| AC28 | Production migration counts/references, release smoke tests and rollback rehearsal have evidence |
| AC29 | Staff receive operating guides/training; maintenance, incidents and recovery have named owners |
| AC30 | Production copy, recipients, privacy handling and operational service claims have Charles's required approval |

## 14. Decisions and dependencies still open

| ID | Item | Status / next point |
| --- | --- | --- |
| O01 | Hosting provider, accounts, geography and recurring spend | TBD; shortlist/cost in architecture before provisioning |
| O02 | Launch deadline | TBD; estimate after content/design/hosting decisions |
| O03 | Editor/admin and delegated handler names | TBD; required before invitations |
| O04 | Alternate approver for Charles-authored revisions | TBD; needed before such content can publish |
| O05 | Service-specific recipients, general contact recipient and verified numbers | TBD; verify in content inventory before email integration |
| O06 | Retention, confidentiality scopes and authorized report readers | TBD; confirm before using production personal/confidential data |
| O07 | Content/media quantities and permitted originals | Phase 2 inventory; planning scale is a test assumption only |
| O08 | Destinations page current content/disposition | Retrieval failed; inspect before migration |
| O09 | Approved About Us, biographies, case evidence, reports and partner permissions | Phase 2 collection and review |
| O10 | Proposed budgets/availability/recovery objectives | Validate against hosting cost and workload before architecture commitment |
| O11 | Analytics tooling and optional tracking policy | Decide before analytics integration; no newsletter subscription scope |

Do not use unresolved choices as permission to buy hosting, publish drafts, assign unconfirmed staff access or invent content. They do not prevent local planning and Phase 2 inventory work.

## 15. Phase 1 handover

Completed planning deliverables: confirmed scope/workflow/owner, module contracts, public/admin route map, permission matrix, journeys, evidence-based migration notes, measurable proposed acceptance criteria, prioritized implementation backlog and open-decision register.

Phase 1 is ready as a development planning baseline. Company-specific constraints and proposed service targets remain explicitly open; full agreement on all operational constraints is not claimed. Next phase: content/evidence/rights inventory and collection, with no implementation scaffold required yet.
