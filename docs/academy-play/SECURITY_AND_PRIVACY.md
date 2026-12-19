# Live quiz: security and privacy

## What the rules guarantee

The rules are in `firestore.rules` under "Live quiz" and are tested in `tests/rules/play.rules.test.ts`.

| Threat | Protection |
|---|---|
| A player reads the right answers early | Answers live in `games/{id}/secret/key`, readable by the host only. The game document holds questions without answers; the right answer is copied in only when the host reveals it. A long answer's marking guide and the teacher's marks (`secret/marks`) are never copied into the game document. |
| A player answers twice or changes an answer | Answer documents can be created once and never updated. |
| A late answer, or one with a fake time | `at` must equal the server's request time, and must be before `anchor + leftMs + 500 ms`. |
| An answer to another question, or while closed | The question index, phase, `anchor` and `usedMs` must match the live state. |
| A player answers for someone else | The document id and `uid` must be the player's own uid. |
| A player changes the game, scores or other players | Only the host can write the game, the board and other players' records. |
| A removed or not-yet-approved player keeps playing | Answers need `approved == true` and `removed == false`. |
| Joining a locked, ended or old game | Joining checks phase, `locked`, `lateJoin`, guest access and a 1-day age limit. |
| Someone plants an answer key in a game | The key can be created only by the game's host, in the same write as the game. |
| A teacher shows an unreviewed quiz to everyone, or approves their own | `public_quizzes/{quizId}`: the author can only create or replace a copy as "pending" with no note and no review time; only an administrator (`admins/{uid}`) changes the status, note and review time, and nothing else. Others see a quiz only once approved; a quiz taken down cannot be sent again by its author. Rules tests: `tests/rules/publicLibrary.rules.test.ts`. |
| Reports are used to spam or to read who reported | `quiz_reports/{quizId_uid}`: one per grown-up and quiz, only for approved quizzes, a fixed list of reasons and a note of at most 300 letters; only the administrator reads or deletes them. |
| A stranger reads or changes a team library | Only signed-in grown-ups who know the 8-character code can look a library up; joining adds only yourself. Only members read the shelf; each member changes only their own copies; only the owner renames, removes members or deletes. Guests (players) can do nothing there. |

**Reviewed in Phase 10 (2026-12-19)**, with tests in `describe('security review (Phase 10)')`: a player cannot
approve, rename, delete or un-remove themselves; cannot read or list other players or answers; can read the board
but not write it; cannot change or delete a sent answer (the host can delete one); cannot read the game summary;
cannot join an ended game or an old one; guests cannot host or make quizzes; a teacher cannot list another
teacher's games; the host cannot hand the game to someone else; an active PIN cannot be taken, an inactive one can
be used again.

**Not guaranteed:**

- Scripts can open many anonymous accounts and join a lobby. Approval, lock and remove limit the harm; Firebase
  App Check would refuse requests that do not come from the site.
- Nicknames are checked against the block list in the browser only; the host can rename or remove a player.
- Old games are not deleted automatically.

**Also not guaranteed:** the host's browser does the scoring, so a host could change scores in their own report.
Players cannot. Moving scoring to a Cloud Function (Blaze plan) would close this; see `KNOWN_LIMITATIONS.md`.

## Children's privacy

- Default player names are made up ("Brave Tiger 12"); typed nicknames are checked against a block list and
  limited to 20 characters.
- Real names and student IDs are collected only when the host chooses "Name and student ID".
- Players have no account, no email and no password; the anonymous sign-in exists only on that device.
- There is no chat and players never see each other's answers, only the leaderboard (which the host can switch off).
- The host can require approval for each player, lock the lobby and remove players.
- Reports are visible only to the host who ran the game.
- A player picture is a choice from a fixed list (`icon.colour.frame`); the rules refuse anything else, so it
  cannot carry a photo, a name or a link.
- Saving live results to a learner needs a grown-up's permission for that learner and the player's choice when
  joining. The link is kept on the device; the game, the host and the report never see the learner's name. The
  saved record holds no nickname and no answers, only the game title, score, place and counts.
- Badges are worked out by the host and shown with the nickname only. The badge collection and missions stay in
  the player's own browser storage and are never uploaded; "Clear collection" removes them.

- Speaker notes are kept in the host-only answer key (`secret/key`), not in the questions players receive.
- Draft with AI sends nothing: the site writes a request that the grown-up copies into an assistant of their
  choice, so whatever is pasted there leaves the site under that service's terms. The request holds only the
  topic, book text and the grown-up's own material; the panel asks them to leave out learner names and personal
  details. The pasted answer is read as plain CSV text through the normal import.
- Game summaries for the insights page (`games/{id}/secret/summary`) sit beside the answer key and are readable by
  the host only; they hold nicknames and student IDs exactly as the game had them, and go when the game is deleted.
- The public library holds quizzes only, never results or player names. Children never see it (grown-ups only).
  A copy carries the author's display name; the folder and owner fields are removed.
- The daily statistics job keeps, per day, the number of games each host ran with the host's uid and display name
  (grown-up accounts), shown only on the admin panel. Nothing about players is kept there except counts.
- A game logo must be a small PNG, JPEG or WebP data picture; anything else (a web address, SVG) is dropped when
  the game is made, so a logo cannot load content from elsewhere or carry script.

## Google Sheets export

- Asks for the `drive.file` scope only: the app can see and change only spreadsheets it created, nothing else in
  the user's Drive.
- The access token stays in memory for the session; it is never stored. "Disconnect" revokes it with Google.
- Only the list of spreadsheet ids and titles the app created is kept, in the browser's localStorage, so "add to an
  existing sheet" can offer them.
- Values are sent with `valueInputOption: RAW`, so nothing a player typed can become a formula.

## CSV and Excel

- CSV is UTF-8 with a BOM so Bangla opens correctly in Excel.
- Any cell starting with `=`, `+`, `-`, `@`, tab or carriage return gets a leading `'`, so a nickname like
  `=HYPERLINK(...)` stays text (formula injection).
