# Team, case studies and company reports — 13 October 2026

## Implemented scope

The real MongoDB platform now has all five requested editorial modules: articles, statistics, team members, case studies and reports. The new workspaces are `/admin/team`, `/admin/case-studies` and `/admin/reports`. Public libraries and detail routes are `/team`, `/case-studies` and `/reports`, with twelve-entry pagination, server-rendered content, canonical URLs, title/description/Open Graph metadata and true missing-entry 404s. Private reports never enter these public queries or SSR bootstrap data. Company navigation links expose the new libraries.

Team biographies, each case-study challenge/approach/outcome and report summaries use the shared Tiptap component. Short labels, structured evidence and SEO metadata use ordinary form controls. Inter and heading sizes `text-xl md:text-2xl lg:text-3xl` remain unchanged. Public cards use consented portraits when supplied; there are no invented people, client cases or reports.

Every module uses create/save, submission, independent publication, feedback, withdrawal, trash and restore, version conflicts and audit revisions. Authors cannot approve their own revisions. A saved revision does not replace its live snapshot until separately approved. Published slugs remain stable. Team publication requires consent evidence. Case publication requires client permission and outcome evidence; an anonymous case rejects the recorded confidential client name in public text. This check assists human review; it cannot identify every indirect identifying detail in prose or media.

## Reports and access

Reports default to private. Authors choose explicit active staff readers. Readers see only approved snapshots in “Internal reports shared with you” at `/admin/reports`; they do not receive the author's editable draft, reader list or internal approval evidence. Approval includes the author as a reader. A reader grant or revocation takes effect when its revision is approved. Withdrawal removes the approved internal/public library entry and its reader/download grant. Existing downloads on a person's computer cannot be recalled.

Approvers can inspect submitted report drafts. The specific publishing approver retains editorial oversight of that record and its associated PDF/image evidence, including the ability to withdraw it. This is a per-record assignment (`reviewOwnerId`), not access for every approver or administrator to all private reports. The next publishing approver replaces that assignment. File/image upload owners retain access to their own original assets. General administrator status grants no private-report library or private-report media access.

PDF upload accepts a valid static, unencrypted PDF up to 25 MB and 2,000 pages. Nested PDF dictionaries are inspected for scripts, automatic actions, forms, attachments and unsafe external links. Original bytes are preserved; this is not malware scanning or automated confidential-data redaction. Uploaded files retain source, creator, distribution-rights evidence, intended classification and SHA-256 fingerprint. The reviewer sees the file's evidence and authenticated download link.

Public publication requires rights approval, classification evidence, human redaction confirmation and a public-classified PDF. A public reupload whose bytes match any private PDF is rejected. A separate reviewed public version is required; a different fingerprint alone is not proof of redaction. Human review must inspect the PDF, images, text and metadata before approval.

All PDFs are stored as authenticated Cloudinary raw assets, including those intended for eventual public publication. Each download first checks MongoDB access and then streams bytes through the same-origin backend. An approved public report permits anonymous downloads; a private report requires its explicit reader or editorial/ownership grant. Provider URLs, signatures and keys never enter browser responses. Responses use attachment disposition, no-store and noindex headers.

The configured account rejects signed PDF CDN requests with `401 deny or ACL failure`. The supported Cloudinary authenticated download API works and returns byte-identical originals. The backend uses that documented API with a sixty-second signed URL entirely server-side, rather than changing account security settings or making assets public. Reference: [Cloudinary download API](https://cloudinary.com/documentation/image_upload_api_reference#download_private_or_authenticated_assets).

Private report images require authenticated uploads tagged `private-report`. External URL imports and reuse in public content are rejected. Other staff cannot browse these assets through the broad media library. Author, assigned/pending reviewers and approved readers have scoped access; only reviewers/owners see rights evidence. A private report never makes its images anonymously accessible. Changing a report to public requires separately cleared editorial images.

## Verification

- `npm run check`: typing, lint, 29 unit/HTTP/SSR tests and production client/server builds passed.
- `npm run test:integration`: existing real isolated MongoDB article/statistics/auth/media regressions passed.
- `npm run test:libraries`: real isolated MongoDB/HTTP team, case and report workflows; consent gates; confidential-field filtering; draft/live isolation; file uploads; explicit readers; approved revocation; private image scope; assigned approver evidence; withdrawal/trash/restore; unchanged-private-PDF rejection. This suite explicitly injects a PDF transport fixture; production always uses the Cloudinary provider.
- `npm run test:editor`: Tiptap engine plus mounted React admin components in an isolated Node DOM; correct number of rich fields, navigation, PDF controls, private-image URL restriction and no nested forms.
- `scripts/report-provider-check.ts`: actual configured Cloudinary upload, byte-identical authenticated download, unsigned denial, and cleanup of the original technical fixture. No company report or third-party media was uploaded.
- Development runtime: MongoDB readiness and all three new admin/public libraries return 200 on localhost:5003.
- Production SSR smoke and formatting checks are run before handover.

Browser visual/navigation QA remains unavailable because the previously reported browser security policy blocked localhost navigation. No browser workaround was used. Node DOM, API and SSR tests do not establish visual browser quality. The admin editor chunk still triggers a 500 kB advisory; it is loaded separately from public pages.

## Remaining platform release work

This completes the core editorial CRUD stage, not the full production launch. Next: enquiries/quote handling and Resend integration using the selected sender; domain verification and explicit test recipients; production staff onboarding/MFA/session management; finalized company content and asset rights; final UI refinement and browser accessibility/responsive QA; sitemap/robots/search structured metadata; backups/restore tests; media retention/orphan cleanup; production monitoring/jobs; deployment/security review and launch validation. Hosting/budget/deadline remain undecided.

No emails, invitations or external deployment were sent. The user's backend/.env is preserved. Development credentials remain in the owner-only ignored `.local/staff-access.txt`. No real business content was seeded. PDF-lib is MIT licensed; its licence is retained in `licenses/pdf-lib-MIT.txt`.
