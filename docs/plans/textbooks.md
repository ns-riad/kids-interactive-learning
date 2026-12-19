# Textbooks, lessons and the learning engine

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-18.

All twenty-four NCTB textbooks (Classes 1 to 5) as interactive books: every page in book order, every lesson with a short learning path and a quiz, and a learning loop that brings back what the child got wrong.

## Where things are

| What | Where |
|---|---|
| Book list, tables of contents, page offsets | `src/content/curriculum/books.ts` |
| Lesson content per book | `src/content/curriculum/lessons/<bookId>.ts` (Class 1 Bangla also `c1-bangla-2.ts`) |
| Generated steps and quizzes | `banglaGen.ts`, `englishGen.ts`, `mathGen.ts`, `quizBuilders.ts` |
| Types (Book, Lesson, Step, QuizItem) | `src/content/curriculum/types.ts` |
| Look-ups (`bookById`, `lessonsOf`, `pageUrl`, `quizItemById`) | `src/content/curriculum/index.ts` |
| Word bank (word families per letter) | `src/content/wordbank/bn.ts` |
| Page images (WebP, by PDF page) | `public/books/<bookId>/pNNN.webp`, made by `scripts/extract-pages.mjs` or `scripts/import-book.mjs` |
| Standalone PDF importer / yearly updater | `scripts/import-book.mjs` (`npm run book:import`), pure helpers in `scripts/lib/bookImport.mjs` |
| Automatic pipeline: PDF to complete book (OCR, chapters, steps, quizzes), admin upload and publish | `scripts/book-build.mjs` (`npm run book:build`), `src/admin/content/`, books in `src/content/generated/<id>/`; plan: [content-pipeline.md](content-pipeline.md) |
| Book map, lesson player, reader, steps | `src/pages/BookMap.tsx`, `src/pages/LessonPlayer.tsx`, `src/components/BookPageView.tsx`, `src/components/lesson/Steps.tsx` |
| Quiz runner | `src/components/QuizSession.tsx` |
| Spaced repetition, grades | `src/lib/srs.ts`, `src/lib/grades.ts` |
| Content checks | `src/content/curriculum/content.test.ts` |

Lesson step kinds available today: `letters`, `words`, `read`, `trace`, `draw`, and 16 math kinds (see "Math
interactive steps" below); the book-page step comes first automatically. Each lesson ends with a quiz (up to 10 questions picked from its bank; at least 5 per lesson).

## Status per book

Counted from the code on 2026-12-18.

| Book | Lessons | Steps | Quiz | Questions | Explore items | Teacher notes |
|---|---|---|---|---|---|---|
| Class 1 Bangla (`c1-bangla`) | 54 | 54 | 54 | 582 | 4 | 54 |
| Class 1 English (`c1-english`) | 39 | 39 | 39 | 412 | 0 | 39 |
| Class 1 Math (`c1-math`) | 18 | 18 | 18 | 208 | 0 | 18 |
| Class 2 Bangla (`c2-bangla`) | 29 | 29 | 29 | 202 | 0 | 29 |
| Class 2 English (`c2-english`) | 51 | 51 | 51 | 491 | 0 | 51 |
| Class 2 Math (`c2-math`) | 22 | 22 | 22 | 186 | 0 | 22 |
| Class 3 Bangla (`c3-bangla`) | 29 | 29 | 29 | 145 | 0 | 29 |
| Class 3 English (`c3-english`) | 41 | 41 | 41 | 395 | 0 | 41 |
| Class 3 Math (`c3-math`) | 13 | 13 | 13 | 142 | 0 | 13 |
| Class 3 Science (`c3-science`) | 11 | 11 | 11 | 110 | 0 | 11 |
| Class 3 Global Studies (`c3-bgs`) | 12 | 12 | 12 | 120 | 0 | 12 |
| Class 3 Religion (`c3-religion`) | 5 | 5 | 5 | 60 | 0 | 5 |
| Class 4 Bangla (`c4-bangla`) | 23 | 23 | 23 | 138 | 0 | 23 |
| Class 4 English (`c4-english`) | 18 | 18 | 18 | 108 | 0 | 18 |
| Class 4 Math (`c4-math`) | 11 | 11 | 11 | 110 | 0 | 11 |
| Class 4 Science (`c4-science`) | 11 | 11 | 11 | 110 | 0 | 11 |
| Class 4 Global Studies (`c4-bgs`) | 14 | 14 | 14 | 140 | 0 | 14 |
| Class 4 Religion (`c4-religion`) | 5 | 5 | 5 | 60 | 0 | 5 |
| Class 5 Bangla (`c5-bangla`) | 23 | 48 | 23 | 230 | 0 | 23 |
| Class 5 English (`c5-english`) | 20 | 50 | 20 | 200 | 0 | 20 |
| Class 5 Math (`c5-math`) | 10 | 36 | 10 | 100 | 0 | 10 |
| Class 5 Science (`c5-science`) | 13 | 29 | 13 | 130 | 0 | 13 |
| Class 5 Global Studies (`c5-bgs`) | 16 | 35 | 16 | 160 | 0 | 16 |
| Class 5 Religion (`c5-religion`) | 5 | 11 | 5 | 50 | 0 | 5 |
| **Total (24 books)** | **493** | **615** | **493** | **4,589** | **4** | **493** |

## Class 3 rollout (2026-12-17)

Add one complete book at a time using the existing reader, activities, quiz, progress and parent-note flow.

- [x] Bangla (`c3-bangla`): all 29 numbered lessons, 145 questions, reading and speaking activities, vowel-sign tracing, writing on the final exercises, and bilingual parent notes.
- [x] Extracted 110 WebP pages from `books/class3/Class-3, Bangla combine _compressed.pdf`. PDF page 10 is printed page 1; printed pages 99-100 are the glossary, accessible with the last lesson. The back cover is not a lesson.
- [x] Checked the contents page, page boundaries and question source material in the supplied 2026 edition. Companion summaries and practice prompts are original text, clearly separate from the scanned source pages.
- [x] Class 3 appears automatically on the home bookshelf; its Bangla and English lessons use the existing quizzes, Gradebook and review index.
- [x] Type checking, content and parent-note tests, lint and production build. Browser checks at 390 px and 1280 px in both interface languages.
- [x] English (`c3-english`): all 41 lessons in 8 units, 395 questions, English read-along and speaking/writing practice, and bilingual parent notes (2026-12-17).
- [x] Extracted 130 English WebP pages from `books/class3/English Text Book Class_3 combine .pdf`. PDF page 7 is printed page 1; the final unnumbered activity after page 122 is included as page 123. Cover and back cover are not lessons.
- [x] English number banks cover 1-100 with correct compound spellings; phonics, conversation, story comprehension and form/sequence vocabulary follow the supplied edition. Activities are original companion text rather than unlabelled transcriptions.
- [x] English source-boundary, review-lookup, English speech and number-spelling checks; included in bilingual parent-note coverage. Browser checks passed at 390 px and 1280 px in both languages; page turning, parent notes, quiz completion, saved grades and review cards verified (2026-12-17).
- [x] Math (`c3-math`): all 13 chapters across 155 printed pages, 27 interactive math steps and 5 summary steps, 142 chapter-specific questions (numbers to 100,000, four operations and word problems, fractions, Bangladeshi money, measurement, geometry and pictograph/tally data) and bilingual parent notes (2026-12-17).
- [x] Extracted 162 WebP pages from `books/class3/Class-3, Math BV. combine _compressed.pdf`. PDF page 7 is printed page 1; printed page 155 ends the last chapter. Covers and front matter are not lessons.
- [x] Science (`c3-science`): introduced the `science` subject (`বিজ্ঞান` / `Science`) across UI styles, achievements, leaderboards, ratings and admin labels; added all 11 chapters across 147 printed pages (glossary included with chapter 11), key-idea and observation steps, 2 drawing activities, 110 chapter-specific questions and bilingual parent notes (2026-12-17).
- [x] Extracted 154 WebP pages from `books/class3/Class-3, Science. combine _compressed.pdf`. PDF page 7 is printed page 1; printed pages 145-147 are the glossary (`শব্দকোষ`). Covers and front matter are not lessons.
- [x] Global Studies (`c3-bgs`): introduced the `bgs` subject (`বিশ্বপরিচয়` / `Global Studies`) across UI styles, achievements, leaderboards, ratings and admin labels; added all 12 chapters across 112 printed pages (glossary on p. 112 included with chapter 12), key-idea and observation steps, continent map colouring on p. 44, 120 chapter-specific questions and bilingual parent notes (2026-12-17).
- [x] Extracted 118 WebP pages from `books/class3/BGS Class-3 BV,  combine _compressed.pdf`. PDF page 6 is printed page 1; printed page 112 is the glossary (`শব্দভাণ্ডার`). Covers and front matter are not lessons.
- [x] Religion (`c3-religion`): introduced the `religion` subject (`ধর্ম` / `Religion`) across UI styles, achievements, leaderboards, ratings and admin labels; added all 5 chapters across 68 printed pages, key-idea and discussion steps, nature drawing activity on p. 64, 60 chapter-specific questions and bilingual parent notes (2026-12-17).
- [x] Extracted 74 WebP pages from `books/class3/Islam_3_BV combine _compressed.pdf`. PDF page 6 is printed page 1; printed page 68 ends the last chapter. Covers and front matter are not lessons.
- [ ] Owner review of Class 3 and Class 4 Bangla, English and Math against the printed books.
- [ ] Optional recorded voices for Class 3 books and Class 4 Bangla, English and Math; device speech is the current fallback. Do not spend voice quota during book import.

## Class 4 rollout (2026-12-17)

- [x] Bangla (`c4-bangla`): all 23 numbered lessons across 124 pages (123 teaching pages plus the final book-reflection page on p. 124), 138 chapter-specific questions, reading/discussion steps, drawing step on p. 124, bilingual parent notes and `public/covers/c4-bangla.webp` shelf thumbnail.
- [x] Extracted 134 WebP pages from `books/class4/1. NCTB-Class-04- Bangla outline 21.09.25_compressed.pdf`. PDF page 10 is printed page 1; the back cover is not a lesson.
- [x] English (`c4-english`): all 18 units across 91 teaching pages, 108 unit-specific English questions, listening/speaking practice, family drawing step on p. 28, bilingual parent notes and `public/covers/c4-english.webp` shelf thumbnail.
- [x] Extracted 98 WebP pages from `books/class4/3. Class-4, English outline 21.09.25_compressed.pdf`. PDF page 7 is printed page 1; printed page 91 ends Unit 18. Covers and front matter are not lessons.
- [x] Math (`c4-math`): all 11 chapters across 174 printed pages, interactive math steps (`placeValue`, `sign`, `pattern`, `addTake`, `bond`, `groups`, `numberLine`, `measure`, `clock`, `shapes`, `tally`, plus dot-paper geometry drawing on p. 167), 110 chapter-specific questions (up to crore place value, operations, math sentences, multiples/factors, fractions, decimals, measurement, angles and bar graphs), bilingual parent notes and `public/covers/c4-math.webp` shelf thumbnail.
- [x] Extracted 182 WebP pages from `books/class4/2. Math_G4_Bangla_AY-2026_(in-25)      24.09.25_compressed.pdf`. PDF page 8 is printed page 1; printed page 174 ends Chapter 11. Covers and front matter are not lessons.
- [x] Science (`c4-science`): all 11 chapters and glossary across 151 printed pages (glossary pp. 149-151 included with chapter 11), key-idea and observation steps, chicken life cycle / moon phases / water cycle drawing steps, 110 chapter-specific questions (germination & pollination, health & hygiene, first aid, matter & changes, energy, motion & force, natural resources, universe & Bangladesh Satellite-1, weather & water cycle, ICT & Scratch block coding), bilingual parent notes and `public/covers/c4-science.webp` shelf thumbnail.
- [x] Extracted 158 WebP pages from `books/class4/6. Elementary Science TB BV Class IV for 29-09-2025_compressed.pdf`. PDF page 7 is printed page 1; printed pages 149-151 are the glossary (`শব্দকোষ`). Covers and front matter are not lessons.
- [x] Global Studies (`c4-bgs`): all 14 chapters and glossary across 116 printed pages (glossary p. 116 included with chapter 14), key-idea and observation steps, Asia map & Bangladesh landform map drawing steps on pp. 49 and 78, 140 chapter-specific questions (environment, religious harmony, gender equality, ethnic communities, 1952-1970 Liberation War background, cultural festivals, Asia diversity, civic rights, moral values, Bangladesh geography, census & density, labour & professions, thrift & saving, disaster readiness), bilingual parent notes and `public/covers/c4-bgs.webp` shelf thumbnail.
- [x] Extracted 122 WebP pages from `books/class4/5. BGS Class Four, BV outline 25.09.25_compressed.pdf`. PDF page 6 is printed page 1; printed page 116 is the glossary (`শব্দভাণ্ডার`). Covers and front matter are not lessons.
- [x] Religion (`c4-religion`): all 5 chapters across 76 teaching pages, key-idea and discussion steps, tree-planting and nature drawing step on p. 72, 60 chapter-specific questions (Asmaul Husna, Imane Mufassal, Ahkam of salah, Madd & Tashdid, Surah Al-Quraish, Prophets Ibrahim and Musa, Prophet Muhammad's childhood and Hilful Fuzul, Caliphs Umar and Hazrat Aisha, moral qualities and patriotism, religious harmony and Charter of Madinah, love for living beings and biodiversity), bilingual parent notes and `public/covers/c4-religion.webp` shelf thumbnail. All six Class 4 subjects are now live.
- [x] Extracted 82 WebP pages from `books/class4/4. Islam-4 BV outline 23.09.25_compressed.pdf`. PDF page 6 is printed page 1; printed page 76 ends Chapter 5. Covers and front matter are not lessons.

## Done

- [x] Page images for all eighteen books (2,151 PDF page images), lazy-loaded and cached for offline use.
- [x] Table of contents for all eighteen books; every lesson opens its book pages.
- [x] Book map with progress and stars per lesson; lessons unlock in order (a grown-up can open all).
- [x] Lesson player: book pages, steps, quiz, result (stars, points, grade).
- [x] Page and part buttons (2026-12-17): on a step with several book pages the main orange button reads "Next page"
  and turns the page; on the last page it becomes "Next part" (or "Finish"). Beside it a skip button goes straight
  to the next part, and Back turns back a page first. On a desktop the notes, Quiz and "Next part" (with the next
  part's name) sit in a card in the side panel; on phones they are round icon buttons in the bottom row. The panel's
  page arrows and the main button share one page number. The quiz has Back and a quiet skip button ("Next part",
  or "Finish" when the quiz is last); skipping does not count the lesson as finished or open the next one.
- [x] Quiz answers fill the full width on a desktop: one column per answer up to four (rows of 3 or 4 beyond), and a
  row that is not full is centred, on phones too (`.quiz-choices`).
- [x] Mobile and desktop reader layouts, zoom, page turning, drawing mode on any page.
- [x] Whole-book page jump & Contents navigation (2026-12-17): editable page-number field (accepting both Bangla and English digits) in the book reader controls and on each book's Contents page (`/book/:bookId`) jumps to any printed page `1..lastPage` (opening its lesson directly if unlocked, or a clean whole-book page reader at `/book/:bookId/page/:pageNo` if locked); an explicit Contents (`সূচিপত্র`) button inside every chapter (desktop side panel and mobile/step top bar) returns directly to `/book/:bookId`.
- [x] Quizzes for every lesson of all eighteen books (3,719 questions).
- [x] Interactive steps for every Bangla, English, Science, Global Studies and Religion lesson.
- [x] Interactive steps for every Math lesson (16 math step kinds, 1 to 3 steps per lesson) (2026-12-15).
- [x] Word bank for Bangla with word families per letter and category.
- [x] Teach mode: a grown-up can open any lesson and log what was taught.

### Learning engine

- [x] Leitner spaced repetition (boxes 0 to 5); wrong answers come back 2 to 3 questions later and on later days.
- [x] Daily review across all books (`/review`), practice mode when nothing is due.
- [x] Points, stars (1 to 3 per lesson), streaks, grades. Since 2026-12-17 the Bangladeshi letter grades: A+ 80 to 100, A 70 to 79, A- 60 to 69, B 50 to 59,
  C 40 to 49, D 33 to 39, F 0 to 32 (`gradeBands` in `src/lib/srs.ts`; the Gradebook shows the scale).
- [x] Gradebook (`/grades`) for the learner's class, all quizzes page (`/quizzes`), quiz history.
- [x] Reset that also clears the copy in the account.

## Not done

### Math interactive steps

Components in `src/components/lesson/math/` (shared rounds, answer buttons and blocks in `kit.tsx`), step types
`MathStep` in `types.ts`, default titles and the data check in `src/content/curriculum/mathSteps.ts`. Each step
has a few rounds, speaks its prompt, gives gentle feedback and ends with "play again". Steps and teacher notes
are in `lessons/c1-math.ts`, `lessons/c2-math.ts` and `lessons/c3-math.ts`, one entry per lesson with its book pages.

Step kinds:

- [x] `count`: tap each object to count it, then pick the number (2026-12-15)
- [x] `compare`: tap the picture that has more or fewer, or is bigger, taller, heavier (2026-12-15)
- [x] `sign`: greater, less or equal, with objects or tens-and-ones blocks (2026-12-15)
- [x] `numberLine`: a frog hops along a number line, one tap per hop (2026-12-15)
- [x] `addTake`: add and take away with objects up to 20; with blocks above, making tens and breaking tens or
  hundreds (2026-12-15)
- [x] `bond`: number bonds, whole and two parts, one hidden (2026-12-15)
- [x] `placeValue`: build a number with hundreds, tens and ones, or bundle loose sticks in tens (2026-12-15)
- [x] `shapes`: find every round, three-cornered or four-cornered shape or thing (2026-12-15)
- [x] `pattern`: fill the gaps of a row (picture patterns, number chains, number names, days, months) (2026-12-15)
- [x] `money`: pay an exact amount with drawn taka coins and notes (2026-12-15)
- [x] `clock`: read the clock, or set the hour hand (2026-12-15)
- [x] `measure`: length with units, heavier on a balance, cups to fill a jug (2026-12-15)
- [x] `groups`: the same number on each plate, repeated adding and times (2026-12-15)
- [x] `pairs`: pair things two by two, even or odd (2026-12-15)
- [x] `ordinal`: first to fifth from the left or the right (2026-12-15)
- [x] `tally`: sort things into rows of tally marks, then find the most (2026-12-15)

Lessons (1 to 3 math steps each, plus a teacher note):

- [x] Class 1 Math lessons 1-6 (2026-12-15)
- [x] Class 1 Math lessons 7-12 (2026-12-15)
- [x] Class 1 Math lessons 13-18 (2026-12-15)
- [x] Class 2 Math lessons 1-7 (unit 1, numbers and place value) (2026-12-15)
- [x] Class 2 Math lessons 8-14 (adding, taking away, multiplying) (2026-12-15)
- [x] Class 2 Math lessons 15-22 (shapes, patterns, measuring, money, data) (2026-12-15)
- [x] Class 3 Math chapters 1-13 (2026-12-17)
- [x] `content.test.ts`: every math lesson has 1 to 3 math steps with valid data and a teacher note (2026-12-15)
- [ ] Owner check: play each math lesson's steps against the printed pages.
- [ ] Later: reuse the step components as free-play games in the Math module (`src/modules/math/MathGames.tsx`).

### Explore further per lesson

- [ ] 1 to 3 optional, harder challenges per lesson (only 4 Class 1 Bangla lessons have them). See
  [explore.md](explore.md).

### Teacher notes

- [x] Short notes for the grown-up on each lesson: what to say, what to point at, a game to play away from the
  screen. 319 of 319 lessons have them (Bangla and English in [teacher-notes.md](../archive/teacher-notes.md), Math, Science and Global Studies with
  their lesson files). (2026-12-17)

### Owner review

- [ ] The owner checks the lesson text, words and quiz answers against the printed books. Suggested order:
  Class 1 Bangla, Class 1 Math, Class 1 English, then Class 2. Record each finished book here with the date.

### Smaller ideas

- [ ] Tap a word on the book page to hear it (hotspots on page images).
- [ ] Dialogue step for English (two voices).

### Book page buttons (2026-12-16)

- [x] On each book page, Start or Continue and Gradebook sit side by side as two equal buttons (filled and
  outlined), on phones and desktop, instead of a button with a text link on the next line.

### Standalone textbook PDF importer (2026-12-17)

- [x] Added `scripts/import-book.mjs` (`npm run book:import`) + `scripts/lib/bookImport.mjs` + `scripts/lib/pdfRender.mjs` so adding a new textbook PDF or updating an existing book for a new edition year extracts WebPs (`public/books/<id>/pNNN.webp`), creates `public/covers/<id>.webp`, partitions chapters from a plain-text/JSON TOC (`@unit` supported), and updates `scripts/extract-pages.mjs`, `types.ts`, `shelf.ts`, and `books.ts` without manual code edits or an LLM; updated `content.test.ts` so page-only imported books pass page/TOC/image checks before optional interactive lessons are authored.

### Automatic textbook pipeline (2026-12-18)

- [x] `npm run book:build` makes a complete book from a PDF with no hand edits:
  - page images and cover;
  - OCR, page offset, chapters from the contents page;
  - rule-based steps, quizzes and parent notes, with an optional cached AI pass.
  Generated books live in `src/content/generated/<id>/` and load automatically. The importer above remains the
  manual fallback. Details and status: [content-pipeline.md](content-pipeline.md).
- [x] Admin Content section (`#/admin/content`): upload a PDF from any device, follow the build, review and edit
  the draft, publish, and restore an older version.
- [x] Class 5 Bangla (`c5-bangla`) built from its PDF: 23 chapters, 200 questions. It waits for the owner's
  check before it is committed.
- [ ] Class 5: the other five subjects when their PDFs are supplied.


## Content quality revision (2026-12-18)

- [~] Audit all six generated Class 5 books against cached OCR and source pages; correct chapter boundaries, incomplete generation, question answers and extracted text.
- [ ] Run content checks across the full catalogue and verify revised books in both languages on phone and desktop.
- [ ] Record reviewed coverage and remaining source-review limitations. No paid generation calls.
