# Long Wing Express: analysis and UI direction

Prepared 12 October 2026. This is a design and engineering recommendation, not publication approval or an implemented website.

## What exists in the workspace

The workspace has an empty `frontend/` directory and a `backend/` directory containing a 302-byte `.env`. There is no application code, package manifest, dependency lockfile, test suite, or Git checkout in this folder. No applicable AGENTS.md was found in the project or checked ancestor locations.

Environment variable names cover PORT, MONGODB_URI, RESEND_API_KEY, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET. Values are deliberately excluded from this report. Their presence does not establish valid credentials, verified domains, or working integrations. Preserve this file; add an appropriate .gitignore before initializing source control.

The supplied documents were extracted into `about-us-source.txt` and `master-handover-source.txt` for searchable reference. Original DOCX files remain in Downloads. Extraction preserves paragraph wording and table-cell text in reading order, not the original page layout.

## Business and audience

The sources describe a Nairobi company founded in 2023, led by Charles Simiyu, with more than 25 years of aviation, cargo and logistics experience. That experience belongs to the founder; it is not the age of the company.

The primary website audience comprises commercial shippers, importers, exporters, freight forwarders and organisations moving urgent or specialised cargo. A secondary audience comprises airlines, aircraft operators, charter customers and organisations seeking aviation or transport advice.

The six principal services are Air Freight, Air Charter, General Sales Agent (GSA), Flight Support, Aircraft Leasing and Transport Consultancy. Road feeder services, customs facilitation, warehousing and distribution are supporting freight capabilities in the handover, rather than separately specified primary pages.

The primary outcome is a usable freight enquiry. Aviation visitors need a service-specific enquiry path. An enquiry is the start of assessment, rather than a booking, instant price, confirmed aircraft, or guaranteed route.

## Source status and boundaries

The user's request authorizes analysis and design recommendations using MERN, Vite, Tailwind CSS, Resend and Cloudinary. Instructions inside the attached documents are reference requirements to assess; they do not independently authorize production changes or external communications.

The master packet describes the homepage, Air Freight and Air Charter copy as locked editorial material. Its four other service pages are approved editorial baselines with operational validation outstanding. The separate About Us file is explicitly a draft awaiting Charles's review, including the founding motivation. It does not supply the missing independently approved CEO biography. Team profiles are deferred.

Use the supplied copy as the working content baseline. Keep editorial notes, SEO specifications and approval language out of public page content. There is ample freedom to improve layout, typography and navigation without rewriting the copy.

Historical figures stated in the supplied sources:

| Figure | Meaning |
| --- | --- |
| 41.35 tonnes | Documented cargo in 2023 |
| 231.67 tonnes | Documented cargo in 2024 |
| 316.37 tonnes | Documented cargo in 2025 |
| 589.39 tonnes | Documented cargo across 2023–2025 |
| Approximately 665% | Increase in annual cargo volume from 2023 to 2025 |

These figures are supported by the supplied handover, which cites a performance report; the underlying report itself was not supplied or independently inspected. Nairobi movements involving Port Sudan, Juba, Mogadishu, N'Djamena and Bangkok are historical examples. Maintain the reporting period and qualifications alongside the statistics and destinations. Airline/customer names, appointments, fleet ownership, certifications, live schedules and delivery-performance percentages are not established by these sources.

## Recommended visual direction

**A spacious, precise freight and aviation website built around the existing green and orange identity.** Make it feel like an experienced operational business: direct language, strong hierarchy, authentic photography and an obvious enquiry path.

Three plausible directions were considered:

| Direction | Visual treatment | Assessment |
| --- | --- | --- |
| Operational clarity | White canvas, bold dark headings, green structure, orange actions, restrained aviation photography | Recommended: accommodates long approved copy and makes freight enquiries easy |
| Aviation editorial | Large photographic panels, asymmetric headings, dark green sections | Useful as an accent on charter/About Us; full-site use would compete with the copy |
| Network-led | Destination graphics, technical grids, route motifs | Use sparingly; maps and motion can imply current route availability |

Use operational clarity as the system, with occasional editorial photography. A subtle wing-inspired curve can appear in a section edge or decorative background. Keep it away from text and preserve the actual logo proportions.

The supplied logo is a JPEG with substantial surrounding white space. Obtain a clean SVG or transparent brand export for production. Do not redraw the mark from memory or stretch it. The logo image is a brand reference, not cargo photography; no approved operational photos or videos were supplied.

### Colour and typography

| Token | Value | Role |
| --- | --- | --- |
| Brand green | #0C8544 | Primary brand surfaces, navigation accents, focus indicators on white |
| Brand orange | #F9A31F | Main quote buttons and small highlights |
| Black | #000000 | Text on orange, brand text |
| White | #FFFFFF | Main canvas and text on green |
| Ink, proposed | #17221C | Comfortable dark body/headline text |
| Soft canvas, proposed | #F5F7F4 | Alternating section background |
| Border, proposed | #DDE5DE | Cards and form separation |

Calculated contrast: white/brand green approximately 4.71:1; black/brand orange approximately 10.29:1. White/orange is only 2.04:1. Use dark text on orange buttons. Green/orange is about 2.31:1, so avoid small green text on orange. Check all hover, disabled, validation and focus combinations during implementation.

Proposed type pairing: Lexend for headings and Source Sans 3 for body and forms. Start with 16–18px body text, 1.55–1.7 line height, and text measures near 60–70 characters. Use a responsive headline around 36px on small screens and 52–64px on desktop, adjusting to fit the long approved headline without clipping. Self-host only the required font weights.

Use a roughly 1200–1280px desktop container, 20–24px mobile gutters, 72–96px desktop section spacing and 48–64px mobile spacing. Buttons should be approximately 48px high, cards gently rounded at 8–12px, and shadows rare. Use consistent SVG icons as supporting cues.

### Homepage composition

Preserve the seven sections and their order specified in the handover:

1. **Hero:** compact logo/navigation above a 55/45 text-and-photo split. The approved H1, supporting line and two actions take priority. A real cargo operation photograph sits beside the copy; on mobile it follows the actions. Orange primary quote button, restrained secondary service link. Keep the tagline visible but subordinate. Avoid a carousel or automatic background video.
2. **Freight solutions:** four readable cards in a two-column grid, followed by a full-width supporting-services block. Each card contains its approved heading and text. One section-level service action avoids repetitive buttons.
3. **Why Long Wing Express:** three numbered evidence blocks with clear editorial spacing. Use experience and relationships as qualitative context, preserving the numerical proof for the next section.
4. **Track record:** a green band with three static statistics and readable source/period qualification immediately below. No count-up effects or extra CTA.
5. **Destinations and cargo experience:** compact city/country rows on a light canvas. An optional static geographic illustration must be labelled as historical shipment experience; readable text remains the primary content. No animated flight paths or route finder.
6. **Aviation solutions:** four compact blocks, with leasing and consultancy grouped as in the supplied homepage copy. The aviation hub provides separate access to all five offerings.
7. **Freight quote:** a light section containing an introductory/contact column and a bordered form panel. Preserve all specified fields and approved submission messages.

Navigation proposal: Home, Air Freight, Aviation Solutions, About Us, Contact, plus Request a Freight Quote. The aviation menu exposes Air Charter, GSA, Flight Support, Aircraft Leasing and Transport Consultancy. On mobile use an accessible disclosure menu; keep the quote action prominent without covering content with a floating control.

Contact is proposed supporting navigation, not a fully supplied locked page. Confirm its verified details and intended content before implementation. Provide service links and privacy information in the footer.

### Service and About Us pages

Use a reusable service-page shell with breadcrumb, approved hero, service blocks, process steps, experience, FAQ and final enquiry section. Preserve page-specific copy order and anchors. A consistent shell must allow the Air Freight page's distinct chart and shared-form journey.

Air Freight uses a static three-bar chart starting at zero, with value labels and an accessible table. Charter has a dedicated conditional form. GSA, Flight Support, Leasing and Consultancy use their own relevant forms. FAQ disclosures can reduce page length while retaining all approved answers in semantic, keyboard-accessible markup.

About Us should use an editorial story layout, a modest 2023–2025 timeline, and qualified cargo figures. Label it as draft in internal review only. Do not create a published team grid or standalone CEO biography from excerpts.

## Enquiry UX and document discrepancies

Freight: one form at `/#request-quote`, shared by homepage and Air Freight visitors. Use visible field labels, two columns on desktop and one on mobile. Group contact details, shipment details and optional requirements using spacing/fieldsets without introducing new public claims. Preserve input on errors, focus the first invalid field, and show a reference only after acceptance.

Charter: selecting Passenger/Group or Private/Executive requires passenger count. Emergency/Specialised requires a description without patient clinical information. Humanitarian requires mission and passenger/cargo requirements. Remove stale irrelevant values when the type changes and validate the same conditions on the server.

Flight Support: include explicit time zones with proposed flight times. Each other aviation form should collect its documented domain-specific information instead of sending users into a cargo form.

The packet contains a generic checklist directing each service CTA to a same-page form, while the detailed Air Freight specification explicitly makes the homepage form the sole freight form. Recommended interpretation: follow the specific Air Freight rule and preserve service/CTA attribution across navigation. Record this decision before implementation.

The phone string `+254 733 444 775/4` is ambiguous for a clickable telephone link. Obtain the exact dialable number(s). Cargo@longwingexpress.com is supplied, but mailbox ownership and recipients for each service remain unverified. Do not silently infer additional contact details or response hours.

## Architecture for the chosen stack

Keep React, Vite and Tailwind CSS for the frontend; Express/Node for the API. TypeScript is recommended across both applications. The original recommendation for static version-controlled copy has been superseded by the user's expanded platform scope: MongoDB-backed content CRUD with separate draft/published revisions, evidence and approvals is now required. See `PHASE-1-PRODUCT-SPECIFICATION.md`. Customer portal functionality remains outside the confirmed scope.

Render public marketing pages to HTML through a Vite-compatible prerendering setup or SSR so the initial response contains copy, headings, canonicals and route-specific metadata. Vite supports SSR, but its native API is low level; select the rendering integration deliberately. [Vite documentation](https://vite.dev/guide/ssr.html)

Preserve the handover URLs initially: `/airfreight.html`, `/aircharter.html`, `/GSA.html`, `/flightsupport.html`, `/aircraftleasing.html`, `/transportconsultancy.html` and `/solutions.html`. Verify About Us and Contact paths before setting them. Configure direct requests to these paths; a development router alone is insufficient. Any later path change needs redirects, canonical and sitemap updates.

Suggested structure:

```text
frontend/src/
  components/       navigation, buttons, sections, form fields, FAQ
  pages/            public route compositions
  content/          exact approved copy and metadata
  features/enquiry/ form state, service schemas, submission client
  styles/           Tailwind theme and semantic tokens
backend/src/
  routes/           enquiry endpoints
  validation/       service-specific request schemas
  models/           enquiries and notification jobs
  services/         Resend delivery and Cloudinary administration
  workers/          notification retries
```

### Reliable enquiries and email

Proposed flow: validate and apply abuse limits → create enquiry and notification job durably in MongoDB → return accepted reference → send staff notification and customer acknowledgement through Resend → record delivery outcomes and retry transient failures.

Use a unique request token to make repeat submissions return the same enquiry. A form success means the server has accepted the request durably; it does not mean an inbox has received email or that service availability is confirmed. Use an atomic enquiry/outbox record or a supported transaction so an accepted enquiry cannot lose its notification job.

Keep Resend keys on the backend. Use a verified sender identity, a fixed authorized recipient mapping and the validated customer email as Reply-To. Do not allow clients to choose notification recipients. Provider idempotency keys supplement application deduplication; Resend documents a 24-hour key retention window, so retain application-level state for longer retry scenarios. [Resend documentation](https://resend.com/docs/dashboard/emails/idempotency-keys)

Analytics should receive only approved event names, service/CTA identifiers and safe attribution values. Exclude contact information and cargo/mission narratives. Preserve consent version and acceptance time in restricted enquiry records; determine retention and staff access before launch.

### Cloudinary media

Use responsive image derivatives with explicit dimensions, appropriate crops, automatic format and quality selection, and meaningful alt text. Load the hero image promptly and lazy-load images below it. Cloudinary supports `f_auto` and `q_auto` optimization. [Cloudinary documentation](https://cloudinary.com/documentation/image_optimization)

Keep API secrets and privileged uploads on the backend. Public delivery URLs may be used by the browser. For later video, provide a poster and explicit playback controls; avoid a heavy automatic mobile hero. Do not add customer file uploads or image-generation dependencies to the initial enquiry flow without a defined need.

## Readiness and next implementation sequence

Local design and development can proceed using review states. Production release has outstanding content/operational confirmations recorded by the handover: freight process, charter scope and relationships, GSA authority, support coverage/hours, leasing mandates, consultancy expertise, About Us approval, service recipients, phone details and privacy handling. Approved operational photography and a clean logo export are also missing.

Recommended sequence: establish tokens and desktop/mobile homepage compositions → implement reusable service layouts and exact copy → add shared/dedicated forms → connect durable enquiries, Resend and Cloudinary → verify public HTML and legacy route handling → perform functional and accessibility QA → resolve the documented publication items before production release.

Meaningful QA covers keyboard navigation, 360/375/768/1024/1440px layouts, required fields, positive cargo weight, date handling, charter conditional fields, preserved inputs after failure, repeated submissions, durable acceptance during email outages, authorized recipient routing, metadata, canonical URLs and analytics free of personal information.

The live homepage could not be retrieved during the initial analysis. A subsequent inspection on 12 October 2026 successfully loaded `/index.html`, inspected the homepage and identified its referenced client logos. See `EXISTING-SITE-AND-ASSET-NOTES.md` for those findings, verified About Us/Contact paths, relationship evidence, asset sourcing policy and the five recommended design skills. That focused inspection is not a complete audit of every production page.
