# Analytics, activity history and leaderboards

> **Archived (2026-12-19).** All six phases are done; this file stays as the reference for the analytics data,
> the admin dashboard and the nightly job. The leaderboards are now planned in
> [docs/plans/learning-rating.md](../plans/learning-rating.md): a live board with the Khelaghor Learning Rating
> replaces the once-a-night "Rating" view of section 19. The week, month and all-time points boards of section 18
> and the weekly challenge medals are unchanged.

Part of the [master plan](../../MASTERPLAN.md). Status: **all six phases (A to F) done** (2026-12-17). Sections 14 to 19 say what was built; section 20 lists optional extras not built yet.

This file is the full design, written so that any developer or coding assistant can implement it phase by
phase without the original discussion. Tick the checkboxes in section 12 as work is done, and update
MASTERPLAN.md and docs/HISTORY.md in the same change.

---

## 1. Goal

Before the public link is shared widely, the site administrator (the owner) wants to see:

- how many people visit, how often, from where (country and district) and on which devices;
- which classes, books, lessons, quizzes and Creative zone games are used most;
- every child's progress and scores, and the questions children get wrong most often;
- an audit trail: when and from which device or account each child profile was created or changed;
- later, **leaderboards and ratings** (class-wise, subject-wise, quiz and Creative zone, global and local),
  in the spirit of chess.com or competitive programming sites, so learning feels like a friendly game.

Activity history must survive a progress reset ("clear progress" in Parental control). Raw history is kept
for 90 days so the free database does not fill up; summaries are kept forever.

## 2. Owner decisions (2026-12-16)

| Question | Decision |
|---|---|
| Collect data for people already using the site? | Yes. Backfill everything that still exists (section 6). |
| Monitor a child name even if nothing else is entered? | Yes. Every profile created, including guests on a device with no sign-in, is registered (section 5). |
| Opt-out switch? | No. Only the data listed on the privacy page is collected. Wherever a child profile is created, a link to the privacy page is shown. |
| Extra profile fields | Age (years), country (default Bangladesh), district (one of the 64 districts). No birth date, no full name, no GPS or IP location. |
| Hide small districts in public views? | No. Districts are always shown, even with a single child. |
| Leaderboards | Children are included by default (nickname and avatar only). A grown-up can hide a child in Parental control. |
| Raw history retention | 90 days (owner may change to 30; see open questions). |
| Unique ID per child | Yes: a short public student code (section 4). |

Note kept for the record: laws in some countries (EU GDPR, US COPPA) expect parents to be told before a
child's data is collected. The privacy link at profile creation is that notice, so it must never be removed.
A grown-up can still ask for a child's data to be deleted through the contact link on the privacy page, and
the admin can do it from the dashboard (section 9, Students tab).

This replaces the old standing rule "a nickname and an avatar only" in MASTERPLAN.md section 7 once phase A
ships. "No Firebase Analytics" stays: this design uses plain Firestore documents, not the Analytics SDK.

## 3. Feasibility

**GitHub Pages is not a blocker.** Pages only serves the files. The app already talks to Firestore
straight from the browser (progress sync in `src/lib/cloud/sync.ts`, the live quiz in `src/play/firebase/`).
Analytics uses the same path.

**The free Spark plan is the real limit:**

| Spark quota (per day unless noted) | Limit | Plan for it |
|---|---|---|
| Firestore document writes | 20,000 | One session document per visit, written 3 to 5 times (batched, never one write per answer). Fits about 4,000 visits a day next to existing sync. |
| Firestore document reads | 50,000 | The dashboard reads precomputed summary documents (tens of reads), and pages long tables by 50. |
| Firestore deletes | 20,000 | The daily job deletes about one day of expired sessions at a time. |
| Stored data | 1 GiB total | Compact sessions (about 2 KB each): 90 days at 5,000 visits a day is about 0.9 GiB. If the site grows beyond this, see "When it outgrows the free plan". |
| Cloud Functions | not available | Replaced by a scheduled **GitHub Actions** job (free for a public repository) that runs `firebase-admin` once a day (section 8). |

**When it outgrows the free plan** (more than about 4,000 visits a day): either switch the Firebase
project to Blaze (pay as you go; set a budget alert, cost is small at this size), or move raw sessions to
Cloudflare D1 / Workers (larger free tier) and keep Firestore for accounts. Decide when the numbers show it.

**Optional, no Firestore cost:** Cloudflare Web Analytics (free, cookieless, one script tag) for raw page
views, countries, browsers and referrers, including people who never open a child profile.

**Cheating:** anything the browser writes can be faked by a determined person. Mitigations:

- Firestore rules cap each session's numbers (for example at most 500 answers per session, XP growth
  bounded by answers).
- Leaderboards and ratings are computed by the daily job from sessions, not written by the browser.
- Live quiz scores are already checked by rules on the server, so they are the most trustworthy category.
- The admin can hide a child from boards (section 9, Leaderboards tab).

## 4. Identity

- **Install ID**: Firebase anonymous auth per browser. The live quiz already does this
  (`guestUid()` in `src/play/firebase/playApp.ts`); analytics reuses the same anonymous user, or the
  grown-up's uid when signed in. Stored as `installId` on every session.
- **Child ID**: the existing `Profile.id` (`src/lib/progress/ProgressStore.ts`), already unique and
  already used as the Firestore id in `children/{id}`.
- **Student code**: a short public code made from the child id, for example `KG-7Q4M-2X` (Crockford
  base32, no confusable letters). Shown in Parental control and in the admin dashboard; a grown-up can
  type it on another device to link the same child.

## 5. Student registry

`students/{childId}`: one document per child ever created on any device, signed in or not.

```js
{
  code: 'KG-7Q4M-2X',
  nickname: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 1,
  age: 5,                 // optional, set by a grown-up
  country: 'BD',          // default
  district: 'Dhaka',      // optional, one of the 64 districts
  createdAt: 1765900000000,
  createdBy: { installId: 'anon-uid', accountUid: null, device: 'phone', os: 'iOS', lang: 'bn', appVersion: '2026-12-16' },
  accountUid: null,       // filled when a grown-up signs in and syncs
  hideFromBoards: false,
  lastSeenAt: 1765990000000,
  totals: { sessions: 12, xp: 840, answers: 310, right: 262, lessonsDone: 9, levelsCleared: 14 },
  history: [              // profile changes, kept forever (capped at 200 entries)
    { at: 1765900000000, type: 'created', by: 'anon-uid' },
    { at: 1765950000000, type: 'renamed', from: 'Inu', to: 'Inaya', by: 'anon-uid' },
    { at: 1765960000000, type: 'classChanged', from: 0, to: 1 },
    { at: 1765970000000, type: 'progressReset' },
  ],
  deleted: false          // a deleted profile stays here, marked, so the audit trail survives
}
```

- Written when a profile is added, edited, reset or removed (hook into `addProfile`, `updateProfile`,
  `removeProfile` and the reset action of the store). `lastSeenAt` and `totals` are updated by the daily
  job, not by the browser, to save writes.
- The profile form (`src/pages/Profiles*` / welcome screen) gets optional age, country and district fields
  and a visible link: "What we keep and why" to the privacy page.

## 6. Backfill of existing users

Past visits were never logged, so visit counts start from the day phase B ships. Everything else that still
exists is brought in:

1. **Signed-in children** already have `children/{id}` documents with `profile` and `progress` (quiz `log`,
   `lessons`, spaced-repetition `cards` with `seen` and `lapses` per item, Pre-School `play`, `stars`
   including Creative zone level stars, `xp`, `streak`). A one-time admin script
   (`scripts/analytics/backfill.mjs`) reads them and writes `students/{id}` plus summary totals. Live quiz
   `games`, `players` and `answers` documents are read the same way.
2. **Guest children** live only in their device's localStorage (`khelaghor.progress.v2`). The first time a
   device opens the new version, it sends one backfill document per child
   (`analytics_backfill/{childId}_{installId}`): the profile, quiz log, lessons, per-item seen and lapses, Pre-School
   results and Creative zone stars. A flag in localStorage makes sure this happens once.
3. Progress that was cleared before this ships cannot be recovered.

## 7. Activity logging (sessions and events)

### Sessions

`analytics_sessions/{sessionId}`: one per visit per child (a new session after 30 minutes of inactivity or
a child switch).

```js
{
  installId: 'anon-uid', childId: 'k1' /* or null before a child is picked */, accountUid: null,
  startedAt: 1765990000000, lastAt: 1765991200000, expireAt: <Timestamp startedAt + 90 days>,
  appVersion: '2026-12-16', lang: 'bn', device: 'phone', os: 'Android', screen: '412x915', country: 'BD',
  routes: { 'home': 3, 'book': 2, 'lesson': 4, 'explore': 1, 'play': 0 },
  lessons: { 'c1-bangla:19': { opened: 1, done: 1, stars: 3 } },
  quizzes: [{ lessonId: 'c1-bangla:19', asked: 8, firstTry: 7, xp: 75, ms: 210000 }],
  items: { 'c1-bangla:19:ka-word-koi': [1, 0], 'c1-math:3:sum-4': [0, 2] },   // [right, wrong]
  wrongPicks: { 'c1-math:3:sum-4': { '5': 2 } },                              // most common wrong answers
  games: { 'chess': { plays: 3, cleared: [0, 1], stars: 5, ms: 340000 } },
  preschool: { 'sort': { rounds: 6, firstTry: 5 } },
  live: [{ gameId: 'g1', mode: 'homework', score: 1250, rank: 1, players: 1 }],
  events: 37
}
```

- Built in memory and in localStorage while the child plays, written at most every 3 minutes and when the
  page is hidden (`visibilitychange`), so a visit costs 3 to 5 writes. Works offline: the queue waits.
- Hook points: wrap the `ProgressStore` methods (`answer`, `finishQuiz`, `finishReading`, `openedLesson`,
  `playRound`, `addStar`), route changes in `src/App.tsx`, Creative zone `finish` in
  `src/thinking/pages/PlayLevel.tsx`, and live quiz results in `src/play/pages/PlayerGame.tsx` /
  `HomeworkPlay.tsx`. One new module, `src/lib/analytics/`, owns all of it; pages call nothing directly.
- Sessions are separate from `children/{id}`, so clearing progress never erases them.
- The analytics module loads Firebase lazily, like `CloudContext` does (`importOrReload` in
  `src/lib/newVersion.ts`), so the first page load stays fast.

### Events (activity feed)

`analytics_events/{id}`: small typed events for the admin activity log, with `expireAt` (90 days):
`profileCreated`, `profileEdited`, `progressReset`, `profileDeleted`, `signIn`, `lessonDone`, `quizDone`,
`levelCleared`, `liveHosted`, `liveJoined`, `homeworkDone`. Only milestone events, never single answers, and
written together with the session flush (a batched write counts per document, so keep this list short).
Profile events are also copied into `students/{id}.history`, so they never expire.

### Firestore rules (sketch)

```
match /students/{childId} {
  allow create: if signedIn() && request.resource.data.createdBy.installId == me() && validStudent(...);
  allow update: if signedIn() && (createdByMe() || isAccountOwner()) && onlyProfileFieldsChanged();
  allow read: if isAdmin() || createdByMe() || isAccountOwner();
}
match /analytics_sessions/{id} {
  allow create, update: if signedIn() && request.resource.data.installId == me() && withinCaps();
  allow read: if isAdmin();
}
match /analytics_events/{id} { allow create: if signedIn() && ...; allow read: if isAdmin(); }
match /analytics_daily/{doc=**}, /analytics_items/{doc=**} { allow read: if isAdmin(); allow write: if false; }
match /leaderboards/{id} { allow read: if true; allow write: if false; }   // written by the daily job only
match /admins/{uid} { allow read: if me() == uid; allow write: if false; } // set by hand in the console
function isAdmin() { return signedIn() && exists(/databases/$(database)/documents/admins/$(me())); }
```

Add rules tests next to `tests/rules/` and run them with the emulator, as the live quiz does.

## 8. Daily job (replaces Cloud Functions)

`.github/workflows/analytics.yml`: scheduled once a day (for example 21:00 UTC, 03:00 in Bangladesh), plus
a manual "Run workflow" button. It runs `node scripts/analytics/rollup.mjs` with a service-account key
stored as a repository secret (`FIREBASE_SERVICE_ACCOUNT`). The Firebase Admin SDK works on the free plan.

The job:

1. Reads yesterday's sessions and events.
2. Writes `analytics_daily/{YYYY-MM-DD}`: visits, sessions, unique installs and children, new vs
   returning, minutes, answers and accuracy, all broken down by class, book, subject, game, district, age,
   language, device, OS, app version and hour of the day.
3. Updates `analytics_items/{itemId}` (attempts, wrong count, wrong rate, most chosen wrong answers) and one
   `analytics_items_top` document with the 200 most-missed items.
4. Updates `students/{id}.totals` and `lastSeenAt`.
5. Rebuilds `analytics_rolling/last90` (one document with the totals for the last 90 days, so the dashboard
   overview costs one read) and the leaderboards (section 10).
6. Deletes sessions and events older than 90 days. (Firestore TTL policies on `expireAt` can do this
   instead once confirmed to work on the project's plan; keep the job's delete as the fallback.)
7. Writes `analytics_system/lastRun` with counts, reads and writes used, and any errors, shown on the
   System tab.

## 9. Admin dashboard (`#/admin`)

**Access:** only for uids listed in `admins/{uid}` (created by hand in the Firebase console). The route is
lazy-loaded with `importOrReload`, like the live quiz, so children never download it. Anyone else sees
"Not found".

**Style:** professional and interactive; follows the site look (lucide icons, no decorative emoji) and
good chart practice: one value axis per chart, fixed colours per series (a class or game keeps its colour
everywhere), recessive grid, hover tooltips on every chart, a "table" toggle under each chart, light and
dark mode, both languages. Charts: Recharts (or similar), installed only for this route.

**Global controls (one row on top, used by every tab):** date range (7 days, 30 days, 90 days, all time,
custom), class, subject, district, age, language, device, and "compare with previous period". Every table
can be sorted, searched and paged, and every chart and table exports to CSV. Clicking a student, item,
district or game opens a detail drawer.

| Tab | Contents |
|---|---|
| 1. Overview | Stat tiles with sparklines and change vs previous period: total students, new today / this week, daily, weekly and monthly active, sessions, average session length, questions answered, accuracy. Visits over time (line). Activity by weekday and hour (heatmap). Devices, OS, languages and app versions in use. |
| 2. Audience | New vs returning (stacked bars). Weekly retention cohort table. Age bands (bars). Class split. Countries. District table and a Bangladesh district map (needs a free GeoJSON of the 64 districts). Visits per student (histogram). |
| 3. Students | Registry table: code, nickname, avatar, class, age, district, created at, created on (device, guest or account), grown-up account, last seen, sessions, XP, streak, accuracy. Detail drawer: profile history (created, renamed, class changed, reset, deleted), session timeline, progress per book, most-missed items, Creative zone levels, live quiz results. Admin actions: hide from boards, delete all data. |
| 4. Activity log | Newest-first feed of events with time, student, device and details. Filter by event type, student and date. Paged by 50. |
| 5. Learning | Per book: lessons opened vs finished (funnel) and average stars per lesson. Grade distribution per class and subject. Review cards due vs done. Most and least used lessons. |
| 6. Questions | Most-missed items with the wrong answers chosen most. Accuracy by question type and by subject. Item difficulty scatter (attempts vs wrong rate). Click an item to see the question as children see it. |
| 7. Creative zone | Plays per game. Highest level reached (distribution) and drop-off level per game. Average stars per level. Time per level. |
| 8. Live quiz and homework | Games hosted, players per game, homework completion, average scores, top hosts. Built 2026-12-19: the daily job sums each day's games from the game records into `analytics_daily/{date}.liveGames` (hosted, live, homework, ended, players by one count read per game, questions, question types, games per host and up to 50 host names); the tab shows games per day, top hosts, question types and players a game, beside the results seen on learners' devices. |
| Quiz review (live quiz Phase 9) | The public library's queue, reports, approve, send back, take down; reads `public_quizzes` and `quiz_reports` directly (no summary documents). |
| 9. Leaderboards | Current boards per category and scope, with a "hide this child" action. |
| 10. System | Daily reads, writes and storage against the Spark limits (from the job's counters). Last job run, status and errors. Rows purged by retention. |

**Read budget:** tabs 1, 2 and 5 to 9 read summary documents only (1 rolling document plus up to 90 daily
documents for a 90-day chart, under 100 reads per view). Tabs 3 and 4 read `students` and
`analytics_events` directly, paged by 50, and cache the list for the browser session. One admin using the
dashboard daily stays far below 50,000 reads.

## 10. Leaderboards and ratings

- **Periods:** this week, this month, all time.
- **Categories:** overall XP; per class; per subject (Bangla, English, Math); per Creative zone game (chess,
  sudoku, tangram, symmetry, mental math); live quiz.
- **Scopes:** global, country, district, a teacher's class (`classes/{code}`), and later friends.
- **Shown to children:** top 20 plus the child's own rank and the two names around it; nickname and avatar
  only; children whose grown-up chose "hide" are left out.
- **Storage:** `leaderboards/{period}_{category}_{scope}` documents, rebuilt by the daily job (so a child's
  rank updates once a day; the live quiz keeps its own instant in-game board).
- **Ratings (later, phase F):** Elo-style rating per category, like chess.com. Each question and each
  Creative zone level gets its own difficulty rating; a right answer on a hard item raises the child's
  rating more. The item ratings also make the "most-missed" analysis fairer. Titles and badges by rating
  band (for example Bronze, Silver, Gold) reuse the sticker and medal system in `src/content/`.
- **Competitions (later):** weekly challenges per class with a small medal for the top 10.

## 11. Privacy page changes (ship with phase A)

`src/pages/Privacy.tsx` must list, in both languages: nickname, avatar, class, optional age, country and
district; the anonymous device id; device type, OS, language and app version; pages opened, lessons,
quizzes, answers (right or wrong), games and live quiz results; that raw activity is deleted after 90 days
and summaries are kept; that nicknames appear on leaderboards, and a grown-up may ask the site owner to hide one; how to ask
for deletion. No IP addresses, GPS, birth dates, photos or full names are stored.

## 12. Phases and acceptance checks

| Phase | Work | Done when |
|---|---|---|
| [x] A | Student registry (every profile, guests included), age, country and district fields, student code, privacy page and link on the profile form, one-time backfill (device and admin script), rules and rules tests | A new guest profile appears in `students` within a minute; renaming and resetting add history entries; backfill imports an existing signed-in child; rules tests pass |
| [x] B | Session logging module `src/lib/analytics/`, events feed, offline queue, caps in rules | One visit with a lesson, a quiz and a chess level makes one session with 3 to 5 writes; works after going offline and back; no visible slowdown on first load |
| [x] C | Daily GitHub Actions job: rollups, item stats, student totals, retention delete, system report | A manual run fills `analytics_daily` for yesterday and deletes a test session older than 90 days |
| [x] D | Admin dashboard, all 10 tabs, filters, CSV export, drill-downs (as built: section 17) | Admin sees real numbers; a non-admin gets "Not found"; each tab view costs under 100 reads |
| [x] E | Leaderboards for children (home and Creative zone), hide switch in Parental control (as built: section 18) | Boards show top 20 and own rank in both languages; a hidden child never appears |
| [x] F | Ratings and weekly competitions (as built: section 19) | Ratings move as expected on a test set; badges appear |

Checks for every phase: `npx tsc -b`, `npm run lint`, `npx vitest run`, `npm run build`, rules tests with
the emulator, and a phone and desktop look in both languages.

## 13. Open questions for the owner

1. Keep raw history 90 days, or 30 days to save space?
2. Add Cloudflare Web Analytics for page views of visitors who never create a child?
3. Global boards from day one, or start with class and district boards?
4. Show the student code to children, or only to grown-ups?
5. Move to Blaze when the free limits get close, or move raw sessions to Cloudflare D1?

## 14. Phase A as built (2026-12-16)

What exists now, and where:

| Piece | Where |
|---|---|
| Registry queue and change detection (no Firebase code; works offline; started in `src/main.tsx`) | `src/lib/analytics/registry.ts` |
| Sending the queue (anonymous sign-in of the live quiz app, one write per learner, loaded only when there is something to send) | `src/lib/analytics/registryCloud.ts` |
| Student code `KG-XXXX-XX` (made from the learner id, same on every device; the admin scripts use the copy in `scripts/analytics/studentCode.mjs`, kept equal by a unit test) | `src/lib/analytics/studentCode.ts` |
| Countries (Bangladesh first) and the 64 districts by division, in both languages | `src/content/site/places.ts` |
| `Profile.age`, `Profile.country`, `Profile.district` (optional; also read from backups) | `src/lib/progress/ProgressStore.ts`, `backup.ts` |
| Learner form: "A little more (optional)" with age, country and district, and a "What we keep and why" link to the privacy page | `src/pages/Profiles.tsx` |
| Student code shown next to each learner on the grown-ups page; a real delete is marked with `willDelete(id)` (a teacher unlinking a student is not a delete) | `src/pages/Parents.tsx` |
| Privacy page: what is kept, the "Site statistics" section, who sees it, and how to ask for full removal | `src/pages/Privacy.tsx` |
| Rules for `admins`, `students`, `analytics_backfill` | `firestore.rules` |
| Admin backfill of learners saved in accounts (`children/*`), dry run by default | `scripts/analytics/backfill.mjs` |

**History events** in `students/{id}.history`: `registered` (first run of this version on a device),
`created`, `seenOnDevice` (the learner arrived from an account or another device), `renamed`,
`classChanged`, `edited` (with the field names), `progressReset`, `deleted`. Each carries `at`, `by` (the
install id) and `device`. The list is capped at 200; when full, only the important events are added.

**What the client writes** (rules enforce it): on create, `createdBy.installId` must be the writer's own
anonymous uid and `devices` exactly `[uid]`; on update, only profile fields, `devices`, `history`,
`deleted` and `updatedAt` may change, the writer must be in `devices`, and `devices` and `history` may
only grow. `accountUid`, `teacherCount`, `totals`, `lastSeenAt` and `hideFromBoards` are written by the
admin scripts only. A device-side registry entry is read back with `get` (ids are long and random);
listing all students needs `admins/{uid}`.

**When it runs:** on the published site and with the emulators (`VITE_FIREBASE_EMULATOR=1`). Plain local
development (`npm run dev`) sends nothing, so test learners never reach the real database.

**Bundle:** the Firebase SDK is pinned to its own `firebase-*.js` file (`build.rolldownOptions` in
`vite.config.ts`), which is fetched when first needed and not precached. A device downloads it only when it
has registry updates to send (the first visit after this release, then only when a learner changes).

### Owner setup (once)

1. Deploy the new rules: `npx -y firebase-tools@13.35.1 deploy --only firestore:rules --project kids-learning-academy-efd6e`.
   Until then, devices keep their registry updates queued and send them later; nothing breaks.
2. Make yourself admin: sign in on the site with your Google account, copy your user UID from Firebase
   console > Authentication > Users, then in Firestore create the document `admins/<your UID>` with any
   field (for example `note: "owner"`).
3. Backfill learners saved in accounts: Firebase console > Project settings > Service accounts >
   Generate new private key. Save the file **outside** the project folder. Then:
   `GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json node scripts/analytics/backfill.mjs` (dry run),
   and the same with `--write`. Learners kept only on devices register themselves on their next visit.

### Checks run

- Rules tests with the emulator (`npm run test:rules`): 48 passed, 10 of them new for the registry.
- Unit tests: student code (shape, spread, same as the script), 64 districts, change detection, backfill.
- `tests/e2e/registry.e2e.mjs` against the emulators: an existing learner registers with its progress
  summary; a new learner from the form is created with age and district; a rename and a reset made while
  the site was closed are caught on the next visit; a second device joins; the admin script registers and
  links an account learner. The live quiz and homework end-to-end tests still pass.

### Not done in phase A (moved to later phases)

- Linking the same child across devices by typing the student code (phase B or E).
- The "hide from leaderboards" switch (phase E).
- Reading `students` in an admin screen (phase D). Until then, use the Firebase console.

## 15. Phase B as built (2026-12-16)

| Piece | Where |
|---|---|
| Recorder: sessions, caps, offline queue, sending schedule (no Firebase code; started in `src/main.tsx`) | `src/lib/analytics/activity.ts` |
| Sending sessions (anonymous sign-in, whole document per send, a batch for earlier visits) | `src/lib/analytics/activityCloud.ts` |
| Page views | `ScrollToTop` in `src/App.tsx` calls `activity.page` |
| Lessons opened and read, first-try answers, quizzes, Pre-School rounds | the progress store's `openedLesson`, `finishReading`, `answer`, `finishQuiz`, `playRound`, wrapped in `startActivity` (the store itself is unchanged) |
| Wrong choice picked (choice index into the item's `choices`) | `src/components/QuizSession.tsx` |
| Creative zone levels started, cleared (best stars) and time | `src/thinking/pages/PlayLevel.tsx` |
| Live quiz and homework results (once per game, when shown to the player) | `src/play/pages/PlayerGame.tsx`, `HomeworkPlay.tsx` |
| Rules for `analytics_sessions` | `firestore.rules` |
| Privacy page: the visit record and the 90-day deletion | `src/pages/Privacy.tsx` |

**Session document** `analytics_sessions/{sessionId}`: `v`, `installId`, `childId` (null before a learner
is picked), `classNo`, `country`, `startedAt`, `lastAt`, `expireAt` (start + 90 days), `pages`
(normalised addresses such as `/book/c1-bangla/:n`, live quiz ids dropped), `lessons {id: {opened, done}}`,
`quizzes [{lessonId, asked, firstTry, xp, ms}]`, `items {itemId: [right, wrong]}` (first tries only),
`wrong {itemId: {choiceIndex: count}}`, `games {game: {started {level: n}, cleared {level: stars}, ms}}`,
`preschool {activityId: {rounds, firstTry}}`, `live [{gameId, mode, score, rank, players}]`,
`feed [{at, type, ref, v}]`, `answers`, `right`, and the device fields (`device`, `os`, `lang`,
`appVersion`, `screen`).

**Changes from the design in section 7:**

- There is no separate `analytics_events` collection. Milestones (`lessonDone`, `quizDone`,
  `levelCleared`, `liveResult`) go in the session's `feed`, and profile events were already in
  `students/{id}.history` (phase A). This keeps a visit at 3 to 5 writes. The admin activity log (phase D)
  reads sessions by `lastAt`, newest first, and lists their feeds.
- A new session starts after 30 minutes without activity or when a different learner is picked. Picking
  the first learner of a visit keeps the same session, so a visit is not counted twice.

**When it sends:**
- 60 seconds after the first activity, then at most every 3 minutes while something new happened.
- When the page is hidden, unless the last send was under 30 seconds ago.
- 2 seconds after the connection returns.
- 20 seconds into the next visit for anything left unsent.

Each send writes the whole session document, so sending twice is harmless. Only the published site and
emulator runs send; plain `npm run dev` does not. Development mode runs page effects twice, so counts
seen in dev tests can be double.

**Caps** (the same in `CAPS` in `activity.ts` and in the rules): pages 100, lessons 80, quizzes 50, items
300, wrong 150, games 10, preschool 30, live 20, feed 60, answers up to 3,000.

**Checks run:**
- Rules tests: 53 passed, 5 new for sessions (own device only, no taking over a session, caps and shape,
  admin-only listing and deleting).
- Unit tests for the recorder: page keys, first tries, wrong picks, quiz time, levels, live results once,
  session rotation, caps.
- `tests/e2e/activity.e2e.mjs`: one visit (home, a lesson quiz with wrong picks, a chess level) saved as
  one session when the page is hidden; offline activity kept on the device and sent to the same session
  after reconnecting.
- `tests/e2e/homework.e2e.mjs` now also checks the released homework result in the player's session.
- The registry and live quiz end-to-end tests still pass.

**Owner step:** deploy the rules again (they now include `analytics_sessions`):
`npx -y firebase-tools@13.35.1 deploy --only firestore:rules --project kids-learning-academy-efd6e`.
Until then, sessions wait on the devices and are sent later.

**Firestore TTL (optional, recommended):** in the Google Cloud console, Firestore > Time-to-live, add a
policy on collection group `analytics_sessions`, field `expireAt`. Firestore then deletes sessions after
90 days by itself. Phase C's daily job also deletes them, so this is a second safety net.

## 16. Phase C as built (2026-12-16)

| Piece | Where |
|---|---|
| Summing (pure, unit-tested): Bangladesh days, one day's totals and breakdowns, per-learner sums, merging documents, most-missed list | `scripts/analytics/aggregate.mjs` (tests: `src/lib/analytics/aggregate.test.ts`) |
| The job: reads, writes, retention, run report | `scripts/analytics/rollup.mjs` |
| Daily schedule (01:30 Bangladesh time) and a manual "Run workflow" button with a date and a force switch | `.github/workflows/analytics.yml` |
| Admin-only read rules for the summaries | `firestore.rules` |

**Documents it writes:**

| Document | What is in it |
|---|---|
| `analytics_daily/{YYYY-MM-DD}` (kept for good) | `sessions`, `sessionsWithoutLearner`, `installs` (devices), `children` (learners active), `newChildren`, `returningChildren`, `learnersRegistered`, `minutes`, `answers`, `right`, `quizzes`, `quizAsked`, `quizFirstTry`, `xp`, `lessonsOpened`, `lessonsDone`, `levelsStarted`, `levelsCleared`, `preschoolRounds`, `liveResults`; `by` (sessions by class, device, os, lang, appVersion, country, hour of day); `childrenBy` (learners by class, country, district, age); `pages`, `books`, `lessons {id: [opened, done]}`, `games {game: {started, cleared, stars, ms}}`, `preschool {id: [rounds, firstTry]}`, `items {id: [right, wrong]}`, `wrong {id: {choice: n}}`, `live`; `applied` |
| `students/{id}.totals`, `lastSeenAt` | `days` (active days), `sessions`, `minutes`, `answers`, `right`, `xp`, `quizzes`, `lessonsDone`, `levelsCleared`, `liveResults` |
| `analytics_totals/items` | all-time `items` and `wrong` (wrong picks) per quiz item |
| `analytics_totals/overall` | all-time sums of the daily numbers and breakdowns (`children` here is learner-days) |
| `analytics_totals/missed` | `top`: the 200 most-missed items (at least 5 first tries) with rate and wrong picks |
| `analytics_rolling/last90` | the last 90 daily documents summed, plus `active`: distinct learners seen in 7, 30 and 90 days and all registered |
| `analytics_system/lastRun`, `run_{date}` | reads, writes, deletes, errors, time taken, document counts, storage estimate, an estimate of the devices' writes, the free-plan limits |

**Safe to run again:** a day's learner and all-time totals are added once (`applied` on the daily
document). Running again skips a summed day; `--force` rewrites the day's own document (for sessions that
arrived late) without adding to the totals again. If a scheduled run fails, the next one sums any missed
day of the week before.

**Cost per run** at 1,000 visits a day: about 1,100 reads (the day's sessions, their learners, 90 daily
documents, counts) and about 400 writes (the daily document, one per active learner, totals). Far below
the free limits. Deleting expired sessions is capped at 15,000 a run.

**Checks run:** unit tests for the sums (5); `tests/e2e/rollup.e2e.mjs` against the emulator (first run,
learner totals, item stats, most-missed, 90-day document, expired session deleted, today's session left,
run report, a second run adds nothing, `--force` after a late session); rules tests 54 passed.

### Owner setup for the daily job (once)

1. Firebase console > Project settings > Service accounts > **Generate new private key** (the same kind
   of key as for the backfill; you can reuse that file).
2. GitHub > the repository > Settings > Secrets and variables > Actions > **New repository secret**:
   name `FIREBASE_SERVICE_ACCOUNT`, value: paste the whole contents of the key file.
3. GitHub > Actions > **Daily statistics** > Run workflow (leave the date empty). The first run sums
   yesterday and up to 7 days before it. Then check Firestore for `analytics_daily`, `analytics_totals`,
   `analytics_rolling` and `analytics_system/lastRun`.
4. From then on it runs every night by itself. GitHub pauses scheduled jobs in a repository with no
   commits for 60 days; a push or a manual run starts it again.

## 17. Phase D as built (2026-12-16)

The dashboard lives at `#/admin` (tabs at `#/admin/overview` and so on). It is one lazy file
(`AdminRoutes-*.js`, about 87 KB, 25 KB compressed) that is left out of the offline download
(`globIgnores` in `vite.config.ts`), so learners never fetch it.

| Piece | Where |
|---|---|
| Gate (sign in, then `admins/{uid}` must exist; anyone else sees "only for the site administrator"), tabs, the period filter row, the compare switch, reload | `src/admin/AdminRoutes.tsx` |
| The period every tab reads, layout helpers | `src/admin/shell.tsx` |
| Reading and caching (daily documents, 90-day summary, run reports, learners, sessions 50 a page, one learner's sessions and backfill), range sums with empty days filled, deleting a learner's data | `src/admin/data.ts` (tests: `src/admin/data.test.ts`) |
| Charts drawn as plain SVG and HTML, no chart library: line (crosshair, arrow keys), columns (grouped or stacked), ranked bars, weekday by hour heatmap, scatter, sparkline, stat tile, sortable and searchable table, CSV export, card with a table view | `src/admin/charts.tsx`, `src/admin/admin.css` |
| Readable names for books, lessons, games, countries, districts, events and quiz choices | `src/admin/labels.ts` |
| The 10 tabs | `src/admin/tabs/` |

**Chart rules followed:** one value axis per chart; series colours in a fixed order (blue, orange, green)
from a validated palette; one blue ramp for the heatmap and the retention table; 2px lines, bars at most
24px wide with a 4px rounded end and a 2px gap between stacked parts; hairline grid; a legend from two
series; a tooltip on hover and keyboard focus; a table view and CSV on every chart card; numbers in
Bangla digits in Bangla. The dashboard uses the system font.

**Tabs as built:**

| Tab | What it shows | Reads |
|---|---|---|
| Overview | Visits, active learners (7, 30 or 90 days, from the 90-day summary), new learners, registered learners, minutes (and per visit), answers and first-try accuracy, lessons finished, Creative zone levels cleared, each with a sparkline and the change against the period before; visits and learners per day; weekday by hour; devices, OS, site language, app versions, classes, screens opened | the daily documents of the period and the one before (about 60 for 30 days) plus 1 |
| Audience | New and returning learners per day; visits per learner; retention by week joined (seen again after 1, 2 and 4 weeks); age, class, country and district of registered learners; learner-days by district in the period | daily documents plus one read per learner (once a session) |
| Students | Every learner with filters (current or deleted, class, age, country, district, device), search, sort, CSV; a drawer with totals, profile, history, lessons per book, highest Creative zone levels, most-missed questions, the last 90 days of activity and **Delete all data** | learners once; a drawer reads that learner's sessions and backfill |
| Activity log | Visits started, milestones (lesson, quiz, level, live result) and profile events (created, renamed, class changed, reset, deleted), newest first, filter by type, search by learner, 50 visits a page | 50 sessions a page |
| Learning | Lessons opened and finished per book; first-try accuracy per day; accuracy per book; Pre-School rounds; a table per lesson with finish rate | daily documents |
| Questions | Most-missed questions in the period with the question, the right answer and the wrong answers chosen most (minimum attempts adjustable); a difficulty scatter (click a dot to show it in the table); accuracy per subject | daily documents |
| Creative zone | Per game: levels started and cleared, clear rate, average stars, average minutes a level; per level started and cleared, with the level where most children get stuck | daily documents |
| Live quiz | Live and homework results per day, average players a game | daily documents |
| Leaderboards | Top 100 learners by XP, lessons finished, levels cleared or active days, by class | learners (cached) |
| System | Last run of the daily job (time, reads, writes, deletes, days summed, errors, a warning after 30 hours), meters against the free limits (storage, writes from devices, the job's reads and deletes), each run, document counts | run reports |

**Different from the plan (section 9):**

- **Filters:** the period and the compare switch scope every tab. Class, district, age, country and
  device filters are on the Students tab only: the daily documents hold each breakdown separately, so
  they cannot be filtered against each other (for example "class 2 in Dhaka"). Each chart shows its
  own breakdown instead.
- **No chart library:** small SVG charts keep the file at 87 KB instead of adding Recharts.
- **Not yet:** a district map (needs an open map file of the 64 districts), grades per class and subject
  and review cards due (not logged), top hosts of live quizzes (count from `games` in a later job),
  hiding a nickname from boards and weekly or monthly boards (phase E), dark mode for the dashboard.
- **Deleting a learner's data** removes `students/{id}`, their `analytics_sessions` and
  `analytics_backfill`. The rules gained `allow delete: if isAdmin()` on `analytics_backfill`.
  Daily and all-time sums keep nameless totals. If the profile is still on the child's device it
  registers again when used, so the grown-up should delete it there too.

**Checks run:** `npx tsc -b`; `npm run lint` (no errors); `npx vitest run` 207 passed (4 new range-sum
tests); rules tests 54 passed (backfill delete only by the admin); `npm run build`, precache 1,788 KiB
with the dashboard left out. A look at all 10 tabs in Bangla and English against the emulator with 48
sample learners and 489 visits over 40 days, summed by the daily job one day at a time; no console
errors.

### Owner steps for phase D

1. Deploy the rules (adds the backfill delete):
   `npx -y firebase-tools@13.35.1 deploy --only firestore:rules --project kids-learning-academy-efd6e`.
2. Open `https://<site>/#/admin`, sign in with the account whose uid is in `admins`. Numbers appear after
   the daily job has run at least once (System tab shows its last run).

## 18. Phase E as built (2026-12-17)

| Piece | Where |
|---|---|
| Week (Monday to Sunday, Bangladesh days), month and all-time scores per learner, the ranking, places and the score ladder (pure, unit-tested) | `scripts/analytics/boards.mjs` (tests: `src/lib/analytics/boards.test.ts`) |
| Per-learner board scores of a day: XP, XP per subject, Creative zone stars per game, live quiz points | `scripts/analytics/aggregate.mjs` (`perChild[id].board`) |
| Keeping the scores on `students/{id}.periods` and writing the boards each run | `scripts/analytics/rollup.mjs` (`boards()`) |
| Children's page `#/leaderboards` (links on the home page, in Creative zone and on every game's ladder page) | `src/pages/Leaderboards.tsx`, `src/lib/analytics/boardMath.ts`, `src/lib/analytics/boardsCloud.ts` |
| "Show on the leaderboards" switch per learner in Parental control (on by default; replaced on 2026-12-17 by a request the owner approves, section 21) | `src/pages/Parents.tsx`, `Profile.hideFromBoards`, registry field `hidden` |
| Admin: the boards children see with a Hide action, the hidden learners list, hide or show in the learner drawer | `src/admin/tabs/Leaderboards.tsx`, `src/admin/tabs/Students.tsx` |
| Rules: boards readable by any device (anonymous sign-in), written only by the job; `hidden` writable by the device; `adminHidden` only by the admin | `firestore.rules`, `tests/rules/students.rules.test.ts` |

**Documents:**

| Document | What is in it |
|---|---|
| `students/{id}.periods` | `week`, `month`, `all`: `{ key, xp, subj {bangla, english, math}, stars {game: n}, live }`. A new week or month starts from zero; all time started from the learner's XP total |
| `leaderboards/{period}_{scope}` | period `week`, `month` or `all`; scope `all`, `c-<country>` or `d-<district>` (letters and digits only). `key` (week's Monday, month or "all"), `date` (last day counted), `learners`, and `boards` per category: `xp`, `class0` to `class2`, `bangla`, `english`, `math`, `game-<id>`, `live`. Each board: `total`, `top` (20 entries: `rank`, `k` student code, `n` nickname, `a` avatar, `c` colour, `cl` class, `s` score) and `ladder` (`s` scores high to low, `n` learners per score, at most 200 rows; merged past that, then `exact` is false) |

**How a child's place is found:** two reads per view: the board, and the learner's own
`students/{id}` (its `periods`). Place = 1 + learners on the ladder with a higher score; learners with
the same score share a place. The page highlights the learner's own row by student code.

**Left out of every board:** deleted learners, learners a grown-up hid (`hidden`; since 2026-12-17 only a request, section 21), learners the admin
hid (`adminHidden`), and anyone with no points in that period and category. Places with no learner
left have their documents removed.

**Cost per nightly run:** one read per registered learner, about 3 writes per place (3 periods for
everyone, each country and each district with a learner: about 200 at most for Bangladesh), plus one
listing of the old boards. Each board is about 5 to 50 KB.

**Different from the plan (section 10):**

- No "two names around" the learner: the ladder gives the learner's place and the total without storing
  everyone's names. A teacher's class as a place, and friends, come later.
- Places from day one: everyone, country and district (open question 3).
- The live quiz keeps its own instant in-game board; the daily board adds up live quiz and homework
  points.

**Checks run:** unit tests 211 passed (4 new for boards, 1 for the hide switch in the registry); rules
tests 56 passed; `tests/e2e/rollup.e2e.mjs` now also checks the learner's scores, the weekly board with
its ladder, district boards and that a second run adds nothing; a look at `#/leaderboards` on a phone
width in Bangla and English (week, month, all time; everyone, country, district; a game) and at the
admin tab against the emulator with 48 sample learners, one hidden by a grown-up and left out of every
board.

### Owner steps for phase E

1. Deploy the rules (boards readable, the hide switch, the admin hide):
   `npx -y firebase-tools@13.35.1 deploy --only firestore:rules --project kids-learning-academy-efd6e`.
2. The next nightly run (or Actions > Daily statistics > Run workflow) writes the first boards. Until
   then the page says "Nobody here yet".

## 19. Phase F as built (2026-12-17)

| Piece | Where |
|---|---|
| Ratings like chess ratings for learners and for every question and Creative zone level (pure, unit-tested) | `scripts/analytics/ratings.mjs` (tests: `src/lib/analytics/ratings.test.ts`) |
| Rating each summed day once, keeping learner ratings and the difficulty document, weekly challenge medals on a Sunday | `scripts/analytics/rollup.mjs` |
| Rating boards (all time only) and the weekly medal winners | `scripts/analytics/boards.mjs` (`ratingScores`, `weeklyAwards`, `endsWeek`; tests: `src/lib/analytics/boards.test.ts`) |
| Children: Points or Rating on `#/leaderboards` (band colour, "N more to get your rating"), the weekly challenge note on week boards | `src/pages/Leaderboards.tsx`, `src/lib/analytics/boardMath.ts` |
| Children: "My ratings" and "Weekly challenge medals" on the Medals tab of the sticker book (needs the internet; says so when offline) | `src/pages/Stickers.tsx` |
| Admin: difficulty rating column for questions and Creative zone levels, rating column and ratings with medals in the learner drawer | `src/admin/tabs/Questions.tsx`, `src/admin/tabs/CreativeZone.tsx`, `src/admin/tabs/Students.tsx` |
| Children: all the board choices in one card: a When switch (this week, this month, all time, rating) and two menus (which board, where); two lines on a phone, one on a wide screen. Each change starts from the address bar, so two quick taps never undo each other | `src/components/leaderboards/BoardNavigation.tsx` (`BoardControls`), `tests/e2e/leaderboard-navigation.e2e.mjs` |
| Admin on a phone: one button naming the open tab opens a grid of all 10 tabs, instead of a row that scrolled sideways; desktop keeps the tab row | `src/admin/AdminRoutes.tsx` (`MobileNav`) |
| Rules: `analytics_ratings` readable by the admin only, written only by the job | `firestore.rules`, `tests/rules/students.rules.test.ts` |

**How a rating moves:** every learner starts at 1000. Each first-try answer is a game between the
learner and the question: expected score `1 / (1 + 10^((question - learner) / 400))`, and the learner
moves by `K x (result - expected)`, the question by the opposite. K for learners is 40 for the first 20
games, then 24 up to 100, then 16; for questions 24, 12 and 6. Wrong tries are played before right ones
in a session. A Creative zone level is a game too: cleared is a win, each start not cleared a loss; a
level starts at `800 + 12 x level`, so higher levels start harder.

**Categories:** `quiz` (every question), `bangla`, `english`, `math` and `game-<id>`. A rating is
provisional for its first 20 games: it shows on the Medals tab as "settling" and stays off the boards.
Bands use the medal colours: bronze from 0, silver 1050, gold 1200, platinum 1350, diamond 1500.

**Documents:**

| Document | What is in it |
|---|---|
| `students/{id}.ratings` | `{ category: { r, n } }`: rating (one decimal) and games played |
| `students/{id}.awards` | weekly challenge medals: `{ week (Monday), cat (class0 to class2), place, score, of }`, added with arrayUnion, at most one per week and class |
| `analytics_ratings/items` | `items: { questionId or lv:<game>:<level>: [rating, games] }`, admin only |
| `leaderboards/all_{scope}` | also `rating-quiz`, `rating-bangla`, `rating-english`, `rating-math`, `rating-game-<id>` (settled ratings, whole numbers) |

**Weekly challenge:** when the last day a run sums is a Sunday, the top 10 of each class on the
everyone board of that week get a medal. Places 1 to 3 show gold, silver and bronze, 4 to 10 the
platinum colour. A learner hidden from the boards gets none.

**Cost per nightly run:** one more read and one more write (the difficulty document), the ratings go in
the learner write the job already makes, and on Sundays one write per medal winner. The difficulty
document grows by about 25 bytes a question and level: about 50 KB for 2,000.

**Different from the plan (section 10):**

- The weekly medal needs the Sunday to be the last day summed in a run. A run that catches up several
  days at once checks only its last day, so a missed Sunday gives no medal for that week.
- Ratings are all time only; no weekly or monthly ratings.
- No rating for live quiz games: those questions are written by teachers and asked once.

**Checks run:** unit tests 218 passed (6 for ratings, 1 new for the rating boards and weekly medals); rules tests 57 passed;
`tests/e2e/rollup.e2e.mjs` now also checks learner and question ratings, that a second or forced run
does not rate again, and the weekly medals on a Sunday (no second medal on a forced re-run); a look at
the rating boards and the Medals tab on a phone width in both languages, and at the admin dashboard at
390 px (tab menu, no sideways scroll) and on a desktop, with 48 sample learners over 41 summed days.

### Owner steps for phase F

1. Deploy the rules (the difficulty document):
   `npx -y firebase-tools@13.35.1 deploy --only firestore:rules --project kids-learning-academy-efd6e`.
2. Ratings start from the next nightly run; the first ones leave "settling" after 20 questions. Past
   days are not rated again.

## Leaderboard navigation refinement (2026-12-16)

- [x] Desktop uses a category bar with four primary categories and a More dropdown for the remaining boards.
  More displays the active secondary category. Selection, Escape, outside clicks and leaving the menu close it.
- [x] Mobile uses a labelled native category select, with every Points/Rating category available.
- [x] Period and location use native radio inputs after each label in one desktop row. They wrap naturally
  on narrow screens. Rating mode retains its all-time behavior and only shows location filters.
- [x] Existing URL filters, ranking and rating data behavior are preserved.
- Regression: `BASE_URL=http://localhost:5173/ node tests/e2e/leaderboard-navigation.e2e.mjs`.
  Uses mocked board reads and checks both languages, mobile/desktop, category selection, keyboard radio
  controls, menu dismissal, mode switching and the homepage's equal four-by-two shortcut layout.

## 21. Hiding a name: a request the owner approves (2026-12-17)

The owner decided that a grown-up should not be able to take a name off the boards alone: the Parental
control gate is a sum a Class 2 child can solve, and a parent unhappy with a place could hide the child,
which defeats the boards. So:

- Parental control shows "Shown on the leaderboards" and an **Ask to hide** button (with a confirm). The
  request is the existing registry field `hidden: true` (no rules change). It can be withdrawn.
- **Only `adminHidden` hides.** The daily job ignores `hidden` (`visible()` in `scripts/analytics/boards.mjs`).
- Dashboard, Leaderboards tab: **Requests to hide** lists learners with `hidden` and no decision, with
  **Approve: hide** (`adminHidden: true`) and **Decline: keep shown** (`adminHidden: false`). The hidden
  list shows why each name is hidden.
- Parental control reads the decision (one read) and says "request sent", "hidden by the site owner" or
  "kept on the leaderboards".
- Learners a grown-up switched off before this change become pending requests and are shown again from
  the next nightly run until the owner approves.
- Privacy page, the children's page and What's new now say a grown-up can ask, and the owner decides.

## 20. Not built yet (optional extras)

All six phases are done. These came up along the way and are left for later; none blocks anything.

- [ ] Link the same child on a second device by typing the student code (signed-in families already
  sync through their account).
- [ ] A teacher's class as a leaderboard place, and boards among friends.
- [ ] The two names just above and below the learner on a board.
- [ ] A Bangladesh district map on the Audience tab (needs an open map file of the 64 districts).
- [ ] Dashboard extras: grades per class and subject, review cards due, top live quiz hosts.
- [ ] Dark mode for the admin dashboard.
- [ ] Owner answers to the open questions in section 13 (90 or 30 days of raw history, Cloudflare Web
  Analytics, whether children see their student code, Blaze or Cloudflare D1 when the free limits get
  close).
