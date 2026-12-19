# Homepage layout, developer identity and updates

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-19 (versions on What's new).

Status: implemented 2026-12-16. The optional moving ticker remains deferred.

## Desktop height

- [x] Compact desktop home with greeting and stats side by side, weekly goal alongside Start and Review,
  shorter book covers and two equal rows of four desktop shortcuts. Styling is scoped to the home at widths of 960px and up.
- [x] Homepage, footer and attribution fit at 1280x720, 1366x768 and 1440x900 in English and Bangla,
  across Pre-School, Class 1 and Class 2 shelves, including long learner names and a completed weekly goal.
- [x] Preserve NCTB and ElevenLabs attribution. Footer stays in normal document flow and sits at the viewport bottom when content is short.
- [x] Mobile and short windows retain normal scrolling. No fixed height or overflow clipping prevents access
  to content when text is enlarged. Reflow checked at 640x360, equivalent to the layout viewport at 200% zoom
  on a 1280x720 window, and at 390x844.

## Shorter desktop windows (2026-12-16)

- [x] Corrected the Class 1/2 height gap: at desktop heights up to 760px, textbook cards put the cover beside
  the details. Up to 680px, the greeting, stats and section spacing become more compact.
- [x] Extended the desktop layout down to 960px width. Textbook covers are shown in full in compact cards.
- [x] Book covers grow with available viewport height, with smaller limits on narrow desktops. Taller windows
  regain larger cards instead of keeping the minimum size needed by short windows.
- Expanded the regression matrix to 1280x680, 1024x680 and 960x680, checking each shelf in both languages.
  Extremely short windows and zoomed views still scroll naturally, without hiding content.

## Large screens fill the window (2026-12-16)

- [x] On desktops the home grows with the window: the root text size follows both width and height
  (16px up to about 1440x900, about 17px at 1920x1080, 21px at 2560x1440; a balanced size between the
  old compact home and a first, larger try), the content column widens to 92% of the window (never narrower
  than before, at most 78rem), and on windows taller than 760px the book
  covers take the height that is left. Only the home does this (`html.home-scale`, removed on leaving).
- [x] Footer sits at the bottom of the window on every size, with no scrolling, checked in the regression
  test at 960x680 up to 2560x1440 in both languages (1920x1080 and 2560x1440 added to the test).

## Creative zone shortcut (2026-12-16)

- [x] "Explore" (আরও জানি) is renamed **Creative zone / সৃজনশীল জগৎ**, on the home shortcut and as the
  `/explore` page title, because it holds the thinking games (chess, tangram, sudoku, symmetry, mental maths)
  that are a main attraction beside the textbooks. The per-lesson "Explore further" step keeps its name.
- [x] It is the first shortcut, the same size as the others, with a purple-to-blue gradient, white text and a
  gently moving puzzle icon.

## Footer and developer identity

- [x] Footer (2026-12-16): one centred line, "© 2026 Khelaghor · Developed by **Md Nazmus Shakib Riad** ·
  Last updated: December 2026 · What's new", then the NCTB and ElevenLabs credits in small print. On phones it
  stacks, centred. The name is a blue link to `/about` (biography and contact), in Bangla মোঃ নাজমুস সাকিব রিয়াদ.
  A two-sided layout was tried and dropped: it looked unnatural.
- [x] `/about` is a visiting card: the developer's photo (`public/images/developer.webp`, 560px, 26 KB, from
  the owner) on a navy panel, name, role, university, website and email, then the short biography and the
  site's purpose. Bangla and English, phone and desktop.

- [x] Footer: "© 2026 Khelaghor · Developed by Md Nazmus Shakib Riad".
- [x] Bilingual About developer, Contact developer and What's new links.
- [x] `/about` presents a concise biography and the learning site's purpose, plus personal-site and email links.
- Source: [developer's personal site](https://ns-riad.github.io/), reviewed 2026-12-16. It describes Md Nazmus
  Shakib as a Computer Engineering Ph.D. student at the University of Alabama in Huntsville, researching
  reliable multimodal learning for autonomous systems. The displayed full name follows the owner's request.
- Contact uses the public email listed there: `mdnazmus.shakib.cse@gmail.com`. No contact form or new data storage.
- [x] Keep third-party content credits separate from the development credit.

## Last updated and releases

- [x] Localized month/year footer label, taken from the newest note of the current version (`2026-12-19`).
- [x] `/whats-new` shows dated, bilingual notes with links to implemented features. The footer has one
  What's new link. Removed the duplicate announcement pill and sparkle icons.
- [x] Versions (2026-12-19): What's new is grouped by version (2.0 current, 1.0 first), each with a title,
  summary and date, then its notes by date, newest first. The footer shows "Version 2.0". Notes written on
  2026-12-17 had followed the release date to 2026-12-19; they now keep their own date.
- Source of truth: `src/content/site/releases.ts` (`releases`; `releaseDate` and `currentVersion` come from it).
  Add a note at the top of the newest version; start a new version with its own entry. Unit test:
  `releases.test.ts`. Do not derive the release date from the visitor's clock. Offline copies retain their own date.
- Developer details also live in this file. Review the biography if the developer's role changes.

## Optional news-style ticker

- [ ] Review a moving announcement strip later. It is not part of the implemented homepage.
- Keep the single static What's new link and assess whether an announcement strip would actually help families.
- If adopted, keep About and Contact fixed, provide a keyboard-accessible pause/resume control, respect
  reduced-motion preferences and make all announcements readable as static text. Keep it outside games and lessons.
- Reference: [W3C Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide).

## Files and verification

- `src/pages/StudentHome.tsx`, `StudentHome.css`: home layout only.
- `src/components/HomeFooter.tsx`: attribution, developer credit, stable links, with one What's new entry.
- `src/pages/SiteInfo.tsx`: About and What's new pages, registered in `src/App.tsx`.
- `src/content/site/releases.ts`: maintained release metadata and public developer links.
- Regression: `BASE_URL=http://localhost:5276/ node tests/e2e/homepage.e2e.mjs`.
  Covers both languages, three shelves, long nickname, completed weekly goal, desktop fit, small-window reflow,
  mobile, reduced motion, link destinations and keyboard focus. Initial incomplete goal checked separately.
- TypeScript/production build, unit tests and lint checked. Existing lint/build warnings remain.

## Eight homepage shortcuts (2026-12-16)

- [x] Desktop shortcuts use four equal columns and two rows, with at least 48px height, larger text and icons.
- [x] Cover sizes reserve room for the extra row. Short desktop windows use horizontal Pre-School cards too.
- [x] Checked all class shelves in both languages, short desktop windows, large screens and mobile.

## Class shelf up to Class 5 (2026-12-17)

- [x] Six classes (Pre-School to Class 5): one even row of six tabs on wide screens (1024 px and up), a class
  button that opens a two-column menu on phones and tablets.
- [x] Classes 3 to 5 show six subjects (Bangla, English, Math, Science, Bangladesh and Global Studies, Religion):
  two per row on a phone, one row of six on a desktop. A book appears as soon as it is listed in `books`
  (`src/content/curriculum/shelf.ts`); until then the card shows the cover with Baghu holding a "Coming soon"
  board (`src/components/ShelfArt.tsx`). Class 3 covers come from the printed books (`public/covers`), Classes 4
  and 5 use a drawn default cover in the subject's colours.

## Shortcut order and even layout (2026-12-17)

- [x] Order by use, as the owner set it: Creative zone, Achievements, All quizzes, Leaderboards, Gradebook,
  My drawings, Live quiz (mostly for teachers), Parental control.
- [x] Phones use a fixed two-column grid (four even rows); labels may wrap to two lines inside their button, so
  English and Bangla give the same layout. Desktop keeps two rows of four.
- [x] The shelf offers Pre-School and every class that has books. A learner in Class 3 to 5 starts on the
  highest class with books and sees a short "books coming soon" line.

- [x] Developer description paragraphs use justified alignment in both languages (2026-12-16).

- [x] Rewrote the research biography from the developer's [homepage](https://ns-riad.github.io/) and
  [research page](https://ns-riad.github.io/research/): multimodal reliability, sensor degradation, topological
  analysis and mixed-autonomy traffic, at a balanced technical level. Updated both languages.
- [x] Clarified Khelaghor's purpose: curiosity, creative reasoning, healthy competition and foundations for
  future mathematics olympiads, chess and other intellectual competitions, with learning beyond textbooks.
- [x] Desktop hover (2026-12-17, `src/lib/hoverEffects.ts`, mouse only, off with reduced motion): every navigation
  bar is a `.drop-nav` (top bar, class tabs under My books, Achievements and picture tabs, Leaderboards period
  switch, live quiz report tabs, admin sections). A clear glass drop with a grey rim follows the pointer, takes the
  shape of the item under it and glides quickly (about 0.36 s) between items, soft and faint on the way. No effects on cards.
- [x] `scrollbar-gutter: stable` on the page, so it does not jump sideways when the scrollbar comes or goes.
