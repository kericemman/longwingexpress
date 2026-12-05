# Public and admin information architecture

12 October 2026. Uses the Phase 1 scope and user approval override. Layouts are design specifications; final high-fidelity visual treatment follows concept selection.

## Public navigation

Header: logo/Home; Services; Company; Insights; Reports; persistent Request a Freight Quote action. Services expands to all six pages plus solutions hub. Company expands About Us, Team, company relationships within About Us/hub, and Contact. Insights expands Articles and Case Studies. Reports opens only public approved library. Contact is also visible in the footer and quote section. Search is accessible from Insights/content libraries; avoid crowding the hero navigation.

Footer: verified company contacts, six service links, company links, article/case/report links, privacy/terms and approved social URLs. Admin login is a discrete utility link if desired, never a prominent customer task. Empty content modules can remain off navigation until populated.

Public pages use clean named routes without `.html`: `/air-freight`, `/air-charter`, `/airline-representation`, `/flight-support`, `/aircraft-leasing`, `/transport-consultancy`, `/services`, `/about-us` and `/contact`. The former `.html` routes permanently redirect to these canonical routes. `/index.html` redirects to `/`. Libraries follow `/articles`, `/case-studies`, `/reports` and `/team`. Destinations is a historical section/page candidate, not a live route product. Keep the unresolved old destinations path out of public navigation until verified.

## Public templates and content order

| Template | Desktop composition | Mobile adaptation |
| --- | --- | --- |
| Homepage | Seven baseline sections: hero → freight categories → experience → historical proof → historical destinations → aviation → freight form | Same order, stacked cards/blocks, text-first hero |
| Service | Breadcrumb/hero → service options → process → relevant experience → FAQs → enquiry action/form | Stacked flow, readable numbered process, accessible FAQ disclosures |
| Air Freight | Service layout + zero-based 2023–2025 bar chart/table | All quote CTAs go to homepage shared form; no duplicate form |
| Charter | Service layout + conditional enquiry form | Category selection before relevant fields; no booking confirmation |
| Solutions hub | Six clearly separated service entries linking detail pages | Single-column entries, freight/aviation grouping understandable |
| About Us | Approved supplied story, timeline, qualified statistics and approved company/team section | Readable editorial column; no invented biography |
| Team | Portrait/name/role grid and approved bios where supplied | One/two columns; no blank published placeholders |
| Articles index | Intro, featured item if chosen, category/search, consistent article grid, pagination | Filters wrap/collapse accessibly; content-first list |
| Article detail | Breadcrumb, title/excerpt, author/date, image, 65ch body, related content/service link | Same semantics; share links secondary |
| Case index | Intro, service filter, outcomes-neutral case entries, pagination | Single-column cards |
| Case detail | Context → challenge → approach → sourced outcome → related service | Qualifiers/approved client disclosure remain alongside claims |
| Public reports index | Period/type filters, titled document rows with short summaries | Stacked rows; clear PDF/download labels |
| Report detail | Title/period/version, HTML summary, explicit PDF download and published date | Download below readable summary; no internal originals |
| Contact | Office/contact details, general enquiry, related service pathways | Telephone/email links prominent; no inferred response promise |
| Search | Query, grouped public content results, pagination, empty state | Clear result type/title/excerpt; no private matches/counts |
| Policy | Readable legal/policy content with effective date and anchor contents | Text wraps, form links return to correct enquiry context |

Homepage existing copy is used verbatim in implementation. Generated mockup text is visual guidance, not a replacement editorial source. The institutional content platform supports these templates without adding booking, tracking or payment features.

## Admin navigation

Workspace: Dashboard, Review queue, Enquiries (permission-specific).

Content: Articles, Case studies, Statistics, Team, Reports, Pages/services, Relationships, Categories/tags, Media.

Operations: SEO/redirects, Site settings, Users/access, Audit history. Role/grant controls determine visible destinations; API checks enforce access independently.

## Admin layouts

List: title + one clear Create action → search/filter toolbar → readable table → pagination. Default columns title/name, state, author/owner, modified date; report list adds visibility/period; statistics add unit/period. Row menu offers context-specific edit/preview/history/trash actions; destructive operations never hide behind accidental clicks.

Editor: breadcrumb/title with draft/revision state → wide main content pane → narrow settings pane. Main pane contains content fields/editor; settings contains taxonomy/SEO, media, workflow and visibility where relevant. Sticky action bar includes save draft, preview and submit for review. Mobile uses ordered sections/disclosures with persistent accessible actions.

Review: submitted revision identity and author → preview + version diff → private evidence/checklist + comments → return/approve/publish/schedule actions. Approver cannot approve own revision. Do not silently substitute a later revision after review.

Reports: document title/period/summary in main pane; file/version and visibility conspicuous. Private state has explicit text and reader-grant controls. Making public requires an intentional reviewed transition and redacted public asset selection.

Statistics: numeric value/unit/period/source first; calculation/precision and qualifier next; preview shows exact customer-facing figure/source/period. Distinguish annual and cumulative values and no revenue-growth conflation.

Enquiry detail: reference/service/acceptance status header → customer requirements → assigned owner/follow-up status → internal notes → delivery history. Export and confidential viewing are separate permissions. No public-facing status tracker is created.

Media: library grid/list, search/type/rights/status filters, upload → metadata/alt/licence/usage drawer. Pending-rights items cannot be selected for production media; reference deletion shows affected records.

Dashboard: role-relevant pending reviews/drafts/schedules/enquiries and notification failures. Prefer actionable queues to invented revenue charts. Values come from platform records; unauthorized counts are excluded.

## Four prototype journeys to implement after selection

1. Visitor: Home → Air Freight → shared quote anchor → validated submission → accepted reference; error retry retains values.
2. Editor/approver: Articles → create draft → save/preview → submit → second-user review → publish → public article initial HTML.
3. Report manager: private draft → upload/internal summary → authorized preview → redacted public revision → separate approval → public report/download; private original stays restricted.
4. Handler: accepted enquiry → restricted queue → assignment → note/status update → delivery retry if needed; content editor without grant denied.

Phase 3 currently specifies these flows; an interactive prototype and rendered accessibility audit have not yet been produced. They follow the selected visual target rather than claiming static images prove working interactions.
