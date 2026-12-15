# খেলাঘর (Khelaghor Kids)

A free learning website for children: an **interactive version of the Bangladesh NCTB textbooks**
for Class 1 and Class 2 (Bangla, English, Math), with voice, games, quizzes that remember what a child
finds hard, progress for each child, and a Pre-School corner. Bangla first, international friendly. Works on
phones, can be installed as an app, and works offline.

## What's inside (version 2)

| Area | What it does |
|---|---|
| Learners | Several children on one device ("Who is learning today?"), each with their own stars, points, streak and progress. Only a nickname is kept. |
| Books | All 6 textbooks, every lesson in book order, with the real book pages (zoom, swipe). Lessons open one after another (grown-ups can open all). |
| Lessons | Book pages you can draw and colour on (tap to fill a shape, brush, eraser, undo; saved on the device), then interactive steps (letter cards with the book's own pictures, word cards by category, read-along lines, tracing), a quiz, "explore further" challenges, and stars. |
| Quizzes | Wrong answers come back a few questions later, and again on later days (spaced repetition, Leitner boxes 1, 3, 7, 16, 35 days). Points, 1 to 3 stars, grade A to D. |
| Today's review | The questions due today, weakest first. |
| All quizzes | Every lesson quiz in one list; each lesson on the book map also has its own quiz button. |
| Gradebook | Every book, unit and lesson: tries, best and latest grade, stars and points, with the full history of each quiz (date, score, grade, points). The quiz itself shows "last time" before starting and all past tries at the end. |
| Explore | Thinking games and harder challenges linked to lessons, for curious children. |
| Pre-School | The free games from version 1 (alphabet cards, tracing, counting, shapes, patterns, sums, puzzles, rhymes), each linked to the lessons it practises. |
| Accounts (optional) | Grown-ups can sign in (Google or email) to keep children's progress in their account and on all their devices. Children never get a login. Without signing in everything works on the device. |
| Teaching | Any signed-in grown-up can open a class and share its code; a parent types the code under their child's name and the teacher then sees that child's progress. "Teach now" times a session and logs the lessons taught; "What I taught" shows minutes, sessions and how much of each book was covered. |
| Grown-ups | Behind a sum: learners, a progress report per child (books, recent quizzes, hard questions), open all lessons, break reminder, sound check. |

Interactive so far: Class 1 Bangla lessons 1 to 19 in full (drawing pages, dialogues, the rhyme
আতা গাছে তোতা পাখি, the story বাঘ ও রাখাল, all vowels with the book's own pictures, ইতল বিতল,
কারচিহ্ন, and ক খ গ ঘ ঙ with the ক word family: কই, কলা, কদম, কাক, কোকিল, কাবাব), plus tracing
and hear-the-letter quizzes for the later letter lessons. All other lessons show their book pages
(and every page can be drawn on); their interactive layers are added book by book.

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

- `books.ts`: the 6 books and their tables of contents (lesson titles and printed start pages).
- `lessons/c1-bangla.ts`: the interactive layer of each lesson, by lesson number: `steps` (letters,
  words, read, trace), `quiz`, `explore`, `teacherNotes`. Copy lesson 19 as an example.
- `quizBuilders.ts`: helpers that make questions from words and letters. A question's `id` must never
  change once published: children's review history is stored by it.
- [`src/content/wordbank/bn.ts`](src/content/wordbank/bn.ts): Bangla words with a category (fish, fruit,
  flower, bird, food...) and a picture: an emoji, or a crop of a book page (`b1(page, x, y, w, h)` in
  percent of the page).

`npm test` checks that every lesson page exists, quiz ids are unique and answers are valid.

**Book pages:** the PDFs go in `books/class1/` and `books/class2/` (not uploaded to git). Run
`npm run pages` (needs `brew install ghostscript imagemagick`) to make the WebP pages in
`public/books/<bookId>/`, numbered by PDF page. Each book's `pdfPageOffset` converts printed page
numbers.

**Free games** are plain data in [`src/content/`](src/content/):

- `bangla-alphabet.ts`, `english-alphabet.ts`: letters, words, pictures (emoji)
- `numbers.ts`: number words
- `rhymes.ts`: rhymes (only use traditional/public-domain text or text you have permission for)
- `activities.ts`: the Pre-School list, with icons, titles, age bands and the lessons each one practises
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
  lib/speech.ts            speak(): recorded clip, else Web Speech API
  components/              Page, TopBar, QuizSession, BookPageView, PicView, lesson/Steps, TraceCanvas, ...
  modules/                 the Pre-School games
  pages/                   StudentHome, Profiles, BookMap, LessonPlayer, Review, Quizzes, Explore, PreSchool, Parents, ...
```

Stack: Vite · React · TypeScript · Tailwind CSS v4 · Framer Motion · canvas-confetti · vite-plugin-pwa · Vitest.

**Adding a Pre-School activity:** write a component (most games are a `makeRound()` function passed to
`<Quiz>`), add an entry in `content/activities.ts`, add a `<Route>` in `App.tsx`.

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

After changing `firestore.rules`, publish them: `npx firebase-tools deploy --only firestore:rules`
(once: `npx firebase-tools login`), or paste the file into Firestore, Rules, in the Firebase console.

## Roadmap

- **Phase 2, Class 1 Bangla in full:** lessons 20 to 54, word families for every letter, voice clips
  for each new batch.
- **Phase 3 and on:** Class 1 Math and English, then the Class 2 books; Explore tracks (chess, tangram,
  mental math, mini sudoku, symmetry drawing).
