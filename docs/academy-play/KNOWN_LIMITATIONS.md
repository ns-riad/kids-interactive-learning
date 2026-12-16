# Live quiz: known limitations

| Limitation | Why | Way forward |
|---|---|---|
| The host's browser does the scoring. A host could alter their own report. Players cannot. | No server code on the free Spark plan. | Move `engine/score.ts` into a Cloud Function triggered by answer writes (Blaze plan); the function is already pure and tested. |
| The host's tab must stay open during the game. | The host page drives the phases. If it closes, the game waits; reopening it carries on. | Same as above: a scheduled function could advance phases. |
| Sized for a class or family, about 100 players. | Every player listens to the game and board documents; not load-tested beyond a few players. | Load test with the emulator; shard the board document for very large games. |
| Excel files have no native charts. | exceljs cannot write chart objects. | Charts are in the report page and the PDF. A library that writes charts, or a template file with charts bound to the data sheets, could add them. |
| Google Sheets export cannot choose a Drive folder. | Choosing a folder needs the Google Picker API and an API key. | Add the Picker; the export code already takes a spreadsheet id. |
| Google Sheets export has not been run against the real API. | It needs the Google Cloud setup in `DEPLOYMENT.md`. It shows an error, never a false success, until then. | Test once the API is enabled. |
| `npm audit` reports issues in exceljs's dependencies. | exceljs 4.4 depends on old packages (for example `inflight`, `glob` 7). It runs only in the browser on files the app made itself, on demand. | Watch for an exceljs release, or switch to a smaller writer. |
| Rejoining players estimate their clock offset from the first state they see. | There is no server time call on the free plan without a write. | Accurate enough for the countdown; scoring uses only server times. |
| Question types: quiz, multi-select, true/false, typed answer, slider, ordering, poll, word cloud, fill in the blanks, number answer, matching, sorting into groups, pin on a picture, listen and answer. | Phases 1 and 2b. | Remaining types are listed in `FEATURE_PARITY_MATRIX.md`. |
| In a listening question the words read aloud are in the game document, so a player who knows how could read them. | Speech is made on each device from text; there is no free audio storage. | Acceptable for a class; recorded clips (already used on the site) could replace the text. |
| Uploaded pictures for pin questions are small (about 140 KB each, about 650 KB per quiz). | They are kept inside the quiz and game documents (1 MiB limit); Cloud Storage is not used. | Use emoji or book pictures; Cloud Storage would allow larger pictures. |
| A pin tapped right in a rounded corner of the picture is not registered. | The picture has rounded corners. | Rarely matters; the right spot should not be in a corner. |
| In the spreadsheet template the type name "number" now means a typed number answer (it used to be read as a slider). | A real number type exists now. | Use "slider" for sliders. |
| Homework gives no right or wrong feedback while it is open; scores appear when the host closes it. | Without a server, checking an answer would mean sending the answer key to the player's device. | A Cloud Function could mark each answer as it arrives (Blaze plan). |
| Homework does not close by itself in the players' scores: until the host presses "Close and share scores", players see "your score will show here". Answers are refused after the closing time either way. | No scheduled server job on the free plan. | The host closes it, or a scheduled function could (Blaze plan). |
| Solo practice is for the grown-up's own quizzes on their device; it is not saved to a child's progress. | Quizzes are private to their owner. | Phase 7 (shared libraries and child profiles). |
