# Khelaghor Kids: master plan

The single place to see what this project is, what is done and what comes next.
**Read this file first before any work**, then the module plan you will work on.
**Update it in the same change** whenever you finish, start or re-plan something (see section 8, "How to work on this project").

Last updated: 2026-12-19 (live quiz leftovers grouped by what they wait on; Class 5 complete across all six subjects: Bangla, English, Math, Science, Global Studies and Religion audited and enriched to 87 chapters and 870 questions, bringing the catalogue to 24 books, 493 lessons and 4,589 questions; textbook pipeline `npm run book:build` + admin Content section; standalone `npm run book:import` CLI; book page-jump input and Contents link; live quiz number line and code questions; live quiz rewards and worlds; live quiz family and classroom; live quiz presentations and AI; live quiz analytics and administration; live quiz production readiness)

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
│   └── Homepage fit, footer and update notices ............ [x]  docs/plans/homepage.md
├── Textbooks: 24 books, every lesson ..................... [~]  docs/plans/textbooks.md
│   ├── Textbook pipeline: PDF to book, admin Content ..... [~]  docs/plans/content-pipeline.md
│   ├── Book pages, reader, lesson player ................. [x]
│   ├── Quizzes for every lesson (4,589 questions) ........ [x]
│   ├── Interactive steps: Bangla, English, Science, BGS, Religion .. [x]
│   ├── Interactive steps: Math (74 of 74 lessons) ........ [x]
│   ├── Explore-further items per lesson (4 of 493) ....... [~]
│   ├── Teacher notes per lesson (493 of 493) ............. [x]  docs/plans/teacher-notes.md
│   └── Owner check of text against the printed books ..... [ ]
├── Learning engine: spaced repetition, review, grades .... [x]  docs/plans/textbooks.md#learning-engine
├── Pre-School (class 0) .................................. [x]  docs/plans/preschool.md
│   └── Sorting game, first words for ages 1 to 3 ......... [x]
├── Accounts, sync, teaching area, reports ................ [x]  docs/plans/accounts-and-teaching.md
│   ├── Teacher's own word cards for a lesson ............. [x]
│   └── Privacy page, progress backup and restore ......... [x]
├── Drawing on book pages and My drawings ................. [x]  docs/plans/drawing-and-rewards.md
│   └── Trace-the-dots, print a drawing, weekly goal ...... [x]
├── Rewards: Achievements page (180 stickers, medals) ..... [x]  docs/plans/drawing-and-rewards.md#rewards
├── Voice (ElevenLabs clips and device voice) ............. [~]  docs/plans/voice.md
├── Explore further (enrichment track) .................... [~]  docs/plans/explore.md
├── Analytics, activity history, leaderboards ............ [x]  docs/plans/analytics-and-leaderboards.md
│   ├── Phase A: student registry, profile, backfill ..... [x]
│   ├── Phase B: activity sessions (visits, answers) ...... [x]
│   ├── Phase C: daily summaries, totals, 90-day cleanup ... [x]
│   ├── Phase D: admin dashboard at #/admin (10 tabs) ..... [x]
│   ├── Phase E: leaderboards, hide requests, admin hide .. [x]
│   └── Phase F: ratings, weekly challenge medals ......... [x]
└── Live quiz (Kahoot-style, /play) ....................... [~]  docs/academy-play/IMPLEMENTATION_PLAN.md
    ├── Phase 1: live game, reports, exports .............. [x]  docs/academy-play/IMPLEMENTATION_PROGRESS.md
    ├── Phase 2b: six more question types ................. [x]
    ├── Phase 3: homework and solo practice ............... [~]
    ├── Phase 4: team, series, race, goal, journey ........ [x]
    ├── Phase 5: learning labs (maths, logic, code) ....... [~]
    ├── Phase 6: rewards and worlds ....................... [x]
    ├── Phase 7: family and classroom ..................... [x]
    ├── Phase 8: presentations and AI ..................... [x]
    ├── Phase 9: analytics and administration ............. [x]
    └── Phase 10: production readiness .................... [x]
```

Plan files:

| Module | Plan and progress |
|---|---|
| Homepage fit, developer footer and update notices | [docs/plans/homepage.md](docs/plans/homepage.md) |
| Textbooks, lessons, learning engine | [docs/plans/textbooks.md](docs/plans/textbooks.md) |
| Textbook pipeline (PDF to book, admin Content section) | [docs/plans/content-pipeline.md](docs/plans/content-pipeline.md) |
| Teacher notes per lesson | [docs/plans/teacher-notes.md](docs/plans/teacher-notes.md) |
| Pre-School | [docs/plans/preschool.md](docs/plans/preschool.md) |
| Accounts, sync, teaching, reports | [docs/plans/accounts-and-teaching.md](docs/plans/accounts-and-teaching.md) |
| Drawing, My drawings, stickers, medals | [docs/plans/drawing-and-rewards.md](docs/plans/drawing-and-rewards.md) |
| Voice | [docs/plans/voice.md](docs/plans/voice.md) |
| Explore further | [docs/plans/explore.md](docs/plans/explore.md) |
| Analytics, admin dashboard, leaderboards (phases A to F done) | [docs/plans/analytics-and-leaderboards.md](docs/plans/analytics-and-leaderboards.md) |
| Live quiz | [plan](docs/academy-play/IMPLEMENTATION_PLAN.md), [progress](docs/academy-play/IMPLEMENTATION_PROGRESS.md), [architecture](docs/academy-play/ARCHITECTURE.md), [feature matrix](docs/academy-play/FEATURE_PARITY_MATRIX.md), [limitations](docs/academy-play/KNOWN_LIMITATIONS.md), [deployment](docs/academy-play/DEPLOYMENT.md), [security](docs/academy-play/SECURITY_AND_PRIVACY.md) |
| Timeline of what was built | [docs/HISTORY.md](docs/HISTORY.md) |
| Printable progress report (PDF, made from these files) | `npm run report` writes [docs/reports/progress-report.pdf](docs/reports/progress-report.pdf) |

## 4. Work in progress

Started 2026-12-15, worked on in parallel. Each stream ticks items in its own plan file as it goes, so if work
stops midway, the plan file shows exactly what is finished. When a stream is done, its line moves to "Done" below.

| Stream | Scope | Progress kept in |
|---|---|---|
| (other) | Explore: five playable ladders, 120 levels each (Pre-school through Class 5); plain chess board, aligned puzzle panels, interchangeable same-size tangram triangles, tangram side controls and parental level unlock | [explore.md](docs/plans/explore.md) |

Done in this round (2026-12-16):

| Stream | Result | Plan |
|---|---|---|
| A | Live quiz: fill in the blanks, number answer, pair matching, sorting into groups, pin on a picture, listen and answer; homework games with a closing time; solo practice; long answers marked by the teacher; team mode; series with bonus marks and best N of M; race view; class goal; class journey (Phase 4 complete); template quiz; maths formulas; maths answer type checked for equivalence; truth tables; number line; code questions; badges, player pictures, missions and a collection page; journey worlds; live results in a learner's gradebook; team libraries | [IMPLEMENTATION_PROGRESS.md](docs/academy-play/IMPLEMENTATION_PROGRESS.md) |
| B | Math interactive steps for all 40 Class 1 and 2 Math lessons (16 step kinds), Math teacher notes | [textbooks.md](docs/plans/textbooks.md#math-interactive-steps) |
| C | Teacher notes for all 173 Bangla and English lessons | [teacher-notes.md](docs/plans/teacher-notes.md) |
| D | Teacher word cards shown to linked students, privacy page, progress backup and restore | [accounts-and-teaching.md](docs/plans/accounts-and-teaching.md) |
| E | Trace-the-dots on book pages, print a drawing, weekly goal with a medal | [drawing-and-rewards.md](docs/plans/drawing-and-rewards.md) |
| F | Pre-School sorting game and first words (family, body, home) for ages 1 to 3 | [preschool.md](docs/plans/preschool.md) |

## 5. Next up (in order)

The owner may reorder this list. Take the top item that is not blocked.

1. **Textbook pipeline, first run on GitHub** (2026-12-19): the first upload from the admin panel ran on GitHub
   but stopped (Class 1 Maths had too few questions, and the failure was hidden); both are fixed. Next: upload
   one PDF again, check that it reaches a draft, then Discard (or Publish).
   All six Class 5 books are built and revised (87 chapters, 870 questions); after every `--ai` run, commit
   `content-cache/ai/` with the book so rebuilds cost nothing. [content-pipeline.md](docs/plans/content-pipeline.md)
2. **Class 4 all six subjects complete**: Class 4 Bangla (`c4-bangla`), English (`c4-english`), Math (`c4-math`), Science (`c4-science`), Global Studies (`c4-bgs`) and Religion (`c4-religion`) are all live (82 lessons, 666 questions, parent notes, 776 original page images and shelf cover thumbnails), matching all six Class 3 subjects (111 lessons, 972 questions) and all six Class 5 subjects (87 chapters, 870 questions). [textbooks.md](docs/plans/textbooks.md#class-4-rollout-2026-12-17)

   **Owner check of lessons** against the printed books, book by book: lesson text, words and quiz answers, and
   now also the Math steps on each page. [textbooks.md: review](docs/plans/textbooks.md#owner-review)
3. **Deploy the Firestore rules again** with this release: long answers of up to 500 letters, player pictures and team libraries are
   refused by the live rules until then (joining falls back to no picture).
   `npx -y firebase-tools@13.35.1 deploy --only firestore:rules --project kids-learning-academy-efd6e`.
   (Analytics owner setup was done on 2026-12-17; check that leaderboards appear after the nightly run.)
4. **Explore further content**: 1 to 3 harder, optional challenges per lesson, bead-frame mental maths,
   step-by-step drawing, magic squares. Owned by the Explore work. [explore.md](docs/plans/explore.md)
5. **Pre-School quiz voice clips** (231 clips, about 7,100 characters): blocked on the ElevenLabs monthly
   quota. Run `npm run voices -- --book=preschool --quiz` when it resets. [voice.md](docs/plans/voice.md)
6. **Live quiz next**: all ten phases are built. What is left, grouped by what it waits on:
   **Owner, now:** deploy the rules (item 3), or badges, pictures, team libraries, the public library and long
   answers are refused in production; test on real phones with TalkBack and VoiceOver.
   **Owner decision on the Blaze plan** (paid, with a free allowance): scoring on a server, a built-in AI helper,
   e-mail on review, copy counts in the public library. One decision unlocks all four.
   **Free, can be built next:** App Check against fake players and a clean-up of old games; load the site's own
   pages on demand (main bundle about 1.7 MB); the admin Content and Leaderboards chips' contrast; live-quiz
   questions in the spaced-repetition review; badges from homework and solo practice; solo practice from a
   team library; a class roster per game; voting on brainstormed ideas; more scales; a phone as a presenter
   remote; a code block on other question types; a fuller maths keyboard; ratings in the public library; a
   school or department view across teachers.
   **Larger, later:** the reading, language, science, chess and social learning labs; running `/play` as a
   standalone site (the only link to the site's learners is `src/play/learner.ts`).
   Done (2026-12-19): Phase 10 (a load test with up to 300 simulated players, `npm run test:load`; the host
   listens only to the open question, so reveals stay quick; host pages load on demand; an accessibility audit
   of 30 screens with 0 problems, `npm run test:a11y`, with deeper colours and a spoken announcement on the
   phone; phone sizes at 320 px and sideways; 7 more rules tests); no rules change.
   Done (2026-12-19): Phase 9 (insights across a teacher's games at `#/play/insights` with learners flagged for
   attention, the hardest questions and weak lessons; a trend in the gradebook; a public library with review at
   `#/play/public` and a Quiz review tab on the admin panel; games per day and top hosts from the daily job; a
   fix for pages that re-read Firestore on every render); needs the rules deploy in item 3.
   Done (2026-12-19): Phase 8 (slides with worked-example steps, a presenter view with speaker notes and
   keyboard control, rating, agree-or-disagree and brainstorm questions, a name, colour and logo per game, and
   "Draft with AI" by copy and paste, no key); no rules change.
   Done (2026-12-18): Phase 7 (a grown-up allows saving a learner's live games, chosen when joining; results in
   the gradebook for parents and class teachers; the learner's collection follows the account; team libraries
   with a join code at `#/play/shared`); needs the rules deploy in item 3.
   Done (2026-12-18): Phase 6 (badges in live games, player pictures with frames, missions and a collection
   page at `#/play/me`, four journey worlds); needs the rules deploy in item 3.
   Done (2026-12-18): number line and code questions (highlighted programs; "what does it print" or "write the
   missing line"). Done (2026-12-17): Phase 4 (team mode, series, race view, class goal, class journey), the template quiz with
   every question type, maths formulas (LaTeX) in questions, typed maths answers (Boolean or algebra)
   checked for equivalence, and truth tables. The owner may later run the live quiz as a standalone site for university teaching: keep it
   generic and self-contained (the only link to the site's learners is `src/play/learner.ts`).
   [IMPLEMENTATION_PLAN.md](docs/academy-play/IMPLEMENTATION_PLAN.md)
7. **Small extras**: stickers placed on a drawing, avatar items unlocked by medals, tap a word on the book page
   to hear it, English dialogue step with two voices.
8. **Optional homepage ticker**: review whether moving feature announcements would help families. The compact
   homepage, developer footer, release date and single What's new link are complete. [homepage.md](docs/plans/homepage.md).

## 6. Platform and app shell (done)

- [x] Routes: `/` (learner home), `/profiles`, `/book/:bookId`, `/book/:bookId/:no` (lesson player), `/review`,
  `/quizzes`, `/grades`, `/explore`, `/teach`, `/preschool/...`, `/achievements` (old `/stickers` still works), `/profile`, `/drawings`, `/parents`, `/play/...`
  (live quiz, lazy-loaded). Old v1 routes redirect.
- [x] Child profiles on the device (nickname and avatar only), several children per device. Tapping the picture
  opens My profile; 24 colour emoji pictures or a device-only photo (2026-12-17, [accounts-and-teaching.md](docs/plans/accounts-and-teaching.md)).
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
- [x] Responsive layouts checked on phone (390 px), tablet and desktop (1280 px) in both languages.
- [x] UI consistency round (2026-12-17): learners can be in any class up to Class 5 (all six Class 3 and all six Class 4 books are now available; Class 5 books come
  later); even grids for class, picture and colour choices; Gradebook learner dropdown and two-line subject
  bars; Creative zone header as three fact tiles; Live quiz PIN box no longer opens the keyboard; tidy report
  rows; no sideways scrolling on All quizzes; short English leaderboard period names. Phone and desktop checked
  in both languages with the same component sizes.
- [x] Second UI round (2026-12-17): All quizzes folds by class, then subject (all closed at first); home shelf
  for every class up to 5 with "Coming soon" covers ([homepage.md](docs/plans/homepage.md)); even Coming soon
  tiles in the Creative zone; My profile page and the new picture library.

## 7. Standing decisions and constraints

- Free to use; stays on the free Firebase Spark plan (no Cloud Functions, no Cloud Storage: drawings are stored
  as Firestore documents). Anything needing a paid plan is written down as a limitation, with a free alternative.
- Children never sign in and never give personal data: a nickname and an avatar only. Grown-ups sign in.
  Changed by the owner on 2026-12-16 (phase A of [analytics-and-leaderboards.md](docs/plans/analytics-and-leaderboards.md)):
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

A new module gets its own file in `docs/plans/` when its plan is longer than about 30 lines; shorter plans live
in this file. Link every new plan file from the tree and the table above.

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
