# Long Wing design system

12 October 2026. Shared foundation for the public site and admin platform; three homepage concepts explore composition within this brand. Visual selection remains open. This is a design specification, not a built or tested application.

## Brand and typography

Brand green #0C8544; orange #F9A31F; black #000000; white #FFFFFF. Proposed supporting ink #17221C, muted text #526158, soft surface #F5F7F4, border #DDE5DE and deep green #063F25. Error text #B42318 with a pale background; success must use icon/text as well as green. Private/pending/draft statuses need text, never colour alone.

Orange actions use black text (contrast approximately 10.29:1). White on brand green is approximately 4.71:1. Do not use white text on orange (2.04:1), or small orange/green text over each other. Muted/border combinations must be verified in actual components.

Use Lexend 500/600 for major headings and Source Sans 3 400/600 for body/forms; font licences must be recorded when installed. Public body 18px on spacious screens, 16px minimum mobile; admin body 14–16px with controls at 16px where appropriate. Default line-height 1.6, heading 1.1–1.25. Public H1 clamp roughly 36–64px; H2 28–40px; H3 20–24px. Editorial reading width 65ch; align text left. Never shrink long approved copy to fit a mockup.

## Layout and surfaces

Public container max 1280px; 20px mobile, 32px tablet and 48px desktop gutters. Reading column max 760px. Spacing scale 4, 8, 12, 16, 24, 32, 48, 64, 80, 96px. Desktop sections 80–96px vertical; mobile 48–64px. Marketing cards 12px radius, buttons/fields 8px, no pill treatment everywhere. Use spacing/dividers before cards/shadows.

Admin: 248px desktop sidebar, 64px top bar, 24–32px work-area gutter and a max 1440px content workspace. Lists are grouped rows with light dividers, not individual floating cards. Small screens use a drawer sidebar and labelled horizontal table scrolling or a deliberate stacked list. Editing works on mobile even if desktop is more comfortable.

Concept compositions differ; shared interaction semantics, palette, content and components remain stable. Do not mix all three hero treatments into one final design.

## Components

| Component | Public usage | Admin usage / required states |
| --- | --- | --- |
| Brand lockup | Header/footer, accurate proportions | Sidebar/login; never redraw a new mark |
| Navigation | Services, Company, Insights, Reports; quote action | Role-aware sidebar groups, active location, drawer |
| Buttons | Orange primary, green/ink secondary, plain text link | Save draft/submit review; publish only for authorized approver |
| Fields | Persistent labels, required markers, helpful units | Validation, read-only/disabled/loading; field error and summary |
| Select/date controls | Cargo/charter choices and time-zone clarity | Categories/status filters and explicit scheduling zone |
| Disclosure | Service FAQs and mobile menu | Advanced fields and side panels; keyboard-operable |
| Content cards | Articles, cases, report entries | Prefer tables for managing collections |
| Statistic block | Value + unit + period + qualifier/source | Numeric/source/precision editor with preview |
| Document entry | Title, period, summary, accessible download | Version, visibility, authorized readers, evidence |
| Team profile | Approved name, role, portrait, biography | Privacy/publication controls; no private fields rendered publicly |
| Relationship grid | Accurate label/category and approved mark | Scope/dates/rights record; no universal partner assumption |
| Status badge | Only meaningful public dates/categories | Draft, In review, Approved, Scheduled, Published, Archived, Private |
| Data table | Rare public evidence table | Search/filter/sort/pagination/selection with accessible names |
| Rich content | Sanitized semantic headings/lists/media | Structured editor, toolbar, save feedback, revision number |
| Review panel | Not public | Revision diff, comments/evidence, return/approve action |
| Confirm dialog | Rare | Withdrawal/trash/purge consequences, cancel focus default |
| Toast/inline status | Noncritical updates | Save feedback; errors remain visible near action/fields |
| Empty/error view | Honest empty collections, real 404 | First-item CTA, permission denied, recoverable failure |

## Behaviour and accessibility

Minimum comfortable interactive height 44–48px and spacing at least 8px. Visible focus ring on every control; two-tone rings where backgrounds vary. Skip link, landmarks, correct heading hierarchy and meaningful image alternatives. Every navigation dropdown/disclosure works without hover. Drawer/dialog focus is trapped appropriately, Escape closes where safe, and focus returns to trigger.

Primary form action disables duplicate submission during processing while preserving content. Success follows durable server acceptance. Error preserves entries and moves focus to an error summary/field. Do not use placeholder-only labels or a transient toast for critical failures. Use numeric/email/tel keyboards appropriately and allow international phone formatting.

Motion: 150–220ms on hover/disclosure, minimal scroll effects, reduced-motion support. No animated historical statistics, autoplay hero, flashing status or endless partner carousel. Use a static relationship grid and static accessible charts.

## Responsive rules

320px reflow; representative checks at 360/375/768/1024/1440px. Header collapses before navigation becomes crowded. Hero text/CTA precede imagery on mobile; buttons can become full-width. Two-column services/forms become one column. Statistics remain labelled with source qualification visible. Long names, titles and reports wrap naturally. Tables scroll inside their own labelled region, never push the entire page sideways.

## Media and tokens

Mockup aviation images are illustrative, not evidence of owned fleet or facilities. Production uses documented licensed assets. Cards use fixed image aspect ratios (editorial 16:10, team 4:5, hero composition-specific), responsive derivatives and reserved dimensions. Do not stretch photographs or crop faces/brand marks indiscriminately.

`design-tokens.json` contains framework-independent initial values for later Tailwind theme mapping. No Tailwind package/version/API is selected or installed in this phase.
