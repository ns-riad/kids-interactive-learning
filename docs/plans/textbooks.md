# Textbooks, lessons and the learning engine

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-15.

The six NCTB textbooks as an interactive book: every page in book order, every lesson with a short learning
path and a quiz, and a learning loop that brings back what the child got wrong.

## Where things are

| What | Where |
|---|---|
| Book list, tables of contents, page offsets | `src/content/curriculum/books.ts` |
| Lesson content per book | `src/content/curriculum/lessons/<bookId>.ts` (Class 1 Bangla also `c1-bangla-2.ts`) |
| Generated steps and quizzes | `banglaGen.ts`, `englishGen.ts`, `mathGen.ts`, `quizBuilders.ts` |
| Types (Book, Lesson, Step, QuizItem) | `src/content/curriculum/types.ts` |
| Look-ups (`bookById`, `lessonsOf`, `pageUrl`, `quizItemById`) | `src/content/curriculum/index.ts` |
| Word bank (word families per letter) | `src/content/wordbank/bn.ts` |
| Page images (WebP, by PDF page) | `public/books/<bookId>/pNNN.webp`, made by `scripts/extract-pages.mjs` |
| Book map, lesson player, reader, steps | `src/pages/BookMap.tsx`, `src/pages/LessonPlayer.tsx`, `src/components/BookPageView.tsx`, `src/components/lesson/Steps.tsx` |
| Quiz runner | `src/components/QuizSession.tsx` |
| Spaced repetition, grades | `src/lib/srs.ts`, `src/lib/grades.ts` |
| Content checks | `src/content/curriculum/content.test.ts` |

Lesson step kinds available today: `letters`, `words`, `read`, `trace`, `draw`, and 16 math kinds (see "Math
interactive steps" below); the book-page step comes first automatically. Each lesson ends with a quiz (6 to 10 questions picked from its bank).

## Status per book

Counted from the code on 2026-12-15.

| Book | Lessons | Steps | Quiz | Questions | Explore items | Teacher notes |
|---|---|---|---|---|---|---|
| Class 1 Bangla (`c1-bangla`) | 54 | 54 | 54 | 582 | 4 | 54 |
| Class 1 English (`c1-english`) | 39 | 39 | 39 | 412 | 0 | 39 |
| Class 1 Math (`c1-math`) | 18 | 18 | 18 | 208 | 0 | 18 |
| Class 2 Bangla (`c2-bangla`) | 29 | 29 | 29 | 202 | 0 | 29 |
| Class 2 English (`c2-english`) | 51 | 51 | 51 | 491 | 0 | 51 |
| Class 2 Math (`c2-math`) | 22 | 22 | 22 | 186 | 0 | 22 |
| **Total** | **213** | **213** | **213** | **2,081** | **4** | **213** |

## Done

- [x] Page images for all six books (627 pages), lazy-loaded and cached for offline use.
- [x] Table of contents for all six books; every lesson opens its book pages.
- [x] Book map with progress and stars per lesson; lessons unlock in order (a grown-up can open all).
- [x] Lesson player: book pages, steps, quiz, result (stars, points, grade).
- [x] Mobile and desktop reader layouts, zoom, page turning, drawing mode on any page.
- [x] Quizzes for every lesson of all six books (2,081 questions).
- [x] Interactive steps for every Bangla and English lesson.
- [x] Interactive steps for every Math lesson (16 math step kinds, 1 to 3 steps per lesson) (2026-12-15).
- [x] Word bank for Bangla with word families per letter and category.
- [x] Teach mode: a grown-up can open any lesson and log what was taught.

### Learning engine

- [x] Leitner spaced repetition (boxes 0 to 5); wrong answers come back 2 to 3 questions later and on later days.
- [x] Daily review across all books (`/review`), practice mode when nothing is due.
- [x] Points, stars (1 to 3 per lesson), streaks, grades (A 90%+, B 75%+, C 60%+).
- [x] Gradebook (`/grades`) for the learner's class, all quizzes page (`/quizzes`), quiz history.
- [x] Reset that also clears the copy in the account.

## Not done

### Math interactive steps

Components in `src/components/lesson/math/` (shared rounds, answer buttons and blocks in `kit.tsx`), step types
`MathStep` in `types.ts`, default titles and the data check in `src/content/curriculum/mathSteps.ts`. Each step
has a few rounds, speaks its prompt, gives gentle feedback and ends with "play again". Steps and teacher notes
are at the end of `lessons/c1-math.ts` and `lessons/c2-math.ts`, one entry per lesson with its book pages.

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
- [x] `content.test.ts`: every math lesson has 1 to 3 math steps with valid data and a teacher note (2026-12-15)
- [ ] Owner check: play each math lesson's steps against the printed pages.
- [ ] Later: reuse the step components as free-play games in the Math module (`src/modules/math/MathGames.tsx`).

### Explore further per lesson

- [ ] 1 to 3 optional, harder challenges per lesson (only 4 Class 1 Bangla lessons have them). See
  [explore.md](explore.md).

### Teacher notes

- [x] Short notes for the grown-up on each lesson: what to say, what to point at, a game to play away from the
  screen. 213 of 213 lessons have them (Bangla and English in [teacher-notes.md](teacher-notes.md), Math with
  the Math steps above). (2026-12-16)

### Owner review

- [ ] The owner checks the lesson text, words and quiz answers against the printed books. Suggested order:
  Class 1 Bangla, Class 1 Math, Class 1 English, then Class 2. Record each finished book here with the date.

### Smaller ideas

- [ ] Tap a word on the book page to hear it (hotspots on page images).
- [ ] Dialogue step for English (two voices).

### Book page buttons (2026-12-16)

- [x] On each book page, Start or Continue and Gradebook sit side by side as two equal buttons (filled and
  outlined), on phones and desktop, instead of a button with a text link on the next line.
