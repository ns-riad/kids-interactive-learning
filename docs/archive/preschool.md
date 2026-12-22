# Pre-School (class 0, ages 1 to 6)

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-15.

Play-first learning before Class 1: letters, numbers, shapes, rhymes and short quizzes, in four subjects.

## Where things are

| What | Where |
|---|---|
| Subjects and activities (ids, paths, ages, linked lessons) | `src/content/activities.ts` |
| Pre-School home and subject pages | `src/pages/PreSchool.tsx`, `src/pages/ModuleHub.tsx` |
| Letter games, math games, rhymes | `src/modules/letters/`, `src/modules/math/MathGames.tsx`, `src/modules/rhymes/` |
| Shared "pick the answer" game | `src/components/Quiz.tsx` (rounds rebuilt from a seed when the language changes) |
| Graded quizzes (about 450 questions) | `src/content/preschool-quiz.ts`, `src/pages/PreschoolQuiz.tsx` (route `/preschool/quiz/:id`) |
| Grades and progress | `src/lib/preschool.ts` |

## Done

- [x] Pre-School is a class (classNo 0): shelf on the home page before Class 1, chosen per learner profile.
- [x] Age bands 1 to 3 and 4 to 6 (the old 7 to 10 band was merged into 4 to 6).
- [x] Bangla: vowels, consonants, tracing, hear and find, picture to letter.
- [x] English: A to Z, tracing, hear and find, picture to letter.
- [x] Math: Bangla numbers (moved from Bangla on 2026-12-22, `#/preschool/bangla/numbers` redirects), Trace numbers
  (Bangla ০ to ৯ and English 0 to 9, `math-trace`), counting, shapes, patterns, adding and taking away, odd one
  out, brain puzzles.
- [x] Rhymes in Bangla and English, read aloud line by line.
- [x] Six graded quizzes (Bangla vowels, consonants; English letters; Math, numbers; Rhymes), 10 questions a run,
  in the gradebook, all quizzes, review, Teach now and reports.
- [x] Game rounds counted and graded (`play` in progress); cards show clear counts.
- [x] Switching language mid-game changes the question at once (same question, new language).

## Not done

- [ ] Voice clips for the Pre-School quiz prompts (231 clips): see [voice.md](../plans/voice.md).
- [x] More picture words for the 1 to 3 age band (very first words: family, body, colours) (2026-12-15).
  "First words" in Bangla (`bn-words`) and English (`en-words`): `src/content/first-words.ts`, `src/modules/words/FirstWords.tsx`.
  - [x] Words list: 44 words in family, body, colours, things around me, animals (2026-12-15)
  - [x] Gallery: tap a picture to hear the word, each new word gives a star (2026-12-15)
  - [x] "Find the picture" round: hear the word, tap its picture, graded rounds (2026-12-15)
  - [x] Registry, routes and grading (cards opened plus rounds) (2026-12-15)
  - [x] Browser check at 390 and 1280 px, Bangla and English (2026-12-15)
- [x] Colour and shape sorting game (drag to the right basket) (2026-12-15).
  `math-sort`: `src/modules/math/sorting.ts` (rounds, levels), `src/modules/math/SortGame.tsx` (screen).
  - [x] Game logic: rounds by colour, shape and kind, tests in `sorting.test.ts` (2026-12-15)
  - [x] UI: drag with mouse or touch, or tap an item then tap a basket; gentle wobble on a wrong basket (2026-12-15)
  - [x] Levels: 6 levels, start by age band, two clean rounds move up a level (2026-12-15)
  - [x] Registry and grading: rounds counted with playRound, gradebook, Teach now, reports (2026-12-15)
  - [x] Route `/preschool/math/sort` (2026-12-15)
  - [x] Browser check at 390 and 1280 px, Bangla and English, mouse and touch drag (2026-12-15)
