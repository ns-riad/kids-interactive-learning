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

Lesson step kinds available today: `letters`, `words`, `read`, `trace`, `draw` (the book-page step comes first
automatically). Each lesson ends with a quiz (6 to 10 questions picked from its bank).

## Status per book

Counted from the code on 2026-12-15.

| Book | Lessons | Steps | Quiz | Questions | Explore items | Teacher notes |
|---|---|---|---|---|---|---|
| Class 1 Bangla (`c1-bangla`) | 54 | 54 | 54 | 582 | 4 | 7 |
| Class 1 English (`c1-english`) | 39 | 39 | 39 | 412 | 0 | 0 |
| Class 1 Math (`c1-math`) | 18 | 3 | 18 | 208 | 0 | 2 |
| Class 2 Bangla (`c2-bangla`) | 29 | 29 | 29 | 202 | 0 | 0 |
| Class 2 English (`c2-english`) | 51 | 51 | 51 | 491 | 0 | 0 |
| Class 2 Math (`c2-math`) | 22 | 1 | 22 | 186 | 0 | 1 |
| **Total** | **213** | **176** | **213** | **2,081** | **4** | **10** |

## Done

- [x] Page images for all six books (627 pages), lazy-loaded and cached for offline use.
- [x] Table of contents for all six books; every lesson opens its book pages.
- [x] Book map with progress and stars per lesson; lessons unlock in order (a grown-up can open all).
- [x] Lesson player: book pages, steps, quiz, result (stars, points, grade).
- [x] Mobile and desktop reader layouts, zoom, page turning, drawing mode on any page.
- [x] Quizzes for every lesson of all six books (2,081 questions).
- [x] Interactive steps for every Bangla and English lesson.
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

- [ ] New step kinds for Math: count objects, compare (more, fewer, equal), number line, add and take away with
  objects, place value (tens and ones), shapes, money, time, measuring.
- [ ] Use them in the 15 Class 1 Math lessons and 21 Class 2 Math lessons that have only book pages and a quiz.
- [ ] Reuse the round makers in `src/modules/math/MathGames.tsx` where they fit.

### Explore further per lesson

- [ ] 1 to 3 optional, harder challenges per lesson (only 4 Class 1 Bangla lessons have them). See
  [explore.md](explore.md).

### Teacher notes

- [ ] Short notes for the grown-up on each lesson: what to say, what to point at, a game to play away from the
  screen. 10 of 213 lessons have them.

### Owner review

- [ ] The owner checks the lesson text, words and quiz answers against the printed books. Suggested order:
  Class 1 Bangla, Class 1 Math, Class 1 English, then Class 2. Record each finished book here with the date.

### Smaller ideas

- [ ] Tap a word on the book page to hear it (hotspots on page images).
- [ ] Dialogue step for English (two voices).
