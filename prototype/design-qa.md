# Long Wing design prototype QA

12 October 2026. Scope: selected first concept, responsive frontend and four core demo journeys. This is not production security, accessibility-conformance or backend acceptance.

Source visual truth: `/Users/user/Desktop/Long-wing/docs/phase-3/concepts/operational-clarity.png` (1487×1058).
Implementation: `http://127.0.0.1:4173/`.
Desktop screenshot: `/Users/user/Desktop/Long-wing/prototype/qa/desktop-after.jpg` (1487×1058 CSS/capture).
Full-view and header-focused comparison: `/Users/user/Desktop/Long-wing/prototype/qa/source-comparison.jpg`, rendered together through the local comparison page. Source and capture were displayed at equal proportional scale without stretching; both native images are 1487×1058. Browser density is reflected by matching screenshot dimensions to CSS viewport; no density resampling needed.
State: initial public homepage, no open navigation. Mobile evidence: `qa/mobile-home.jpg` and `qa/mobile-admin.jpg`, 375×812.

## Comparison history

Initial browser capture (`qa/desktop-before.jpg`) showed P2 clipped logo tagline and headline wrapping with the article “a” on the wrong emphasis line. Increased logo crop height/repositioned the supplied image and grouped headline spans/emphasis explicitly. Revised desktop capture restores the whole tagline and intended four-line hierarchy.

Initial mobile capture showed P2 orphan words in the long headline. Reduced the mobile heading to 32px and grouped its phrases. Revised 375px capture shows four balanced lines, readable body and both enquiry actions without horizontal overflow.

First combined full-view comparison showed the lower section heading too small and excess top spacing. Adjusted desktop freight title to 46px/600 and top section spacing to 44px. Captured again and viewed source/implementation side by side with a focused header crop. No actionable P0/P1/P2 visual issues remain within this prototype scope.

## Required fidelity surfaces

- Typography: self-hosted Lexend 500/600 and Source Sans 3 400/600; strong green/ink headline hierarchy and readable supporting copy. Mobile deliberately adapts size instead of reproducing desktop wrapping.
- Layout rhythm: white header, text-first split hero, right cargo photograph-style asset, aligned CTAs and soft freight surface match selected direction. Exact lower-section source wording and two-column category grid intentionally supersede shortened/generated mock copy and its four-column cards.
- Tokens: supplied green/orange palette and dark orange-button text; reference logo retains actual supplied colours. Focus states and dark/light surfaces use shared CSS rules.
- Assets: supplied logo image, matching individually generated daylight cargo scene and Phosphor library icons. The generated scene is not the identical photograph in the concept and is labelled illustrative. Its subject, daylight, loading equipment and right composition match the art direction. Bottom-left image rounding replaces the concept's diagonal/curved edge; a minor shape refinement is optional, not a substituted illustration.
- Copy: hero and homepage section working wording use supplied sources. Mock-generated category promises are not copied. Demo/privacy/status copy is explicit about simulation; no claim of a real accepted enquiry or booking.

## Browser journeys checked

1. Freight quote CTA scroll, required fields, sample input, consent, disabled submission, demo reference and accepted display. Evidence `qa/enquiry-success.jpg`.
2. Admin article creation → Editor submits → Approver review → publish → public article library. Editing published content to a draft retains the last published title publicly; browser verified.
3. Report editor displays Private visibility. A demo private report was submitted/published and remained absent from the public report library. Evidence `qa/admin-report.jpg`. Public demo download uses clearly labelled text content; real PDFs/upload delivery remain unimplemented.
4. Enquiry panel denied to Approver without Handler demo role; switching Handler shows sample request and status control. These are design simulations, not secure access control.
5. Mobile public menu opens/closes; public/admin document widths equal viewport width at 375px. Tables scroll within their container.
6. Browser logs inspected: Vite debug messages and React DevTools notice, no runtime errors in observed flows. Production build passed.

## Expected limitations and follow-up

Data is in memory and resets on reload. No authentication, database, server-side validation, email, cloud storage, file uploads, actual scheduler, production SEO/SSR, rich-text editor or confidentiality enforcement exists. Admin roles simulate participants. Module-specific data fields, complete service copy, report/public transition policy, audit history and extended CRUD/permission tests belong to later implementation phases. Prototype navigation uses state, rather than the final legacy route system.

Hero source PNG is approximately 2.2MB; production responsive compression/delivery needs Cloudinary or another approved optimization path. No performance budget or full WCAG conformance is claimed. Licensing notes preserve installed font/icon licences; generated imagery is internal illustration only.

P3 refinements: more precise diagonal hero crop, expanded module-specific editor anatomy, further breakpoint/screen-reader review. The exact-source lower section is intentionally longer than the generated image.

Implementation checklist: selected layout implemented; images placed; initial visual findings fixed; combined comparison inspected; core demo journeys checked; build passed; production limitations documented.

final result: passed
