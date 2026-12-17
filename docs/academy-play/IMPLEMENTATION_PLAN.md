# Live quiz: implementation plan

Part of the [master plan](../../MASTERPLAN.md). Status: Phase 1 done (2026-12-14); Phase 2b done (2026-12-16); Phase 3 homework and solo practice done (2026-12-16); the rest of Phase 3 and Phases 4 to 10 not started.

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

## Phase 4: game modes

Team mode (players grouped, team scores), tournaments across several games, and original adventure and arcade
games that use the same question engine. The engine already separates questions, marking and scoring, so a mode
mostly adds a new host and player view.

## Phase 5: learning labs

Mathematics (expressions, number lines), reading and literacy, language, science, coding, chess and social and
emotional learning, each as its own module using the shared question engine where questions are involved.

## Phase 6: rewards and worlds

Achievements for live games, avatar items, collectibles, missions. Build on the site's existing stars, stickers
and avatars.

## Phase 7: family and classroom

Link a live-game player to a child profile (optional, with the parent's consent) so results appear in the child's
progress and gradebook. Shared quiz libraries for a class or school. Parent view of live-game results.

## Phase 8: presentations and AI

Slides between questions (information, story, worked example, discussion), presenter mode, audience interactions
(rating, Likert, brainstorming), custom branding per game. An AI helper that drafts questions from a lesson; it
needs a server or a paid API and the owner's decision.

## Phase 9: analytics and administration

Long-term analytics per class and per child, trends across games, moderation tools, usage monitoring, an admin
panel.

## Phase 10: production readiness

Load testing with many simulated players on the emulator, a full accessibility audit (screen reader, contrast,
keyboard), mobile device testing, a security review of the rules, performance work, and moving scoring to a server
if the plan allows.
