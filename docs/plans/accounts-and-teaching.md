# Accounts, sync, teaching area and reports

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-15.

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
games/... (live quiz)                      see docs/academy-play/ARCHITECTURE.md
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

## Not done

### Teacher word cards

- [ ] A teacher adds their own word card (word, picture or emoji, optional voice by the device) to a lesson; their
  linked students see it in that lesson and its quiz. Needs a `customCards` collection and rules.

### Other

- [ ] A short privacy note page for parents (what is stored, where, how to delete).
- [ ] Parent view of live-quiz results for their child (live quiz Phase 7).
- [ ] Export a child's progress as a file (backup without an account).
