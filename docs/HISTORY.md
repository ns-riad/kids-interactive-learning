# History: what was built, when

Part of the [master plan](../MASTERPLAN.md). Newest milestones first; the full commit list is below.
Add a line here in the same commit as every change (date, short hash after pushing, one-line summary).
For any line, `git show <hash> --stat` lists the files it changed.

## Milestones

| Date | Milestone |
|---|---|
| 2026-12-18 | Quiz auto-voice by class (`src/components/QuizSession.tsx`): quiz questions now read aloud automatically only for Pre-school and Class 1 (`classNo <= 1`); for Class 2 to Class 5, the Listen button remains available on every question and plays only when pressed. |
| 2026-12-18 | Creative Zone / Explore ladders extended to 120 levels across all 5 games (`ACTIVE_BANDS = 6` in `src/thinking/bands.ts`): added 60 upper-class levels (20 each for Class 3, Class 4 and Class 5, with Class 3–5 champions at levels 80, 100 and 120), including 9×9 Sudoku, diagonal/half-turn Symmetry, Class 3–5 Mental maths, 7-piece Tangram shadows, and Chess safe-squares & checkmate-in-one puzzles (`ChessGame.tsx` piece choices updated for mate/safe modes). |
| 2026-12-18 | Avatar/sticker update & live quiz UX improvements: replaced pig avatar (`deer`) and farm sticker (`hamster`), redesigned My quizzes toolbar into a symmetrical 4-column action grid with a compact folder dropdown, and replaced the 19-item question-type dropdowns in the quiz editor with a searchable, categorized modal picker. |
| 2026-12-18 | Status check after Class 5: all six Class 5 books done (87 chapters, 870 questions; AI pass on Bangla and English, the rest revised from OCR and page images). Textbook pipeline stays partly done until the GitHub workflow has its first real run from the admin panel. Progress report regenerated. |
| 2026-12-18 | Leaderboard page cleanup: moved the weekly challenge announcement (and rating explanation) below the leaderboard table into a dedicated footer so the rankings appear immediately. |
| 2026-12-18 | Class 5 complete across all six subjects (87 chapters, 870 questions, 24 books / 4,589 total questions): completed source-based audit of `c5-bangla`, `c5-english`, `c5-math`, `c5-science`, `c5-bgs`, and `c5-religion`, expanded Science (`80` -> `130` questions + 3 diagram drawing steps) and Global Studies (`96` -> `160` questions + 3 map drawing steps) to 10 questions per chapter, polished minor text phrasing, and added completeness checks in `review.test.ts`. |
| 2026-12-18 | Live quiz: family and classroom (Phase 7). A grown-up allows, per learner, saving live quiz games played on the device; the join form then offers "Save the result to <name>'s progress" and the result (score, place, right out of marked, badges; no nickname) is saved once to the learner's synced progress, merged game by game across devices. A "Live quizzes" section in the gradebook for parents and class teachers; the learner's collection and missions follow the account. Team libraries (`#/play/shared`): an 8-character join code, shared copies of quizzes, host or copy from the shelf; new rules with tests. |
| 2026-12-18 | Live quiz: rewards and worlds (Phase 6). Nine badges worked out by the host and sent on the board (top three, perfect game, hot streak, quickest, climber, strong finish, answered every question, winning team, class goal), with notes on the phone, an end-screen shelf, host highlights and a report column; player pictures (16 pictures, 8 colours, 5 frames) with a rules check on their shape; a collection page with six missions kept on the device; meadow, ocean, space and city worlds for the class journey. |
| 2026-12-18 | Live quiz: number line and code question types (Phase 5). Number line: place a value by tapping, dragging or arrow keys, snapping to the marks or anywhere to estimate, number or fraction labels that thin out on phones, margin and partial credit, reveal with everyone's points. Code: a highlighted program (Python, C / C++, Java, JavaScript, Verilog, plain text); players type what it prints or write the missing line (spacing ignored, other lines may be accepted). Editor panels, template examples, spreadsheet import; no rules change. |
| 2026-12-18 | Started source-based review of the six generated Class 5 books and catalogue content checks; identified incorrect BGS and Science chapter mappings and incomplete Math generation. |
| 2026-12-18 | Class 5 Bangla improved by the AI pass (23 chapters; OCR misreadings such as "বেঙ্গল" fixed, English chapter titles added; answers cached in `content-cache/ai/`). Class 5 English built from its PDF: 20 units, start pages and titles all match the printed contents, 208 questions. English books now read their contents page with the English model alone, and their titles and quiz sentences are cleaner (no unit labels, cut sentences, page headers or same-word choices). |
| 2026-12-18 | Automatic textbook pipeline. `npm run book:build` turns a PDF into a complete book: page images, cover, Tesseract OCR with a per-page cache, page offset and chapters found from the contents page (11 of 18 existing books detected exactly), Bangla spelling fixes, rule-based steps, quizzes and parent notes, and an optional cached AI pass. Generated books load from `src/content/generated/<id>/` with no shared file to edit. New admin Content section (`#/admin/content`): books by class with status, PDF upload that runs the `book-pipeline.yml` workflow with live stages, draft review (chapter titles, start pages, questions), Publish/Discard and History with restore, using a GitHub token kept only in the browser. Class 5 Bangla built as the first generated book (23 chapters, 200 questions). |
| 2026-12-17 | Standalone textbook importer (`npm run book:import` / `scripts/import-book.mjs`): CLI wizard and flag/config workflow that renders WebP pages + `covers/<id>.webp` from any PDF, validates chapter partitions (`toc.txt` or JSON, `@unit` supported), and idempotently adds or updates `scripts/extract-pages.mjs`, `types.ts`, `shelf.ts`, and `books.ts` for new classes or yearly PDF editions without manual edits or LLM involvement. |
| 2026-12-17 | Textbook reader navigation: added an editable page-number field (Bangla or English digits) in the book map and reader controls to jump to any printed page in any book (`/book/:bookId/page/:pageNo` fallback when locked), plus a visible Contents (`সূচিপত্র`) button inside every chapter on both desktop and mobile. |
| 2026-12-17 | Live quiz: truth table question type (Phase 5): the table is built from one Boolean expression (1 to 4 inputs); players fill in the output column (marked row by row, reveal shows the share right per row) or write an expression for a given table (marked by meaning); editor table preview, template example and spreadsheet import |
| 2026-12-17 | Added Class 4 Religion (`c4-religion`, Islam Education) with `covers/c4-religion.webp` shelf thumbnail: 82 page images, all 5 chapters across 76 teaching pages, key-idea/discussion steps, tree-planting drawing step on p. 72, 60 chapter-specific questions and bilingual parent notes. All six Class 4 textbooks are now live. |
| 2026-12-17 | Live quiz: Maths answer question type (Phase 5): players type a Boolean or algebra expression and any equivalent one is marked right (truth table, or sample points); helper keys and a live formula preview on phones; a "Try an answer" check in the editor; the right answer shown as a formula at the reveal; template example and spreadsheet import |
| 2026-12-17 | Added Class 4 Global Studies (`c4-bgs`) with `covers/c4-bgs.webp` shelf thumbnail: 122 page images, all 14 chapters and glossary across 116 teaching pages, key-idea/observation and map drawing steps, 140 chapter-specific questions and bilingual parent notes. |
| 2026-12-17 | Added Class 4 Science (`c4-science`) with `covers/c4-science.webp` shelf thumbnail: 158 page images, all 11 chapters and glossary across 151 teaching pages, key-idea/observation and drawing steps, 110 chapter-specific questions (including solar system and Scratch block coding) and bilingual parent notes. |
| 2026-12-17 | Added Class 4 Math (`c4-math`) with `covers/c4-math.webp` shelf thumbnail: 182 page images, all 11 chapters across 174 teaching pages, interactive math steps and dot-paper drawing step on p. 167, 110 chapter-specific questions and bilingual parent notes. |
| 2026-12-17 | Live quiz template: "New quiz from the template" opens one complete example of every question type to keep and edit, and "From the template" adds chosen types in the editor. Maths in questions (Phase 5): LaTeX between dollar signs drawn as formulas on every screen with KaTeX, loaded only when needed. |
| 2026-12-17 | Added Class 4 English (`c4-english`) with `covers/c4-english.webp` shelf thumbnail: 98 page images, all 18 units across 91 teaching pages, English read/speak steps, family drawing step on p. 28, 108 unit-specific questions and bilingual parent notes. |
| 2026-12-17 | Live quiz class journey (adventure mode, completes Phase 4): a winding map with a stop per question that earns 0 to 3 stars from the share of the class right, on every screen. Questions from book lessons are now picked with two dropdowns (Class, Book). The glass highlight in navigation bars no longer follows the pointer between buttons. |
| 2026-12-17 | Added Class 4 Bangla (`c4-bangla`) with `covers/c4-bangla.webp` shelf thumbnail: 134 page images, all 23 lessons across 124 pages (123 teaching pages plus closing review page), reading/discussion steps, favourite-lesson drawing step on p. 124, 138 chapter-specific questions and bilingual parent notes. |
| 2026-12-17 | Live quiz class goal (cooperative mode): the host sets a target of 50 to 90 percent and one bar shows the class average against it after each question and at the end, on every screen. Book pages on desktop: the drawing tools now open right under "Draw and colour" and push the Quiz and Next part card down, in every class's books. |
| 2026-12-17 | Added Class 3 Religion (`c3-religion`, Islam Education) and the `religion` subject: 74 page images, all 5 chapters across 68 teaching pages, key-idea/discussion steps, nature drawing step on p. 64, 60 chapter-specific questions, bilingual parent notes, plus subject styles, achievements and leaderboard/analytics wiring. All six Class 3 textbooks are now live. |
| 2026-12-17 | Added Class 3 Global Studies (`c3-bgs`) and the `bgs` subject: 118 page images, all 12 chapters and glossary across 112 teaching pages, key-idea/observation steps, continent map drawing, 120 chapter-specific questions, bilingual parent notes, plus subject styles, achievements and leaderboard/analytics wiring. |
| 2026-12-17 | Live quiz: series can count each player's best N of M games (left-out scores struck through, ranking by percent, in the downloads too); new race view turns the leaderboard into lanes with a vehicle per player or team driving towards a full-marks finish line, on the host, big screen and phones. |
| 2026-12-17 | Added Class 3 Science and the `science` subject: 154 page images, all 11 chapters and glossary across 147 teaching pages, key-idea/observation and drawing steps, 110 chapter-specific questions, bilingual parent notes, plus subject styles, achievements and leaderboard/analytics wiring. |
| 2026-12-17 | Added Class 3 Math: 162 page images, all 13 chapters across 155 teaching pages, interactive math and summary steps, 142 chapter-specific quiz questions and bilingual parent notes. Class 3 now has Bangla, English and Math; Science remains next. |
| 2026-12-17 | Added Class 3 English: 130 page images, all 41 lessons in eight units, 395 questions, English listening and speaking/writing practice, bilingual parent notes, and source-page, number-spelling and speech-language checks. Class 3 now has Bangla and English; Math and Science remain next. |
| 2026-12-17 | Live quiz series (tournaments): games grouped into a series when hosting or later, players matched across games by student ID or nickname, running standings, bonus marks out of N, Excel and CSV with a column per game, full-screen standings. Book page: Continue and Gradebook fill the cover card in two equal halves. The join page moves to a newly published version before joining. |
| 2026-12-17 | Live quiz team mode: 2 to 6 colour teams picked on joining (changeable in the lobby), host moves and "Balance teams", team score = members' average, team standings on every screen, report, print and exports. Hosting sign-in card now one width and no longer says "optional". |
| 2026-12-17 | Live quiz: Long answer question type. Players write up to 500 letters; the teacher marks each answer right, partly or not right on the host console or later on the report page, and the scores update for everyone at once. The marking guide and marks stay host-only; solo practice lets the learner mark their own answer. Rules allow 500 letters only for this type. |
| 2026-12-17 | Progress report rebuilt (`npm run report`): Class 3 Bangla, 242 lessons, 2,226 questions, 194 of 226 plan items done; title now Khelaghor, Class 1 to 3. |
| 2026-12-17 | Lesson quiz: Back and a skip button (Next part, or Finish) under the quiz, so a learner is no longer held in it; the glass drop in navigation bars glides about twice as fast. |
| 2026-12-17 | Lessons: the main button on book pages now turns the page ("Next page") and only moves on after the last page, with a separate skip button to the next part; on desktop the notes, Quiz and Next part sit in the side panel. Quiz answers fill the full width on desktop (three answers make three columns) and a part-filled row is centred. |
| 2026-12-17 | Gradebook learner bar: learners per class now sit beside "Whose grades?" and the learner menu moved to the right end of the bar (phones unchanged). |
| 2026-12-17 | Desktop hover: the ripples on cards are gone; every navigation bar (top bar, class tabs, Achievements and picture tabs, Leaderboards period switch, live quiz report tabs, admin sections) has a clear glass drop with a grey rim that follows the pointer, takes each item's shape, and glides slowly between items, going soft and faint on the way. Fix: the page no longer jumps sideways when it gains or loses its scrollbar (on changing language or opening Achievements). |
| 2026-12-17 | Third UI round: Gradebook learner bar full width with "Whose grades?" in the same row and a grade scale card; Bangladeshi letter grades (A+ 80 to 100, A 70, A- 60, B 50, C 40, D 33, F below 33); 48 pictures in the library; the optional learner photo is now synced and kept in the learner registry (never on leaderboards) so same-name learners can be told apart; stickers and pictures drawn from bundled Noto Emoji SVGs (sharp at any zoom); medals drawn as real medals with ribbon, milled rim, laurel and metal per tier; desktop hover: water waves spread from the pointer on cards and buttons, and a light coloured drop follows the pointer in the top bar and the class tabs and pops onto each item (`src/lib/hoverEffects.ts`). Gradebook bar shows the learner count and learners per class, with name and class stacked. Footer dot after "© 2026 Khelaghor" on phones (hidden only when the credit wraps); "Khelaghor Kids" renamed to Khelaghor on the developer and privacy pages. |
| 2026-12-17 | Fix: the back button now leaves the new-learner form (it has its own address, so the phone's back gesture works too) and returns to where it was opened: the learner list or My profile. |
| 2026-12-17 | Second UI round: All quizzes folds by class then subject; home shelf for every class up to Class 5 (class tabs on desktop, a class menu on phones, six subjects for Classes 3 to 5 with printed or default covers and a tiger holding a Coming soon board); even Coming soon tiles in the Creative zone; tapping a learner's picture opens My profile; 24 colour emoji pictures in a picture sheet and an optional photo kept on the device only. |
| 2026-12-17 | Added Class 3 Bangla as the first Class 3 book: 110 page images, all 29 lessons, 145 quiz questions, reading and writing activities, bilingual parent notes, glossary access and source-boundary checks. Class 3 shelf available; English, Math and Science queued next. |
| 2026-12-17 | UI consistency in both languages: Stickers page renamed Achievements; home shortcuts reordered by use in an even grid; classes up to Class 5; even class, picture and colour pickers; Gradebook learner dropdown and grade circle kept on the title line; Creative zone header tidied; Live quiz PIN no longer opens the phone keyboard; report rows rebuilt; All quizzes no longer scrolls sideways on phones. |
| 2026-12-17 | Leaderboards: a grown-up can no longer hide a name alone. Parental control sends a request to hide, the site owner approves or declines it in the dashboard (new Requests to hide list), and only the owner's decision hides a name. Earlier switched-off learners become pending requests. |
| 2026-12-17 | What's new lists the leaderboards, ratings and weekly challenge medals (release date 17 December); the progress report now reads phase tables, so it shows analytics phases A to F, and the analytics plan lists its optional extras not built yet. |
| 2026-12-16 | Rewrote the bilingual developer research biography from the personal site and clarified Khelaghor’s creative-thinking and competition-readiness mission. |
| 2026-12-17 | Leaderboards page: the three rows of choices (points or rating, board, time and place) became one card with a When switch (this week, this month, all time, rating) and two menus for the board and the place: two lines on a phone, one on a desktop. |
| 2026-12-16 | Justified the developer description paragraphs in both languages. |
| 2026-12-16 | Larger homepage shortcuts in two rows of four; leaderboard desktop More menu, mobile category dropdown and combined radio filters. |
| 2026-12-17 | Analytics phase F: ratings like chess ratings for learners (all questions, each subject, each Creative zone game) and difficulty ratings for every question and level, rating leaderboards, weekly challenge medals for the class top 10, ratings and medals on the Medals tab, difficulty and rating columns for the admin, and a tab menu for the admin dashboard on phones. |
| 2026-12-17 | Analytics phase E: leaderboards for children (this week, this month, all time; everyone, country, district; overall, class, subject, each Creative zone game, live quiz) with their own place, a show-on-leaderboards switch in Parental control, admin hide; admin dashboard sign out, language switch and learner pictures. |
| 2026-12-16 | Shortened the footer brand from Khelaghor Kids to Khelaghor. |
| 2026-12-16 | Fix blank pages after a new release: reload once into the new version, friendly error card, loading indicator. |
| 2026-12-16 | Creative zone on phones: safe bottom gap for rounded corners and the swipe bar; instruction line below the game controls. |
| 2026-12-16 | English text in Comic Sans MS across the site (Comic Neue bundled for phones and tablets); balanced two-line top bar titles. |
| 2026-12-16 | Live quiz and homework results: score and place shown as two even tiles (place as "1 / 1") that no longer break apart in Bangla or English. |
| 2026-12-16 | Planned analytics, activity history, admin dashboard and leaderboards (docs/plans/analytics-and-leaderboards.md). |
| 2026-12-16 | Analytics phase A: every learner registered for the administrator (guests too) with a change history, optional age, country and district, student codes, one-time progress backfill, privacy page, rules and tests. |
| 2026-12-16 | Analytics phase B: activity sessions per visit (pages, lessons, first-try answers and wrong picks, quizzes, Creative zone levels, Pre-School rounds, live quiz and homework results), kept offline and sent 3 to 5 times a visit; rules and tests. |
| 2026-12-16 | Analytics phase C: daily GitHub Actions job summing each day (visits, learners, answers, lessons, games, districts, devices), learner and all-time totals, most-missed questions, 90-day summary, deletion of expired activity and a run report. |
| 2026-12-16 | Analytics phase D: admin dashboard at #/admin with 10 tabs (overview, audience, learners with a detail drawer and data deletion, activity log, learning, most-missed questions, Creative zone, live quiz, top learners, system health), one period filter, comparison with the period before, table view and CSV on every chart. |
| 2026-12-16 | Footer as one centred line with What's new at the end; Creative zone back to normal size; even Continue and Gradebook buttons on book pages. |
| 2026-12-16 | Explore renamed Creative zone and highlighted first on the home; footer reordered with What's new first; developer name in Bangla. |
| 2026-12-16 | One-line footer with the developer's name linking to a visiting-card About page with photo; home size balanced on large screens. |
| 2026-12-16 | Home fills large screens (text, column and covers scale with the window); footer at the window bottom; one What's new link. |
| 2026-12-16 | Anchored the homepage footer to the bottom of short pages, removed its duplicate feature notice and removed sparkle icons from release information. |
| 2026-12-16 | Fixed Class 1/2 homepage height in shorter desktop windows with horizontal textbook cards that grow with available height and adaptive spacing; expanded desktop regression coverage. |
| 2026-12-16 | Implemented compact desktop homepage, developer biography/contact, attributed footer, localized release date and static latest-feature notice with bilingual What's new page. |
| 2026-12-16 | Planned desktop homepage fit, developer footer, release month/year, About/Contact and latest-feature notices; optional ticker deferred. No interface changes. |
| 2026-12-16 | Explore thinking-game routes load with the app; shared games return to Explore when opened there. |
| 2026-12-16 | Explore games and mirror drawing fit one phone screen on any phone (iPhone and Android checked), no wrapped buttons. |
| 2026-12-16 | Tap a sticker or medal to see it big with glow and sprinkles; chess and tangram fit on a phone screen; even game cards in both languages. |
| 2026-12-16 | Plain chess board with aligned picker, centered Sudoku controls and interchangeable same-size tangram triangles with consistent previews. |
| 2026-12-16 | Chess visual refresh with textured blue board, classic pieces, compact responsive picker and explained obstacle markers. |
| 2026-12-16 | Live quiz: six more question types, homework games with a closing time, solo practice. |
| 2026-12-16 | Math interactive steps for all 40 Math lessons; teacher notes for all 213 lessons. |
| 2026-12-16 | Teacher word cards for students, privacy page, progress backup and restore. |
| 2026-12-16 | Trace-the-dots on book pages, print a drawing, weekly goal with a medal. |
| 2026-12-16 | Pre-School sorting game and first words for ages 1 to 3. |
| 2026-12-16 | Printable progress report (`npm run report`, PDF made from the plan files). |
| 2026-12-16 | Coloured selectable chess pieces, centered move dots, tangram focus/colour fix and larger side controls, plus parental game-level unlock. |
| 2026-12-15 | Thinking Ladders cards now stretch equally across rows in English and Bangla. |
| 2026-12-15 | Explore gains playable Tangram and Chess, 60 levels per ladder with class champions, and three future creative activities. |
| 2026-12-15 | Master plan, module plans and this history added. |
| 2026-12-15 | Drawings sync to the cloud; 180 stickers in 12 albums; achievement medals. |
| 2026-12-15 | My drawings gallery; games switch language mid-question; live quiz layout fixes. |
| 2026-12-15 | Eraser modes reworked; desktop reader with one control panel; English layout fixes. |
| 2026-12-14 | Pre-School as a class with six graded quizzes; ages merged into 1-3 and 4-6. |
| 2026-12-14 | Live quiz (Kahoot-style) Phase 1 at `/play`, with reports and exports. |
| 2026-12-14 | Quizzes for every lesson of all six books; gradebook; reset that sticks across sync. |
| 2026-12-14 | Accounts and sync with Firebase, class codes, teaching log and reports. |
| 2026-12-14 | v2: textbook lessons, child profiles, spaced repetition, review, Play zone, Explore. |
| 2026-12-14 | Page images of all six NCTB textbooks. |
| 2026-12-14 | v1: Bangla, English and Math learning site with ElevenLabs voice clips. |

## All commits (oldest first)

| Date | Commit | Summary |
|---|---|---|
| 2026-12-14 | `71036f7` | Khelaghor Kids v1: Bangla, English and Math learning site for ages 1-10 |
| 2026-12-14 | `c1459af` | Polish UI, fonts and voice reliability |
| 2026-12-14 | `5f0d813` | Add ElevenLabs voice clips |
| 2026-12-14 | `4efb07b` | Voice clips with ElevenLabs |
| 2026-12-14 | `94288b7` | Add ElevenLabs voice clips (Jessica for Bangla, Alice for English) |
| 2026-12-14 | `8cd1e8d` | Home page fits one phone screen; evenly spread watermark with drawings |
| 2026-12-14 | `4857738` | English voice: Matilda (US) at 85% speed; per-language speed setting |
| 2026-12-14 | `290a481` | Add textbook page images: c1-bangla |
| 2026-12-14 | `c57182a` | Add textbook page images: c1-english |
| 2026-12-14 | `ec516f9` | Add textbook page images: c1-math |
| 2026-12-14 | `705efe9` | Add textbook page images: c2-bangla |
| 2026-12-14 | `85d4e32` | Add textbook page images: c2-english |
| 2026-12-14 | `a11b59e` | Add textbook page images: c2-math |
| 2026-12-14 | `c44b5ca` | Khelaghor v2: textbook lessons, child profiles, spaced-repetition quizzes, review, Play zone and Explore |
| 2026-12-14 | `c951058` | Manowar Matribhumi font: fix clipped one-line Bangla and dotted-circle signs |
| 2026-12-14 | `fd028d3` | Bangla font: BenSen Handwriting (free), with AdorshoLipi and Nikosh ready to switch |
| 2026-12-14 | `24b92fb` | Accounts and sync with Firebase, class codes, teaching log and reports |
| 2026-12-14 | `db3a3dc` | Quiz history and gradebook; fix report and sign-up name after sync |
| 2026-12-14 | `4c83ca5` | Quizzes for every lesson of all six books; eraser modes, redo, pinned drawing tools; collapsible gradebook; Teach now opens the lesson |
| 2026-12-14 | `b029984` | Reset progress sticks across sync; gradebook shows the learner's class, collapsed; who-can-do-what card; Bangla voice for Class 1 Bangla quizzes |
| 2026-12-14 | `b638800` | Pre-School as a class: home shelf before Class 1, learner class choice, game rounds graded and shown in the gradebook |
| 2026-12-14 | `372943d` | Live quiz at /play: PIN, QR and link joining, synced play, scoring, reports with CSV, Excel, PDF and Google Sheets export; rules, unit and end-to-end tests; docs |
| 2026-12-14 | `fe4881e` | Teach now includes Pre-School games; clearer Pre-School card counts (rhymes by rhyme, activities started, learned share) |
| 2026-12-14 | `682a3ca` | Quiz editor: show why a save failed and why hosting is not available yet |
| 2026-12-14 | `5a83d81` | Pre-School: merge ages 7-10 into 4-6; six graded quizzes (about 450 questions) with new picture words, in gradebook, all quizzes, review, teach and reports |
| 2026-12-14 | `cc6066c` | Optimize mobile textbook reader and prevent accidental filling while scrolling |
| 2026-12-14 | `a5d4048` | Improve desktop textbook layout and refine mobile drawing controls |
| 2026-12-15 | `332eb02` | Eraser: clear Rub out / Whole shape switch, whole-shape erase by rubbing, no halo; desktop controls in one panel on the right |
| 2026-12-15 | `c9f11b2` | English layout: Stickers label on home, equal-height Pre-School activity cards, compact phone page titles |
| 2026-12-15 | `cb2cee5` | My drawings gallery; games switch language mid-question; live quiz editor, report and print layout fixes |
| 2026-12-15 | `53529cb` | Sync drawings to the cloud; 180 stickers in 12 albums plus achievement medals; align live quiz editor toolbar on desktop |
| 2026-12-15 | (this commit) | Master plan, module plans and history |
