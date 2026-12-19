# Live quiz: feature matrix

This file maps the "Academy Play" master prompt and its live-quiz addendum to what exists now. The live quiz is
complete in version 2.0 (2026-12-19); rows not marked Done are not planned.

Status:
- **Done**: built and covered by tests.
- **Partial**: some of it is built (the note says what).
- **Site**: the rest of Khelaghor already does it, outside `/play`.
- **Phase N**: planned in `IMPLEMENTATION_PLAN.md`.

The user-facing app uses its own names and original visuals. It never refers to any reference platform.

## Live game (master prompt section 10 and the addendum)

| Feature | Status | Notes |
|---|---|---|
| 6-digit game PIN, QR code, invite link | Done | The QR code encodes the real join link; a PIN is reused only after its game ends |
| Guests join without an account | Done | Anonymous auth in a separate Firebase app |
| Nickname / generated name / name plus student ID / extra field | Done | Generated names are the default |
| Lobby: player list, approve, remove, lock, late join | Done | |
| Countdown, synchronised question and timer | Done | Server-clock anchored |
| Pause, resume, +10 s, end question early, skip | Done | |
| Reveal with answer distribution, explanation | Done | |
| Leaderboard between questions, podium at the end | Done | Can be switched off |
| Auto-advance, close when everyone has answered | Done | |
| Projector screen in its own window | Done | |
| Reconnect after reload, offline banner | Done | |
| Duplicate, late and forged answers refused | Done | Firestore rules, tested |
| Speed scoring, accuracy scoring, double/none/custom points | Done | |
| Partial credit, negative marking, streak bonus | Done | |
| Ties share a rank | Done | |
| Play again with a new PIN | Done | |
| Tournaments / series with a running total | Done | `/play/series`: games joined when hosting or added later; players matched by student ID or nickname; missed game counts 0; optional best N of M games; bonus marks out of N; Excel and CSV with a column per game; full-screen standings |
| Team mode | Done | 2 to 6 colour teams; players pick as they join (and may change in the lobby), the host moves or balances; team score = members' average; standings on the leaderboard, big screen, phones, podium, report, print and exports |
| Host-independent scoring (server) | Later | Needs the Blaze plan; see KNOWN_LIMITATIONS |

## Question types (section 7)

| Type | Status |
|---|---|
| Single answer, multi-select, true/false | Done |
| Typed short answer (several accepted answers) | Done |
| Numerical slider (with margin for partial credit) | Done |
| Ordering | Done |
| Poll, word cloud | Done |
| Pictures in questions and answers (from the books) | Done |
| Fill in the blanks, numerical answer, sentence completion | Done (sentence completion is a fill-in with one blank) |
| Pair matching, classification | Done (tap to match and tap to sort; no dragging needed) |
| Drag-and-drop matching | Partial: matching and sorting are done by tapping, which suits small hands and screen readers better |
| Image pin placement | Done (emoji, book picture or a small uploaded picture) |
| Image hotspot (choose one of several marked areas) | Later: a pin question with a large circle covers most uses |
| Puzzle, memory | Phase 4 |
| Audio recognition (listen and answer) | Done (device speech, read aloud on every phone and the big screen) |
| Video comprehension | Later (needs video hosting; not free on the current plan) |
| Mathematical expressions | Done: LaTeX formulas in questions, answers and explanations; Maths answer type with typed Boolean or algebra expressions checked for equivalence (a fuller maths keyboard is Phase 10) |
| Truth tables (digital logic) | Done: fill in the output column (marked row by row) or write an expression for a table (marked by meaning), 1 to 4 inputs |
| Number line | Done: place a value by tapping, dragging or arrow keys; snaps to the marks or anywhere (estimating); number or fraction labels; margin and partial credit; reveal shows everyone's points |
| Code (programming) | Done: highlighted program in Python, C / C++, Java, JavaScript, Verilog or plain text; "what does this print" or "write the missing line" (spacing ignored, other lines may be accepted). Code is not run: the teacher gives the output |
| Long-form written answers, reflection, open-ended | Done (Long answer: up to 500 letters, marked right, partly or not right by the teacher during the game or on the report page; self-marked in solo practice) |
| Rating, Likert, confidence, brainstorming | Done (Phase 8): rating scale 1 to 3..10 (stars up to 5, end words; works for confidence), agree or disagree with five answers, brainstorming with up to three ideas each and an idea wall; no points. Voting on ideas is a leftover |
| Slides (information, story, worked examples, discussion) | Done (Phase 8): text with maths, an optional picture; worked examples uncover their steps one at a time on every screen |

## Authoring (sections 7, 8, 19)

| Feature | Status | Notes |
|---|---|---|
| Editor with list, settings and per-question time and points | Done | |
| Undo/redo, autosave, keyboard shortcuts | Done | |
| Validation with marks on unfinished questions | Done | |
| Player and host preview | Done | |
| Import from the book lessons (keeps lesson and item ids) | Done | |
| Import from CSV or Excel, with a template | Done | Row-numbered problem list |
| Template quiz with every question type | Done | "New quiz from the template" in My quizzes, and "From the template" in the editor to add chosen types; one complete example per type in Bangla or English |
| Library: folders, search, drafts, duplicate, delete | Done | |
| Question pool, shuffled questions and answers | Done | |
| Shared or public content library | Done (team libraries, Phase 7; public library with review, Phase 9) | Approved quizzes only; search, look inside, host, copy, report. No ratings or copy counts yet |
| Rich visual authoring (themes, media upload) | Partial | Pictures on slides and pin questions, branding per game (name, colour, logo); no full themes yet |
| AI question generation | Partial (Phase 8) | Free copy-and-paste helper: the editor writes the request (topic, book lesson, level, types) for any chat assistant and imports the CSV answer. A built-in helper needs a paid API on a server: the owner's decision |

## Reports (section 20 and the addendum)

| Feature | Status | Notes |
|---|---|---|
| Summary, per-player, per-question, every response | Done | |
| Sort, search, date filter, compare games | Done | |
| Charts: score spread, correct % per question, distribution | Done | |
| CSV (one combined, or one per table) | Done | UTF-8 BOM, formula-safe |
| Excel with 7 sheets, frozen headers, filters, formatting | Done | No native charts (KNOWN_LIMITATIONS) |
| PDF via a print page | Done | |
| Google Sheets: new spreadsheet or append | Partial | Built; needs the API enabled to test (DEPLOYMENT) |
| Results feed into the child's own progress and gradebook | Done (Phase 7) | With the grown-up's permission, chosen when joining; the game sees only the nickname |
| Classroom and long-term analytics | Done (Phase 9) | Insights across a teacher's games: trends, each learner across games with flags, hardest questions, weak lessons, CSV; a trend in the gradebook. No school-wide view across teachers |

## The rest of the master prompt

| Area (section) | Status |
|---|---|
| Study Zone: solo quizzes, flashcards, spaced repetition (12) | Site (the review page, quizzes and gradebook); live quizzes can be practised alone (Done); in spaced repetition: Phase 3 |
| Homework: a self-paced link open for a set time, same report (addendum, 12) | Done |
| Adaptive learning engine (12) | Partial on the site (spaced repetition); Phase 3 |
| Competitive, adventure, arcade, cooperative modes (11) | Done (Phase 4): team mode, race view, cooperative class goal, class journey (adventure map) |
| Presenter, discussion, device-free, shared-screen family modes (11, 18) | Partial (Phase 8): presenter view with speaker notes, what comes next and keyboard or clicker control; discussion slides. Device-free and shared-screen family play are not built |
| Math, reading, language, chess, coding, science, SEL labs (13) | Phase 5 |
| Learning worlds, avatars, collectibles (14, 15) | Done (Phase 6): badges, player pictures with frames, missions and a collection page; four journey worlds. Kept on the device, or with the learner's profile (Phase 7) |
| Family ecosystem, parent dashboards (16) | Site (grown-ups page, reports); live quiz results in the gradebook (Phase 7) |
| Teacher and classroom management (17) | Site (teacher's room, class codes, teaching log); team libraries and learners' live results (Phase 7); a roster per game is a Phase 7 leftover |
| Custom branding (21) | Done (Phase 8): per game, a name, one of eight colours and a small logo on every screen |
| Admin panel, moderation, monitoring (27) | Done (Phase 9): Quiz review tab (queue, checks, approve, send back, take down, reports); games per day, top hosts and question types from the daily job |
| Load, accessibility, mobile and security testing (10, 23, 26) | Done (Phase 10): load test to 300 simulated players, axe audit of 30 screens with 0 problems, phone sizes at 320 px and sideways, a spoken announcement on the phone, 7 more rules tests. Real devices and screen readers are checked by the owner |
