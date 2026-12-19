# Live quiz: implementation plan

Part of the [master plan](../../../MASTERPLAN.md). **Status: complete in version 2.0 (2026-12-19).** All ten phases are
built and tested, and the owner closed feature work on the live quiz. Items still marked `[ ]` below are ideas kept
for reference, not planned work.

By phase: Phase 1 done (2026-12-14); Phase 2b done (2026-12-16); Phase 3 homework, solo practice (2026-12-16) and teacher-marked long answers (2026-12-17) done; Phase 4 done (2026-12-17); Phase 5 maths in questions done (2026-12-17); Phase 5 number line and code questions done (2026-12-18); Phases 6 to 8 done (2026-12-18 and 2026-12-19); Phases 9 and 10 done (2026-12-19).

The master prompt describes a very large learning platform. It is built in phases. Each phase must ship working
and tested, and must keep the rest of Khelaghor working. Phase 1 is the live quiz described in the addendum; it is
done (see `IMPLEMENTATION_PROGRESS.md`).

## Ground rules for every phase

- Stay on the free Firebase plan unless the owner decides otherwise. Anything that needs a server says so and
  offers a free alternative.
- Bangla first, English second; Bangla digits in Bangla mode; the site's fonts and colours.
- Children's privacy by default (see `SECURITY_AND_PRIVACY.md`).
- Original names and visuals only.
- New code in its own folder; small additive edits to shared files.
- Unit tests for logic, rules tests for anything in Firestore, an end-to-end run for each user flow.

## Phase 1: live quiz (done)

PIN, QR and link joining, lobby, synchronised play, scoring, leaderboard, podium, reports, CSV, Excel, PDF and
Google Sheets export, quiz editor with imports from book lessons and CSV or Excel.

## Phase 2b: more question types (done 2026-12-16)

Fill in the blanks, numerical answer, sentence completion, pair matching, drag-and-drop matching, classification,
image hotspot and pin placement, audio questions. Each type needs: editor, validation, player and host views,
marking (with partial credit where it makes sense), report columns and tests.

## Phase 3: self-paced and study (homework and solo practice done 2026-12-16)

- [x] Assign a quiz as homework: a link that is open for a set time, played alone, same report.
- [x] Solo practice of any quiz.
- [x] Long-form or reflection answers marked by the teacher (2026-12-17).
- [ ] Live-quiz questions join the site's spaced-repetition review.

## Phase 4: game modes (done 2026-12-17)

- [x] Team mode: 2 to 6 colour teams, picked by players as they join, moved or balanced by the host; team score
  is the members' average (2026-12-17).
- [x] Tournaments across several games: a series with a running total, bonus marks, downloads and a
  full-screen view (2026-12-17).
- [x] Series: optional "best N of M games" rule; each player's weakest games are left out (2026-12-17).
- [x] Race view: the leaderboard between questions as lanes, one vehicle per player or team, moving on by the
  points just won towards a finish line that stands for full marks (2026-12-17).
- Not planned: team totals across a series. Teams are picked afresh in every game, so a team has no identity
  from one game to the next; each game's report keeps its own team standings.
- [x] Cooperative class goal: the host picks a target (50 to 90 percent of the best possible score); after
  each question one bar shows the class average against it, on every screen, and the end says whether the
  class reached it together (2026-12-17).
- [x] Class journey (adventure mode): a winding map with a stop per question; each stop earns 0 to 3 stars from
  the share of the class that got it right, unmarked questions are rest stops, and the last stop is a castle
  (2026-12-17).

The engine already separates questions, marking and scoring, so a mode mostly adds a new host and player view.

Direction (owner, 2026-12-17): the live quiz may later become a standalone site for university and school
teaching. Keep its wording generic (teacher, participant), keep it self-contained, and favour features that
help in a classroom: statistics, exports for bonus marks, team work.

## Phase 5: learning labs (maths, truth tables, number line and code questions done 2026-12-18)

Mathematics (expressions, number lines), reading and literacy, language, science, coding, chess and social and
emotional learning, each as its own module using the shared question engine where questions are involved.

- [x] Maths in questions: LaTeX between dollar signs in question text, answers and explanations, drawn with
  KaTeX (loaded only when needed, works offline) on every screen; live preview in the editor (2026-12-17).
- [x] Maths answers: players type an expression (a Boolean expression, or algebra such as fractions and
  powers) that is checked for being equivalent, not just equal as text; helper keys for awkward symbols on
  phones and a live formula preview (2026-12-17). A fuller on-screen maths keyboard is left for Phase 10.
- [x] Number line question type (place a value on a line): marks every step, labels as numbers or fractions
  (every few marks or only the ends), snapping to the marks or placing anywhere to estimate, a margin and partial
  credit; the reveal shows the right value and where everyone placed theirs (2026-12-18).
- [x] Code questions: code shown with highlighting (Python, C / C++, Java, JavaScript, Verilog, plain text);
  "what does this print" (typed output, compared exactly apart from line-end spaces); write the missing line
  (spacing does not count, other lines may be accepted) (2026-12-18).
- [ ] A code block on other question types (e.g. a multiple-choice question about a program). Today a code
  question is either "what does it print" or "write the missing line".
- [ ] The other learning labs (reading and literacy, language, science, chess, social and emotional learning) as
  their own modules. Not started; Phase 8 comes first unless the owner reorders.
- [x] Truth tables for digital logic: fill in the output column, or write an expression for a given table
  (2026-12-17).

## Phase 6: rewards and worlds (done 2026-12-18)

Achievements for live games, avatar items, collectibles, missions. Build on the site's existing stars, stickers
and avatars.

- [x] Badges for live games (nine kinds, bronze to gold using the site's medal art): top three, perfect game,
  hot streak, quickest right answer, climber, strong finish, answered every question, winning team, class goal
  reached. Worked out by the host's browser and sent on the board, so no rules change; streak and quickest
  show during the game, the rest at the end (2026-12-18).
- [x] New-badge notes on the phone during the game; badge shelf and mission news on the end screen; badge
  highlights on the host and big screen; a Badges column in the report and its exports (2026-12-18).
- [x] Player pictures: 16 pictures, 8 colours and 5 frames, picked when joining and shown in the lobby,
  leaderboard, podium, team lists and badge highlights. Rules allow an `avatar` field of a fixed shape only
  (2026-12-18).
- [x] Collection page (`#/play/me`): games, right answers, badges and wins; six missions with five tiers each;
  a badge book; recent games. Kept on the device only, no account; collecting badges opens the frames
  (2026-12-18).
- [x] Worlds for the class journey: meadow, ocean, space and city, each with its own landmarks, rest stops,
  goal and colours, picked in the host setup (2026-12-18).
- [ ] Badges from homework games and solo practice (today only live games count).
- [x] Keep the collection with a child profile, so it moves between devices (2026-12-18, with Phase 7).
- [ ] Frames are opened on the device only; they are cosmetic, so the rules do not check them.
- [ ] Link the collection to the site's stickers and stars (for example a sticker for a mission tier).

## Phase 7: family and classroom (done 2026-12-18)

Link a live-game player to a child profile (optional, with the parent's consent) so results appear in the child's
progress and gradebook. Shared quiz libraries for a class or school. Parent view of live-game results.

- [x] Consent: a grown-up allows, per learner on the grown-ups page, live quiz games played on that device to be
  saved to the learner's progress (off by default) (2026-12-18).
- [x] Link on joining: with an allowed learner chosen on the device, the join form offers "Save the result to
  <name>'s progress" (ticked; the player may untick it). The link stays on the device; the game sees only the
  nickname (2026-12-18).
- [x] After a live game or a released homework, the result (title, score, place, questions right out of marked,
  badges) is saved once to the learner's progress, which syncs with the account and is merged game by game
  across devices (2026-12-18).
- [x] Parent and teacher view: a "Live quizzes" section in the gradebook (games, percent right with a grade,
  top-three finishes, badges, one row per game). Teachers who follow the learner through a class code see it
  too, through the learner's synced progress (2026-12-18).
- [x] The learner's collection and missions come from their saved games and follow the account; the device's
  own collection stays as a second view (2026-12-18).
- [x] Team libraries: make a library and pass on its 8-character code, join with a code, share copies of your
  quizzes, host any quiz on the shelf or copy it to your own quizzes; the owner renames, removes members, takes
  copies down and deletes the library. Rules and rules tests (2026-12-18).
- [ ] Live-quiz questions in the spaced-repetition review (the Phase 3 leftover): the saved result has no
  questions yet; it needs the questions a learner missed (with their answers) saved with the game.
- [ ] Solo practice of a quiz on a team library shelf, and solo practice results saved to a learner.
- [ ] A class roster: a teacher sees, per game, which of their class's learners played (today each learner's
  own gradebook shows it).
- [x] A public library (a catalogue any teacher can browse), with moderation (done in Phase 9, 2026-12-19).

## Phase 8: presentations and AI (done 2026-12-19)

Slides between questions (information, story, worked example, discussion), presenter mode, audience interactions
(rating, Likert, brainstorming), custom branding per game. An AI helper that drafts questions from a lesson; it
needs a server or a paid API and the owner's decision.

- [x] Slides as a question type: information, story, worked example and discussion, with a title, text (maths
  works), an optional picture and up to 8 steps for a worked example. A slide opens at once (no countdown, no
  timer, no answers, no points) and is left out of "Question n of m", the class journey and the reports
  (2026-12-19).
- [x] Worked examples: the presenter uncovers the steps one at a time; phones and the big screen follow
  (`state.step`). Homework and solo practice show every step with a Continue button (2026-12-19).
- [x] Presenter view on the host console (remembered on the device): speaker notes for what is showing, what
  comes next, the time since the start, and keyboard control (Right arrow, Space, Page Down or Enter: start, next
  step, end the question, next). Speaker notes can be written for any question; they are kept with the answer
  key, never sent to players (2026-12-19).
- [x] Audience questions, all without points: a rating scale (1 to 3..10, stars up to 5, words at both ends,
  average and counts on the reveal), agree or disagree (five answers, counts and average) and brainstorming (up
  to three short ideas each; alike ideas counted together; an idea wall). The answers fit the existing answer
  rules, so no rules change (2026-12-19).
- [x] Branding per game: a name, one of eight accent colours and a small logo (at most 40 KB, made smaller in the
  browser), on the host lobby, the big screen and every phone; remembered with the host settings (2026-12-19).
- [x] Draft with AI, free and without a key: the editor writes a request from a topic, a book lesson and the
  teacher's own material (count, level, language, types); the teacher pastes it into any chat assistant and
  pastes the CSV answer back, which goes through the spreadsheet import with a preview (2026-12-19).
- [x] CSV and the template: slide, rating, agree-or-disagree and brainstorm rows, and a Notes column; the template
  starts with a worked example slide (23 items) (2026-12-19).
- [ ] Owner decision: a built-in AI helper that calls a model directly needs a paid API key kept on a server
  (Cloud Functions need the paid Firebase plan) or another server. Until then the copy-and-paste helper stays.
- [ ] Voting on brainstormed ideas (a second round where everyone votes for the best ideas).
- [ ] More scales: other Likert wordings (how often, how important) and a 0 to 10 scale.
- [ ] Presenter view on a second device (a phone as a remote) and slide transitions.
- [ ] Import slides from a presentation file.

## Phase 9: analytics and administration (done 2026-12-19)

Long-term analytics per class and per child, trends across games, moderation tools, usage monitoring, an admin
panel.

- [x] A summary per finished game (players, average, median, pass rate, percent right per question with its book
  lesson, each player's percent, score, place and answers), kept host-only beside the answer key
  (`games/{id}/secret/summary`), so the insights page reads one document per game. Older games are summed up
  once, the first time the page opens, with a progress bar. No rules change (2026-12-19).
- [x] Insights page (`#/play/insights`, from My quizzes and Past games): period, kind, folder and series filters;
  games, learners, average, the change over the last three games and the pass rate; the average per game as a
  line; each learner across games (played, average, best, a small line per learner) with "needs attention" flags
  (average under 50%, falling 5 points a game or more, missed two of the last three games) and a CSV export; the
  hardest questions over all runs; quizzes played more than once with their change; the weakest book lessons
  (2026-12-19).
- [x] The trend of a learner's live quiz results in the gradebook: right answers per game over the last 20 games,
  rising, steady or falling (2026-12-19).
- [x] Public library (`#/play/public`): a teacher sends a copy of a quiz for review with a description, subject
  and level; automatic checks point out unsuitable words, links, email addresses, phone numbers and very short
  quizzes; approved quizzes can be searched, looked inside, hosted and copied; any teacher can report one, once;
  "My submissions" shows the state and the administrator's note. Rules and rules tests (2026-12-19).
- [x] Admin panel, "Quiz review" tab: the queue with the checks worked out again, the questions with their right
  answers, approve, send back with a note, take down or delete; the reports grouped by quiz, with "take down" and
  "dismiss" (2026-12-19).
- [x] Usage monitoring: the daily job counts the games made each day from the game records (live and homework,
  played to the end, players, questions, question types, games per host, up to 50 hosts by name a day) and the
  quizzes, public quizzes and reports among the document counts. The admin Live tab shows games per day, top
  hosts, question types and players a game (2026-12-19).
- [x] Fixed on the way: the language helper gave new functions on every render, so pages that load in an effect
  (My quizzes, Past games, team libraries) loaded again and again, over a thousand reads in a few seconds. The
  helper now keeps one set of functions per language (2026-12-19).
- [ ] A class view across hosts: today the insights cover one teacher's own games; a school or department view
  (several teachers) needs shared summaries and rules for who may see them.
- [ ] Insights per learner over time on the learner's own account (the gradebook shows a trend of the saved
  games; the teacher's insights match learners only by student ID or nickname).
- [ ] Ratings and "most copied" in the public library (a copy count needs a write by people who are not the
  author, so a server or a counter document with its own rules).
- [ ] Moderation by more than one administrator with roles, and an e-mail to the author when a quiz is reviewed
  (needs a server).

## Phase 10: production readiness (done 2026-12-19)

Load testing with many simulated players on the emulator, a full accessibility audit (screen reader, contrast,
keyboard), mobile device testing, a security review of the rules, performance work, and moving scoring to a server
if the plan allows.

- [x] Load test (`npm run test:load`, `PLAYERS=N`): a real host in Chrome and N simulated phones as separate
  Firebase clients join, answer two questions and read the board and the report. 100 players pass with the reveal
  about 1.4 s after the last answer (the deliberate wait); 300 players pass with the reveal 2.7 to 3.3 s after
  (2026-12-19).
- [x] Performance: the host listens only to the open question's answers (and reads the earlier ones once), so the
  wait before a reveal no longer grows with every question (300 players: 8.0 s down to 3.3 s on question 2). Host
  and teacher pages load on demand, so a player's phone downloads less (the live quiz routes chunk went from
  428 KB to 91 KB) (2026-12-19).
- [x] Accessibility audit (`npm run test:a11y`, axe-core, WCAG 2.1 A and AA) over 30 screens at 390 px in Bangla
  and 1280 px in English: 0 problems. Darker answer and button colours (`--color-*-deep`, at least 4.5:1 with white
  text), stronger grey text, labels that match the visible text, a focusable scrolling table, and a spoken
  announcement on the phone for a new question, a sent answer, the result and the final place. Tab moves through
  join, the editor and the name page with a visible focus ring at every stop (2026-12-19).
- [x] Phone sizes: every player screen fits at 320 px wide and on a phone turned sideways (740 by 360) with no
  sideways scrolling (2026-12-19).
- [x] Security review of the rules: 7 new rules tests (self-approval, renaming, reading other players or answers,
  changing a sent answer, the summary, joining ended or old games, hosting as a guest, PIN reuse). No rules change
  was needed (2026-12-19).
- [ ] Scoring on a server: needs the Blaze plan (a paid plan), so it is the owner's decision. `engine/score.ts` is
  pure and ready to move into a Cloud Function.
- [ ] Testing on real phones and tablets (Android Chrome, iPhone Safari) and with a real screen reader
  (TalkBack, VoiceOver): the owner. The automated checks use Chrome's phone sizes.
- [ ] The site's main bundle is still large (about 1.7 MB before compression) because `src/App.tsx` loads every
  site page at once; it is outside the live quiz.
- [ ] The admin Content and Leaderboards tabs still use a light chip colour that fails contrast with white text.
- [ ] A fuller on-screen maths keyboard (Phase 5 leftover).
- [ ] Firebase App Check, to keep scripts from flooding a lobby with new anonymous accounts (free, needs setup in
  the console and a site key), and a time-to-live clean-up of old games.
