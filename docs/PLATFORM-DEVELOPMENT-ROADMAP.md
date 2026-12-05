# Long Wing platform development roadmap

Updated 12 October 2026 following the user's expanded scope. The product is a public aviation/logistics website plus an authenticated content-management platform. Required CRUD modules: articles, statistics, team members, case studies and company reports. SEO, licensed assets, enquiries, approvals and operating controls are first-class requirements.

This scope supersedes the initial brief's recommendation that a CMS was unnecessary. Team management is now included, while actual biographies still require approved source material. The existing service copy and factual qualifications remain the working baseline.

## Delivery rules

- Stack: MongoDB, Express, React, Node.js, Vite, Tailwind CSS, Resend and Cloudinary. Recommend TypeScript across application layers.
- Public content is rendered to HTML using a Vite-compatible React SSR integration; the admin UI can use client rendering. Avoid coupling content publication to a complete application redeployment. Cache published content and invalidate on publish, unpublish, restore or slug changes.
- Admin CRUD manages drafts; public APIs return only authorized published versions. Database records, search results, metadata, PDFs and CDN URLs must obey the same visibility rules.
- Every phase includes tests, accessibility checks where relevant, documentation and an acceptance demonstration. Later QA consolidates these checks rather than discovering architecture defects for the first time.
- Production changes and public claims need the project's documented publication decisions. Local development proceeds without waiting for those publication items.
- No customer portal, shipment tracking, bookings, payments or newsletters are implied by this scope. Add them only through an explicit scope change.

## Phase 1 — Product definition and acceptance criteria

1. Inventory existing pages, routes, content, contact information, forms, assets and relationships. Extend the existing-site notes to remaining relevant pages.
2. Define public audiences and admin users, the primary enquiry journeys, content discovery and report-download journeys.
3. Confirm required modules and supporting modules: media, taxonomy, partners/clients, service/page content, global site settings, redirects, enquiries, users and audit history.
4. Define permissions for Administrator, Editor and Approver; add a read-only role if needed. Document who may approve statistics, team data, relationships and reports. Separate authoring from publication where required.
5. Define page inventory, route map, metadata ownership, reporting definitions, retention decisions, expected content volume and media storage needs.
6. Agree measurable acceptance criteria, supported browsers, accessibility target, performance budgets, deployment constraints, budget and operating owners.

Exit: agreed scope, role matrix, route inventory, backlog, acceptance checklist and publication ownership. Estimates follow this work; avoid a fixed schedule based only on page count.

## Phase 2 — Content evidence, permissions and migration planning

1. Reconcile the DOCX handover, About Us draft, live website and new CMS scope. Identify exact approved copy and unresolved content separately.
2. Assemble approved biographies, portraits, case-study evidence, client disclosures and reports. Redact confidential content in public documents; do not expose internal reports by accident.
3. Validate all statistics: value, unit, period, calculation, rounding, source, qualifier and approval. Preserve the 2023–2025 figures as historical data.
4. Classify the existing logo inventory into actual relationship types and verify current status and logo rights. Deduplicate Mitchell Cotts.
5. Register assets with source/licence evidence. Define permitted use, required credits, person/brand permissions and approval state.
6. Plan legacy URL preservation or explicit redirect mappings, migration IDs and reconciliation checks.

Exit: content inventory, evidence and rights register, approved import plan and tracked missing inputs. Unapproved data may remain an internal draft; no fake published records.

## Phase 3 — Information architecture and design

1. Map public navigation: company/services, articles, case studies, reports, team/company information and contact/enquiries.
2. Map admin navigation and tasks: dashboard, modules, review queue, media, enquiries, SEO/redirects, settings and users.
3. Define the green/orange design system, accessible typography, spacing, components, icons, imagery, focus styles and responsive rules.
4. Explore three design directions; choose a target before full visual implementation.
5. Design desktop/mobile public templates: homepage, service, article index/detail, case-study index/detail, report library/detail, About Us/team and search.
6. Design admin list/detail/edit views, editor, media selector, SEO preview, approval workflow, permissions, destructive-action confirmation, empty/loading/error states and recovery flows.
7. Prototype important journeys and review keyboard/touch access, content readability and form usability.

Exit: selected visual direction, component catalogue, public/admin layouts and reviewed journeys. Use UI/UX Pro Max, Product Design ideation and image-to-code, Creative Production and screenshot-based audits as appropriate.

## Phase 4 — Architecture and repository foundation

1. Create repository/ignore rules without overwriting or exposing the existing backend `.env`. Provide documented `.env.example` files with placeholders.
2. Establish frontend/backend/shared validation types, linting, formatting, scripts, dependency pinning and test tools.
3. Configure public SSR and admin routes, API conventions, versioning, structured errors and runtime validation.
4. Separate local, staging and production databases, credentials, Cloudinary namespaces and email recipients. Staging must not email real customers by default.
5. Define caching and invalidation, background jobs, scheduled publication, search indexing and deployment processes.
6. Establish CI checks and documented architecture decisions. Choose runtime/database hosting based on SSR, durable jobs, backups and budget requirements.

Exit: buildable foundation, CI pipeline and deployable empty staging shell. No sensitive credentials in client bundles or logs.

## Phase 5 — Data model and API contracts

1. Model users, sessions, permissions, content entities, revisions, approvals, media, categories/tags, redirects, settings, enquiries, email jobs and audit events.
2. Use stable IDs, unique slugs, timestamps, author/reviewer references and optimistic concurrency versions. Validate allowed enum values and field limits.
3. Use separate draft and published revisions so editing live content does not silently alter it before approval.
4. Define valid state transitions: draft → review → approved/scheduled → published → archived, with rejection back to editing. Delete/trash is separate from editorial status.
5. Define required fields, relational reference behavior, publication validation, filters, sorting, pagination and search contracts.
6. Create indexes for uniqueness and expected queries; plan migration scripts and seed data. Test atomic operations on the selected MongoDB topology.

Exit: model specification, API contracts and tested indexes/validation. Cross-record changes needing atomicity use supported transactions or an explicitly safe single-document design.

## Phase 6 — Admin authentication and authorization

1. Implement invitation-only admin accounts, login, logout, recovery, expiring single-use reset/invitation tokens and rate-limited authentication.
2. Use secure server-managed sessions or a carefully specified equivalent; cookies require HttpOnly/Secure settings and suitable SameSite behavior. Protect state-changing requests against CSRF where relevant.
3. Add MFA for privileged users, secure enrollment/recovery, session expiry, session revocation and account deactivation.
4. Enforce permissions on every API action and record, including media, reports, previews, exports and publication. Hiding an admin button is insufficient.
5. Audit account/role changes, authentication events and content changes without recording secrets or sensitive narratives.
6. Test authorization denial paths, role changes during active sessions, reset replay, brute-force controls and prevention of deleting/deactivating the last administrator.

Exit: tested permission matrix and secure admin access. Establish a documented recovery owner and procedure.

## Phase 7 — Media library and document delivery

1. Implement authenticated signed uploads with file-type allowlists, size/dimension limits, quotas and verification of actual file content.
2. Record Cloudinary public IDs, asset type, dimensions, variants, alt text, caption, focal point, attribution, licence evidence and approval.
3. Optimize images/video appropriately and reserve layout dimensions. Prefer authentic licensed cargo imagery; prevent unsupported partnership/fleet implications.
4. Handle report PDFs securely: validation, malware scanning/quarantine appropriate to risk, redaction review, versioning and accessible downloadable files.
5. Keep drafts, internal reports and source evidence private. Use authorized delivery with expiring access where needed; test derivative/thumbnail URLs as well as originals.
6. Prevent deletion of referenced media; provide usage lookup, replacement, trash/restore and controlled orphan cleanup. Coordinate database state with provider failures.
7. Verify that Cloudinary configurations, caches and external access do not expose private assets. If another private document store is needed, document that choice before adoption.

Exit: media CRUD with documented rights and tested public/private delivery. No unchecked browser upload path.

## Phase 8 — Shared CMS and publishing engine

1. Build reusable tables, filters, pagination, forms, validation feedback, rich-text/block editor and media selection.
2. Sanitize supported rich text on the server; disallow arbitrary scripts/unsafe embeds and apply safe link policies.
3. Add autosave feedback, unsaved-change protection, concurrent-edit detection and conflict recovery.
4. Implement review comments, revision history, diff/restore, approval decisions and publication permissions.
5. Provide authenticated preview links with expiry and noindex; previews must not enter public search or caches.
6. Implement scheduled publish/unpublish with explicit time-zone display, durable jobs and restart recovery. Use Africa/Nairobi as the default admin display zone; store unambiguous timestamps.
7. Add trash/restore, controlled hard deletion and confirmation for consequential actions. Record audit events and handle references safely.
8. Publishing must synchronize public content, caches, SEO metadata, redirects and search indexes. Recover safely from partial failures and invalidate stale public content on unpublish.

Exit: complete tested content lifecycle shared by all modules.

## Phase 9 — Required content CRUD modules

### Articles

- Create/edit/list/read/archive/trash/restore articles with title, slug, excerpt, content blocks, cover image, author, category/tags, publication date and SEO fields.
- Support featured ordering, related articles, draft previews, scheduled publication and author attribution.
- Validate unique slugs and redirects after published slug changes. Support accessible images and rich text.

### Statistics

- Manage labels, values, units, start/end periods, precision, source/report references, calculations, qualifiers, placement and order.
- Separate values from presentation strings; prevent confusing kilograms/tonnes or annual/cumulative figures.
- Require evidence and approval before public use. Maintain correction history and review dates.
- Generate accessible static charts/tables from approved data without inventing delivery performance.

### Team members

- Manage approved name, role, biography, portrait, alt text, public contact/social links where authorized, order and active/public status.
- Keep private contact data separate. Handle departures, profile removal and portrait rights.
- Support verified qualifications only. The CRUD feature may ship before any profile is authorized for publication.

### Case studies

- Manage title, slug, client name or approved anonymized label, service, geography, dates, challenge, approach, outcome, media and SEO.
- Attach internal evidence for outcome claims and client publication permission. Separate confidential proof from public copy.
- Support approval workflow, related services and redacted public presentation; no fabricated testimonials or results.

### Company reports

- Manage title, slug, reporting period, report type, executive summary, file, accessible HTML summary, version, author, visibility and SEO.
- Support public/private classification, replacement/version history, download controls and linked statistics.
- Ensure public PDFs are redacted and access to confidential versions cannot be obtained through guessed URLs or generated previews.
- Decide old-version behavior: retain a dated archive, redirect to a replacement, or withdraw with a suitable status and explanation.

### Supporting CRUD

- Partners/clients: exact relationship type, evidence, effective dates, logo rights, approved description and display status.
- Categories/tags: slugs, descriptions, relationships and rules for merge/deletion.
- Pages/services/settings: controlled content blocks, contact details, navigation/footer, social links and global SEO defaults. Changes to locked service copy require an authorized editorial workflow.
- Redirects: unique source, validated target and loop detection.
- Users/roles and enquiry records: authorized management with separate permissions from public content.

Exit: every module demonstrates create/read/update/delete or archive behavior, recovery, permission enforcement, evidence handling and correct public visibility.

## Phase 10 — Public website and content discovery

1. Implement approved homepage/service templates and the existing URL map.
2. Build article/case-study/report listings and detail pages, team presentation and approved partner/client areas.
3. Add accessible filters, pagination, breadcrumbs, related content, public search and meaningful no-result/empty states. Index only published public content.
4. Fetch the published revision for SSR. Keep private notes, approval evidence and confidential fields out of HTML, hydration payloads and API responses.
5. Implement resilient loading/error behavior, useful 404/withdrawn-content handling and mobile navigation.
6. Preserve qualified cargo figures, service-specific CTAs and usable contact paths.

Exit: responsive public website connected to real CMS data. Publishing changes appear without rebuilding the entire application; unpublishing removes public exposure.

## Phase 11 — SEO and migration

1. Render route-specific titles, descriptions, canonical links, headings, body content and social-sharing metadata in initial HTML.
2. Provide sitemap indexes as necessary, accurate lastmod values, robots rules and meaningful HTTP statuses. Include only appropriate published canonical URLs.
3. Define indexation for pagination, filters, tag/category archives and search results. Prevent duplicate content and crawl traps.
4. Add accurate Organization, Service, Article and BreadcrumbList structured data where appropriate. Team/report markup must match actual visible content; never invent ratings, prices or certifications.
5. Provide image alt text, descriptive filenames/asset metadata, internal linking, accessible HTML report summaries and PDF indexing policy. Apply noindex headers to private/draft delivery where applicable, in addition to real access control.
6. Implement and test legacy redirects, trailing-slash/domain consistency, slug changes, redirect chains/loops and real 404 responses.
7. Configure Search Console and sitemap submission at launch. Monitor crawl/indexation and structured-data errors; SEO readiness does not guarantee a ranking.

Exit: initial-HTML verification, crawl report, metadata validation and tested redirect map.

## Phase 12 — Enquiries, Resend and operational dashboard

1. Implement the shared homepage freight form and dedicated aviation forms with client/server validation, consent, abuse controls and approved messages.
2. Apply charter conditional-field rules and explicit flight-support time zones; preserve input after failures.
3. Store accepted requests and notification jobs durably, generate reference IDs and deduplicate repeated submissions.
4. Configure verified Resend sending domain, authorized service recipients, staff templates and customer acknowledgements. Keep user input out of recipient routing.
5. Retry transient delivery failures and process signed webhook events idempotently. Track accepted/sent/delivered/bounced states distinctly and handle out-of-order events.
6. Build restricted enquiry lists/detail views with status, assignment, internal notes, source attribution, follow-up ownership and documented retention/deletion behavior.
7. Measure approved form events without contact information or shipment/mission narratives in analytics. Apply documented consent choices to optional tracking.

Exit: end-to-end accepted enquiry, staff notification, acknowledgement, admin visibility, email-outage recovery and bounce handling tested.

## Phase 13 — Security, privacy, performance and reliability

1. Review input validation, NoSQL injection, stored/reflected XSS, CSRF, SSRF in any URL import, access-control bypass and mass-assignment risks.
2. Configure HTTPS, restricted CORS, appropriate headers/CSP, request limits and rate limits. Keep dependency/security checks in CI.
3. Minimize collected personal data, define privacy notices, consent history, access/retention rules, report confidentiality and authorized export/deletion handling with the company.
4. Profile frontend/backend; optimize bundles, SSR latency, image delivery, database queries and cache behavior against phase-1 budgets.
5. Add request IDs, structured redacted logs, error reporting, uptime/queue checks and alerts for job failures, disk/storage limits and database health.
6. Implement automated encrypted backups and retention, credential rotation, least-privilege service access and recovery procedures. Back up content, media/source assets, metadata and rights evidence.
7. Perform an actual restore drill and verify recovered records, references, media and SEO/publication state. Agree recovery-time/data-loss objectives.

Exit: resolved high-priority security defects, measured budgets and demonstrated backup recovery.

## Phase 14 — Integration QA and acceptance

1. Run API/unit tests for validation, authorization, transitions, stats calculations, redirects and job retry/idempotency logic.
2. Run browser journeys for each role/module: draft creation, review, rejection, publish, schedule, edit-live draft, restore, archive/delete and forbidden actions.
3. Test private report/preview access, guessed IDs/URLs, sensitive data leakage, upload rejection, referenced-media deletion and CDN cache exposure.
4. Test enquiry retries, duplicate clicks, invalid weight/date/time-zone inputs, conditional fields, server failure, Resend outage and webhook replay.
5. Check accessibility manually and automatically: keyboard flow, focus, labels/errors, screen-reader headings, contrast, touch targets and reduced motion.
6. Test supported browsers/devices, content extremes, slow connections, large libraries, API/load limits, search and pagination.
7. Validate copy/evidence/licences, approval status, metadata, initial HTML, PDFs, sitemap and complete migration reconciliation.
8. Complete company acceptance with named owners and test evidence. Resolve outstanding operational/publication items before release.

Exit: signed acceptance record, no unresolved release-blocking defects and documented limitations.

## Phase 15 — Production release

1. Provision production runtime/database/storage/job processing and configure separate production secrets.
2. Verify domain, TLS, sender authentication, email recipients, Cloudinary delivery settings and backup/monitoring alerts.
3. Import approved production content with repeatable migration scripts and verify counts, references, licences, redirects and visibility.
4. Capture a prelaunch backup and rollback plan; rehearse deployment/database migration recovery. Avoid rolling code back into an incompatible data schema.
5. Remove staging noindex only from the public production site; keep admin/previews private. Check robots, canonicals and sitemap immediately.
6. Switch traffic, run production smoke tests, verify real enquiries/delivery and submit sitemap/Search Console checks.
7. Observe logs, queue health, errors and performance during a defined release watch window. Roll back on agreed failure criteria.

Exit: verified production release with functioning admin, public content, enquiries, SEO and operations.

## Phase 16 — Training, handover and ongoing maintenance

1. Train staff on each CRUD module, approval workflows, statistics evidence, asset permissions, report confidentiality, SEO and enquiry handling.
2. Provide user guides, architecture/API docs, environment/deployment instructions, backup/restore runbooks, incident contacts and account ownership records.
3. Schedule updates, security review, restore drills, content/partner-status reviews, broken-link checks and asset-license audits.
4. Monitor enquiry quality, search/indexation, email deliverability, performance, storage usage and costs. Separate marketing traffic from actual enquiries/bookings.
5. Review improvement backlog with real usage evidence. Add features such as newsletter subscriptions, multilingual content or customer accounts only through scoped follow-on phases.

Exit: company can operate the platform independently, with maintenance owners and support expectations agreed.

## Definition of done

The platform is complete when all required modules provide authorized CRUD and recovery; approved content publishes to an accessible SEO-ready public site; private data/files remain private; claims and assets have evidence; enquiries are durably accepted and routed; tests and acceptance pass; production deployment/rollback and backup restoration are demonstrated; and staff have documentation and training.

## Primary technical references

- [Google JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics): rendering, canonicals, crawlable links and status codes.
- [OWASP file upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html): upload validation, access restrictions and file handling.
- [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/): atomic changes and deployment requirements.
- [Resend webhooks](https://resend.com/docs/webhooks/introduction): delivery-event integration.
- [Cloudinary upload documentation](https://cloudinary.com/documentation/upload_images): authenticated upload and media handling.
