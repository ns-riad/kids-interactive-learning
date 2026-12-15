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
| Question types in this phase: quiz, multi-select, true/false, typed answer, slider, ordering, poll, word cloud. | Phase 1 scope. | More types are listed in `FEATURE_PARITY_MATRIX.md`. |
