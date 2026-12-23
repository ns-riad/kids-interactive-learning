# Story books (গল্পসল্প): a reading corner that counts toward the rating

Part of the [master plan](../../MASTERPLAN.md). Status: **phase 0 done, preview live** (2026-12-22): the home tile
and the shelf at `#/stories` with every class, its categories and 2 or 3 sample covers each, all "Coming soon".
Phase 1 is next. Owner's idea, 2026-12-19; shelf structure decided 2026-12-22 (section 4a). This
file is written so that any developer or coding assistant can build it phase by phase without the original
discussion. Tick the checkboxes in section 9 as work is done, and update MASTERPLAN.md and docs/HISTORY.md in the
same change. Read [learning-rating.md](learning-rating.md) first: reading becomes a branch of the rating.

---

## 1. Goal

A collection of picture story books in Bangla and English for Pre-School to Class 5, read on the site with the
same reader feel as the textbooks: pages, read-aloud voice, tap a word to hear it, a few questions at the end.
Reading counts toward the **Khelaghor Learning Rating** as its own branch, so a child who reads is rewarded the
same way as one who does quizzes and puzzles.

## 2. Standing rules that apply

- Free, Spark plan only, works offline once a book was opened (same runtime cache as book pages).
- Children: nickname only; no new personal data. Reading activity goes in the existing session (`activity.ts`).
- Professional look: lucide icons, no decorative emoji in chrome, Bangla never clipped, both languages at once,
  Bangla digits in Bangla mode. No long em dash anywhere.
- Every book's licence and credit is recorded (`CREDITS.md` and on the book's first page).

## 3. Where the stories come from

Only openly licensed or own-written stories. Candidate sources (check each book's own licence before import):

| Source | Licence | Notes |
|---|---|---|
| StoryWeaver (Pratham Books) | mostly CC BY 4.0 | Large Bangla and English collection, levels 1 to 4, illustrations included |
| Global Digital Library | CC BY / CC BY-SA mostly | Bangla titles, reading levels |
| African Storybook | CC BY 4.0 | English; good for early readers |
| Stories written for the site (owner or teachers) | site's own | Can follow NCTB themes and Bangladeshi settings |

Record per book: source URL, authors, illustrators, translator, licence, any changes made. CC BY-SA books must
keep the same licence for the changed version.

## 4a. The shelf (built in phase 0)

Name on the site: **গল্পসল্প** / **Story books**. Home: the Creative zone and the Science Lab are now two wide tiles
(2 by 1), one above the other, and Story books takes the Science Lab's old square, with Baghu holding the "Coming
soon" board (`StoryTileArt` in `src/components/ShelfArt.tsx`). The admin lock tree has a `stories` switch.

`#/stories` (`src/pages/Stories.tsx`):

- A banner with Baghu's "Coming soon" board and what the reader will do.
- One folding section per class; the learner's own class comes first and is open, the others are folded.
- Inside a class, a row of category tabs: **All books**, then the class's categories.
- Books as drawn covers (`src/components/stories/StoryCover.tsx`: category colours, spine, a lucide motif, the
  title in the book's language) with a "Soon" ribbon, the title in the site language, the writer, category and
  language. A finished book gets `ready: true`, a printed cover and pages.
- The shelf is a light-oak cabinet (`public/art/light-oak.webp`) with one cubby per category, each drawn as a box
  (back wall, side walls and ceiling narrowing to the back, floor). Pre-School and Class 1 show covers face out;
  Class 2 to 5 show spines that all lean the same way, the first one's top against the left wall and each next one
  flat against the one before it (`leanLayout` in `Stories.tsx`), sized so nothing is cut off. Hover slides a book
  a little way out along its lean; it never stands up. Each spine is a step shorter than the one it leans on
  (tallest against the wall); the spine title takes the largest size that fits on one or two lines (`spineFit` in
  `StoryCover.tsx`). Each cubby's label is a card held by two small bolts on the shelf edge, in a readable size, and a cubby outside the chosen category has its light off. The desktop category tabs use the glass
  drop (`drop-nav`).

Categories per class (`classCategories` in `src/content/stories/shelf.ts`; the test keeps 2 or 3 samples in each):

| Class | Categories |
|---|---|
| Pre-School | Aesop's fables, bedtime stories, folk tales (Tuntunir Boi) |
| 1 | Aesop's fables, bedtime stories, folk tales, fairy tales |
| 2 | Aesop's fables, folk tales, fairy tales, Russian fairy tales, funny stories |
| 3 | folk tales (Thakurmar Jhuli), fairy tales, Russian fairy tales, funny stories (Sukumar Ray), fantasy, adventure |
| 4 | fantasy, adventure, travel, mystery, science fiction, Bangla short stories (Tagore) |
| 5 | adventure, travel, mystery, science fiction, ghost stories (gentle), magical realism, Bangla novels |

Every sample title is in the public domain: traditional tales (Aesop, Afanasyev, folk tales), or writers who died
more than 60 years ago (Bangladesh: life + 60 years; also past most other countries' terms): Upendrakishore Ray
Chowdhury, Dakshinaranjan Mitra Majumder, Sukumar Ray, Rabindranath Tagore, Sarat Chandra Chattopadhyay, Begum
Rokeya, Andersen, the Grimms, Carroll, Baum, Kipling, Defoe, Stevenson, Verne, Swift, Doyle, Wells, Wilde, Irving.
A **translation** or **illustrations** made recently have their own copyright: use only our own translation and
art, old public-domain illustrations, or openly licensed ones (section 3), and record which.

Young classes (Pre-School to Class 2): picture books, one picture per page with one or two short lines under it,
like a comic or the textbook stories (The Lion and the Mouse). Class 3 up: longer text with fewer pictures, and
for full public-domain ebooks the page images themselves (section 4b).

## 4b. Adding books: from a folder or the admin panel

Two ways in, both ending in the same book folder:

1. **Local**: put the file (PDF or EPUB of a public-domain or openly licensed book, or a folder of page images) in
   `books/stories/c<class>/<category>/<book-id>/` with a small `book.json` (title, writer, licence, source URL), and
   run `npm run story:build`. Like `book:build` for textbooks, it renders every page to WebP (1200 px wide), makes
   the cover thumbnail, and writes `src/content/stories/<id>/story.json` and `public/stories/<id>/`.
2. **Admin panel**: an upload form in Manage site (class, category, file, licence fields) that runs the same build
   on GitHub, as the textbook pipeline does.

Picture books written for the site (Aesop and other fables) are made page by page: the owner's pictures (for
example made with an image tool) plus one or two lines each, in `story.json`.

## 4c. The reader and its tools (phase 2)

An ebook reader over the page images (and over text pages for picture books):

- Turn pages by swipe, arrows or keys; one page on a phone, two on a wide screen; zoom; full screen (the shared
  `src/lib/fullscreen.ts`, which also works on iPhone).
- **Highlight** in several colours; **pen** to write or draw on the page; **text** notes placed on the page;
  **eraser**; undo. The drawing layer can reuse the book-page drawing of the textbooks (`src/lib/trace.ts` and the
  drawing canvas) and is kept per learner and page, synced like drawings.
- **My highlights and notes**: a list of everything the learner marked, by book and page, that opens the page.
- Read aloud for picture books (clips per page line, section 5), and "Continue reading" on the shelf.

## 4d. Pictures to make (an image tool, for example Antigravity)

Pictures the drawn placeholders stand in for; each prompt ends with: "Soft 3D children's book illustration,
bright friendly colours, clean white background, no text, no letters".

- Home, Creative zone wide tile, 1600 x 800: "a chess knight and pawn on a board, a Rubik's cube, tangram pieces,
  a symmetric butterfly and floating + x ÷ bubbles, spread left to right on a purple to sky-blue gradient, the
  lower middle left clear for a title". Done: `public/art/creative-zone-wide.webp` (1200 x 600).
- Home, Science Lab wide tile, 1600 x 800: "a wooden lab bench with a microscope, conical flask and horseshoe
  magnet on the right, the left third empty and pale mint". Today: the square `science-lab.webp` on the right.
- Home, Story books tile, 512 x 512: "a small stack of colourful picture books with one open book in front".
- One cover per book (3:4) once its pictures are made.

## 4. Content model

New folder `src/content/stories/`, one folder per book: `src/content/stories/<id>/story.json` plus page images in
`public/stories/<id>/` (WebP, 1200 px wide, like the textbook pages). A registry `src/content/stories/index.ts`
loads them lazily, like `src/content/generated/index.ts`.

```ts
type Story = {
  id: string                    // 'sw-12345-bn'
  title: Bi
  lang: 'bn' | 'en'             // the language of the text
  level: 0 | 1 | 2 | 3 | 4      // reading level (0 = picture book, 4 = chapter-like), not the same as class
  classes: ClassNo[]            // who it suits, for the shelf
  words: number                 // word count, for reading points
  pages: { image: string; text: string; audio?: string }[]
  questions: QuizItem[]         // 3 to 6 comprehension questions, the existing quiz item shape
  credit: { source: string; url: string; authors: string[]; illustrators: string[]; licence: string; changed?: string }
  tags: Bi[]                    // animals, family, science, festivals ...
}
```

Comprehension questions use the existing `QuizItem` shape, so `QuizSession` and the spaced-repetition cards work
unchanged. Question ids: `st-<storyId>:<n>`.

An import script `scripts/import-story.mjs` (like `book:import`): reads a StoryWeaver or GDL export (EPUB or their
JSON), writes `story.json` and the WebP pages, fills `credit`, and leaves `questions` empty for an author pass.
Questions are written by the owner, or drafted with the cached AI pass of the textbook pipeline
(`content-cache/ai/`), then checked by a person.

## 5. Pages and features

| Route | What |
|---|---|
| `#/stories` | The reading shelf: filters by level, language and class; "Continue reading"; books read get a ribbon |
| `#/stories/<id>` | Reader: one page at a time (two on wide screens), swipe or arrows, read-aloud with the word highlighted, tap a word to hear it, a "read to me / I read" switch |
| `#/stories/<id>/quiz` | The comprehension questions with the normal quiz session |

- Voice: ElevenLabs clips per page when the monthly quota allows (`npm run voices -- --stories`), device voice
  otherwise, as in [voice.md](voice.md).
- Achievements: a "Bookworm" achievement (books finished: 1, 5, 15, 40, 100) and a "Word explorer" one (words read).
- Home: a ninth shortcut, or a "Stories" row on the shelf; keep the homepage fitting one screen.
- Parents and teachers: books read and comprehension scores in the gradebook and the progress report.

## 6. Progress data

`KidProgress.reading?: Record<storyId, { pages: number; finishedAt?: number; heard: boolean; minutes: number; best?: number }>`
merged across devices like `lessons` (the larger page count and best score win). A story is "read" when the last
page was reached and at least 60% of the expected reading time passed (words / 60 per minute for level 0 to 2,
words / 90 for 3 and 4), so flicking through does not count.

Activity session: `reading: { storyId: { pages, done } }` with a cap (add to `CAPS`, the rules and the daily job's
sums). Admin dashboard: a Reading card on the Learning tab.

## 7. Rating: the reading branch

Follow section 11 of [learning-rating.md](learning-rating.md):

- **Skill (Glicko-2)**: each first-try comprehension answer is a game against the question. Prior difficulty:
  1350 + 75 x level. The nightly job calibrates them like quiz questions (ids `st-...` go through `rateDay`).
- **Progress (composite)**: books finished (ref 60), words read (ref 40,000), minutes read (ref 900), share of
  levels tried, consistency (shared with the other branches). Proposed weights: 30, 25, 15, 10, 20.
- **Overall**: suggested class weights with reading: Pre-School and Class 1: textbook 45, Creative zone 40,
  reading 15; Class 2: 45 / 35 / 20; Classes 3 to 5: 50 / 30 / 20. The owner decides.
- Board: a "Reading" sort and column; rules and indexes for the new field.

## 8. Risks

- Licences: import only after reading each book's licence page; keep credits on the first page.
- Size: 100 books x 16 pages x 120 KB is about 190 MB of images; keep them out of the precache and cached on first
  view, like the textbook pages.
- Fake reading: the time rule in section 6, and only comprehension answers move the skill.

## 9. Phases

| Phase | Work | Done when |
|---|---|---|
| [x] 0 | Home tiles (Creative zone and Science Lab wide, Story books tile with Baghu's Coming soon board), `#/stories` preview shelf by class and category with 2 or 3 sample covers each, admin lock, What's new note (2026-12-22) | Shelf at 390 and 1280 px in both languages; test keeps 2 or 3 per category |
| [ ] 1 | Content model, import script, 20 books (10 Bangla, 10 English) across levels 0 to 3 with credits | `npm run story:import` makes a book that passes a content check |
| [ ] 2 | Shelf, reader, read-aloud, tap a word, progress, offline cache | Read a book on a phone offline in both languages |
| [ ] 3 | Comprehension quizzes, achievements, gradebook and report | Questions on every book; achievements unlock |
| [ ] 4 | Reading branch in the rating (section 7), board column, method page | Rating moves with reading answers; tests and rules tests pass |
| [ ] 5 | 100+ books, teacher picks per class, a "story of the week" | Shelf full for every class |

Checks: `npx tsc -b`, `npx vitest run`, `npm run lint`, `npm run build`, `npm run test:rules` when rules change,
and a look at 390 px and 1280 px in Bangla and English.
