# Khelaghor Kids: master plan

The single place to see what this project is, what is done and what comes next.
**Read this file first before any work**, then the module plan you will work on.
**Update it in the same change** whenever you finish, start or re-plan something (see section 8, "How to work on this project").

Last updated: 2026-12-16

---

## 1. What the project is

An interactive, free, Bangla-first version of the six official NCTB textbooks (Class 1 and Class 2: Bangla,
English, Math), plus a Pre-School class (ages 1 to 6), with a Duolingo-style learning loop, a teacher and parent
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
├── Platform and app shell ................................ [x]  (this file, section 5)
├── Textbooks: 6 books, every lesson ...................... [~]  docs/plans/textbooks.md
│   ├── Book pages, reader, lesson player ................. [x]
│   ├── Quizzes for every lesson (2,081 questions) ........ [x]
│   ├── Interactive steps: Bangla, English (all lessons) .. [x]
│   ├── Interactive steps: Math (4 of 40 lessons) ......... [~]
│   ├── Explore-further items per lesson (4 of 213) ....... [~]
│   ├── Teacher notes per lesson (10 of 213) .............. [~]
│   └── Owner check of text against the printed books ..... [ ]
├── Learning engine: spaced repetition, review, grades .... [x]  docs/plans/textbooks.md#learning-engine
├── Pre-School (class 0) .................................. [x]  docs/plans/preschool.md
├── Accounts, sync, teaching area, reports ................ [x]  docs/plans/accounts-and-teaching.md
│   └── Teacher's own word cards for a lesson ............. [ ]
├── Drawing on book pages and My drawings ................. [x]  docs/plans/drawing-and-rewards.md
├── Rewards: 180 stickers, achievement medals ............. [x]  docs/plans/drawing-and-rewards.md#rewards
├── Voice (ElevenLabs clips and device voice) ............. [~]  docs/plans/voice.md
├── Explore further (enrichment track) .................... [~]  docs/plans/explore.md
└── Live quiz (Kahoot-style, /play) ....................... [~]  docs/academy-play/IMPLEMENTATION_PLAN.md
    ├── Phase 1: live game, reports, exports .............. [x]  docs/academy-play/IMPLEMENTATION_PROGRESS.md
    └── Phases 2b to 10 ................................... [ ]
```

Plan files:

| Module | Plan and progress |
|---|---|
| Textbooks, lessons, learning engine | [docs/plans/textbooks.md](docs/plans/textbooks.md) |
| Pre-School | [docs/plans/preschool.md](docs/plans/preschool.md) |
| Accounts, sync, teaching, reports | [docs/plans/accounts-and-teaching.md](docs/plans/accounts-and-teaching.md) |
| Drawing, My drawings, stickers, medals | [docs/plans/drawing-and-rewards.md](docs/plans/drawing-and-rewards.md) |
| Voice | [docs/plans/voice.md](docs/plans/voice.md) |
| Explore further | [docs/plans/explore.md](docs/plans/explore.md) |
| Live quiz | [plan](docs/academy-play/IMPLEMENTATION_PLAN.md), [progress](docs/academy-play/IMPLEMENTATION_PROGRESS.md), [architecture](docs/academy-play/ARCHITECTURE.md), [feature matrix](docs/academy-play/FEATURE_PARITY_MATRIX.md), [limitations](docs/academy-play/KNOWN_LIMITATIONS.md), [deployment](docs/academy-play/DEPLOYMENT.md), [security](docs/academy-play/SECURITY_AND_PRIVACY.md) |
| Timeline of what was built | [docs/HISTORY.md](docs/HISTORY.md) |
| Printable progress report (PDF, made from these files) | `npm run report` writes [docs/reports/progress-report.pdf](docs/reports/progress-report.pdf) |

## 4. Work in progress

Started 2026-12-15, worked on in parallel. Each stream ticks items in its own plan file as it goes, so if work
stops midway, the plan file shows exactly what is finished. When a stream is done, its line moves to "Done".

| Stream | Scope | Progress kept in |
|---|---|---|
| A | Live quiz Phase 2b (more question types), then Phase 3 (homework and solo practice) | [IMPLEMENTATION_PROGRESS.md](docs/academy-play/IMPLEMENTATION_PROGRESS.md) |
| B | Math interactive steps for Class 1 and 2 Math, and Math teacher notes | [textbooks.md](docs/plans/textbooks.md#math-interactive-steps) |
| C | Teacher notes for every Bangla and English lesson | [teacher-notes.md](docs/plans/teacher-notes.md) |
| D | Teacher word cards, privacy page, progress export | [accounts-and-teaching.md](docs/plans/accounts-and-teaching.md) |
| E | Trace-the-dots on book pages, print a drawing, weekly goal | [drawing-and-rewards.md](docs/plans/drawing-and-rewards.md) |
| F | Pre-School sorting game and first words for ages 1 to 3 | [preschool.md](docs/plans/preschool.md) |
| (other) | Explore: five playable ladders, 60 levels each; coloured chess pieces, tangram side controls and parental level unlock; upper-class bands reserved | [explore.md](docs/plans/explore.md) |

## 5. Next up (in order)

The owner may reorder this list. Take the top item that is not blocked.

1. **Math interactive steps** for Class 1 and Class 2 Math: counting, comparing, number line, adding with
   objects, shapes, money and time (36 lessons have only the book pages and the quiz).
   [textbooks.md: Math steps](docs/plans/textbooks.md#math-interactive-steps)
2. **Explore further content**: 1 to 3 harder, optional challenges per lesson, and the first Explore games
   (4x4 sudoku, tangram, mental maths with beads, chess basics). [explore.md](docs/plans/explore.md)
3. **Owner check of lesson text** against the printed books, book by book (blocked on the owner's time; a
   checklist per book is prepared first). [textbooks.md: review](docs/plans/textbooks.md#owner-review)
4. **Pre-School quiz voice clips** (231 clips, about 7,100 characters): blocked on the ElevenLabs monthly
   quota. Run `npm run voices -- --book=preschool --quiz` when it resets. [voice.md](docs/plans/voice.md)
5. **Teacher's own word cards** added to a lesson and shown to their students.
   [accounts-and-teaching.md](docs/plans/accounts-and-teaching.md#teacher-word-cards)
6. **More teacher notes** for lessons (10 of 213 have them).
7. **Live quiz Phase 2b**: more question types. [IMPLEMENTATION_PLAN.md](docs/academy-play/IMPLEMENTATION_PLAN.md)
8. **Trace-the-dots mode** on book drawing pages, with a "well done" check when the dots are covered.
   [drawing-and-rewards.md](docs/plans/drawing-and-rewards.md#not-started)

## 6. Platform and app shell (done)

- [x] Routes: `/` (learner home), `/profiles`, `/book/:bookId`, `/book/:bookId/:no` (lesson player), `/review`,
  `/quizzes`, `/grades`, `/explore`, `/teach`, `/preschool/...`, `/stickers`, `/drawings`, `/parents`, `/play/...`
  (live quiz, lazy-loaded). Old v1 routes redirect.
- [x] Child profiles on the device (nickname and avatar only), several children per device.
- [x] Progress store v2 in localStorage (`khelaghor.progress.v2`) with migration from v1. Shape: see
  `src/lib/progress/ProgressStore.ts`.
- [x] Bangla and English interface; Bangla digits in Bangla mode; switching language updates every screen at once,
  including questions in progress.
- [x] Grown-up gate (a sum) in front of grown-up areas.
- [x] PWA: precached app, book pages cached on first view (`book-pages` runtime cache).
- [x] Break reminder, sound check, fonts (BenSen Handwriting for Bangla).
- [x] Responsive layouts checked on phone (390 px), tablet and desktop (1280 px) in both languages.

## 7. Standing decisions and constraints

- Free to use; stays on the free Firebase Spark plan (no Cloud Functions, no Cloud Storage: drawings are stored
  as Firestore documents). Anything needing a paid plan is written down as a limitation, with a free alternative.
- Children never sign in and never give personal data: a nickname and an avatar only. Grown-ups sign in.
- No Firebase Analytics.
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
