# Phase 2 — Proposed content migration plan

12 October 2026. Prepared for review; no approved production import or executed migration is claimed.

## Import preparation

1. Use stable source/content/asset/relationship IDs from the inventories; retain original provenance and hashes.
2. Collect missing originals/evidence and record exact approval versions before treating content as publication-ready.
3. Extract only approved public text into typed content blocks. DOCX implementation notes, approval language, evidence tables and private correspondence remain separate. Raw paragraph dumps are never directly rendered as a page.
4. Preserve source wording and section order where locked. Reconcile headings, CTA anchors, form labels, metadata and route destinations independently.
5. Keep draft/public revisions distinct. Import staging records as drafts with workflow/evidence flags; neither a source's editorial label nor a staging import triggers publication.
6. Import approved statistics from verified unrounded units and period/source links. Import team/relationship/case-study records only when their fields have source evidence; incomplete candidates stay in internal collection records.
7. Upload assets only after rights and visibility are resolved. Separate public derivatives from confidential originals/evidence. Record approved public IDs after upload; currently none exists.
8. Company reports receive explicit visibility. Private source reports are not converted into public PDFs automatically; produce a separately reviewed redacted version if public release is intended.

## Routes and redirects

Use clean public page routes without `.html` extensions: `/air-freight`, `/air-charter`, `/airline-representation`, `/flight-support`, `/aircraft-leasing`, `/transport-consultancy`, `/services`, `/about-us` and `/contact`. Permanently redirect the former `.html` routes, including both `/GSA.html` and `/gsa.html`, to their canonical routes and preserve query strings. Canonical homepage is `/`; `/index.html` redirects permanently to it. Browser fragments remain client-side and are not part of the HTTP redirect request.

`/destinations.html` is a known legacy link with retrieval unresolved. Inspect it before choosing preserve/rewrite/redirect/withdraw behavior. Do not redirect every obsolete route to the homepage or label a fetch failure as a real 404. Historical examples may be presented with approved qualifiers, not as a current route schedule.

New proposed libraries: `/articles`, `/case-studies`, `/reports`, `/team`; detail routes use validated unique slugs. Private reports have authenticated admin access, not public detail routes. Search/private/admin/preview indexation follows the Phase 1 spec. Final canonical host requires DNS/redirect verification before launch.

## Reconciliation and rollback

- Dry-run imports first; record inserted/updated/skipped/error counts and source IDs.
- Make repeat runs idempotent using source IDs/unique keys. Never duplicate records or silently overwrite a newer edited revision.
- Verify text/section counts, exact wording, slug uniqueness, metadata, references, units/rounding, media rights and visibility.
- Test links/anchors across old and new paths, reference cleanup, redirect loops, public/private downloads and no leaked evidence fields.
- Compare public search/sitemap/HTML with authorized publication state; drafts remain inaccessible publicly.
- Record a migration batch ID and prior revision/state. Back up before production import and test reversal of this batch without deleting unrelated later edits.
- Keep staging imports separate from production data and recipients. Synthetic test content remains staging-only.

## Missing inputs and safe defaults

No approved article, case-study or report file has been delivered. Library templates can be designed with explicit internal placeholders or empty states, but no fake content goes live. Team and relationships remain internal candidates until confirmed. Retention rules and private report permissions must be configured before actual personal/confidential data is imported.

Proceed next to design using the available source baseline; production-content readiness remains tracked in COLLECTION-AND-APPROVAL-CHECKLIST.md.
