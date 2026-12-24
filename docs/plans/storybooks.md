# Story books (গল্পসল্প): real books, a page-turning reader and a reading corner that counts

Part of the [master plan](../../MASTERPLAN.md). Status: **phases 0 to 4 done** (2026-12-22); progress and the book review register: [stories/progress.md](stories/progress.md): 13 real books built,
the page-turning reader with marking tools at `#/stories/<id>`, My reading at `#/stories/mine`, notes synced like
drawings. Next: phase 5 (progress, questions, achievements) and phase 6 (the content streams, section 10). This file
is written so that any developer or coding assistant can carry on without the original discussion. Tick section 9
as work is done, and update MASTERPLAN.md and docs/HISTORY.md in the same change. Read
[learning-rating.md](learning-rating.md) before phase 7: reading becomes a branch of the rating.

---

## 1. Goal

A library of real Bangla and English books for Pre-School to Class 5, by class and category, read in a reader that
feels like a book: the page curls under the finger with shadows and a paper sound, one page on a phone and two on a
wide screen. Children mark the pages (highlight, pen, shapes, text boxes, comments, stickers) and find everything
again in My reading. Later, reading counts toward the **Khelaghor Learning Rating**.

## 2. Standing rules that apply

- Free, Spark plan only; a book opened once can be read offline (runtime cache `story-pages`).
- Children: nickname only, no new personal data. Notes sync to the child's own Firestore record only.
- Professional look: lucide icons, no decorative emoji in chrome, Bangla never clipped, both languages, Bangla
  digits in Bangla mode. No long em dash anywhere.
- Every book's source and licence is printed on its credit page, in a footnote under every page and in
  `CREDITS.md` (generated, never edited by hand).

## 3. The rights rule (owner, 2026-12-22)

The owner allows Internet Archive and eBanglaLibrary as sources and takes responsibility for that choice. The site
still shows each book the way its rights allow. Each `book.json` records its `rights`, and `npm run story:check`
enforces it:

| `rights` | When | How it is shown |
|---|---|---|
| `public-domain` | Author (and illustrator, translator) died in 1965 or earlier (Bangladesh: life + 60, so the year moves on each January), or a traditional tale in an old edition | Copied in: our reader, every tool, offline |
| `cc-by` / `cc-by-sa` | StoryWeaver (Pratham Books), Global Digital Library, African Storybook | Copied in, with the credit the licence asks for |
| `own` | Written or drawn for the site | Copied in |
| `ia-embed` | An Internet Archive item still under copyright (for example the NBT and CBT books in the Arvind Gupta collection) | Internet Archive's own reader inside our page (`archive.org/embed/<id>`); our tools are off |
| `link` | A modern copyrighted book on eBanglaLibrary or another site | A cover on the shelf that opens the source site |

- **Humayun Ahmed's books are left out completely** (owner, 2026-12-22), on every site.
- **No Rabindranath Tagore books** (owner, 2026-12-22): his Bangla is too hard for primary school.
- **Sheba Prokashoni: Tin Goyenda only.** Masud Rana (adult spy fiction) and the horror titles are left out.
- **One class per book** (owner, 2026-12-22): a book sits on one shelf only, so `classes` has one class.
- A recent **retelling, translation or set of illustrations** has its own copyright even when the story is old.
  Example: the Internet Archive item `dli.scoerat.6054thakurmarjhuli` is a modern Basak Book Store retelling with
  new pictures, so it was not used. Use the old edition, or show the new one as `ia-embed` or `link`.
- `story:check` fails when a `public-domain` book has a death year after 1965, when a copied book has no licence,
  source or evidence, or when the folder name is not the id.

## 4. The shelf

Categories (`storyCategories` and `classCategories` in `src/content/stories/shelf.ts`; only the lead edits them):

| Class | Categories |
|---|---|
| Pre-School | rhymes, Aesop, bedtime, folk, values, nature |
| 1 | rhymes, Aesop, bedtime, folk, fairy, values, nature |
| 2 | rhymes, Aesop, folk, fairy, Russian, funny, values, nature |
| 3 | rhymes, folk, fairy, Russian, funny, fantasy, adventure, mythology, nature |
| 4 | fantasy, adventure, mythology, travel, mystery, science fiction, Bangla short stories, biography, nature |
| 5 | adventure, fantasy, mythology, travel, mystery, science fiction, gentle ghost stories, Bangla short stories, Bangla novels, biography, nature |

Added on 2026-12-22: rhymes (ছড়া ও কবিতা), values (ভালো অভ্যাস ও বন্ধুত্ব), nature (প্রকৃতি ও বিজ্ঞান), mythology
(পুরাণের গল্প), biography (জীবনী). `magical` was merged into fantasy.

The books: each class has a wish list, `src/content/stories/catalogue/c0.ts` to `c5.ts` (titles still to build,
shown with a Soon ribbon), joined in `wishlist.ts`. Every built book writes
`src/content/stories/books/<id>.meta.json`, which `catalogue/index.ts` loads and which replaces a wish-list entry
with the same id. **The shelf shows only live (built) books** (owner, 2026-12-22): wish-list titles are
candidates for review, not shown. Books read here carry an open-book mark on the spine; `link` books carry a
white website mark (a "Website" tag on a front cover) and open their site. A key above each shelf explains both.

### How the shelf is drawn

Name on the site: **গল্পসল্প** / **Story books**. Home: the Creative zone and the Science Lab are two wide tiles
(2 by 1), one above the other, and Story books takes the Science Lab's old square, with Baghu holding a board (`StoryTileArt` in `src/components/ShelfArt.tsx`). The admin lock tree has a `stories` switch.

`#/stories` (`src/pages/Stories.tsx`):

- A banner with the number of books ready, what the reader does, and a link to My reading.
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

## 5. Adding a book (the pipeline)

1. Make `books/stories/<id>/book.json`. Ids are lower case with hyphens; content streams prefix the class
   (`c3-thakurmar-kalaboti`). Fields:

   ```json
   {
     "id": "c2-abol-tabol", "title": { "bn": "আবোল তাবোল", "en": "Abol Tabol" },
     "author": { "bn": "সুকুমার রায়", "en": "Sukumar Ray" }, "authorDied": 1923,
     "illustrator": { "bn": "...", "en": "..." }, "illustratorDied": 1923,
     "category": "rhymes", "classes": [2, 3], "lang": "bn", "motif": "star", "level": 1,
     "rights": "public-domain", "licence": "Public domain", "licenceUrl": "",
     "edition": "U. Ray and Sons, 1923", "evidence": "Author died 1923; Wikisource transcription of the 1923 edition",
     "changed": "Split into pages",
     "from": { "kind": "wikisource", "site": "Bangla Wikisource", "page": ["আবোল তাবোল/...", "..."] }
   }
   ```

   `from.kind` is one of: `wikisource` (`page` a title or a list of titles; `lang: "en"` for en.wikisource),
   `ebanglalibrary` (`url` the book page on `www.ebanglalibrary.com/books/`; every chapter is fetched into
   `text.md`, or only `chapters: ["title", ...]`, for one story from a collection; `lines: true` keeps line breaks
   for poems; a contents list and chapter numbers become chapters),
   `text` (a `text.md` in the folder, for text from elsewhere; `url` the source page),
   `ia` (an Internet Archive `id` and PDF `file`, downloaded and cut into pages; `pages: [first, last]` optional),
   `storyweaver` (the owner downloads the PDF into `source.pdf`, since StoryWeaver needs a free account; `slug`
   fills the credit from its API), `ia-embed` (an Internet Archive `id`) and `link` (`url`). Every kind also has
   `site` (the name printed in the footnote).
2. `text.md`: `# ` starts a chapter (shown in Contents), a blank line ends a paragraph, a poem keeps its line
   breaks, `![caption](pictures/p1.png)` places a picture. Pages are cut at paragraph breaks by the level's word
   budget (`PAGE_WORDS` in `scripts/lib/storyBook.mjs`: 35, 60, 100, 135, 165). The old books' long dashes are shown
   as short ones (house style), and caption references to pages of the printed book ("[ পৃষ্ঠা ৬") are dropped.
3. `npm run story:build -- --only=<id>` writes `public/stories/<id>/` (cover and page WebP, 1200 px),
   `src/content/stories/books/<id>.json` and `.meta.json`, and the stories part of `CREDITS.md`. Options:
   `--force` rebuilds, `--reparse` re-reads cached text, `--refetch` downloads again. Downloads are cached in
   `.book-cache/stories/` (ignored by git); PDFs in `books/` are ignored by git too.
4. `npm run story:check`, then open the book at 390 and 1280 px in both languages.

## 6. The reader (`#/stories/<id>`)

- `src/pages/StoryReader.tsx` with `src/components/stories/reader/`: `FlipBook.tsx` (the `page-flip` library,
  MIT: curl, page and spine shadows, hard covers; pages are plain DOM nodes filled through React portals, only
  pages near the open one are drawn), `StoryPages.tsx` (cover, text page that fits its text with a measured size,
  scan page, credit page, back cover), `MarkLayer.tsx`, `Toolbar.tsx`, `tools.ts`, `reader.css`.
- Two pages from a 900 px wide stage, one below; switch, zoom (1 to 2x buttons on a wide screen; on a phone the browser's own two-finger pinch, where one finger then pans), full screen, paper white, sepia or night,
  text size, page slider with a peek, Contents for chaptered books, bookmark ribbon, read aloud by paragraph
  (recorded natural voice where the book has clips, else the device voice), tap a word to hear it, arrows and keys, and it opens where the learner left off.
- Read-aloud voice (2026-12-23): `npm run story:voices` records each paragraph of the text books with free
  Microsoft Edge Neural TTS (`bn-BD-NabanitaNeural` at -15%, `en-US-JennyNeural` at -20%, the same voices as
  [voice.md](voice.md)) into `public/stories/<id>/audio/<textClip>.mp3` plus `audio/index.json`. Default classes
  0 to 2 (`--classes=`, `--only=`, `--force`); about 3 KB a word, so Pre-School to Class 2 is 11 MB. The long
  Class 3 to 5 books (about 160,000 words, about 500 MB) keep the device voice until the owner decides. Rerun the
  script after a book's text changes: unlisted paragraphs fall back to the device voice. The reader loads the list
  when the book opens and plays a clip through one shared audio element with no lookup first, because Safari stays
  silent when speech or audio starts after a wait; the device voice is only cancelled when something is speaking
  (Safari drops an utterance spoken straight after `cancel()`).
- Page sound: `playPageTurn()` in `src/lib/sfx.ts` plays the recording `public/stories/page-turn.mp3` (supplied by
  the owner), a little faster or slower each time; loaded when the reader opens, silent when sound is off.
- A full cubby on the shelf shrinks its leaning row to fit, so no book is cut off by the wall.
- `embed` books show Internet Archive's reader in the page with a note that the tools are off.

### Marking tools

Read (hand), select and move, highlighter (snaps to words on text pages, a see-through marker on pictures), pen
(3 sizes, 12 colours), shapes (rectangle, ellipse, line, arrow, star, tick, cross; stroke and fill), text box,
comment (a pin with a card and replies, with a "grown-up is replying" switch), sticker, eraser (whole mark or rub
out), undo and redo, clear the page. On a wide screen the bar stands on the left; on a phone it is a row at the
bottom. While a drawing tool is on, dragging never turns the page.

Marks are vectors with page-fraction positions (`src/lib/stories/notes.ts`), so they fit one or two pages and any
zoom; hit tests, moving, rubbing out and line thinning are pure functions in `src/lib/stories/geometry.ts` with
tests.

## 7. Notes, sync and My reading

- Notes per learner and book: IndexedDB `khelaghor-story-notes`, key `<kid>:<bookId>`:
  `{ pages: { [page]: Mark[] }, bookmarks, lastPage, seen, at, finishedAt? }`.
- Sync (`syncNotes` in `src/lib/cloud/sync.ts`, like drawings): Firestore `children/{id}/storynotes/{bookId}` with
  `{ bookId, at, saved, data (JSON) | gone }`, the newer `at` wins per book, 8 seconds after the last change and on
  leaving the page. Pen lines are thinned if a book's notes pass 700 KB. Rules: `match /storynotes/{bookId}` (members
  of the child only, shape checked; `tests/rules/storyNotes.rules.test.ts`).
- My reading (`src/pages/MyReading.tsx`): Reading now, Finished, Bookmarks and My notebook. The notebook lists
  every highlight, comment, text, drawing, shape and sticker by book and page with a small page picture, filters by
  kind and colour, opens the reader at the page, deletes one mark or a whole book, and prints.

## 8. Progress, questions and rating (phases 5 and 7)

### Progress data

`KidProgress.reading?: Record<storyId, { pages: number; finishedAt?: number; heard: boolean; minutes: number; best?: number }>`
merged across devices like `lessons` (the larger page count and best score win). A story is "read" when the last
page was reached and at least 60% of the expected reading time passed (words / 60 per minute for level 0 to 2,
words / 90 for 3 and 4), so flicking through does not count.

Activity session: `reading: { storyId: { pages, done } }` with a cap (add to `CAPS`, the rules and the daily job's
sums). Admin dashboard: a Reading card on the Learning tab.

### Rating: the reading branch

Follow section 11 of [learning-rating.md](learning-rating.md):

- **Skill (Glicko-2)**: each first-try comprehension answer is a game against the question. Prior difficulty:
  1350 + 75 x level. The nightly job calibrates them like quiz questions (ids `st-...` go through `rateDay`).
- **Progress (composite)**: books finished (ref 60), words read (ref 40,000), minutes read (ref 900), share of
  levels tried, consistency (shared with the other branches). Proposed weights: 30, 25, 15, 10, 20.
- **Overall**: suggested class weights with reading: Pre-School and Class 1: textbook 45, Creative zone 40,
  reading 15; Class 2: 45 / 35 / 20; Classes 3 to 5: 50 / 30 / 20. The owner decides.
- Board: a "Reading" sort and column; rules and indexes for the new field.

### Risks

- Licences: import only after reading each book's licence page; keep credits on the first page.
- Size: 100 books x 16 pages x 120 KB is about 190 MB of images; they stay out of the precache (`stories/**` in
  `globIgnores`) and are cached on first view. Book texts are small code chunks and are precached.
- Fake reading: the time rule under Progress data, and only comprehension answers move the skill.

## 9. Phases

| Phase | Work | Done when |
|---|---|---|
| [x] 0 | Home tiles, `#/stories` preview shelf by class and category, admin lock, What's new note (2026-12-22) | Shelf at 390 and 1280 px in both languages |
| [x] 1 | Rights rule, catalogue split into class files, new categories, `story:build` and `story:check`, importers (Wikisource, text, PDF, Internet Archive, StoryWeaver credit, embed, link), 13 seed books (2026-12-22) | `npm run story:check` passes |
| [x] 2 | Reader: page curl and sound, 1 or 2 pages, zoom, full screen, slider, Contents, credit page and footnote, continue where left off, read aloud, offline cache (2026-12-22) | A book reads on a phone and at 1280 px in both languages |
| [x] 3 | Toolbar and marking tools with undo and redo, saved on the device (2026-12-22) | Every tool works and drawing never turns the page |
| [x] 4 | Notes sync, rules and rules test, My reading with the notebook (2026-12-22) | Rules tests pass; notes appear in My reading |
| [ ] 5 | `KidProgress.reading`, comprehension questions, Bookworm achievements, gradebook rows | Questions on every built book; achievements unlock |
| [ ] 6 | Content streams: about 20 books per class (section 10) | Every class has a built book in most categories |
| [ ] 7 | Rating: pages, then words, then the reading branch | Rating moves with reading; tests and rules tests pass |

Built so far (2026-12-22): 41 books, each on one class.

| Class | Books |
|---|---|
| Pre-School | `c0-hasi-khushi` (rhymes, scan; owner to confirm the reprint's pictures), `folk-boka-kumir`, Aesop: `aesop-lion-mouse`, `aesop-hare-tortoise`, `aesop-thirsty-crow` |
| 1 | `folk-tuntuni-napit`, `folk-tuntuni-biral`, Aesop: `aesop-fox-grapes`, `c1-aesop-pipre-ghasforing`, `c1-aesop-pipre-ghughu` |
| 2 | `fun-tuntuni-raja`, `c2-abol-tabol`, `c2-kathamalar-galpa` (embed), Aesop: `c2-aesop-shiyal-sharos`, `c2-aesop-kak-shiyal`, `c2-aesop-shohor-gram-idur`, `c2-aesop-hawa-surjo` |
| 3 | `fun-pagla-dashu`, `c3-thakurmar-jhuli` (all 18 tales, 1907 cover; some tales flagged in progress.md) |
| 4 | `sf-sultanas-dream` (English) |
| 5 | 11 copied in from eBanglaLibrary (Chander Pahar, Ramer Sumati, Lalu, Boner Khobor, Shakuntala, Mr Gilfoy's sea voyage, five Hemendrakumar Ray stories) and 10 links (Satyajit Ray: Badshahi Angti, Sonar Kella, Professor Shonku, Sujan Harbola; Tin Goyenda volume 1; Padipishir Barmibaksa; Tenida; Ghanada; Dipu Number Two; Amar Bondhu Rashed). See [stories/c5.md](stories/c5.md) |

The ten Aesop books (owner asked, 2026-12-22) are rights `own`: simple Bangla retellings written for the site,
kind `text`, with Milo Winter's pictures from *The Aesop for Children* (1919, Project Gutenberg 19994; Winter died
1956) saved in each book folder, one or two paragraphs per page and a moral at the end. Pictures are kept in the
book folder because Node's fetch cannot reach gutenberg.org through this machine's certificate proxy (curl can).
Left out: The Boy Who Cried Wolf and The Goose with the Golden Eggs (animals killed).

Removed (owner, 2026-12-22): Chhuti, The Postmaster and Rajarshi (Tagore), Puraner Galpo, Sahaj Path and Kabuliwala
from the wish lists. Kankabati was built and dropped: its old formal Bangla is too hard for Class 5.

## 10. Content workstreams (parallel agents)

**Progress and review register: [stories/progress.md](stories/progress.md).** Every book goes Proposed, Reviewed,
owner Approved, then built (owner, 2026-12-22: books are sensitive, so a few carefully reviewed books beat many).
No book is built before the owner approves it.

One agent per class. Claim a row before starting, and write your name and the date.

| Stream | Class | Agent | Claimed | Status |
|---|---|---|---|---|
| c0 | Pre-School | | | open |
| c1 | Class 1 | | | open |
| c2 | Class 2 | | | open |
| c3 | Class 3 | | | open |
| c4 | Class 4 | | | open |
| c5 | Class 5 | lead | 2026-12-22 | first pass done (21 books); more welcome |

A stream edits **only**:

- its own `src/content/stories/catalogue/c<n>.ts` (the wish list),
- its own `books/stories/c<n>-*/` folders, ids prefixed with the class,
- its own progress file `docs/plans/stories/c<n>.md` (candidates, rights evidence, status, books built),
- the files `story:build` writes for its own books.

A stream never edits `shelf.ts` (categories), the reader code, `CREDITS.md` by hand, or another stream's files. A
stream that needs a new category or finds a reader bug writes it under "Requests for the lead" in its progress
file. Each stream finishes with one line in `docs/HISTORY.md`; the owner commits.

Steps for each book: propose it in the register, review it against the checklist there, wait for the owner's approval, record the rights evidence (source URL, author's death year, licence words), choose
the rights type (section 3), add `book.json`, run `npm run story:build -- --only=<id>` and `npm run story:check`,
read it at 390 and 1280 px, tick it in the progress file.

Targets: about 20 books per class, at least half in Bangla, at least two in most of the class's categories, a mix
of picture, text and scan books. Young classes need short books with pictures (StoryWeaver level 1 and 2, rhymes).

Where to look:

1. The owner's sites: StoryWeaver (Bengali, levels 1 to 4, `cc-by`; 662 Bengali books in its API), Internet
   Archive (Arvind Gupta and JaiGyan collections, Digital Library of India scans), eBanglaLibrary (public-domain
   authors copied as `text`, modern books as `link`), BanglaBooks.in and BanglaBook.org (old DLI books),
   LittleStorybook and Baalroom (check each book; usually `link`).
2. A web search for more: Bangla Wikisource (`bn.wikisource.org`), Project Gutenberg's Bengali books, Global
   Digital Library, old magazines in the public domain (Sandesh 1913 to 1925, Mukul), Internet Archive searches such
   as ঠাকুরমার ঝুলি, টুনটুনির বই, ছেলেদের রামায়ণ, হাসিখুশি.
3. Public-domain writers to look for: Upendrakishore Ray Chowdhury, Sukumar Ray, Rabindranath Tagore,
   Dakshinaranjan Mitra Majumder (d. 1957), Jogindranath Sarkar, Abanindranath Tagore (d. 1951), Sarat Chandra
   Chattopadhyay, Begum Rokeya, Bibhutibhushan Bandyopadhyay (d. 1950), Hemendrakumar Ray (d. 1963),
   Pramadaranjan Ray (d. 1949), Trailokyanath Mukhopadhyay (d. 1919). Not yet public domain (so `link`): Kazi
   Nazrul Islam (d. 1976), Sukhalata Rao (d. 1969), Satyajit Ray, Leela Majumdar, Narayan Gangopadhyay, Premendra
   Mitra, Rakib Hassan, Muhammed Zafar Iqbal, Shirshendu, Sunil Gangopadhyay.
4. eBanglaLibrary pages worth knowing: the Kishor Sahitya genre, author pages (`/authors/<name>/`), Thakurmar Jhuli
   (Dakshinaranjan, public domain: good for Class 3), Sukumar Ray Rachanabali 1 (short stories for Class 2 and 3),
   Upendrakishore's Galpamala, Jogindranath Sarkar's Chirokaler Sera.
5. Never: Humayun Ahmed, Rabindranath Tagore, Masud Rana and other adult or horror titles.

## 11. Pictures to make (an image tool, for example Antigravity)

Pictures the drawn placeholders stand in for; each prompt ends with: "Soft 3D children's book illustration,
bright friendly colours, clean white background, no text, no letters".

- Home, Creative zone wide tile, 1600 x 800: "a chess knight and pawn on a board, a Rubik's cube, tangram pieces,
  a symmetric butterfly and floating + x ÷ bubbles, spread left to right on a purple to sky-blue gradient, the
  lower middle left clear for a title". Done: `public/art/creative-zone-wide.webp` (1200 x 600).
- Home, Science Lab wide tile, 1600 x 800: "a wooden lab bench with a microscope, conical flask and horseshoe
  magnet on the right, the left third empty and pale mint". Today: the square `science-lab.webp` on the right.
- Home, Story books tile, 512 x 512: "a small stack of colourful picture books with one open book in front".
- One cover per book (3:4) once its pictures are made.

Checks: `npx tsc -b`, `npx vitest run`, `npm run lint`, `npm run build`, `npm run story:check`, `npm run test:rules`
when rules change, and a look at 390 px and 1280 px in Bangla and English.
