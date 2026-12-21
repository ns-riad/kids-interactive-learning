# খেলাঘর (Khelaghor Kids)

A free learning website for children: an **interactive version of the Bangladesh NCTB textbooks**
for Class 1 and Class 2 (Bangla, English, Math) and Class 3, Class 4 and Class 5 (Bangla, English, Math, Science, Global Studies, Religion), with voice, games, quizzes that remember what a child
finds hard, progress for each child, and a Pre-School corner. Bangla first, international friendly. Works on
phones, can be installed as an app, and works offline.

**Plan and progress:** [MASTERPLAN.md](MASTERPLAN.md) (status of every module, what comes next, links to the
module plans, how to work on the project). Timeline: [docs/HISTORY.md](docs/HISTORY.md).

## What's inside (version 2)

| Area | What it does |
|---|---|
| Learners | Several children on one device ("Who is learning today?"), each with their own stars, points, streak and progress. Only a nickname is kept. |
| Books | All 24 textbooks (Classes 1 to 5), every lesson in book order, with the real book pages (zoom, swipe). Lessons open one after another (grown-ups can open all). |
| Lessons | Book pages you can draw and colour on (tap to fill a shape, brush, eraser that rubs out or removes a whole shape, undo and redo, tools that stay in view while scrolling; saved on the device), then interactive steps (letter cards with the book's own pictures, word cards by category, read-along lines, tracing), a quiz, "explore further" challenges, and stars. |
| Quizzes | Wrong answers come back a few questions later, and again on later days (spaced repetition, Leitner boxes 1, 3, 7, 16, 35 days). Points, 1 to 3 stars, grade A to D. |
| Today's review | The questions due today, weakest first. |
| All quizzes | Every lesson quiz in one list; each lesson on the book map also has its own quiz button. |
| Gradebook | Every book, unit and lesson: tries, best and latest grade, stars and points, with the full history of each quiz (date, score, grade, points). The quiz itself shows "last time" before starting and all past tries at the end. |
| Explore | Thinking games and harder challenges linked to lessons, for curious children. |
| Science Lab | The Class 3 to 5 Science books' experiments (`#/science`), every experiment in the books (17, 16 and 15 per class, by chapter): guess first, watch the experiment step by step (Listen reads a step on demand), read why it happened, then answer a few questions; answers count in the rating. Most have a Try at home version with a simple "what happened?" choice, kept in a lab notebook. Each shows what you need, the book's safety notes and a link to its book page. Method on the site at `#/science/how`. Nine extra fun experiments (three per class) grow from the book ones. Simulations per class: our own (Float or sink, Light the bulb, Shadow maker, Magnet lab, Heat and cool water, Seed time-lapse, Which soil holds water, Roll the ball, Lift the stone), each with a Build it bench where you drag the right things into place first, and PhET Interactive Simulations from the University of Colorado Boulder (CC BY-NC 4.0, credited under each one, in Bangla where translated). Reached from a home tile; closed for children until the owner opens it in the admin portal (`#/admin/features`). |
| Pre-School | A class of its own, before Class 1: alphabet cards, tracing, counting, shapes, patterns, sums, puzzles and rhymes, each linked to the lessons it practises, plus 6 graded quizzes (about 450 practice questions, 10 per run). Age groups: 1 to 3, and 4 to 6. |
| Accounts (optional) | Grown-ups can sign in (Google or email) to keep children's progress in their account and on all their devices. Children never get a login. Without signing in everything works on the device. |
| Teaching | Any signed-in grown-up can open a class and share its code; a parent types the code under their child's name and the teacher then sees that child's progress. "Teach now" picks the children and lessons, opens the first lesson (all lessons open while teaching, with a small bar to move between them and finish), then logs the session; "What I taught" shows minutes, sessions and how much of each book was covered. |
| Leaderboards | A live board that changes the moment anyone plays, ranked by the **Khelaghor Learning Rating**: skill measured with the Glicko-2 rating system (each question's difficulty by the Elo and Rasch model), progress with the OECD composite indicator method, textbook and Creative zone branches weighted by class. Filter by class and place, sort by rating, stars, XP, streak, medals or quizzes. Result screens show the rating change, a toast tells a learner when they move up, a weekly rating challenge rewards the biggest gain in each class, and a nightly fair-play check lists entries that do not match the activity seen. Plus week, month and all-time points boards. Method: `docs/plans/learning-rating.md`, and on the site at `#/leaderboards/how`. |
| Grown-ups | Behind a sum: learners, a progress report per child (books, recent quizzes, hard questions), open all lessons, break reminder, sound check. |

Every lesson of all twenty-four books has a quiz (4,589 questions across 493 lessons), written from the book's own words,
dialogues, rhymes, poems and stories:

- **Bangla:** Class 1 (54 lessons), Class 2 (29 lessons), Class 3 (29 lessons), Class 4 (23 lessons) and Class 5 (23 lessons: stories, poems, history, letters, grammar and civic awareness).
- **English:** Class 1 (39 lessons), Class 2 (51 lessons), Class 3 (41 lessons in 8 units), Class 4 (18 units) and Class 5 (20 units: library, school garden, Kishoreganj, Sundarbans, poetry, health, technology and stories).
- **Math:** Class 1 (18 chapters), Class 2 (22 topics), Class 3 (13 chapters), Class 4 (11 chapters) and Class 5 (10 chapters: multiplication/division, math sentences, factors/multiples, common and decimal fractions, percentage, average, measurement, geometry and data), with numbers in Bangla digits.
- **Science:** Class 3 (11 chapters and glossary), Class 4 (11 chapters and glossary) and Class 5 (13 chapters and glossary: habitats, food chains, nutrition, puberty, matter and molecules, energy transfer, forces and simple machines, landforms, environmental conservation, Earth motions, climate change, technology and Scratch ICT).
- **Global Studies:** Class 3 (12 chapters and glossary), Class 4 (14 chapters and glossary) and Class 5 (16 chapters and glossary: climate change, inclusion, ethnic communities, national leaders, Liberation War, historic sites, South Asia, SAARC/OIC/UN, rights and bullying, democracy, transport maps, forests/tourism, resources, human capital, budgeting/banking and emergencies).
- **Religion:** Class 3 (5 chapters), Class 4 (5 chapters) and Class 5 (5 chapters: Tawhid and worship, lives of Prophets and Companions, moral qualities, Madinah Charter and religious harmony, and care for nature).

Class 1 Bangla lessons 1 to 19 also have the book's own pictures cut from the pages.

## Run it locally

Requires Node.js 20.19+ (22 or 24 recommended).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build
npm run lint
npm test           # unit tests: spaced repetition, progress upgrade, and content checks
```

Test spaced repetition without waiting: add `?now=+1d` (or `+3d`, `+12h`) before the `#` in the address,
e.g. `http://localhost:5173/?now=+1d#/review`.

## Editing content (no React knowledge needed)

**Textbooks** live in [`src/content/curriculum/`](src/content/curriculum/):

- `books.ts` + `src/content/generated/<id>/`: the 24 books (Classes 1 to 4 hand-written in `books.ts`, Class 5 generated in `src/content/generated/<id>/`) and their tables of contents.
- `lessons/<book>.ts` (`c1-bangla.ts` and `c1-bangla-2.ts`, `c1-english.ts`, `c1-math.ts`,
  `c2-bangla.ts`, `c2-english.ts`, `c2-math.ts`, `c3-bangla.ts`, `c3-english.ts`, `c3-math.ts`, `c3-science.ts`, `c3-bgs.ts`, `c3-religion.ts`, `c4-bangla.ts`, `c4-english.ts`, `c4-math.ts`, `c4-science.ts`, `c4-bgs.ts`, `c4-religion.ts`): the interactive layer of each lesson, by lesson
  number: `steps` (letters, words, read, trace, draw), `quiz`, `explore`, `teacherNotes`.
- Question helpers: `build.ts` (`Q`, the general builder), `banglaGen.ts`, `englishGen.ts`,
  `mathGen.ts` and `quizBuilders.ts` (word bank). A question's `id` must never change once
  published: children's review history is stored by it.
- [`src/content/wordbank/bn.ts`](src/content/wordbank/bn.ts): Bangla words with a category (fish, fruit,
  flower, bird, food...) and a picture: an emoji, or a crop of a book page (`b1(page, x, y, w, h)` in
  percent of the page).

`npm test` checks that every lesson page exists, every book with interactive lessons has a quiz of at least 5 questions per lesson,
quiz ids are unique and answers are valid.

**Adding a book automatically (Class 5 and new editions):** one command turns a textbook PDF into a complete
book: page images, cover, chapters, interactive steps, quizzes and parent notes. No TypeScript editing.

- On a computer:
  1. Install the tools once: `brew install ghostscript imagemagick tesseract webp`.
  2. Put the PDF in `books/class<N>/` and run `npm run book:build -- "books/class5/<file>.pdf"`.
  3. Use `--dry-run` to try without changing the site, or `--ai` to improve each chapter with Claude (needs
     `ant auth login` or `ANTHROPIC_API_KEY`; the results are cached in `content-cache/ai/`).
  4. Read `npm run book:build -- --help` for every option.
- From anywhere:
  1. Open `#/admin/content`.
  2. Paste a fine-grained GitHub token once (Contents and Actions, read and write).
  3. Upload the PDF, review the draft, and press Publish.
  4. The work runs on GitHub Actions (`.github/workflows/book-pipeline.yml`), so it needs nothing beyond the
     free plans.
- Generated books live in `src/content/generated/<id>/`. Hand-written books are kept unless you pass
  `--replace` (or tick the box in the admin panel).
- More: [docs/plans/content-pipeline.md](docs/plans/content-pipeline.md).

**Book pages and adding/updating books:** Textbook PDFs go in `books/class1/` .. `books/class5/` (not uploaded to git).

- To render pages from already-registered PDFs: run `npm run pages` (needs `brew install ghostscript imagemagick`), which writes WebP images in `public/books/<bookId>/` numbered by PDF page (`p001.webp`, `p002.webp`, ...). Each book's `pdfPageOffset` maps printed page numbers to PDF pages.
- To add a brand-new PDF textbook or update an existing book for a new academic year without editing TypeScript by hand, use `npm run book:import`:
  1. Extract WebP pages and cover first so you can open `public/books/<id>/p001.webp..p010.webp` to read the printed TOC, `offset`, and `lastPage`:
     `npm run book:import -- --id c5-bangla --pdf "books/class5/<file>.pdf" --extract-only`
     `npm run book:import -- --id c5-bangla --pdf "books/class5/<file>.pdf" --scaffold-toc toc-c5-bangla.txt`
  2. Fill in `toc-c5-bangla.txt` (`<startPage> | <Bangla title> | <English title>`), then register the book:
     `npm run book:import -- --id c5-bangla --pdf "books/class5/<file>.pdf" --offset <n> --last-page <n> --toc toc-c5-bangla.txt --skip-render`
  3. Or run `npm run book:import` with no flags for the interactive wizard. Run `npm run book:import -- --help` for all options (`--force` for yearly PDF replacements, `--config`, `--dry-run`).

**Free games** are plain data in [`src/content/`](src/content/):

- `bangla-alphabet.ts`, `english-alphabet.ts`: letters, words, pictures (emoji)
- `numbers.ts`: number words
- `rhymes.ts`: rhymes (only use traditional/public-domain text or text you have permission for)
- `activities.ts`: the Pre-School list, with icons, titles, age bands and the lessons each one practises
- `preschool-quiz.ts`: the Pre-School quizzes, and the extra pictured words they use (other words than the letter cards, so a child shows they know the letter, not one picture)
- `stickers.ts`: sticker rewards

Interface text (buttons, hints) is in [`src/i18n/strings.ts`](src/i18n/strings.ts).

### Fonts

The Bangla font is BenSen Handwriting. AdorshoLipi and Nikosh are also set up: to switch, change
the first name in `--font-bangla` in [`src/fonts.css`](src/fonts.css). To add a new font, put the file in `public/fonts/`, add an
`@font-face` block, and list the font first in `--font-bangla`. Fonts whose licence forbids sharing
the file go in `public/fonts/licensed/`, which git ignores. If a font file is missing, the next
font in the list (Baloo Da 2, bundled) is used, so nothing breaks.

### Voice

Every spoken item can be an MP3 clip in `public/audio/`; when a clip exists it always wins over
the browser's text-to-speech (which is poor or missing for Bangla on many devices). File names:
[`public/audio/README.md`](public/audio/README.md).

**Generate all clips with ElevenLabs.** The script reads the content files, so new lessons need no
list: letter cards, word bank words, read-along lines and quiz prompts are all included. A sentence's
clip is named `t-<hash>.mp3` (see `src/lib/clipId.ts`), and `speak()` looks for it automatically.

1. `cp .env.example .env.local` and fill in your API key and a voice ID for Bangla and English.
2. `npm run voices -- --dry-run` lists the clips still missing and their characters; `npm run voices -- --limit=3` tests a few.
3. `npm run voices` makes the rest. Listen, then commit the new files in `public/audio/`.

The full set of quizzes needs about 44,000 characters more than the clips made so far, more than the
free plan's 10,000 a month. Use `--limit=` to make them a month at a time, or a paid month once;
anything without a clip is read by the browser's own voice meanwhile.

The free ElevenLabs plan is for non-commercial use and requires crediting ElevenLabs (done in the
site footer and CREDITS.md). Your API key stays in `.env.local` and never goes into the website.

## Code map (for developers)

```
src/
  App.tsx                  routes (HashRouter, works on GitHub Pages without server config)
  content/curriculum/      books, lessons, quiz builders (see above)
  content/wordbank/        words by letter and category
  content/                 Pre-School data
  i18n/                    interface strings + useT() hook (t, pick, L, N)
  lib/srs.ts               spaced repetition, stars, grades, streak (pure functions, tested)
  lib/learning.ts          lesson unlocking, book progress
  lib/clock.ts             now(), with the ?now= test offset
  lib/progress/            ProgressStore interface (profiles + per-child progress) + localStorage store
  lib/rating/              Khelaghor Learning Rating: engine.mjs (Glicko-2, composite index, shared with the
                           nightly job), learner state, live leaderboard entry and its Firebase side
  lib/speech.ts            speak(): recorded clip, else Web Speech API
  components/              Page, TopBar, QuizSession, BookPageView, PicView, lesson/Steps, TraceCanvas, ...
  modules/                 the Pre-School games
  pages/                   StudentHome, Profiles, BookMap, LessonPlayer, Review, Quizzes, Explore, PreSchool, Parents, ...
```

Stack: Vite · React · TypeScript · Tailwind CSS v4 · Framer Motion · canvas-confetti · vite-plugin-pwa · Vitest.

**Adding a Pre-School activity:** write a component (most games are a `makeRound()` function passed to
`<Quiz>`), add an entry in `content/activities.ts`, add a `<Route>` in `App.tsx`.

**Changing home tile thumbnails (Achievements, All quizzes, Leaderboards, Science Lab, Gradebook, My drawings, Live quiz, Parental Control):** in `src/pages/StudentHome.tsx`, update the `art` path on the `/achievements`, `/quizzes`, `/leaderboards`, `/science`, `/grades`, `/drawings`, `/play`, or `/parents` entry inside `TILES` (currently `'art/achievements.webp'`, `'art/all-quizzes.webp'`, `'art/leaderboards.webp'`, `'art/science-lab.webp'`, `'art/gradebook.webp'`, `'art/my-drawings.webp'`, `'art/live-quiz.webp'`, and `'art/parental-control.webp'`). Alternate 3D sample icons are saved in `public/art/science-samples/` (`conical-flask.webp`, `screw-gauge.webp`, `microscope.webp`, `zoom-glass.webp`, `voltmeter.webp`, `magnet.webp`, `tuning-fork.webp`, `combo-flask-zoom.webp`, `combo-microscope-flask.webp`, `combo-voltmeter-magnet.webp`, `combo-flask-tuning-fork.webp`, `combo-lab-bench-trio.webp`) and `public/art/drawing-samples/` (`palette-brushes.webp`, `sketchbook-crayons.webp`, `mini-easel-canvas.webp`) and `public/art/gradebook-samples/` (`framed-certificate.webp`, `result-scroll-seal.webp`, `report-card-envelope.webp`, `scholar-cap-report.webp`, `honor-roll-plaque.webp`, with `samples-sheet.webp` showing all five) and `public/art/live-quiz-samples/` (`monitor-wood-desk.webp`, the one in use, `screen-and-phones.webp`, `game-show-buzzer.webp`, `answer-console.webp`, `stopwatch-pads.webp`, `live-microphone.webp`, with `samples-sheet.webp`).

## Deploying (free)

**GitHub Pages:** push to a GitHub repo, then *Settings → Pages → Source: GitHub Actions*. The
workflow in `.github/workflows/deploy.yml` builds and publishes on every push to `main`. The site
appears at `https://<user>.github.io/<repo>/`.

**Cloudflare Pages / Netlify / Vercel** also work (build command `npm run build`, output `dist`,
leave `BASE_PATH` unset). Cloudflare Pages is often faster in Bangladesh.

## Accounts and sync (Firebase)

Firebase project `kids-learning-academy-efd6e` on the free Spark plan. The web config is in
`src/lib/cloud/config.ts` (public by design); the data is protected by `firestore.rules`.

- `src/lib/cloud/firebase.ts`: sign-in, children, classes, teaching log. Loaded only after a
  grown-up signs in, so children without an account never download it.
- `src/lib/cloud/sync.ts`: the device stays the main copy; changed learners are saved to the account
  about 5 seconds later (merged, so two devices never lose each other's progress) and read back
  when the app opens or returns to the front. `merge.ts` decides how two copies combine.
- Data: `children/{id}` (owner, linked teachers, nickname, progress), `classes/{code}`,
  `sessions/{id}`. Only a child's own grown-up and the teachers they linked can read a child.
- Drawings: `children/{id}/drawings/{bookId_page}`, one document per coloured page (the colour
  layer as PNG bytes, shrunk if needed to stay under Firestore's 1 MiB limit). Sent 8 seconds
  after the child stops colouring; the newest copy wins; a deletion is kept as a small marker.

After changing `firestore.rules`, publish them: `npx firebase-tools deploy --only firestore:rules`
(once: `npx firebase-tools login`), or paste the file into Firestore, Rules, in the Firebase console.

## Roadmap

Current plans are in `docs/plans/` (finished ones in `docs/archive/`); the order is in MASTERPLAN.md.

- Story books: a reading corner whose reading counts toward the rating (`docs/plans/storybooks.md`).

- Book picture crops for the later lessons (they use emoji pictures for now), word families for
  every letter, voice clips for the new quizzes.
- Explore tracks (chess, tangram, mental math, mini sudoku, symmetry drawing).
