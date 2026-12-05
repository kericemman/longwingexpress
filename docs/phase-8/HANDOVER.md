# Generated slugs, dashboard and enquiries — 13 October 2026

## Working features

Slugs are generated from article/case/report titles, team names and statistic labels on both the client and server. Unpublished title changes regenerate the slug. Accents and punctuation are normalized, length is bounded, and existing slugs receive numeric suffixes on collisions. Published URLs remain fixed even when titles change. The CMS shows a generated URL/key instead of asking staff to enter it manually. Existing records are not bulk renamed.

The staff workspace now opens to `/admin/dashboard` (also `/admin`) with a responsive sidebar, real authorized collection counts, draft/review/published totals and accessible links to all five modules. Confidential report and enquiry counts obey their respective access rules. Inter and heading sizes `text-xl md:text-2xl lg:text-3xl` remain in use. `/admin/enquiries` is visible only with the separate enquiry-handler grant; the seeded development admin has that grant. Production staff grants are not inferred from content roles or development accounts.

The homepage freight form and service/contact forms now accept requests through `/api/v1/enquiries`. Shared server/client contracts validate contact fields, positive cargo weight, dates, charter-specific requirements and explicit flight-support time zones. Irrelevant charter fields are cleared in the UI and stripped server-side. Consent records the current notice version; source attribution stores only the page path. Honeypot, request-origin checks and a separate submission rate limit are applied. Fields remain available after failures. Acceptance shows the reference only after a durable database insert, not after a button click or an email attempt. No form confirms a price, aircraft, shipment or booking. Emergency requests exclude clinical records and state that the form is not an emergency response channel.

One MongoDB insert stores the enquiry and both email jobs atomically. A client submission UUID and fingerprint deduplicate retries; a changed payload cannot reuse an accepted submission. Handler access is separate from editorial roles. The inbox supports service/status filtering, pagination, details, assignment to active handlers, status updates, Tiptap follow-up notes and optimistic concurrency. Private enquiry images require scoped uploads and handler access; they cannot be reused in public editorial content. Bound image delivery expires with its enquiry; provider asset removal/rights-record retention still needs release lifecycle work.

## Resend and configuration

The user confirmed `info@longwingexpress.com` as the notification destination and corrected the test recipient to `info@longwingexpress.co.ke`. The selected sender is `no-reply@longwingexpress.co.ke`. These local preferences are stored in owner-only, ignored `.local/enquiry-settings.json`; the original backend/.env remains unchanged. Shell variables take precedence. The local settings loader runs before the existing environment file for development/staff setup and the explicit worker command.

Default development delivery and background worker remain disabled. Enquiries persist regardless of delivery state. Staff notification email contains the reference, service and authenticated inbox link; it does not include the customer or shipment narrative. Customer acknowledgement contains the accepted reference and no booking promise. Recipient routing is server-controlled. An exact development/staging recipient allowlist applies before every send.

`npm run email:work` processes one bounded batch. `EMAIL_WORKER_ENABLED=true` enables server polling only when delivery is also enabled. Jobs are claimed atomically with two-minute leases, retried with a stable Resend idempotency key and bounded backoff, and moved to attention after six attempts. Automatic/manual retries refuse an expired 23-hour uncertainty window; operator reconciliation is required before starting a new send. Eligible blocked/attention jobs can be retried through the handler inbox when delivery and their recipient are allowed. Bounce/complaint jobs are not automatically resent.

The raw-body `/api/v1/webhooks/resend` endpoint verifies the Resend signature using its official SDK. It stores only event identity, provider ID, type and timestamps, not full contact/message payloads. Replays are idempotent, terminal states cannot regress on late sent/delivered events, and early events are reconciled after the send ID is persisted. Set `RESEND_WEBHOOK_SECRET` and register the public HTTPS endpoint after deployment. The local mock signature tests do not establish real-provider webhook delivery.

Provider documentation: [sending](https://resend.com/docs/api-reference/emails/send-email), [idempotency keys](https://resend.com/docs/dashboard/emails/idempotency-keys), [signature verification](https://resend.com/docs/webhooks/verify-webhooks-requests).

## Retention and launch boundary

Local development uses a 30-day enquiry TTL and a versioned development privacy notice. The user has not selected production retention. Production intake stays unavailable unless `ENQUIRY_POLICY_APPROVED=true`, an explicit `ENQUIRY_RETENTION_DAYS` is supplied and the notice version is no longer the development version. Retention is enforced immediately in handler reads/worker queries; physical MongoDB TTL deletion is asynchronous. Backup expiry, provider asset removal and external email/provider retention require the production lifecycle policy. No export or permanent-purge permission is inferred from enquiry handling.

## Verification

- Type/lint, 32 unit/HTTP/SSR tests and client/server production builds passed.
- Real isolated MongoDB article/statistic and library regressions passed after generated-slug changes; duplicate titles generate distinct slugs and published snapshots keep stable URLs.
- `npm run test:enquiries` covers atomic acceptance, concurrent duplicate submission, consent/honeypot, hidden charter data, separate handler grants, assignment, version conflicts, disabled delivery, outages, concurrent worker claims, stable send keys, recipient denial, raw signed webhook replay/order/bounce behavior, stale leases, early-event reconciliation, expired idempotency windows and enquiry expiry.
- `npm run test:editor` mounts the actual editor/admin/dashboard/form components in an isolated Node DOM and checks sidebar/current navigation, grant restrictions, charter field switching, consent, private upload controls and valid form structure.
- Resend accepted one clearly labelled development integration email to the explicitly approved test recipient. Inbox delivery was not independently verified. Normal delivery remains disabled.
- Development database/index check passed; the development server was restarted after a transient connection failure during rapid source watch restarts.
- Final verification, 14 October 2026: production SSR smoke passed. The configured-development MongoDB check passed for the real dashboard, handler grant, generated/collision slugs, durable enquiry/outbox acceptance, duplicate retries and restricted details. Only temporary QA drafts/enquiry were removed; no email was attempted during this check.

Browser visual QA remains pending because of the previously recorded browser security policy. No navigation workaround was used. The larger lazy-loaded admin/editor chunk still has a bundle-size advisory. No company article, case, report, biography or performance figure was seeded. The Air Charter shell's accidental implementation-note paragraphs were replaced with source-backed public copy.

Next release work: final UI/browser QA, SEO sitemap/structured metadata/redirects, production staff/MFA, retention and media cleanup, monitoring/backups, verified public webhook deployment and launch checks. No external deployment was performed.

Dashboard reference refinement, 14 October 2026: the supplied screenshot informs the dark full-height desktop sidebar, compact searchable navigation header, wide authoring area and a separate right-hand author/publication panel. Long Wing colours, Inter, responsive heading scale, automatic slugs and independent approvals remain authoritative. No reference branding, subscriber-mailing behaviour or arbitrary author identity controls were copied.
