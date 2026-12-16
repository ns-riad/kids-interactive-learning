# Homepage layout, developer identity and updates

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-16.

Status: implemented 2026-12-16. The optional moving ticker remains deferred.

## Desktop height

- [x] Compact desktop home with greeting and stats side by side, weekly goal alongside Start and Review,
  shorter book covers and a single row of shortcuts. Styling is scoped to the home at widths of 1024px and up.
- [x] Homepage, footer and attribution fit at 1280x720, 1366x768 and 1440x900 in English and Bangla,
  across Pre-School, Class 1 and Class 2 shelves, including long learner names and a completed weekly goal.
- [x] Preserve NCTB and ElevenLabs attribution. Footer stays in normal document flow.
- [x] Mobile and short windows retain normal scrolling. No fixed height or overflow clipping prevents access
  to content when text is enlarged. Reflow checked at 640x360, equivalent to the layout viewport at 200% zoom
  on a 1280x720 window, and at 390x844.

## Footer and developer identity

- [x] Footer: "© 2026 Khelaghor Kids · Developed by Md Nazmus Shakib Riad".
- [x] Bilingual About developer, Contact developer and What's new links.
- [x] `/about` presents a concise biography and the learning site's purpose, plus personal-site and email links.
- Source: [developer's personal site](https://ns-riad.github.io/), reviewed 2026-12-16. It describes Md Nazmus
  Shakib as a Computer Engineering Ph.D. student at the University of Alabama in Huntsville, researching
  reliable multimodal learning for autonomous systems. The displayed full name follows the owner's request.
- Contact uses the public email listed there: `mdnazmus.shakib.cse@gmail.com`. No contact form or new data storage.
- [x] Keep third-party content credits separate from the development credit.

## Last updated and releases

- [x] Localized month/year footer label, backed by the bundled release date `2026-12-16`.
- [x] `/whats-new` shows dated, bilingual notes with links to implemented features. A static homepage notice
  highlights the thinking ladders and leads to the full list.
- Source of truth: `src/content/site/releases.ts`. Update the date and family-facing notes together when
  shipping a release. Do not derive the release date from the visitor's clock. Offline copies retain their own date.
- Developer details also live in this file. Review the biography if the developer's role changes.

## Optional news-style ticker

- [ ] Review a moving announcement strip later. It is not part of the implemented homepage.
- Start with the static notice and assess whether motion would actually help families.
- If adopted, keep About and Contact fixed, provide a keyboard-accessible pause/resume control, respect
  reduced-motion preferences and make all announcements readable as static text. Keep it outside games and lessons.
- Reference: [W3C Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide).

## Files and verification

- `src/pages/StudentHome.tsx`, `StudentHome.css`: home layout only.
- `src/components/HomeFooter.tsx`: attribution, developer credit, stable links and latest-feature notice.
- `src/pages/SiteInfo.tsx`: About and What's new pages, registered in `src/App.tsx`.
- `src/content/site/releases.ts`: maintained release metadata and public developer links.
- Regression: `BASE_URL=http://localhost:5276/ node tests/e2e/homepage.e2e.mjs`.
  Covers both languages, three shelves, long nickname, completed weekly goal, desktop fit, small-window reflow,
  mobile, reduced motion, link destinations and keyboard focus. Initial incomplete goal checked separately.
- TypeScript/production build, unit tests and lint checked. Existing lint/build warnings remain.
