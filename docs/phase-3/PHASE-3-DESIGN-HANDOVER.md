# Phase 3 — Design handover

12 October 2026. Public/admin information architecture, design system, responsive rules, component/state catalogue and critical user journeys are specified. Three independent homepage visual concepts were generated using the built-in ImageGen tool with the supplied logo and palette as attached references. No application scaffold, working prototype or deployment has been created.

## Documents

- APPROVAL-OVERRIDE.md: records the user's instruction to treat pending company approvals as granted. Does not invent missing files or third-party licences.
- INFORMATION-ARCHITECTURE.md: public navigation/templates and admin layouts/routes; desktop/mobile behavior and four implementation journeys.
- DESIGN-SYSTEM.md: shared brand, typography, spacing, surfaces, controls and accessibility requirements.
- design-tokens.json: framework-independent values for later Tailwind mapping.
- INTERACTION-SPECIFICATION.md: navigation, forms, editing/review, scheduling, confidential reports, media, enquiries and user-access states.
- CONCEPT-PROMPTS.md: generation brief and variation specifications.
- concepts/: generated internal design references; not approved authentic production photographs.

## Visual concepts

Displayed order in this ideation set is authoritative:

1. operational-clarity.png — text-first white split hero, strong brand typography and cargo imagery beside the copy.
2. aviation-editorial.png — immersive photographic hero with dark-green readability treatment and restrained editorial lower section.
3. structured-confidence.png — balanced centred type and enquiry actions above a panoramic image band.

Operational Clarity is the selected implementation direction, chosen under the user's “proceed” instruction after the recommendation. The user did not explicitly pick a numbered image; the choice is recorded as the agent's recommended default under delegated continuation, not an invented numbered user selection. Do not mix all hero concepts into one implementation.

Generated visuals are composition references only. Their lower-section copy/card layouts differ from the locked source baseline in places. Implementation must restore exact supplied wording, the four freight categories in the specified two-column desktop grid, required section order and form rules. No mockup-added claim becomes authorized source copy merely because it appears in a generated image.

## Scope of design evidence

The three images show desktop homepage direction. Other templates/admin screens and mobile layouts are specified in text/tokens, not represented by completed high-fidelity images. They must be expanded using the chosen visual language during prototyping. Static images do not demonstrate keyboard accessibility, mobile reflow, working menus, form submission, SSR, report confidentiality or live CRUD.

## Implementation contract

Keep the user's MERN/Vite/Tailwind/Resend/Cloudinary stack. Public HTML rendering and admin permissions follow Phase 1. Retain the separate editor/approver lifecycle and distinct enquiry/private-report grants. Shared components implement both public and admin presentation; admin uses denser lists/editor layouts, not marketing cards everywhere.

After visual selection, create and inspect the four key local prototype journeys, compare the rendered chosen homepage against its reference, and apply mobile/admin design rules. A working frontend prototype may use explicitly marked synthetic staging data. Missing real articles, case studies, profiles and reports must not be fabricated for public delivery. No external publication is included in this phase.

## Readiness

- [x] User approval instruction recorded and previous company-sign-off pauses superseded.
- [x] Public/admin information architecture and page structures documented.
- [x] Shared design tokens and component catalogue prepared.
- [x] Responsive, accessibility and core interaction requirements documented.
- [x] All three independent concepts saved and visually inspected for composition/source deviations.
- [x] Visual target selected as recommended default under user continuation.
- [x] Interactive frontend demo and scoped rendered desktop/mobile/admin QA completed; see `prototype/design-qa.md`.

Local prototype: `/Users/user/Desktop/Long-wing/prototype`, preview `http://127.0.0.1:4173/`. Public/admin state navigation and in-memory CRUD/review/report/enquiry flows are available. This does not constitute production authentication, persistent CRUD, SSR, emails or cloud media integration. The demo and prototype data are explicitly labelled. Source service pages are simplified prototype representations; complete source copy and final route mapping belong to later implementation.

Architecture/repository setup can use these contracts, but visual implementation should follow the selected reference. Earlier Phase 2 statuses remain provenance; the approval override governs continued work.
