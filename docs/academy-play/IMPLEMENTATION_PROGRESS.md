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

## Phase 2b: more question types (complete, 2026-12-16)

Each type has: editor fields with validation (`components/TypeEditors.tsx`), a player view and a host and
big-screen view with its own reveal (`components/NewTypes.tsx`), marking with partial credit in the pure engine
(`engine/questions.ts`), report columns, spreadsheet import (`engine/importRows.ts`, template updated) and unit
tests (`engine/newtypes.test.ts`). The end-to-end test plays every new type.

- [x] 2026-12-16 Fill in the blanks: typed, up to 6 blanks, several accepted words per blank (`[sun|Sun]`); also covers sentence completion. Credit per blank.
- [x] 2026-12-16 Numerical answer: typed number (Bangla digits and a decimal comma accepted), allowed difference, optional unit; half credit up to twice the difference. Distinct from the slider.
- [x] 2026-12-16 Pair matching: tap a left item, then its match; the right side is always mixed up and never starts lined up. Credit per pair.
- [x] 2026-12-16 Sorting into groups: 2 to 4 groups, up to 8 items, a group chosen for each item. Credit per item.
- [x] 2026-12-16 Pin on a picture: an emoji, a book picture or a small uploaded picture (shrunk to a JPEG of at most about 140 KB and kept in the quiz; a quiz may hold about 650 KB of pictures, inside Firestore's 1 MiB). The board is always 4 by 3 so a spot is the same place on every screen; arrow keys move the pin. Fading credit just outside the circle. The reveal shows the circle and every player's pin.
- [x] 2026-12-16 Listen and answer (audio): the text is read aloud with the device voice (`speak()`) on every phone and on the big screen when the question opens, with a big Listen button; answered like a quiz.
- [x] 2026-12-16 Firestore rules: answer lists may hold up to 8 items, each a number or a word of at most 40 letters (no objects, no long text); rules tests added.

Report additions: a "Right per part" column in Question Analysis (each blank, pair or item, or the average
distance for number and pin questions); the report page and print page show the same per part, and pin
questions show a picture with every pin.

### Verification (2026-12-16)

| Check | Result |
|---|---|
| Unit tests (`npx vitest run src/play`) | 56 passed (21 new for the six types, the import template and the report) |
| Rules tests (`tests/rules/play.rules.test.ts`) | 17 passed (1 new: answers of the new types, oversized lists, long words, objects) |
| End-to-end (`npm run test:e2e`) | Passed, 46 checks, no page errors; 19 questions including all six new types, each answered right and wrong |
| Browser check | Editor, player preview and big-screen preview of every new type at 390 px and 1280 px, Bangla and English: no horizontal overflow, no page errors |

## Phase 3: homework and solo practice (2026-12-16)

Works on the free Spark plan: no Cloud Functions. The server's clock and the security rules time each answer.

- [x] 2026-12-16 Homework: in the hosting dialog choose "Homework" and how long it stays open (1 hour, 1, 3 or
  7 days). Players join with the same PIN, QR code or link, at any time while it is open, and play alone at their
  own pace. Each question is opened by the player (`games/{id}/starts/{uid}_{q}`, stamped once with the server's
  time); the answer must arrive within that question's time limit (plus 1.5 s) and before the homework closes.
  A reload lands back on the same question with its clock still running. The host sees each player's progress
  and score so far, can close it early, and closing shares everyone's score and place with the players. The
  report, CSV, Excel, PDF and Google Sheets export are the same as for a live game (the summary says
  "Homework (self-paced)"). The right answers stay in the host-only key, so players get no right/wrong
  feedback during homework.
- [x] 2026-12-16 Solo practice: "Practise alone" on each quiz in the library plays it on this device (for
  example a parent handing the phone to a child): every answer is marked at once with the right answer and
  explanation, with points, partial credit and a summary at the end. Nothing is saved.
- [x] 2026-12-17 Long answers marked by the teacher: a new question type "Long answer (you mark it)". Players
  write up to 500 letters; the teacher may add a marking guide that only the host sees in a live game (it stays
  in the host-only key and is never revealed to players). At the reveal the host console lists every answer
  with Right (full points), Partly (half) and Not right; each mark is saved in `games/{id}/secret/marks` and the
  scores are shared again at once, so each player's screen moves from "Sent! Your teacher will read and mark
  it" to the result. Marking can also be done or changed later on the report page ("Mark long answers", with a
  count still to mark); homework shows the count and points there. Speed does not count, and an unmarked
  answer scores 0 and counts as neither right nor wrong ("To mark" in the exports). Automatic progression waits
  on a long-answer question. Solo practice shows the guide after answering and the learner marks their own
  answer. The question gets at least 2 minutes (also when "Apply to all" sets a shorter time). Spreadsheet
  import: type `open` (or long, essay, reflection) with a `Guide` column; the template has an example row.
- [ ] Live-quiz questions in the site's spaced-repetition review (not started; the profile link came in Phase 7,
  but saved results do not hold the questions yet)

### Verification (2026-12-16)

| Check | Result |
|---|---|
| Unit tests (`npx vitest run src/play`) | 59 passed (3 new for practice) |
| Rules tests (`tests/rules/play.rules.test.ts`) | 23 passed (6 new for homework: own-pace answers, forged or missing starts, time limit, closing, late joining, at most a week) |
| Homework end-to-end (`node tests/e2e/homework.e2e.mjs`, same setup as the live test) | Passed, 20 checks, no page errors: hosting as homework, two players at their own pace, a question timing out, a late answer refused by the server, a reload mid-way, host progress, closing and shared scores, the report, joining after closing refused, solo practice right, wrong and summary |
| Live end-to-end (`npm run test:e2e`) | Still passes, 46 checks |
| Browser check | Library, hosting dialog and practice at 390 px and 1280 px in English and Bangla, switching language on the page: no horizontal overflow, no page errors |

### Results card (2026-12-16)

The player's score and place (homework results, end of a live game, leaderboard between questions) now
show as two even tiles from one shared `ScoreCard` in `src/play/components/ui.tsx`. The place reads
"1 / 1" and never breaks apart; checked at 360 px and 900 px in Bangla and English with 1 and 5 digit scores.

### Verification: long answers (2026-12-17)

| Check | Result |
|---|---|
| Unit tests (`npx vitest run`) | 231 passed (5 new: guide kept out of the public question, answer length, marks 1 / 0.5 / 0 and pending, no speed or negative points, import with guide) |
| Rules tests (`npm run test:rules`) | 60 passed (2 new: 500 letters only for a long-answer question, marks host-only) |
| Live end-to-end (`npm run test:e2e`) | Passed with a long-answer question: players wait for the mark, the host marks right, partly and not right, each player sees the result at once, the guide stays off the big screen, marks are in the host-only document, a later change on the report page updates the shared scores, exports agree with the board |
| Browser check | Editor, player, host marking, report marking and solo practice at 390 px and 1280 px in English and Bangla: no clipped text, no page errors |

## Phase 4: team mode (2026-12-17)

- [x] 2026-12-17 Team mode. In the hosting dialog choose "Teams" (2 to 6). Teams are named by colour (Team Red,
  Blue, Green, Yellow, Purple, Orange; Bangla লাল দল and so on). Players pick a team on the join form and may
  change it on their own phone while the game is still in the lobby; the security rules refuse a team number
  the game does not have and any change by a player after the start. The host's lobby shows a column per team:
  any player can be moved with a menu, and "Balance teams" evens them out (players keep their team where
  possible; the latest joiners of an oversized team move). A team's score is the average of its members' scores,
  so a small team can win; ties share a place. Team standings (animated bars in each team's colour) show on the
  host leaderboard, the big screen, every phone after each answer ("Team Blue, place 2") and between questions,
  and at the end with the winning team; homework shows them when it closes. The report summary, the print
  report and the exports (Team column, a Teams sheet, winning team in the summary) carry the teams. Games
  without teams are unchanged. Code: `engine/teams.ts`, `components/Teams.tsx`.

### Verification: team mode (2026-12-17)

| Check | Result |
|---|---|
| Unit tests (`src/play/engine/teams.test.ts`) | 11 passed: names, smallest team, balancing (keep, fill, even out, removed players), standings by average with empty teams and ties, report and export columns only in team mode |
| Rules tests (`npm run test:rules`) | 62 passed (2 new: picking a valid team, changing only in the lobby, host moves; no team in a game without teams) |
| Team end-to-end (`npm run test:e2e:teams`) | See below |

## Phase 4: series (tournaments) (2026-12-17)

- [x] 2026-12-17 Series. A series groups several games with a running total, for example the weekly quizzes of
  a course. In the hosting dialog, "Part of a series" picks an existing series or makes a new one by title; past
  games can be added later on the series page (`/play/series/:id`, up to 60 games), and a game can be taken out
  again (the game and its report stay). Each game also remembers its series, so its report links to the
  standings and "Play again" stays in the same series. Players have a new guest identity in every game, so they
  are matched by student ID when the game asked for one, otherwise by nickname (case and spacing ignored); the
  newest name is shown, and someone who joined one game twice keeps their better score. A missed game counts 0
  out of that game's maximum. Standings show each game's score, the total, the percent of the series maximum,
  games played and wins. "Bonus marks out of N" turns the percent into marks to two decimals. The Excel and
  CSV downloads have a Series Standings sheet (a column per game, total, percent, bonus), a Games sheet and an
  About sheet explaining the matching and the bonus formula. "Show full screen" presents the top three on a
  podium and the next seven for the class (Escape closes). Entry points: the live quiz home, My quizzes
  ("Series and bonus marks") and each report of a game in a series. Stored in `series/{id}`, readable and
  writable by its owner only (rules check the fields, at most 60 games, bonus 0 to 1000). Code:
  `engine/series.ts`, `export/seriesTables.ts`, `pages/Series.tsx`.

### Verification: series (2026-12-17)

| Check | Result |
|---|---|
| Unit tests (`src/play/engine/series.test.ts`) | 5 passed: matching by ID or name, totals in date order, missed games, ties, duplicates, removed players, bonus rounding, export columns |
| Rules tests (`npm run test:rules`) | 63 passed (1 new: owner only, field and size checks) |
| Series end-to-end (`npm run test:e2e:series`) | Passed: a new series made while hosting, a second game into it, a third added from the series page, players matched by ID under their newest name, bonus marks, the saved setting, the Excel file, full screen, 390 px without sideways scrolling, no page errors |

## Phase 4: best N of M games and the race view (2026-12-17)

- [x] 2026-12-17 Best N of M. On the series page, "Count the best" keeps each player's N best games by percent
  of that game's maximum (a missed game is 0 and goes first); totals, percent, ranking and bonus use only the
  counted games, and the left-out scores are struck through. Ranking is by percent, so players are compared
  fairly when the games differ in size. Saved as `bestOf` on the series (rules: whole number 0 to 60); the Excel
  and CSV files add a "Counted (best N)" column and an About line. Team totals across a series are not planned:
  teams are picked afresh in every game.
- [x] 2026-12-17 Race view. A new hosting option, "Show it as a race" (also a switch in the lobby), turns the
  leaderboard between questions into lanes: one lucide vehicle per player, or per team in team mode, that drives
  from where it stood before the question to its new place, so the biggest gains show at a glance. The finish
  line is the best possible score for the whole game. The big screen shows the top 6, the host the top 8, and a
  phone the top 5 plus the player's own lane, which is outlined. Reduced motion shows the positions without
  movement. Code: `engine/race.ts`, `components/Race.tsx`.

### Verification: best N of M and race view (2026-12-17)

| Check | Result |
|---|---|
| Unit tests | `series.test.ts` 6 passed (1 new: counted games, ranking by percent, export column); `race.test.ts` 5 passed (positions, clamping, no maximum, own lane added, one vehicle per lane) |
| Rules tests (`npm run test:rules`) | 63 passed (series test extended: `bestOf` 1 accepted, 61 and 1.5 refused) |
| End-to-end | `test:e2e` passed (race lanes for 3 players on host, big screen and phones, tokens in score order); `test:e2e:teams` passed (a lane per team, the player's own team outlined); `test:e2e:series` passed (best 2 of 3 strikes one game per player, a missed game first, setting saved); `test:e2e:homework` passed |
| Browser | Hosting dialog at 390 px and 1280 px in Bangla and English: the new option shows, no sideways scrolling, no page errors |

## Phase 4: class goal (cooperative mode) (2026-12-17)

- [x] 2026-12-17 Class goal. "Class goal" in the hosting dialog (live games only): no goal, or 50 to 90 percent
  together. After each question, once its scores are in, one bar on the host console, the big screen and every
  phone shows the class average as a percent of the best possible score so far, with the target marked on it
  and a short line: on track, nearly there (within 10 points) or how much is still needed. At the end it says
  "Goal reached" or the percent the class reached. Averages keep it fair for any class size, and it works with
  the leaderboard off for a game without ranking. Stored as `game.goal`; no rules change (game settings are the
  host's). Code: `engine/goal.ts`, `components/ClassGoal.tsx`.

### Verification: class goal (2026-12-17)

| Check | Result |
|---|---|
| Unit tests (`goal.test.ts`) | 3 passed: class average against the maximum so far, on track and reached, close only before the end, no players, no maximum, streak bonus above the maximum |
| End-to-end (`test:e2e`) | Passed: a 50% goal shows on host, big screen and 3 phones after question 3 (55%), and ends as not reached (46%) on host and phones; `test:e2e:teams`, `test:e2e:series`, `test:e2e:homework` passed |
| Browser | Hosting dialog at 390 px and 1280 px in Bangla and English: the choice and its help show, no sideways scrolling, no page errors |

## Phase 4: class journey (adventure mode), and the book question picker (2026-12-17)

- [x] 2026-12-17 Class journey. A hosting option (also a lobby switch) that shows a winding map after each
  question and at the end, on the host console, the big screen and every phone: one stop per question, a
  landmark icon on each stop the class has passed, and 0 to 3 stars from the share of the class right (3 from
  75%, 2 from 50%, 1 from 25%). Polls, word clouds, slides and skipped questions are rest stops without stars;
  the last stop is a castle. The host publishes the per-question percent on the board as `path` (no rules
  change: only the host writes the board). On the big screen the class goal and the journey sit side by side
  under the question during the reveal, so the question stays in view. Code: `engine/journey.ts`,
  `components/Journey.tsx`. Phase 4 is complete.
- [x] 2026-12-17 Questions from book lessons: two dropdowns side by side, Class and Book (in that class),
  instead of a button per book, on phones and desktops; "Select all" or "Clear all" for the book's lessons;
  lessons may be picked from several books and are added together; the last book is remembered.

### Verification: class journey and book picker (2026-12-17)

| Check | Result |
|---|---|
| Unit tests (`journey.test.ts`) | 3 passed: stars per share right, rest stops, totals, winding rows |
| End-to-end (`test:e2e`) | Passed: after question 4 the host, big screen and 3 phones show a 4-stop map whose stars match the board (67, 33, 67, 33% right = 6 stars); the end shows all 20 stops; `test:e2e:teams`, `test:e2e:series`, `test:e2e:homework` passed |
| Browser | Hosting dialog and the book picker at 390 px and 1280 px in Bangla and English: Class 1 to 3 and the six Class 3 books listed, Select all adds 145 questions, no sideways scrolling, no page errors |

## Template quiz and maths in questions (2026-12-17)

- [x] 2026-12-17 Template quiz. "New quiz from the template" in My quizzes opens a quiz with one complete,
  playable example of every question type (15), in the site's language; the teacher keeps the types they want
  and rewrites the questions and answers. In the editor, "From the template" adds chosen types to any quiz
  (an untouched blank question is replaced). The examples live in `engine/template.ts`, typed so that a new
  question type cannot be added without its example; a test checks every example is valid and publishable.
  The pin example uses a small built-in picture of four shapes. The editor now starts afresh (with its own
  undo history) whenever a different or new quiz opens.
- [x] 2026-12-17 Maths in questions (Phase 5). LaTeX between dollar signs, inline `$...$` or on its own line
  `$$...$$`, in question text, answers (every type that shows options) and explanations: on the host console,
  the big screen, phones, homework, solo practice, the preview and the report. `\$` is a plain dollar sign, and
  prices such as "$5 and $10" stay text. KaTeX (MIT licence) loads only when a text has maths (its own 77 kB
  chunk, precached for offline use); bad LaTeX shows in red instead of breaking the page; punctuation straight
  after a formula stays on its line. The editor shows a hint and a live preview. Code: `engine/math.ts`,
  `components/MathText.tsx`.

### Verification: template and maths (2026-12-17)

| Check | Result |
|---|---|
| Unit tests | `template.test.ts` 4 passed (every type has a valid, publishable example in both languages; fresh ids; chosen types); `math.test.ts` 3 passed (inline and display formulas, prices, escaped and unclosed dollars, plain text) |
| End-to-end (`npm run test:e2e:template`, new) | Passed: the template opens with 15 complete questions; the formula shows in the editor preview, the phone and big-screen previews, the host console and a player's phone; answering 4 to $2x + 3 = 11$ is marked right; no page errors |
| Browser | My quizzes, the template editor and the template panel at 390 px and 1280 px in Bangla and English: no sideways scrolling, no page errors |

## Maths answer question type (2026-12-17)

- [x] 2026-12-17 Maths answer (expression), the 16th question type (Phase 5). The player types an expression
  and any equivalent one is marked right, not only the same text. Two kinds: Boolean (digital logic; NOT as
  `A'`, `~A`, `!A` or `not A`, AND as `AB`, `A.B`, `A*B` or `and`, OR as `+`, `|` or `or`, XOR as `^`, `⊕` or
  `xor`; checked by full truth table, up to 12 variables) and algebra (implicit multiplication, powers,
  fractions, sqrt, sin, cos, tan, log, ln, exp, abs, pi; checked at 40 fixed sample points with a small
  tolerance). Bangla digits and the symbols × ÷ − · ² ³ are understood. The phone shows helper keys for awkward
  symbols, the answer as a formula while typing, and only sends an expression that can be read. The editor
  has the kind, the right expression with its formula and a "Try an answer" box that says whether an answer
  would be marked right. The reveal shows the right answer as a formula. Import: type `expr` (or `expression`,
  `maths answer`, `boolean`), with `algebra` in the unit column for algebra. The template has an XOR example.
  No rules change: answers are short strings. Code: `engine/expr.ts`.

### Verification: maths answer (2026-12-17)

| Check | Result |
|---|---|
| Unit tests | `expr.test.ts` 9 passed (De Morgan, absorption, every XOR notation, truth table, malformed input, LaTeX output, algebra equivalents and non-equivalents, marking through publish and evaluate in both kinds); 306 passed in all |
| Rules tests | 63 passed (unchanged) |
| End-to-end (`npm run test:e2e:template`) | Passed: the template has 16 questions; the editor shows the formula and judges trial answers ($(A+B)\overline{AB}$ right, $A + B$ wrong); on a phone "A +" shows an error with Submit disabled, "A xor B" shows $A \oplus B$ and is marked right for `A'B + AB'`; the host reveal shows the formula. Also run with the interface in English |
| Other suites | `test:e2e`, `test:e2e:teams`, `test:e2e:series`, `test:e2e:homework`: all passed |
| Browser | The phone pad at 390 px and the editor at 1280 px in Bangla and English: no sideways scrolling, no page errors |

## Truth table question type (2026-12-17)

- [x] 2026-12-17 Truth table (digital logic), the 17th question type (Phase 5). The teacher writes one Boolean
  expression with 1 to 4 variables; the table's inputs are its variables in alphabetical order, rows counting up
  from all 0, and the output column comes from the expression. Two kinds:
  - Fill in: players see the expression as a formula (it can be hidden when the question or a picture gives the
    circuit) and pick 0 or 1 on every row; Submit waits until every row is filled. Marked row by row, with
    partial credit when the quiz allows it. The reveal shows the right outputs and the share of players right on
    each row.
  - Write: players see the whole table and type an expression (the Maths answer pad, which only accepts the
    table's letters). Any expression with the same table is right; the reveal shows the teacher's expression.
  The editor shows the table as the expression is typed. Answers stay short strings (a filled-in column is
  "0110..."), so no rules change. Import: type `truth`, the expression in Accepted, `write` in Unit for the
  second kind; the sample spreadsheet now has Maths answer and truth table rows. The template has a fill-in
  example ($AB + C$). Code: `engine/truth.ts`, `components/Truth.tsx`.

### Verification: truth tables (2026-12-17)

| Check | Result |
|---|---|
| Unit tests | `truth.test.ts` 7 passed (table building, the 4-variable limit, reading an expression over the table's letters only, fill-in marking row by row with partial credit, hidden expression, write mode by meaning, import); 316 passed in all |
| Rules tests | 63 passed (unchanged) |
| End-to-end (`npm run test:e2e:template`) | Passed: the template has 17 questions; the editor builds the table of $AB + C$ and follows an edited expression; on a phone Submit waits for every row, one wrong row gives partial credit, and the host reveal shows the right column with 0% on that row and 100% on the others; in write mode a letter outside the table is refused and "A xor B" is marked right for 0110. Also run with the interface in English |
| Other suites | `test:e2e` (now plays the Maths answer and both truth table rows of the sample spreadsheet), `test:e2e:teams`, `test:e2e:series`, `test:e2e:homework`: all passed |
| Browser | The fill-in pad and the write pad at 390 px, the host reveal and the editor at 1280 px, in Bangla and English: no sideways scrolling, no page errors |

## Number line question type (2026-12-18)

- [x] 2026-12-18 Number line, the 18th question type (Phase 5). The teacher sets the start, end and step between
  marks (fractions such as 1/4 can be typed), the right value and an allowed margin. Options: place anywhere,
  not only on a mark (estimating; rounded to a thousandth of the line), label only the two ends, labels as
  fractions (a step of 1/2 to 1/12, drawn as stacked and mixed fractions with Bangla digits in Bangla). Labels
  thin out on a narrow line so they never run into each other, preferring an even spacing (0, 1, 2 rather than
  0, 3/4, 1 1/2). The player taps, drags or uses the arrow keys (Home and End too); the value itself is not
  shown, so estimating stays a task. Marking: right within the margin; with partial credit, up to half the
  points fading to none a quarter of the line away (as the slider). The reveal shows the right value, the
  margin as a green stretch and every player's point (equal places counted together); the report gives the
  average distance from the answer. The editor checks the line (whole number of steps, at most 40, the right
  value on a mark unless a margin or free placing allows otherwise) and previews it. Import: type `numline`
  (or `number line`) with Min, Max, Step, Answer and Margin; Unit may say `free`, `ends`, `fractions`. The
  answer is a number, so no rules change. Code: `engine/numline.ts`, `components/NumberLine.tsx`.

## Code question type (2026-12-18)

- [x] 2026-12-18 Code, the 19th question type (Phase 5). A short program (at most 30 lines, 1,500 characters)
  shown with line numbers and syntax colours from a small built-in highlighter (keywords, strings, numbers,
  comments, calls; Verilog sized numbers such as `4'b1010` and system tasks such as `$display`) for Python,
  C / C++, Java, JavaScript, Verilog and plain text. Two tasks:
  - What does it print: players type the output (several lines are fine). It must match exactly, capital
    letters included; only spaces at line ends, blank lines around it, line endings and curly quotes from phone
    keyboards are ignored. The reveal shows the output.
  - Write the missing line: the teacher taps the line to leave out; players see its indentation and a box in
    its place. Spacing does not count (`total=total+i` and `total = total + i` are the same); the teacher may
    accept other lines too. The left-out line never reaches the players' devices; the reveal fills it in.
  The editor has a "Try an answer" box. New code questions get at least 60 seconds. Answers stay strings of at
  most 60 characters, so no rules change. Import: type `code`, the program in Text, the language in Unit, and
  either the output in Accepted or a line number (from 1) in Answer with other accepted lines in Accepted, split
  by |. The template has a Python example; the sample spreadsheet has a Python output row and a Verilog
  missing-line row. Code is not run (see `KNOWN_LIMITATIONS.md`). Code: `engine/code.ts`, `components/Code.tsx`.

### Verification: number line and code (2026-12-18)

| Check | Result |
|---|---|
| Unit tests | `numline.test.ts` 8 passed (marks and labels, narrow lines, fractions written and read back, snapping and free placing, secret answer, margin and partial credit, report distance, refused lines, import); `code.test.ts` 9 passed (highlighting in every language keeps every character, Verilog numbers, output and line comparison, hidden line, marking in both tasks, refused programs, import); 381 passed in all |
| Rules tests | 63 passed (unchanged) |
| End-to-end (`npm run test:e2e:template`) | Passed: the template has 19 questions; the number line editor refuses 0.8 off the marks and accepts 3/4 typed as a fraction; the code editor highlights the program and judges trial answers; a copy is turned into a missing-line question by tapping line 3. On a phone: Submit waits for a point, Home and three arrow steps place 3/4, marked right, and the host reveal shows the right value and the player's point; the output "6" with a trailing new line is marked right and the reveal shows the output; the missing line is not on the phone, "total=total+i" (another accepted line, other spacing) is marked right and the reveal fills in `total += i` |
| Other suites | `test:e2e` (now also plays the number line and both code rows of the sample spreadsheet, tapping the line), `test:e2e:teams`, `test:e2e:series`, `test:e2e:homework`: all passed |
| Browser | Editor panels, phone preview and big-screen preview of both types at 390 px and 1280 px in English, and the played game in Bangla: no sideways scrolling, no page errors; labels thin out on a phone |

## Rewards and worlds (2026-12-18)

- [x] 2026-12-18 Badges (Phase 6). Nine kinds, each bronze, silver or gold, drawn with the site's medal art:
  top three (gold for first), perfect game (at least 3 marked questions, all right), hot streak (3, 5 or 10 in
  a row), quickest right answer (1, 3 or 5 times), climber (2, 4 or 8 places up from halfway, with at least 4
  players), strong finish (the last 3 right), answered every question, winning team and class goal reached.
  The host's browser works them out with the scores and puts them on the board, so players cannot give
  themselves badges and the rules did not change. Streak and quickest can only grow, so they appear during the
  game with a short note on the phone; the others are added when the game ends (`board.final`). The end screen
  shows the player's badges; the host and big screen show who earned the best ones. The report's Players tab
  and the CSV, Excel and Sheets exports gain a Badges column when anyone has one. Code: `engine/badges.ts`.
- [x] 2026-12-18 Player pictures. 16 pictures (animals, rocket, robot and others, all lucide icons), 8 colours
  and 5 frames (bronze to diamond). Players pick one when joining (the default is chosen from the device's id);
  it is remembered on the device and shown in the lobby, leaderboard, podium, team lists and highlights. The
  rules accept `avatar` only in the form `icon.colour.frame` (for example `rocket.2.0`), set once on joining.
  Until the new rules are deployed, joining retries without the picture. Code: `engine/avatar.ts`.
- [x] 2026-12-18 Collection and missions (`#/play/me`, linked from the live quiz home and the end screen).
  Totals (games, right answers, badges, wins), six missions with five tiers each (games played, right answers,
  badges collected, top-three finishes, perfect games, different badges), a badge book and the last 30 games.
  Each game is counted once, even after a reload. Kept in this device's storage only; nothing is uploaded and no
  account is needed. Collecting 1, 10, 25, 50 and 100 badges opens the frames. Code: `engine/collection.ts`,
  `pages/Collection.tsx`.
- [x] 2026-12-18 Journey worlds: meadow, ocean, space and city, each with its own landmarks, rest stops, goal,
  title badge and ground colour; picked in the host setup when the class journey is on.

### Verification: rewards and worlds (2026-12-18)

| Check | Result |
|---|---|
| Unit tests | `badges.test.ts` 10 passed (every badge rule and its limits, ranks with ties, new badges, collection counted once, missions and frames, picture format) |
| Rules tests | 64 passed (new: a picture of the right shape is accepted; a bad colour, HTML, a number and a later change are refused) |
| End-to-end (`npm run test:e2e:rewards`) | Passed: a 3-question game in the ocean world; one player picks a rocket in colour 3. Quickest and streak notes appear during play; at the end that player has perfect (gold), first place, quickest, answered every question and streak; mission news appears; the host highlights show the picture; the report lists "Perfect game"; the collection page shows the game, opens the bronze frame (silver still locked) and keeps it after a reload |
| Other suites | `test:e2e`, `test:e2e:teams`, `test:e2e:series`, `test:e2e:homework`, `test:e2e:template`: all passed |
| Browser | Join picker, end screens, host highlights and collection page at 390 px and 1280 px in Bangla and English: no sideways scrolling, no page errors |

## Family and classroom (2026-12-18)

- [x] 2026-12-18 Live games in a learner's progress (Phase 7). On the grown-ups page each learner has "Allow saving
  results" (off by default). On a device where such a learner is chosen, the join form shows "Save the result to
  <name>'s progress", ticked; the player may untick it. Which learner a game counts for is kept on the device
  only (`khelaghor.play.learner`, the last 30 games); the game, the host and the report see only the nickname.
  When the game ends (or homework is released) the phone saves one record to the learner: game id, title, live or
  homework, score, place, players, questions with marks, right and answered, and badges. It is saved once, even
  after a reload, and kept with the learner's progress (at most 200 games), so it syncs with the grown-up's
  account, merges game by game between devices, is dropped by a progress reset and travels in backups.
  Code: `src/play/learner.ts` (the only bridge between the live quiz and the site's profiles),
  `LiveResult` in `src/lib/progress/ProgressStore.ts`.
- [x] 2026-12-18 Gradebook: a "Live quizzes" section with games, percent right (with a grade on the site's scale),
  top-three finishes and badges, and one row per game (newest first, 8 shown, then "Show all"). Parents open it
  from the grown-ups page; teachers who follow a learner by class code see the same through the synced progress.
  Code: `src/components/LiveResults.tsx`, `src/lib/liveGrades.ts`.
- [x] 2026-12-18 The learner's collection: the collection page opens on the learner's own badges and missions,
  rebuilt from their saved games (so it follows the account), with "This device" as a second view; frames open by
  whichever has more badges; the end screen's mission news comes from the learner's collection.
- [x] 2026-12-18 Team libraries (`#/play/shared`, linked from My quizzes). A grown-up makes a library (a name,
  an 8-character code without look-alike letters) and passes on the code; colleagues join with it. Members share
  a copy of a quiz (sharing again replaces the copy), host any quiz straight from the shelf, or copy it to their
  own quizzes as a draft. The owner renames the library, removes members, takes any copy down and deletes the
  library with its shelf; members leave. Firestore: `libraries/{code}` and `libraries/{code}/quizzes/{quizId}`.

### Verification: family and classroom (2026-12-18)

| Check | Result |
|---|---|
| Unit tests | `liveGrades.test.ts` 4 passed (saved once and for the named learner, merged between devices within the limit, dropped by a reset, gradebook totals); `learner.test.ts` 4 passed (marked questions, no nickname in the record, the device link and its limit, the learner's collection); 402 passed in all |
| Rules tests | 67 passed (new: making a library with a proper code; joining by code adds only yourself, leaving takes only yourself out, the owner renames and removes but cannot add; members share and read, each changes only their own copy, the owner may take any down, strangers and guests read nothing) |
| End-to-end (`npm run test:e2e:family`) | Passed: the grown-up allows saving for "Mitu"; the join form offers it, ticked, and a device without such a learner does not; the host never sees "Mitu". After the game one record is saved (2 of 2 right, first of 2, title, first-place badge, no nickname), not twice after a reload; the gradebook shows the game with 2 of 2 right; the collection opens on Mitu's view. A teacher makes a library and shares the quiz; a second teacher joins with the code typed in lower case, sees who shared it, copies it into their quizzes and hosts it from the shelf; the owner sees two members |
| Other suites | `test:e2e`, `test:e2e:teams`, `test:e2e:series`, `test:e2e:homework`, `test:e2e:template`, `test:e2e:rewards`: all passed |
| Browser | Grown-ups page, join form, gradebook, collection and both library pages at 390 px and 1280 px in Bangla and English: no sideways scrolling, no page errors |

## Presentations and AI (2026-12-19)

- [x] 2026-12-19 Slides (Phase 8). A new question type `slide` with four kinds: information, story, worked
  example and discussion. The editor has a "Slides & audience" group: kind, title, text, an optional picture,
  and the steps of a worked example. A slide has no time, points or answers; in a live game it opens at once and
  the host presses Next. Slides are not counted in "Question n of m", the class journey, the editor's numbering,
  solo practice results or the report's question list.
- [x] 2026-12-19 Worked examples step by step: the host's "Show the next step" (or the Right arrow) writes
  `state.step`; phones and the big screen show the steps uncovered so far. The game reader keeps `state.step`
  (an end-to-end test found it was being dropped). Homework and practice show all steps with Continue.
- [x] 2026-12-19 Presenter view: a toggle on the host console (kept in `khelaghor.play.presenter`). Beside the
  game it shows the speaker notes, what comes next, the time since the start and what the keyboard does now.
  Right arrow, Space, Page Down and Enter (the keys presentation clickers send) start the game, uncover the next
  step, end a question and move on; they are ignored while typing in a field. Speaker notes (up to 1000 letters)
  can be written on any question and live in the answer key (`secret/key`), so players never receive them.
- [x] 2026-12-19 Audience questions without points: `rating` (1 to 3..10, stars up to 5, numbers above, words at
  both ends), `likert` (strongly disagree to strongly agree) and `brainstorm` (up to three ideas of 40 letters).
  The reveal shows counts and the average for the scales, and an idea wall for brainstorming (alike ideas
  counted once per player, most frequent first, at most 60 shown). Reports show the same; exports list the
  answers. All three fit the existing answer rules.
- [x] 2026-12-19 Branding: in the host setup, "Your own name and colour": a name (40 letters), one of eight colours
  dark enough for white text and an optional logo, shrunk in the browser to at most 40 KB (PNG, JPEG or WebP data
  only). It is checked again when the game is made and shows on the host lobby, the big screen and the phones.
- [x] 2026-12-19 Draft with AI (no key, no server): the editor's "Draft with AI" panel takes a topic, a book
  lesson (its text, the book's own questions and the teacher tips), the teacher's own material, how many, the
  level (early years to university), the language and the types (quiz, multi-select, true or false, typed,
  number, order, matching, slides). It writes a request with a short CSV header, rules and example rows; the
  teacher copies it into any chat assistant and pastes the answer back. The answer is read with chatter and code
  fences dropped, imported like a spreadsheet, previewed with any problems by row, and added for checking.
  Code: `src/play/engine/aiPrompt.ts`.
- [x] 2026-12-19 CSV: slide rows (kind in Unit, text in Text, steps in the options), rating rows (Max, end words in
  Option 1 and 2), likert and brainstorm rows, and a Notes column for any row. The template has 23 items.

### Verification: presentations and AI (2026-12-19)

| Check | Result |
|---|---|
| Unit tests | `audience.test.ts` 16 passed (slide checks and steps, no points and no notes for players, numbering without slides, scale checks, valid answers and their text, counts and averages, ideas cleaned and counted, branding cleaned, the drafting request, reading an answer with chatter and fences, example rows import cleanly); 418 passed in all |
| Rules tests | 67 passed (no rules change) |
| End-to-end (`npm run test:e2e:presentation`) | Passed: a pasted assistant answer becomes 4 complete items; a quiz with a worked example, a question with notes, a rating, an agree-or-disagree and a brainstorm is hosted with a name and colour; the brand shows on the lobby, the phone (in the chosen colour) and the big screen; the slide opens without a countdown and shows one step; the presenter view shows the notes and what comes next; the Right arrow and the button uncover the steps on the phone and the big screen; the question's notes never reach the phone; the rating reveal shows "3 of 4"; the idea wall shows both ideas; the last Right arrow ends the game; the report leaves the slide out and shows the scale and the ideas |
| Other suites | `test:e2e` (now plays the template's slides, rating, agree-or-disagree and brainstorm too), `test:e2e:teams`, `test:e2e:series`, `test:e2e:homework`, `test:e2e:template` (23 items), `test:e2e:rewards`, `test:e2e:family`: all passed |
| Browser | Editor (slide and rating fields, Draft with AI), host setup with branding, host console with the presenter view, phone (slide, rating, agree or disagree, brainstorm) and big screen at 390 px and 1280 px in Bangla and English: no clipped Bangla, no page errors; the stars now fit one row on a phone |

## Analytics and administration (2026-12-19)

- [x] 2026-12-19 Game summaries (Phase 9). When a game ends, the host's browser writes a small summary next to the
  answer key (`games/{id}/secret/summary`, readable by the host only, so no rules change): the players, average,
  median and pass rate, each question's type, shortened text, percent right and book lesson, and each player's
  key (student ID, else nickname), percent, score, place and answers. Games finished earlier get one the first
  time the insights page opens. Code: `src/play/engine/insights.ts`, `loadSummaries` in `firebase/api.ts`.
- [x] 2026-12-19 Insights page (`#/play/insights`): filters for the last 30, 90 or 365 days or all time, live or
  homework, a folder and a series. Tiles (games, learners, average, change over the last three games, pass rate),
  the average per game as a line, a learners table (played, average, best, a small line) with "needs attention"
  flags and a CSV export (one column per game), the hardest questions (the same question over runs counted
  together, weighted by players, at least 3 answers), quizzes played more than once and the weakest book
  lessons. On a phone the table scrolls inside its card.
- [x] 2026-12-19 Gradebook trend: the "Live quizzes" section shows right answers per game for the last 20 games
  with marks, and whether they are rising, steady or falling (at least 3 games).
- [x] 2026-12-19 Public library (`#/play/public`). The globe button on a quiz in My quizzes sends a copy for
  review (description, subject, level). Checks in the browser (`engine/moderation.ts`) point out unsuitable words
  (word by word, from the nickname block list), web links, e-mail addresses, phone numbers and fewer than three
  questions. Teachers search approved quizzes by title, subject, level or author, filter by language and
  subject, look inside (prompts only), host, copy to their own quizzes and report a problem (one report each).
  "My submissions" shows each state with the administrator's note; the author can take a copy back.
  Firestore: `public_quizzes/{quizId}` and `quiz_reports/{quizId_uid}`, with rules (approved ones to grown-ups,
  the rest to the author and the administrator; the author sends only as pending; the administrator changes only
  status, note and review time; a quiz taken down cannot be sent again; reports only on approved quizzes, read
  by the administrator).
- [x] 2026-12-19 Admin panel "Quiz review" tab (`src/admin/tabs/LibraryReview.tsx`): waiting, reports, shown, sent
  back and taken down; the checks worked out again on the copy; the questions with their right answers; approve,
  send back (a note is needed), take down, delete; reports grouped by quiz with take down and dismiss.
- [x] 2026-12-19 Usage monitoring: `aggregateGames` in `scripts/analytics/aggregate.mjs` and `gamesOfDay` in
  `rollup.mjs` count each day's games into `analytics_daily/{date}.liveGames` (kinds, ended, players by a count
  read per game, questions, question types, games per host and up to 50 host names). The document counts now
  include quizzes, public quizzes and reports. The admin Live tab shows games per day, top hosts, question types
  and players a game, beside the results seen on learners' devices. The dashboard's sum now keeps text the first
  time it sees it (host names), as the job's own does.
- [x] 2026-12-19 Fix: `useT` returned new functions on every render, so pages that load in an effect depending on
  `L` loaded without end (My quizzes sent about 1,450 requests in 4 seconds, Past games about 2,270). It now
  keeps one set of functions per language; the same pages send 1 and 2. The family test now reloads the library
  page to see a new member, which it had seen only through that loop.

### Verification: analytics and administration (2026-12-19)

| Check | Result |
|---|---|
| Unit tests | `insights.test.ts` 10 (summaries, choosing games, slope, overview, learners and flags, duplicates in one game, quiz runs, hardest questions, weak lessons), `moderation.test.ts` 5, `aggregate.test.ts` 2 new (games of a day, top 50 hosts, summing days), `liveGrades.test.ts` 2 new (trend), `data.test.ts` (text kept when summing); 437 passed in all |
| Rules tests | 72 passed (5 new: sending for review, who sees what, what the administrator may change, a quiz taken down, reports) |
| End-to-end (`npm run test:e2e:insights`) | Passed: a quiz played twice by two players; the finished game keeps a summary; a lost summary is made again; insights show 2 games and 2 learners, Ben flagged low and Ana not, the quiz played twice and both questions among the hardest; "Needs attention" leaves Ben; no sideways scroll on a phone; sending for review shows the "short" check; another teacher sees nothing until the administrator approves; then looks inside, copies and reports it (a second report is refused); the administrator takes it down from the reports; the author sees "Taken down" with the note; the daily job counts the games with the host name and types, and the admin Live tab lists the host |
| Other suites | `test:e2e`, `test:e2e:teams`, `test:e2e:series`, `test:e2e:homework`, `test:e2e:template`, `test:e2e:rewards`, `test:e2e:family`, `test:e2e:presentation`: all passed |
| Browser | Insights, My quizzes, the share dialog, the public library and My submissions at 390 px and 1280 px in Bangla and English; admin Quiz review and Live tabs at 1280 px in Bangla: no clipped Bangla, no page errors. The share and report dialogs now open on the page body (inside the page they were held by its motion) |

## Production readiness (2026-12-19)

- [x] 2026-12-19 Load test `tests/load/live.load.mjs` (`npm run test:load`, `PLAYERS=N`, `PROFILE=1` for a CPU
  profile of the host). The host signs up, makes a two-question quiz and hosts it in Chrome; N phones are Firebase
  clients in Node with anonymous sign-in, listening to the game and the board like the real phone. They join,
  answer within 0 to 3 s with the game's own timing, and the script measures joining, answer writes, the time to
  the reveal, the board reaching every phone and the report. Results in `tests/load/out/result-N.json`.
- [x] 2026-12-19 The host's answers listener (`useHostGame.ts`): a live game reads earlier answers once
  (`loadAnswers`) and listens only to the open question (`watchAnswersOf`, `where q == n`). Before, one listener
  grew by N answers a question and the SDK spent seconds comparing documents (8.1 s at 300 players). Homework
  keeps one listener on every answer. The lobby title carries `data-lobby-players` for the test.
- [x] 2026-12-19 Host and teacher pages (editor, host console, reports, insights, libraries and the rest) are
  loaded on demand in `PlayRoutes.tsx`; the player pages (home, join, game, collection) stay in the first chunk. On
  a slow 1.6 Mbps link the join page now loads 987 KB of script instead of 1,057 KB.
- [x] 2026-12-19 Accessibility audit `tests/a11y/live.a11y.mjs` (`npm run test:a11y`, axe-core): play home, join,
  the editor and template dialog, host setup, lobby, question, reveal and end, the big screen, the phone in each
  phase, My quizzes, Past games, a report, insights, the public library, team libraries, series, the share dialog
  and the admin Quiz review and Live tabs. Fails on serious or critical findings. Also checks phone screens at
  320 px and sideways, controls under 24 px, and a visible focus ring on every Tab stop.
- [x] 2026-12-19 Fixes from the audit (184 findings to 0): deep colours `--color-tiger-deep`, `sky-deep`,
  `leaf-deep`, `berry-deep`, `grape-deep` in `src/index.css` for filled tiles, buttons and coloured text in the
  live quiz; grey text at 70% ink; the top bar's logo, stars and language button named the way they read; the
  editor's problems list and type picker; the admin chips at `--seq-600`; the insights table can be scrolled from
  the keyboard; a polite announcement on the phone (question n of m with its text, answer sent, right with points,
  final place).
- [x] 2026-12-19 Security review: `describe('security review (Phase 10)')` in `tests/rules/play.rules.test.ts`,
  7 tests. The rules held; see `SECURITY_AND_PRIVACY.md` for what remains.

### Verification: production readiness (2026-12-19)

| Check | Result |
|---|---|
| Unit tests | 437 passed |
| Rules tests | 79 passed (7 new, no rules change) |
| Load test, 100 players | Passed: 100 joined in 733 ms (each p50 393 ms, p95 597 ms), the host counted them 116 ms later; answer writes p50 8 ms, p95 12 ms; reveal 1.4 s after the last answer (1.2 s of it on purpose); every phone had its score at the reveal; the report listed all 100 players in 483 ms |
| Load test, 300 players | Passed: 300 joined in 5.6 s; answer writes p95 34 to 162 ms; reveal 2.7 s (question 1) and 3.3 s (question 2) after the last answer, 8.0 s before the listener change |
| Accessibility (`npm run test:a11y`) | 0 problems in 30 screens, no page errors; every player screen fits at 320 px and sideways; no Tab stop without a focus ring |
| End-to-end | `test:e2e`, `:teams`, `:series`, `:homework`, `:template`, `:rewards`, `:family`, `:presentation`, `:insights`: all passed (selectors follow the deep colours) |
| Browser | The audit's screenshots at 390 px in Bangla and 1280 px in English: no clipped Bangla; answer tiles in deep orange, blue, green and purple with white text |

## Next

All ten phases are built (2026-12-19). What is left, by what it waits on:

- **The owner, now:** deploy the Firestore rules (Phases 6, 7 and 9 need them in production); test on real phones
  and tablets with TalkBack and VoiceOver.
- **The owner's decision on the Blaze plan:** scoring on a server, a built-in AI helper, e-mail when a quiz is
  reviewed, copy counts in the public library.
- **Free, ready to build:** App Check and a clean-up of old games; the site's own pages loaded on demand; the
  admin Content and Leaderboards chips' contrast; live-quiz questions in the spaced-repetition review; badges from
  homework and solo practice; solo practice from a team library; a class roster per game; voting on brainstormed
  ideas; more scales; a phone as a presenter remote; a code block on other question types; a fuller maths
  keyboard; ratings in the public library; a school or department view across teachers.
- **Larger, later:** the reading, language, science, chess and social learning labs; `/play` as a standalone site.

See `IMPLEMENTATION_PLAN.md`.
