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
- [x] Bangla: vowels, consonants, numbers, tracing, hear and find, picture to letter.
- [x] English: A to Z, tracing, hear and find, picture to letter.
- [x] Math: counting, shapes, patterns, adding and taking away, odd one out, brain puzzles.
- [x] Rhymes in Bangla and English, read aloud line by line.
- [x] Six graded quizzes (Bangla vowels, consonants, numbers; English letters; Math; Rhymes), 10 questions a run,
  in the gradebook, all quizzes, review, Teach now and reports.
- [x] Game rounds counted and graded (`play` in progress); cards show clear counts.
- [x] Switching language mid-game changes the question at once (same question, new language).

## Not done

- [ ] Voice clips for the Pre-School quiz prompts (231 clips): see [voice.md](voice.md).
- [ ] More picture words for the 1 to 3 age band (very first words: family, body, colours).
- [ ] Colour and shape sorting game (drag to the right basket).
