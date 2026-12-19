# Teacher notes

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-17.

A short note for the grown-up on every lesson of the Bangla and English books: what to say or ask, what to
point at on the page, and one simple activity away from the screen. Each note has a Bangla and an English
version and opens from the person button on the book-page step of the lesson player.

## Where things are

| What                                    | Where                                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------------------- |
| Notes per lesson, by book               | `src/content/curriculum/notes/<bookId>.ts` (a map from lesson number to `{ bn, en }`)       |
| All notes by book                       | `src/content/curriculum/notes/index.ts`                                                     |
| Merged into each lesson                 | `lessonsOf` in `src/content/curriculum/index.ts` (a note written inside a lesson file wins) |
| Older notes written inside lesson files | Class 1 Bangla lessons 1, 2, 5, 7, 9, 19 and 54                                             |
| Check that every lesson has a note      | `src/content/curriculum/notes/notes.test.ts`                                                |
| Shown in                                | `src/pages/LessonPlayer.tsx` (book-page step, person button)                                |

## Progress

### Class 1 Bangla (`c1-bangla`, 54 lessons)

- [x] Class 1 Bangla lessons 1-10 (2026-12-15)
- [x] Class 1 Bangla lessons 11-20 (2026-12-15)
- [x] Class 1 Bangla lessons 21-30 (2026-12-15)
- [x] Class 1 Bangla lessons 31-40 (2026-12-15)
- [x] Class 1 Bangla lessons 41-54 (2026-12-15)

### Class 1 English (`c1-english`, 39 lessons)

- [x] Class 1 English lessons 1-10 (2026-12-15)
- [x] Class 1 English lessons 11-20 (2026-12-15)
- [x] Class 1 English lessons 21-30 (2026-12-15)
- [x] Class 1 English lessons 31-39 (2026-12-15)

### Class 2 Bangla (`c2-bangla`, 29 lessons)

- [x] Class 2 Bangla lessons 1-10 (2026-12-15)
- [x] Class 2 Bangla lessons 11-20 (2026-12-16)
- [x] Class 2 Bangla lessons 21-29 (2026-12-16)

### Class 2 English (`c2-english`, 51 lessons)

- [x] Class 2 English lessons 1-10 (2026-12-16)
- [x] Class 2 English lessons 11-20 (2026-12-16)
- [x] Class 2 English lessons 21-30 (2026-12-16)
- [x] Class 2 English lessons 31-40 (2026-12-16)
- [x] Class 2 English lessons 41-51 (2026-12-16)

### Checks

- [x] Test: every lesson of the four books has a Bangla and an English note, with no long dash, in `src/content/curriculum/notes/notes.test.ts` (2026-12-16)
- [x] Note seen in the lesson player in the browser (Bangla 390 px, English 1280 px; 2026-12-16)

### Class 3 Bangla (`c3-bangla`, 29 lessons)

- [x] Notes for all 29 lessons in Bangla and English, stored alongside their activities in `lessons/c3-bangla.ts` (2026-12-17).
- [x] Guidance for discussion, creative writing, respectful inclusion and safe offline practice; the last lesson explains the glossary and uses fictional details for form practice.
- [x] Included in the bilingual teacher-note coverage checks (2026-12-17).

### Class 3 English (`c3-english`, 41 lessons)

- [x] Bilingual parent notes for all 41 lessons in `lessons/c3-english.ts` (2026-12-17).
- [x] Conversation role-play, number cards, phonics listening, story retelling, grammar and creative writing support. Instructions lesson uses a paper thermometer model; family and festival discussions allow different experiences.
- [x] Included in the bilingual teacher-note coverage checks (2026-12-17).
