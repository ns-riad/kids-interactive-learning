# Khelaghor Kids: master plan

The single place to see what this project is, what is done and what comes next.
**Read this file first before any work**, then the module plan you will work on.
**Update it in the same change** whenever you finish, start or re-plan something (see section 8, "How to work on this project").

Last updated: 2026-12-25 (Text size slider at the top of the phone Theme sheet; Pre-School games in sets of different questions with Previous, Skip, Exit and a result, the first set a day counts, no more endless repeats or star farming; Leaderboard medals numbered 1, 2 and 3 in gold, silver and bronze; About page introduces the founder with a short bio and a thank-you note; story books What's new note made generic; Phone home cards with a theme-coloured spine for the subject and progress, Pre-School included; Parental Control renamed Settings; shorter phone tiles; Phone home book cards with the whole cover and a vertical spine for the subject and progress; long book names no longer cut; Compact phone home: greeting and numbers in one row, books three to a row, the Creative zone on the first screen, the week's goal below the tiles, a two-line footer; Story books PIN access: admins can create, pause, copy and revoke access PINs under Manage site -> Site sections, allowing invited users to unlock locked Story books without admin sign-in; Story books read aloud with a recorded natural voice for Pre-School to Class 2 (`npm run story:voices`), fixing silent read aloud on a Mac; Story books: Thakurmar Jhuli for Class 3 and ten Aesop picture books for Pre-School, Class 1 and Class 2; Story books review register with an owner approval gate; Story books Class 5: 21 books from eBanglaLibrary, recorded page-turn sound, one class per book, Tagore and Puraner Galpo removed; Story books phases 1 to 4: 13 real books with a rights rule, `story:build` and `story:check`, a page-turning reader with marking tools, notes synced like drawings, My reading with a notebook, and a plan for parallel content streams per class; Text size button for the whole site, grey gradient glass drop, larger shelf labels and spine titles; Story books shelf: books lean against the wall and on each other, never cut off, bolted label cards, glass drop on the tabs; Story books phase 0: new home layout with wide Creative zone and Science Lab tiles, a Story books tile and the `#/stories` preview shelf; Leaderboard sorts by Science lab; Science lab part on the phone leaderboard; What's new notes for the voices, science rating and Pre-School numbers; PhET full screen on iPhone; Pre-School Bangla numbers under Math and Trace numbers; Khoka ghumalo says দেবো; Leaderboard names shown in full with short class and column heads; learner ages 1 to 18; Admin panel defaults to English & nested tree lock controls: AdminRoutes defaults to English on entry, Manage site -> Site sections (`#/admin/features`) now renders an expandable hierarchical tree with on/off lock switches for every class, book, chapter, creative game, level band, Science Lab subsection, and site corner, enforced on learner routes; Deleted learners stay on the live board, flagged, until the owner removes them; Mark as deleted in the admin learner drawer; Science lab in the learning rating for Classes 3 to 5, 50/35/15; Parental switches for reading aloud in Class 2 to 5, science and thinking games; Auto audio on for every class: quizzes, listening parts, science questions and steps, thinking hints; Creative zone text centered & compact Science Lab sims: centered Creative zone home label, made Try this collapsible in SimPage, and pinned the simulator stage sticky at top on mobile/desktop in SimLayout; Exam-style Quiz Navigator: added numbered question pills, unanswered counter/jump, Previous/Skip/Next/Submit aligned row in QuizSession for all Pre-School and Class 1-5 quizzes; Quiz Skip & Back navigation: added Skip button to QuizSession and Back + Skip buttons to Pre-School Quiz/PreschoolQuiz so learners can skip questions or go back anytime; Voice coverage: every spoken sentence now has a clip in the voice script, English remade with a US woman's voice at 80%, Bangla ElevenLabs remake waiting on the owner's voice choice; Bangla voice coverage: generated 3,939 missing Bangla clips using edge-tts bn-BD-NabanitaNeural while preserving all 679 ElevenLabs clips; Next up re-planned: story books are the only next build step, Firestore rules deployed, voice clips now made with free Edge TTS (all 231 Pre-School quiz clips done), admin upload re-test parked, Explore extras deferred; Creative zone ladder fact now says "Class champion every 20 levels" instead of listing 20, 40, 60; Parental Control tile art: replaced the Users icon with a 3D-shaded Gear with Parent & Lock illustration; Live quiz tile art: replaced the MonitorPlay icon with an aluminium desktop monitor on a wood-grain desk showing a live question with four clean A/B/C/D options, with five other concepts saved in public/art/live-quiz-samples/; Gradebook tile art: replaced the ClipboardList icon with a shaded Framed A+ Certificate illustration, with four other concepts saved in public/art/gradebook-samples/; Science Lab complete: Try at home with a choice-only record and a lab notebook, science answers in the rating, achievements, gradebook and an admin card, 30 more book experiments (every one in the inventory, grouped by chapter), three more own simulators (soil, rolling ball, lever) and Build it, a drag-and-drop bench before each own simulator; All quizzes tile art: replaced the ListChecks icon with a 3D Quiz Clipboard & Pencil illustration; Leaderboards tile art: replaced the Trophy icon with a 3D Laurel Podium illustration; Achievements tile art: replaced the Award icon with a 3D Award Cup & Medal illustration; My drawings tile art: replaced the Palette icon with a 3D Palette & Brushes illustration and saved the first 3 sample concepts in public/art/drawing-samples/; Science Lab tile art: replaced the test-tube icon with a 3D Lab Bench Trio illustration featuring a microscope, conical flask and horseshoe magnet; Science Lab phases 3b and 4: five own simulators (circuit, shadows, magnets, heating and cooling water, seed time-lapse) and nine extra fun experiments, three per class, linked from the book experiments, the lessons and the simulators; Science Lab scene & navigation fixes: MoonPhases alignment and 3D Earth, Science Lab back buttons, CloudBottle contrast, Bulb wire routing, Conduction spoon & wax, LightLine side-view face & candle, StemWater botanical leaf, Magnet framing & grill snap; Science Lab simulations: 12 PhET simulations embedded with their CC BY-NC 4.0 credit (Bangla where translated) and the first own simulator, Float or sink; Site-wide Theme Gallery: 5 colour themes including Royal Burgundy, Forest Sage, Deep Teal, Midnight Plum and Khelaghor Classic via the TopBar theme picker; Home tiles polish: Rubik's cube in the Creative zone picture, Science Lab last in the first row, new quiz icons; Home tiles: the Creative zone a square with its own picture (chess, sudoku, tangram, symmetry, maths) and the eight tiles wider beside it; the Science corner is called Science Lab on the site; admin portal top bar grouped into 10 sections (Questions and games; Manage site: books and content, quiz review, site sections) so it no longer scrolls; Home page redesign: a small row about the child, a small row of goal, Continue and Review, then the corners as square tiles with the Creative zone two rows high, and no scrolling on a desktop; the Science corner is a locked home tile that the owner opens in the admin portal (`#/admin/features`), and its steps speak only when Listen is pressed; Science corner phase 1: 18 book experiments at `#/science` with guess, step-by-step watch, why and explain questions; Drawing toolbar order: Brush/Pen comes first before Fill on desktop as well as mobile; Science corner phase 0: inventory of every activity in the Class 3 to 5 Science books with the phase 1 and phase 4 picks; update notice without the sparkle icon; learning rating phases 3 and 4: nightly fair-play check with an admin list, rating chip on results, rank-up toast, weekly rating challenge medal; live leaderboard with the Khelaghor Learning Rating: Glicko-2 skill, OECD composite progress, textbook and Creative zone branches weighted by class, updated as learners play; plans for story books and the Science corner; finished plans moved to docs/archive; version 2.0 released: the plan is complete and the live quiz is finished; What's new grouped by version, then date; Class 5 complete across all six subjects: Bangla, English, Math, Science, Global Studies and Religion audited and enriched to 87 chapters and 870 questions, bringing the catalogue to 24 books, 493 lessons and 4,589 questions; textbook pipeline `npm run book:build` + admin Content section; standalone `npm run book:import` CLI; book page-jump input and Contents link; live quiz number line and code questions; live quiz rewards and worlds; live quiz family and classroom; live quiz presentations and AI; live quiz analytics and administration; live quiz production readiness)

**Version 2.0** (released 2026-12-19): everything this plan set out to build is built, and the content is in
place (24 textbooks with a quiz in every lesson, Pre-School, the Creative zone, accounts, drawing, rewards and the
live quiz). The live quiz is complete; no more features are planned for it.
**Version 2.1 and on** improve what is there instead of adding modules: hard and delicate fixes, quality, and
better and more content (section 5). After 2.0 the owner started the **live leaderboard** with the Khelaghor
Learning Rating ([learning-rating.md](docs/plans/learning-rating.md), phases 1 to 4 done) and planned two new
modules for the future: **story books** ([storybooks.md](docs/plans/storybooks.md)) and the **Science corner**
([science-corner.md](docs/plans/science-corner.md)). Finished plans are kept in [docs/archive/](docs/archive/README.md),
so the current plans in `docs/plans/` take precedence. Each version's changes for families are listed on the What's new page
(`src/content/site/releases.ts`), by version, then date.

---

## 1. What the project is

An interactive, free, Bangla-first version of all twenty-four official NCTB textbooks (Class 1 and Class 2: Bangla,
English, Math; Class 3, Class 4 and Class 5: Bangla, English, Math, Science, Global Studies, Religion), plus a Pre-School class (ages 1 to 6), with a Duolingo-style learning loop, a teacher and parent
area, drawing on book pages, rewards, and a live classroom quiz.

- Site: GitHub Pages (`.github/workflows/deploy.yml`), HashRouter, installable PWA, works offline.
- Stack: Vite, React 19, TypeScript, Tailwind v4, framer-motion, lucide icons.
- Accounts and sync: Firebase on the free Spark plan (project `kids-learning-academy-efd6e`, default Firestore).
- Primary user: a grown-up teaching their 5-year-old niece; also any parent or teacher.
- Technical overview for developers: [README.md](README.md).

## 2. Status legend

- `[x]` done and verified
- `[~]` partly done (the module plan says what is missing)
- `[ ]` not started

## 3. Project tree (modules, status, plans)

```
Khelaghor Kids
├── Platform and app shell ................................ [x]  (this file, section 6)
│   └── Homepage fit, footer and update notices ............ [x]  docs/archive/homepage.md
├── Textbooks: 24 books, every lesson ..................... [~]  docs/plans/textbooks.md
│   ├── Textbook pipeline: PDF to book, admin Content ..... [~]  docs/plans/content-pipeline.md
│   ├── Book pages, reader, lesson player ................. [x]
│   ├── Quizzes for every lesson (4,589 questions) ........ [x]
│   ├── Interactive steps: Bangla, English, Science, BGS, Religion .. [x]
│   ├── Interactive steps: Math (74 of 74 lessons) ........ [x]
│   ├── Explore-further items per lesson (4 of 493) ....... [~]
│   ├── Teacher notes per lesson (493 of 493) ............. [x]  docs/archive/teacher-notes.md
│   └── Owner check of text against the printed books ..... [ ]
├── Learning engine: spaced repetition, review, grades .... [x]  docs/plans/textbooks.md#learning-engine
├── Pre-School (class 0) .................................. [x]  docs/archive/preschool.md
│   └── Sorting game, first words for ages 1 to 3 ......... [x]
├── Accounts, sync, teaching area, reports ................ [x]  docs/archive/accounts-and-teaching.md
│   ├── Teacher's own word cards for a lesson ............. [x]
│   └── Privacy page, progress backup and restore ......... [x]
├── Drawing on book pages and My drawings ................. [x]  docs/archive/drawing-and-rewards.md
│   └── Trace-the-dots, print a drawing, weekly goal ...... [x]
├── Rewards: Achievements page (180 stickers, medals) ..... [x]  docs/archive/drawing-and-rewards.md#rewards
├── Voice (ElevenLabs clips and device voice) ............. [~]  docs/plans/voice.md
├── Explore further (enrichment track) .................... [~]  docs/plans/explore.md
├── Analytics, activity history, leaderboards ............ [x]  docs/archive/analytics-and-leaderboards.md
│   ├── Phase A: student registry, profile, backfill ..... [x]
│   ├── Phase B: activity sessions (visits, answers) ...... [x]
│   ├── Phase C: daily summaries, totals, 90-day cleanup ... [x]
│   ├── Phase D: admin dashboard at #/admin (10 tabs) ..... [x]
│   ├── Phase E: leaderboards, hide requests, admin hide .. [x]
│   └── Phase F: ratings, weekly challenge medals ......... [x]
├── Learning rating and live leaderboard .................. [~]  docs/plans/learning-rating.md
│   ├── Phase 1: engine, live entries, rules, nightly upkeep [x]
│   ├── Phase 2: live board page, method page ............. [x]
│   ├── Phase 3: fair play check against sessions ......... [x]
│   ├── Phase 4: rating chip, rank-up toast, weekly medal .. [x]
│   └── Phase 5: science branch [x], reading branch ....... [ ]
├── Story books (reading corner) ......................... [ ]  docs/plans/storybooks.md
│   ├── Phase 0: preview shelf by class and category ...... [x]
│   ├── Phase 1: rights rule, pipeline, 13 seed books ..... [x]
│   ├── Phase 2: page-turning reader ...................... [x]
│   ├── Phase 3: marking tools ............................ [x]
│   ├── Phase 4: notes sync and My reading ................ [x]
│   ├── Phase 5: progress, questions, achievements ........ [ ]
│   ├── Phase 6: content streams, about 20 books a class .. [ ]  docs/plans/stories/c0.md ... c5.md
│   └── Phase 7: reading in the rating .................... [ ]
├── Science corner (experiments and virtual lab) .......... [x]  docs/plans/science-corner.md
│   ├── Phase 0: inventory of the Class 3 to 5 books ...... [x]  docs/plans/science-inventory.md
│   ├── Phase 1: Watch and Explain, 6 per class ........... [x]
│   ├── Phase 2: Try at home and the lab notebook ......... [x]
│   ├── Phase 3a: simulations shelf (PhET + Float or sink) . [x]
│   ├── Phase 3b: five more own simulators ................ [x]
│   ├── Phase 4: extra fun experiments, 3 per class ....... [x]
│   ├── Phase 5: rating, medals, gradebook, admin card .... [x]
│   └── Phase 6: all 48 book experiments, 3 sims, Build it  [x]
└── Live quiz (Kahoot-style, /play) ....................... [x]  docs/archive/academy-play/IMPLEMENTATION_PLAN.md
    ├── Phase 1: live game, reports, exports .............. [x]  docs/archive/academy-play/IMPLEMENTATION_PROGRESS.md
    ├── Phase 2b: six more question types ................. [x]
    ├── Phase 3: homework and solo practice ............... [x]
    ├── Phase 4: team, series, race, goal, journey ........ [x]
    ├── Phase 5: learning labs (maths, logic, code) ....... [x]
    ├── Phase 6: rewards and worlds ....................... [x]
    ├── Phase 7: family and classroom ..................... [x]
    ├── Phase 8: presentations and AI ..................... [x]
    ├── Phase 9: analytics and administration ............. [x]
    └── Phase 10: production readiness .................... [x]
```

Current plans (`docs/plans/`):

| Module | Plan and progress |
|---|---|
| Textbooks, lessons, learning engine | [docs/plans/textbooks.md](docs/plans/textbooks.md) |
| Textbook pipeline (PDF to book, admin Content section) | [docs/plans/content-pipeline.md](docs/plans/content-pipeline.md) |
| Voice | [docs/plans/voice.md](docs/plans/voice.md) |
| Explore further | [docs/plans/explore.md](docs/plans/explore.md) |
| Khelaghor Learning Rating and the live leaderboard (phases 1 to 4 done) | [docs/plans/learning-rating.md](docs/plans/learning-rating.md) |
| Story books (phases 0 to 4 done; content streams per class in docs/plans/stories/) | [docs/plans/storybooks.md](docs/plans/storybooks.md) |
| Science corner (future) | [docs/plans/science-corner.md](docs/plans/science-corner.md) |
| Timeline of what was built | [docs/HISTORY.md](docs/HISTORY.md) |
| Printable progress report (PDF, made from these files) | `npm run report` writes [docs/reports/progress-report.pdf](docs/reports/progress-report.pdf) |

Finished plans (`docs/archive/`, index in [docs/archive/README.md](docs/archive/README.md)), kept as the reference
for how each part was built:

| Module | Plan and progress |
|---|---|
| Homepage fit, developer footer and update notices | [docs/archive/homepage.md](docs/archive/homepage.md) |
| Teacher notes per lesson | [docs/archive/teacher-notes.md](docs/archive/teacher-notes.md) |
| Pre-School | [docs/archive/preschool.md](docs/archive/preschool.md) |
| Accounts, sync, teaching, reports | [docs/archive/accounts-and-teaching.md](docs/archive/accounts-and-teaching.md) |
| Drawing, My drawings, stickers, medals | [docs/archive/drawing-and-rewards.md](docs/archive/drawing-and-rewards.md) |
| Analytics, admin dashboard, points boards (phases A to F) | [docs/archive/analytics-and-leaderboards.md](docs/archive/analytics-and-leaderboards.md) |
| Live quiz | [plan](docs/archive/academy-play/IMPLEMENTATION_PLAN.md), [progress](docs/archive/academy-play/IMPLEMENTATION_PROGRESS.md), [architecture](docs/archive/academy-play/ARCHITECTURE.md), [feature matrix](docs/archive/academy-play/FEATURE_PARITY_MATRIX.md), [limitations](docs/archive/academy-play/KNOWN_LIMITATIONS.md), [deployment](docs/archive/academy-play/DEPLOYMENT.md), [security](docs/archive/academy-play/SECURITY_AND_PRIVACY.md) |

## 4. Work in progress

Started 2026-12-15, worked on in parallel. Each stream ticks items in its own plan file as it goes, so if work
stops midway, the plan file shows exactly what is finished. When a stream is done, its line moves to "Done" below.

| Stream | Scope | Progress kept in |
|---|---|---|
| (other) | Explore: five playable ladders, 120 levels each (Pre-school through Class 5); plain chess board, aligned puzzle panels, tangram that accepts every arrangement filling the shadow (snap placement, lift and Undo), tangram side controls and parental level unlock | [explore.md](docs/plans/explore.md) |

Done in this round (2026-12-16):

| Stream | Result | Plan |
|---|---|---|
| A | Live quiz: fill in the blanks, number answer, pair matching, sorting into groups, pin on a picture, listen and answer; homework games with a closing time; solo practice; long answers marked by the teacher; team mode; series with bonus marks and best N of M; race view; class goal; class journey (Phase 4 complete); template quiz; maths formulas; maths answer type checked for equivalence; truth tables; number line; code questions; badges, player pictures, missions and a collection page; journey worlds; live results in a learner's gradebook; team libraries; presentations; insights and a public library; load, accessibility and security testing. Complete in version 2.0 (2026-12-19) | [IMPLEMENTATION_PROGRESS.md](docs/archive/academy-play/IMPLEMENTATION_PROGRESS.md) |
| B | Math interactive steps for all 40 Class 1 and 2 Math lessons (16 step kinds), Math teacher notes | [textbooks.md](docs/plans/textbooks.md#math-interactive-steps) |
| C | Teacher notes for all 173 Bangla and English lessons | [teacher-notes.md](docs/archive/teacher-notes.md) |
| D | Teacher word cards shown to linked students, privacy page, progress backup and restore | [accounts-and-teaching.md](docs/archive/accounts-and-teaching.md) |
| E | Trace-the-dots on book pages, print a drawing, weekly goal with a medal | [drawing-and-rewards.md](docs/archive/drawing-and-rewards.md) |
| F | Pre-School sorting game and first words (family, body, home) for ages 1 to 3 | [preschool.md](docs/archive/preschool.md) |

## 5. Next up (in order)

Version 2.1 work: improvements and content, no new modules. The owner may reorder this list. Take the top item that is not blocked.

1. **Story books, phases 5 and 6**: phases 0 to 4 are done (2026-12-22): 41 books (Class 5 filled first: 11
   copied in from eBanglaLibrary, 10 link covers; ten Aesop picture books for Pre-School to Class 2; Thakurmar Jhuli for Class 3), the page-turning reader with marking tools at `#/stories/<id>`,
   notes synced like drawings, My reading at `#/stories/mine`. No Tagore, no Humayun Ahmed, one class per book.
   Books are proposed, reviewed and owner-approved before they are built: register in
   [docs/plans/stories/progress.md](docs/plans/stories/progress.md). Next class: Class 4. Then the other content streams (one agent per class, claimed in section 10 of the plan, each with its own files), then reading
   progress, comprehension questions and achievements. Owner: publish the rules (the `storynotes` match), decide the flagged Thakurmar Jhuli tales, read the Aesop
   retellings, confirm the Hasikhushi scan's pictures, and download StoryWeaver PDFs for the streams. [storybooks.md](docs/plans/storybooks.md)
2. **Class 4 all six subjects complete**: Class 4 Bangla (`c4-bangla`), English (`c4-english`), Math (`c4-math`), Science (`c4-science`), Global Studies (`c4-bgs`) and Religion (`c4-religion`) are all live (82 lessons, 666 questions, parent notes, 776 original page images and shelf cover thumbnails), matching all six Class 3 subjects (111 lessons, 972 questions) and all six Class 5 subjects (87 chapters, 870 questions). [textbooks.md](docs/plans/textbooks.md#class-4-rollout-2026-12-17)

   **Owner check of lessons** against the printed books, book by book: lesson text, words and quiz answers, and
   now also the Math steps on each page. [textbooks.md: review](docs/plans/textbooks.md#owner-review)
3. **Small extras**: stickers placed on a drawing, avatar items unlocked by medals, tap a word on the book page
   to hear it, English dialogue step with two voices.
4. **Explore further content** (deferred by the owner until there are more visitors; there is plenty to explore already): 1 to 3 harder, optional challenges per lesson, bead-frame mental maths,
   step-by-step drawing, magic squares. Owned by the Explore work. [explore.md](docs/plans/explore.md)
5. **Textbook pipeline, first run on GitHub** (2026-12-19): the first upload from the admin panel ran on GitHub
   but stopped (Class 1 Maths had too few questions, and the failure was hidden); both are fixed. The owner
   has parked the re-test of the admin upload (2026-12-21); the local build is how books are made.
   All six Class 5 books are built and revised (87 chapters, 870 questions); after every `--ai` run, commit
   `content-cache/ai/` with the book so rebuilds cost nothing. [content-pipeline.md](docs/plans/content-pipeline.md)
6. **Science corner**: complete (2026-12-20). All 48 book experiments of the inventory plus nine extras, each
   with a guess, step-by-step Watch, the "why" and Explain questions; Try at home for 54 of them with a choice-only
   record and a lab notebook; nine own simulators and 12 PhET ones; Build it before each own simulator; answers
   counted in the textbook rating; medals, gradebook and an admin card. It stays closed for children until the
   owner opens it in `#/admin/features`. Open ideas: the book's own set-up picture as a first Watch frame.
   [science-corner.md](docs/plans/science-corner.md#17-the-rest-of-the-inventory-and-build-it-phase-6-2026-12-20)
7. **Learning rating, phases 3 and 4: done** (2026-12-19): the nightly fair-play check with the admin list (Hide,
   Looks fine), the rating chip on quiz and level results, the rank-up toast, the weekly rating challenge medal and
   the rating card on Achievements. The rules they need are deployed. The science branch is done
   (2026-12-21, Classes 3 to 5, 15%); the reading branch waits for the story books.
   [learning-rating.md](docs/plans/learning-rating.md#12-phases-and-checks)
8. **Firestore rules and indexes: deployed** by the owner (2026-12-21): the live leaderboard, fair-play check
   (`rating_checks`), long answers, player pictures and team libraries now work online. Check that leaderboards
   appear after the nightly run.
9. **Voice clips: done** (2026-12-21): every Bangla clip is ElevenLabs Arfa on v4 (one paid month, to 2027-01-21;
   about 9,400 credits left for re-takes), every English clip Edge `en-US-JennyNeural` at 80%. The voice script
   lists every spoken sentence (9,364 clips); reading aloud on its own has parental switches for Class 2 to 5.
   New content needs `npm run voices -- --only=bn` (Arfa) and `npm run voices -- --only=en --provider=edge`.
   [voice.md](docs/plans/voice.md)
10. **Live quiz: complete** (version 2.0, 2026-12-19). All ten phases are built and tested; the owner closed
   feature work on it. What remains is the owner's: try a game on real phones (the rules are deployed).
   Ideas not taken up are kept, unplanned, in [IMPLEMENTATION_PLAN.md](docs/archive/academy-play/IMPLEMENTATION_PLAN.md);
   the work by phase is in [docs/HISTORY.md](docs/HISTORY.md). Keep `/play` generic and self-contained (the
   only link to the site's learners is `src/play/learner.ts`) in case it later runs as its own site.
11. **Optional homepage ticker**: review whether moving feature announcements would help families. The compact
   homepage, developer footer, release date and single What's new link are complete. [homepage.md](docs/archive/homepage.md).

## 6. Platform and app shell (done)

- [x] Routes: `/` (learner home), `/profiles`, `/book/:bookId`, `/book/:bookId/:no` (lesson player), `/review`,
  `/quizzes`, `/grades`, `/explore`, `/teach`, `/preschool/...`, `/achievements` (old `/stickers` still works), `/profile`, `/drawings`, `/parents`, `/play/...`
  (live quiz, lazy-loaded). Old v1 routes redirect.
- [x] Child profiles on the device (nickname and avatar only), several children per device. Tapping the picture
  opens My profile; 24 colour emoji pictures or a device-only photo (2026-12-17, [accounts-and-teaching.md](docs/archive/accounts-and-teaching.md)).
- [x] Progress store v2 in localStorage (`khelaghor.progress.v2`) with migration from v1. Shape: see
  `src/lib/progress/ProgressStore.ts`.
- [x] Bangla and English interface; Bangla digits in Bangla mode; switching language updates every screen at once,
  including questions in progress.
- [x] Grown-up gate (a sum) in front of grown-up areas.
- [x] PWA: precached app, book pages cached on first view (`book-pages` runtime cache).
- [x] Break reminder, sound check, fonts (BenSen Handwriting for Bangla; English in Comic Sans MS, with the free
  look-alike Comic Neue bundled for phones and tablets that lack it, 2026-12-16).
- [x] Compact desktop homepage, including Class 1/2 book cards that adapt to window height, with a bottom-aligned attributed developer footer using the name Khelaghor, release month/year, `/about` (justified research biography and creative-learning mission) and `/whats-new`.
- [x] Eight homepage shortcuts in two equal desktop rows; leaderboard More menu, mobile category select and compact radio filters.
- [x] Explore game routes load with the app; shared thinking activities return to their originating hub.
- [x] Creative zone games on phones keep a safe bottom gap and show the instruction below the controls (2026-12-16).
- [x] New releases never leave a blank page (2026-12-16). Each build renames its code files, so a page still
  running the previous version (often from the offline cache) can ask for a file that is gone. On-demand code
  (live quiz, Firebase, Excel and QR libraries) loads through `importOrReload` (`src/lib/newVersion.ts`): if the
  file is missing it lets the service worker fetch the new version and reloads once (at most every 30 s). A
  small script in `index.html` does the same if the main code file is missing (a stale cached page). Any other
  page error shows a friendly Reload / Home card (`src/components/PageGuard.tsx`), and the live quiz shows
  "Opening…" while it downloads. Checked by publishing a second build while an old page was open.
- [x] Every release reaches open tabs (2026-12-19). Open pages look for a new version every 10 minutes, when they
  come back to the screen and when back online. Once a new version has taken over, every page shows a notice
  ("A new version of Khelaghor is ready", Update; `src/components/UpdateBanner.tsx`) that stays until the page is
  updated. It never reloads in the middle of a quiz or drawing by itself; home and the live quiz start and join
  pages update at once, and moving to one of them updates too. Checked with a production build: a changed
  service worker under an open page showed the notice, and both Update and going home opened the new version.
- [x] Responsive layouts checked on phone (390 px), tablet and desktop (1280 px) in both languages.
- [x] UI consistency round (2026-12-17): learners can be in any class up to Class 5 (all six Class 3 and all six Class 4 books are now available; Class 5 books come
  later); even grids for class, picture and colour choices; Gradebook learner dropdown and two-line subject
  bars; Creative zone header as three fact tiles; Live quiz PIN box no longer opens the keyboard; tidy report
  rows; no sideways scrolling on All quizzes; short English leaderboard period names. Phone and desktop checked
  in both languages with the same component sizes.
- [x] Second UI round (2026-12-17): All quizzes folds by class, then subject (all closed at first); home shelf
  for every class up to 5 with "Coming soon" covers ([homepage.md](docs/archive/homepage.md)); even Coming soon
  tiles in the Creative zone; My profile page and the new picture library.

## 7. Standing decisions and constraints

- Free to use; stays on the free Firebase Spark plan (no Cloud Functions, no Cloud Storage: drawings are stored
  as Firestore documents). Anything needing a paid plan is written down as a limitation, with a free alternative.
- Children never sign in and never give personal data: a nickname and an avatar only. Grown-ups sign in.
  Changed by the owner on 2026-12-16 (phase A of [analytics-and-leaderboards.md](docs/archive/analytics-and-leaderboards.md)):
  a grown-up may also give an age, country and district; every learner is registered for the site's
  administrator, with a history of changes, as the privacy page lists. Raw activity (phase B) will be kept 90 days.
- No Firebase Analytics (the planned admin statistics use plain Firestore documents, not the Analytics SDK).
- Book page images are NCTB's, credited on the home page and in `CREDITS.md`.
- Professional look: lucide icons, no decorative emoji in the interface chrome (stickers are content), gentle
  hover and floating motion, Bangla text never clipped.
- Site text, docs and comments never use the long em dash character.

## 8. How to work on this project

### Before starting

1. Read this file: the status tree and "Next up".
2. Read the module plan for the area you will touch (linked above).
3. Skim the newest lines of [docs/HISTORY.md](docs/HISTORY.md) to see what changed last.

### Keeping the plans up to date

Every change that finishes, starts or re-plans work updates, in the same commit:

1. The module plan: tick `[x]` what is done (with the date), add what was found missing as new `[ ]` items.
2. This file: the tree status, "Next up" and "Last updated".
3. [docs/HISTORY.md](docs/HISTORY.md): one line per commit or milestone (date, short hash, what changed).
4. For a change families will notice, a note at the top of the newest version in `src/content/site/releases.ts`
   (What's new groups notes by version, then date). A new version (2.1, 2.2 and on) gets its own entry above
   the last one, with a short title and summary, when the owner starts it.

A new module gets its own file in `docs/plans/` when its plan is longer than about 30 lines; shorter plans live
in this file. Link every new plan file from the tree and the table above. When a plan is finished, move it to
`docs/archive/` with `git mv`, fix its links and every reference to its path, and list it in
[docs/archive/README.md](docs/archive/README.md) and the finished table above.

### Checks before a change is finished

```
npx tsc -b              # types
npx vitest run          # unit tests
npm run lint            # lint (warnings that were already there are fine)
npm run build           # production build
npm run test:rules      # Firestore rules, when firestore.rules or Firebase code changed (starts an emulator)
npm run test:e2e        # live quiz end to end, when src/play changed (see the file for the emulator setup)
```

Also look at the change in a browser at a phone width (390 px) and a desktop width (1280 px), in Bangla and
English. Formatting: `npx prettier --write --no-semi --single-quote --print-width 200 <file>`.

### Working rules

- The owner commits and pushes. Changes are handed over with the `git add`, `git commit` and `git push` commands.
- Every screen switches language at once; Bangla digits in Bangla mode.
- `.env.local` holds the ElevenLabs key: never print it, never commit it.
- After changing `firestore.rules`, the owner publishes them:
  `npx firebase-tools deploy --only firestore:rules --project kids-learning-academy-efd6e`.

## Content quality revision (2026-12-18)

- [x] Audit all six generated Class 5 books against cached OCR and source pages; correct chapter boundaries, incomplete generation, question answers and extracted text.
- [x] Run content checks across the full catalogue and verify revised books in both languages on phone and desktop.
- [x] Record reviewed coverage and remaining source-review limitations. No paid generation calls.
