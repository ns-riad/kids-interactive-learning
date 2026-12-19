# Live quiz: architecture

The live quiz lives at `/play` and is built into Khelaghor. A grown-up makes a quiz and hosts it; anyone joins
from a phone with a 6-digit PIN, a QR code or a link, without an account; everyone sees the same question and
timer; the host gets live results and, afterwards, a full report with CSV, Excel, PDF and Google Sheets export.

## Constraints that shaped it

- **Free Firebase (Spark) plan.** No Cloud Functions, so there is no server code. Fairness comes from Firestore
  security rules and the server's own clock; scoring runs in the host's browser.
- **Children use it.** Made-up names by default, no chat, optional approval of each player, guest access can be
  switched off per game.
- **Another part of the app is changing at the same time.** All live quiz code is in `src/play/`; the rest of
  the app only gained a route, two entry buttons and a block of rules.

## Code map

| Folder | What is in it |
|---|---|
| `src/play/engine/` | Pure logic with unit tests: types, question validation and marking, scoring and reports, PINs and names, import from book lessons and from CSV/Excel. No Firebase, no React. |
| `src/play/firebase/` | `playApp.ts` (a second Firebase app for guests) and `api.ts` (every read, write and listener). |
| `src/play/export/` | Report tables, CSV, Excel (exceljs, loaded on demand), Google Sheets (REST). |
| `src/play/components/` | Shared UI: answer tiles and inputs, question view, timer, charts, leaderboard, podium, QR code, host setup dialog, sign-in gate. `NewTypes.tsx` has the player, host and report views of the Phase 2b types and `TypeEditors.tsx` their editor fields. |
| `src/play/pages/` | One file per screen (see below). |
| `src/play/PlayRoutes.tsx` | Routes under `/play`, loaded lazily from `src/App.tsx`. The player pages are in the first chunk; host and teacher pages load on demand. |
| `src/play/engine/audience.ts`, `src/play/engine/aiPrompt.ts` | Phase 8 logic: slide and scale checks, worked-example steps, idea counting, branding, numbering without slides; the drafting request and reading an assistant's answer. |
| `src/play/components/Audience.tsx`, `Presenter.tsx`, `presenterKeys.ts`, `shrinkImage.ts` | Slide view, rating, agree-or-disagree and brainstorm pads and results, brand bar; the presenter panel and its keyboard control; picture shrinking shared by pin questions, slides and logos. |
| `src/play/engine/insights.ts`, `moderation.ts`, `trend.ts` | Phase 9 logic: game summaries, choosing games, the class over time, each learner across games with flags, quiz runs, hardest questions, weak lessons; checks for the public library; a straight-line trend. |
| `src/play/firebase/publicLibrary.ts`, `src/admin/tabs/LibraryReview.tsx` | The public library (send for review, browse, copy, report) and the administrator's review tab. |
| `src/play/learner.ts` | The only bridge to the site's learner profiles (saving live results to a learner); a standalone site would replace it. |
| `tests/rules/` | Firestore rules tests (emulator). |
| `tests/e2e/` | The end-to-end classroom test (emulator and Chrome). |
| `tests/load/` | The load test: a host in Chrome and many simulated phones (`npm run test:load`). |
| `tests/a11y/` | The accessibility audit with axe-core, phone sizes and keyboard focus (`npm run test:a11y`). |

## Screens

| Address | Who | Page |
|---|---|---|
| `/play` | everyone | Join box, plus links for grown-ups |
| `/play/join`, `/play/join/:pin` | players | PIN, then name (and ID if the game asks) |
| `/play/game/:id` | players | The player's phone during a game |
| `/play/library` | host | Quizzes, folders, drafts, duplicate, delete |
| `/play/create`, `/play/edit/:id` | host | Quiz editor with undo/redo, autosave, imports, preview |
| `/play/host/:id` | host | Lobby (PIN, QR, link), then game controls |
| `/play/screen/:id` | host | Projector view, opened in a new window |
| `/play/reports`, `/play/reports/:id` | host | Past games, one game's report and downloads |
| `/play/print/:id` | host | Printable report ("Save as PDF") |
| `/play/practice/:id` | host | Solo practice of one of their quizzes on this device |
| `/play/insights` | host | Trends across the host's games, learners across games, hardest questions |
| `/play/public` | grown-ups | The public library and "My submissions" |
| `/admin/library` | administrator | Quiz review: the queue, reports, take down |

Entry points: a **Live quiz** card in the teacher's room (`/teach`) and a **Live quiz** button on the child's home.

## Two Firebase apps

- The **default app** (`src/lib/cloud/firebase.ts`) is the grown-up's own sign-in. Hosts use it.
- A **named app `"play"`** signs players in anonymously. It has its own auth state, so a child joining a game on
  a parent's phone never signs the parent out or mixes with the family's progress sync.
- A third named app, `"sheets"`, exists only to get a Google token for the Sheets export.

## Data in Firestore

| Path | Written by | Read by | Holds |
|---|---|---|---|
| `quizzes/{id}` | owner | owner | The quiz with answers, settings, folder, draft or published |
| `pins/{pin}` | host | anyone signed in | `gameId`, `active` |
| `games/{id}` | host | anyone signed in | Questions **without answers**, game settings, `state`, logs, revealed result |
| `games/{id}/secret/key` | host | host | The answer key |
| `libraries/{code}` | owner (create, rename, remove members, delete); a grown-up adds or removes only themselves | grown-ups with the code | A team library: name, owner, member ids and names (at most 100) |
| `libraries/{code}/quizzes/{quizId}` | the member who shared it; the owner may delete | members | A copy of a shared quiz, its title, question count, who shared it and when |
| `series/{id}` | owner | owner | A series (tournament): title, game ids (at most 60), bonus marks out of N; standings are worked out from the games' reports |
| `games/{id}/secret/summary` | host (when the game ends, or later from the insights page) | host | A small summary of the finished game for the insights page |
| `public_quizzes/{quizId}` | the author (send as pending), the administrator (status, note, review time) | grown-ups when approved; the author and the administrator always | A copy of a quiz for the public library, with its description, subject, level, checks and review state |
| `quiz_reports/{quizId_uid}` | a grown-up, once per approved quiz | the administrator | A report: reason and a short note |
| `games/{id}/secret/marks` | host | host | The teacher's marks for long answers (`m[q][uid]` = 1, 0.5 or 0); merged into the key when it loads |
| `games/{id}/players/{uid}` | that player (join; own team while in the lobby), host (approve, remove, move team) | that player, host | Nickname, optional ID, approved, removed, team (team mode) |
| `games/{id}/answers/{uid}_{q}` | that player, once | that player, host | Value, server time, the question's clock anchor |
| `games/{id}/starts/{uid}_{q}` | that player, once (homework only) | that player, host | When the player opened the question (server time) |
| `games/{id}/board/live` | host | anyone signed in | Ranks and points shown to players; team standings in team mode |

The report is never stored. `buildReport()` in `engine/score.ts` works it out from the stored answers each time,
so the live board, report page, CSV, Excel, PDF and Sheets always agree.

## Scoring

- Speed scoring: a right answer scores from 1000 (instant) down to 500 (at the buzzer); "accuracy" scoring gives
  the full 1000. No time limit means no speed part.
- Per question: standard, double, none, or a custom number of points.
- Options: partial credit (multi-select, slider margin, ordering, each blank, pair or sorted item, number
  answers up to twice the allowed difference, pins just outside the circle), negative marking, streak bonus (+100 for each
  answer right in a row, at most +500).
- Score % is out of the best possible total, streak bonus included. Equal scores share a rank.

The host listens only to the open question's answers (`watchAnswersOf`) and reads earlier ones once
(`loadAnswers`), so the work per answer does not grow through the game. Homework listens to every answer.

See `REALTIME_PROTOCOL.md` for the timing and `SECURITY_AND_PRIVACY.md` for the rules.
