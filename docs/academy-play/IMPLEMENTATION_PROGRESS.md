# Live quiz: implementation progress

Part of the [master plan](../../MASTERPLAN.md).

## Phase 1: live quiz (complete)

Built in `src/play/`, rules in `firestore.rules`, tests in `src/play/**/*.test.ts`, `tests/rules/` and `tests/e2e/`.

### Verification

| Check | Result |
|---|---|
| Unit tests (`npx vitest run src/play`) | 34 passed: scoring, marking of every type, statistics, PINs and names, imports, CSV escaping and BOM, report tables, Excel round trip |
| Rules tests on the emulator (`tests/rules`) | 16 passed: one answer only, deadline, wrong question, forged time, after a pause, key hidden from players, host-only changes, removed players, joining rules, creating a game with its key |
| End-to-end on the emulator (`npm run test:e2e`) | Passed, 45 checks, no page errors (details below) |
| `npx tsc -b`, `npm run lint`, `npm run build` | Pass (lint: warnings only) |

### The end-to-end run (the addendum's 20 steps)

1. The teacher signs in.
2. They open the editor from the Live quiz card in the teacher's room and type a question.
3. They import 7 questions from the CSV template (every type) and 5 from a book lesson.
4. They set the scoring (streak bonus on) and a time for every question; the quiz autosaves.
5. They publish and host with typed nicknames.
6. A 6-digit PIN appears; the QR code holds the real join link; the game the players can read holds no answers.
7. The projector screen shows the PIN. 3 guests join in separate browsers: one by link, one by PIN on `/play`, one on the join page.
8. The host starts the game.
9. All players see the same question with a running countdown.
10. Players answer every type. A second answer is refused by the server.
11. "Correct!" with points is shown; the distribution and leaderboard appear.
12. The host moves through all 13 questions:
    - one player reloads in the middle of a question and is back in it;
    - another goes offline and back;
    - one question is ended early;
    - one is paused, given +10 s and resumed, and the timer moves on correctly.
13. A missed question counts as unanswered.
14. The game ends and the podium shows the top three.
15. The report opens.
16. The CSV downloads with a BOM and Bangla text.
17. The Excel file has 7 sheets. Answers, unanswered counts, response times (from the server timestamps), ranks and scores match the stored data, and score percentages stay within 0 to 100.
18. A PDF is printed from the print page.
19. Google Sheets is not tested (it needs the real API, see DEPLOYMENT).
20. The game is listed in past reports, and a new player cannot join the ended game.

### Bugs found by the end-to-end run and fixed

- Creating a game was refused: the answer key is written in the same transaction as the game, and the rule
  checked the game before it existed. It now uses `getAfter`. A rules test covers it.
- Every answer after a pause was refused: the time left had a fraction of a millisecond, and the rule needs a
  whole number. Times are rounded and the rule accepts both. A rules test covers it.
- "+10 seconds" while paused restarted the question; it now stays paused.
- The new-quiz editor re-rendered forever, and the report page reloaded its data on every render (effects
  depended on a function that changes identity each render).
- Score % could pass 100% with the streak bonus; the maximum now includes the best possible bonus.
- Confetti from the podium carried over into the printed report.
- The print page opened in a new tab without the grown-up check passed; it now opens in the same tab with a
  back button.

### Owner's one-time steps

See `DEPLOYMENT.md`: turn on anonymous sign-in, deploy the rules, and (optionally) enable the Google Sheets API.

## Fixes after Phase 1

- 2026-12-14: the editor shows why a save failed and why hosting is not available yet.
- 2026-12-15: editor toolbar in two aligned rows (four equal columns on desktop, two on phones); the editor fits
  a phone screen; report download buttons and tabs in an even grid; answer charts no longer overlap the text
  above them; bar charts keep a sensible size; the print page fits phones and stacks its charts.

## Next

Phase 2b (more question types). See `IMPLEMENTATION_PLAN.md`.
