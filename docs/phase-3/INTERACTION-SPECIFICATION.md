# Interaction and state specifications

12 October 2026. Design contract for later prototype/implementation; no working interactions or browser QA claimed yet.

## Public navigation and enquiries

Navigation dropdown: click/Enter/Space toggles, Escape closes, link destinations remain normal anchors, visible focus, no hover-only content. Mobile drawer returns focus to trigger; skip link bypasses header. Avoid sticky chrome covering headings/form errors; scroll targets account for header height.

Freight: Request a Freight Quote links to /#request-quote from anywhere, preserving safe service/CTA attribution. Form fields follow approved source, with persistent labels and explicit kg unit. Optional date validated as appropriate; nonpositive weight and missing consent rejected. User sees idle, validating, submitting, accepted and failed states. Failed requests retain fields; retry uses request token to avoid duplicates. Accepted message uses approved text/reference rather than promising booking/delivery.

Charter: type determines passenger count versus emergency requirement versus humanitarian details. Switching clears hidden irrelevant values on client and server. Emergency input does not request clinical records. Acknowledgement states no flight confirmation. Flight-support dates/times include time zones. General contact and each aviation page uses its correct form recipient mapping, not a universal freight destination.

## Content discovery

Filter values and pagination are reflected in URL where useful, with accessible labels and preserved navigation/back behavior. Reset filters is offered in no-results state. Loading reserves card/row layout; errors give a recoverable retry and do not replace the page title. Search shows only public authorized results; no hint/count of private matches. Public PDFs state type/period/version and file size once known. Report replaced/withdrawn states communicate the actual authorized disposition.

## Editorial workflows

Save draft: status moves Unsaved → Saving → Saved with timestamp, or Save failed with retry. Exiting unsaved work prompts only when data would be lost. Autosave does not imply publication. Concurrent edit returns explicit conflict and offers compare/reload safely, not silent last-write-wins.

Submit review: required field/evidence/media validation → snapshot revision identity → Submitted. Editor sees status/comments and can revise; any new submitted revision invalidates old approval. Reviewer sees exact revision, diff, evidence and two clear decisions Return for changes or Approve. Publish/schedule available only after authorization and no own-revision approval.

Published editing: prominent indication that working draft differs from public revision. Preview shows draft in authenticated context. Restoring historical text makes a draft. Schedule controls show Africa/Nairobi with unambiguous timestamp; canceled schedule displays updated state.

Unpublish/archive: dialog shows public effect and affected linked items; dangerous action labelled explicitly. Emergency withdrawal records reason. Trash is separate and reversible. Purge shows irreversible impact, verifies references/retention permissions and is not enabled for editors.

## Confidential reports and media

Private report visibility is unmistakable in list/detail. Permission denial gives an honest restricted state; no file URL or document metadata is exposed beyond grants. Public transition selects a reviewed redacted public version and requires normal approval. Never silently make the internal original public. Public/private access is enforced beyond UI, including previews/derivatives.

Upload: validating → progress → processing → ready/error; file metadata includes required alt/rights as appropriate. Pending rights can be reviewed internally but not used as production-cleared media. Referenced deletion lists affected records and blocks destructive removal. Thumbnail failures use labelled media error state, not blank tiles.

## Enquiry handling and user access

Enquiry list filters service, owner/status/date; selected enquiry shows reference/accepted time, requested service, contact, requirements, assignment and delivery events. Handler updates status/notes with clear save feedback. Export permission separate; exports must respect filtering/access and exclude unnecessary fields.

Login/recovery/MFA gives usable errors without leaking account existence. Invitation expiry/used-token and session-expiry states permit recovery without losing unsaved drafts where securely possible. User deactivation revokes access. No change can disable/delete the last active administrator. Role choices describe authority, including separate enquiry/private-report grants.

## Design review checklist

- Public primary freight action identifiable without scrolling at representative desktop/mobile viewports.
- Historical labels and source qualifications readable beside stats/chart.
- No invented metrics, bookings, partnerships or actual-case imagery.
- No white-on-orange action text; body 16px minimum public mobile.
- Focus/keyboard menu and dialog paths specified; errors persist near fields.
- Admin role/grant distinctions and private-report status visible.
- All collection empty/loading/failure states are deliberate.
- All generated concept text/imagery treated as design guidance only; source wording wins in code.

Run this checklist against a real rendered prototype after selecting the visual target. Static image concepts cannot validate keyboard, screen-reader, mobile reflow or successful submission behavior.
