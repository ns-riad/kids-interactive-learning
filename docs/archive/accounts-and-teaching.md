# Accounts, sync, teaching area and reports

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-18.

Grown-ups sign in (Google or email); children never do. A child's progress and drawings follow the grown-up's
account across devices, and teachers linked by a class code can see their students.

## Where things are

| What | Where |
|---|---|
| Firebase calls (children, classes, sessions, drawings) | `src/lib/cloud/firebase.ts` |
| Sync engine (push, pull, drawings) | `src/lib/cloud/sync.ts`, `src/lib/cloud/merge.ts`, `src/lib/cloud/CloudContext.tsx` |
| Account card, class codes | `src/components/cloud/` |
| Grown-ups page (profiles, settings, reset, delete) | `src/pages/Parents.tsx` |
| Teaching area: Teach now, log, reports | `src/pages/Teach.tsx`, `src/components/TeachingBar.tsx`, `src/lib/teaching.ts` |
| Security rules and tests | `firestore.rules`, `tests/rules/` (`npm run test:rules`) |

Firestore layout:

```
children/{childId}                         ownerUid, memberUids[], classCodes[], profile, progress, updatedAt
children/{childId}/drawings/{bookId_page}  bookId, page, at, saved, png (bytes) or gone
classes/{code}                             teacherUid, teacherName, name, createdAt
sessions/{id}                              teacherUid, at, minutes, childIds[], childNames[], lessonIds[], note
customCards/{id}                           ownerUid, lessonId, word, meaning?, emoji?, lang, createdAt
cardLinks/{ownerUid}_{readerUid}           ownerUid, readerUid, childId (a child linked to both grown-ups)
games/..., libraries/... (live quiz)      see docs/archive/academy-play/ARCHITECTURE.md
```

## Done

- [x] Sign in with Google or email; Firebase loads only after a grown-up starts signing in.
- [x] Learners sync to the account 5 seconds after a change and when the app goes to the background; read back
  when the app opens or returns to the front. Two copies are merged, never overwritten (`merge.ts`).
- [x] Reset marker (`resetAt`) so an erased child's old progress cannot come back from another device.
- [x] Class codes: a teacher makes a class, a parent links a child with the code, the teacher sees the child.
- [x] Teach now: pick children and lessons (book lessons or Pre-School games), open the lesson, log the session.
- [x] Teaching log and reports: lessons per week, minutes, book coverage, per-child mastery, weak items, grades.
- [x] "Who can do what" card on the grown-ups page.
- [x] Drawings sync (2026-12-15): one document per coloured page, sent 8 seconds after the child stops colouring,
  newest copy wins, deletions travel as a marker, shrunk to fit the 1 MiB document limit. Rules tested.
- [x] Signing out removes other families' students from the device; the grown-up chooses about their own.
- [x] Profiles and pictures (2026-12-17): tapping a learner's picture opens `#/profile` (change name, picture and
  class; buttons to switch learner or add one). The picture library opens from the picture itself as a sheet:
  48 colour pictures (Noto Emoji SVGs bundled in `public/emoji`, the same art as the stickers; the first 8 ids
  are the old ones, so saved profiles keep their picture) on 6 background colours, or a photo from the device,
  cut to a 256 by 256 square (WebP, at most 60,000 characters) and shown round.
- [x] Learner photo synced (2026-12-17, owner decision): the photo is part of the profile
  (`src/lib/progress/photo.ts`), synced with the account and stored in the learner registry
  (`students/{id}.photo`, checked by the Firestore rules) so the owner can tell same-name learners apart. It is
  never on leaderboards or shown to other learners, and it is removed from the registry when the learner is
  deleted. The privacy page says so. Photos kept only on the device by the earlier version move into the profile
  once. More identifying fields may become required later.

## Not done

### Teacher word cards

A teacher (or a parent) adds their own word card (word, optional meaning, an emoji picture, spoken by the device
voice) to a lesson; every child linked to them sees it in that lesson, its quiz and the daily review. Any grown-up
who shares a child with the card's maker may read it: a `cardLinks` document names the shared child and the rules
check that the child still links both. Cards are read once per grown-up on sync (at most every 10 minutes) and
kept on the device (`src/lib/customCards.ts`), so they work offline.

- [x] Data and rules: `customCards`, `cardLinks` (2026-12-15)
- [x] Rules tests: `tests/rules/cards.rules.test.ts` (2026-12-15)
- [x] Teaching UI: add, edit, delete cards per lesson (2026-12-15)
- [x] Lesson step "From your teacher" (2026-12-15)
- [x] Quiz and daily review questions (stable ids `<lessonId>:t-<cardId>`) (2026-12-15)
- [x] Offline cache, refreshed on sync (2026-12-15)

### Privacy note

- [x] Privacy page for parents (`/privacy`, `src/pages/Privacy.tsx`), linked from the grown-ups page, Bangla and English (2026-12-15).

### Progress backup

- [x] Export a child's progress as a JSON file (backup without an account; drawings not included) (2026-12-15).
- [x] Import a backup file, with a confirm: a learner already on the device is merged with `mergeKid`, a new one is
  added (`src/lib/progress/backup.ts`) (2026-12-15).

### Other

- [x] Parent view of live-quiz results for their child (2026-12-18, live quiz Phase 7): with the grown-up's
  permission per learner (`Profile.saveLive`), results are kept in `progress.live` and shown in the gradebook.
