# Khelaghor Learning Rating and the live leaderboard

Part of the [master plan](../../MASTERPLAN.md). Status: **phases 1 and 2 done (2026-12-19)**; phases 3 and 4 are
planned (section 12). This file is the full design, written so that any developer or coding assistant can work on
it without the original discussion. Tick the checkboxes in section 12 as work is done, and update MASTERPLAN.md and
docs/HISTORY.md in the same change.

Earlier design: [docs/archive/analytics-and-leaderboards.md](../archive/analytics-and-leaderboards.md) (analytics,
admin dashboard, nightly job, the week, month and all-time points boards, weekly challenge medals). Those stay as
they were. This plan replaces only the once-a-night "Rating" view (section 19 there).

---

## 1. What the owner asked for (2026-12-19)

- The leaderboard must update **at once**, like a game's leaderboard. A board that changes once a night does not
  excite children or make them hungry to learn.
- One rating, not XP alone, made from **several measures**: stars, XP, medals, quiz attempts and consistency
  (streak), and the rating must be able to **go up and down**.
- Two main branches: **textbook learning** and the **Creative zone**, combined as a weighted total (for example
  60/40 or 50/50) that depends on the class.
- **One board for all classes**, with the class in its own column, and filters by class and other criteria.
- The method must rest on **published, established science**, and the site names the method (not "like chess
  ratings"). The scientific basis is part of the site's identity.
- Later: story book reading counts toward the rating ([storybooks.md](storybooks.md)), and so does the Science
  corner ([science-corner.md](science-corner.md)).

## 2. The method in one paragraph

The **Khelaghor Learning Rating** has three layers, each a well-known method. (1) **Skill** in each branch is a
**Glicko-2** rating (Glickman 2001), the system Lichess uses, updated after every game. A game is one first-try
answer against a question, or one Creative zone level against that level, as in Elo-based learning systems
(Klinkenberg et al. 2011; Pelanek 2016); the expected score is the **Rasch model's** logistic curve. The shown
skill is the conservative estimate **r - 2 RD** (Glickman 1999; TrueSkill shows mu - 3 sigma the same way), so a
new learner starts at 0. (2) **Progress** in each branch is a **composite indicator** built the way the **OECD/JRC
Handbook on Constructing Composite Indicators** (2008) describes: each measure log-transformed and scaled against a
reference, then weighted and added. Consistency is an **exponentially weighted moving average** of active days,
backed by research on spaced practice (Cepeda et al. 2006). (3) The **overall rating** is a weighted linear total
of the two branches, with weights by class.

## 3. Layer 1: skill (Glicko-2)

Code: `glicko2`, `play`, `inflate`, `skillPoints` in `src/lib/rating/engine.mjs`.

- Every learner has two Glicko-2 states, `t` (textbook) and `c` (Creative zone): rating `r`, rating deviation
  `RD`, volatility `sigma`, games `n`, time of the last game `at`. Start: r = 1500, RD = 350, sigma = 0.06 (the
  values Glickman recommends). System constant tau = 0.5.
- **Games.** Textbook: every first-try quiz answer (right = 1, wrong = 0) and every Pre-School round (first try
  right = 1). Creative zone: every finished level, scored by stars: 0, 1, 2, 3 stars = 0, 0.6, 0.8, 1. Fractional
  scores are allowed in Glicko-2 the same way a draw scores 0.5. Retries are not games. Pre-School games are
  played in sets of up to 10 different questions (Sort: 5 rounds); only the first set of each game on a day is
  rated (and gives stars and points), later sets that day are practice (`countsToday` in `Quiz.tsx`).
- **One rating period per game** (as Lichess does): steps 1 to 8 of Glickman (2012) run after each game, so the
  number moves at once. RD is kept between 45 and 350.
- **Idle days** widen RD by one empty rating period per day: RD' = sqrt(RD^2 + days x (sigma x 173.7178)^2).
  This happens when the learner plays again and whenever the shown value is worked out (the nightly job too), so
  a learner who stops playing slowly slips. Coming back recovers it.
- **Shown skill** = max(0, r - 2 RD - 800). 800 is the conservative estimate of a brand-new learner
  (1500 - 2 x 350), so everyone starts at 0, rises quickly with the first answers (RD falls) and then rises with
  ability.
- **Typical movement** once settled (RD about 70, 80% right): about +5 for a right answer and about -20 for a wrong
  one. Checked in `src/lib/rating/engine.test.ts`.
- The implementation reproduces Glickman's own worked example (r 1464.06, RD 151.52, sigma 0.05999), which is a
  unit test.

### Opponents (question and level difficulty)

Code: `opponent`, `questionPrior`, `levelPrior` in `engine.mjs`.

| Opponent | Rating before calibration | RD |
|---|---|---|
| Quiz question `cN-...` | 1400 + 50 x class (Pre-School and other ids: 1400) | 120 |
| Pre-School round `ps:<activity>` | 1400 | 120 |
| Creative zone level `lv:<game>:<level>` | 1350 + 5 x level (0 to 119) | 120 |
| Any of these with 30 or more answers in `rating_public/items` | the nightly difficulty + 500 | 60 |

The nightly job already rates every question and level (Elo, 1000-based, `scripts/analytics/ratings.mjs`, phase F
of the archived plan). It now publishes the calibrated ones to `rating_public/items`, readable by any device, and
devices read it once a day (`khelaghor.difficulty.v1` in localStorage). Devices never change difficulties, so a
tampered device cannot make questions look harder.

## 4. Layer 2: progress (composite indicator)

Code: `norm`, `consistency`, `effort`, `TEXTBOOK`, `CREATIVE` in `engine.mjs`; `indicators` in `learner.ts`.

Each measure x becomes part = min(1, log(1 + x) / log(1 + ref)): a log transform for skewed counts and a distance
to a reference value, both standard steps in the OECD/JRC handbook. Measures that are already shares (0 to 1) are
used as they are. The weighted sum (weights add up to 1 in each branch) times 1,000 gives the progress points.

| Textbook measure | Weight | Reference ("full") | Why it is there |
|---|---|---|---|
| Questions known well (spaced-repetition box 3+) | 25% | 600 | retained learning, not just answered |
| Stars (lessons and activities) | 15% | 450 | what the child sees and collects |
| Quizzes and reviews finished | 15% | 200 | retrieval practice (Roediger and Karpicke 2006) |
| XP | 10% | 8,000 | effort |
| Achievement medal tiers reached (share of all tiers) | 15% | share | the medals children already know |
| Consistency | 20% | share | spaced practice (Cepeda et al. 2006) |

| Creative zone measure | Weight | Reference | Why |
|---|---|---|---|
| Level stars | 35% | 900 | quality of solving |
| Levels cleared | 20% | 300 | reach |
| Games played (share of the 5) | 10% | share | breadth |
| Champion levels cleared (share of 5 games x 6 bands) | 15% | share | milestones |
| Consistency | 20% | share | as above |

**Consistency** = sum over the last 28 days of [learned that day] x 2^(-i/7), divided by the same sum with every
day counted (i = days ago, half-life 7 days). One day today gives 0.10; every day for four weeks gives 1.0. It
falls day by day when a learner stops, so this part of the rating goes down too. Active days come from quizzes,
lessons, live games, Pre-School rounds and every rated game (`RatingState.days`, last 40 kept).

The current streak is shown as its own column (and sort); it is not a rating input, because one missed day would
drop it to 0, which is too harsh for children. Consistency measures the same habit smoothly.

## 5. Layer 3: overall rating

Code: `combine`, `BRANCH_WEIGHTS`, `LEAGUES` in `engine.mjs`.

branch points = shown skill + progress points (a branch counts 0 until something was played in it)

rating = w_t x textbook + w_c x Creative zone + w_s x Science lab

| Class | Textbook | Creative zone | Science lab |
|---|---|---|---|
| Pre-School, Class 1 | 50% | 50% | - |
| Class 2 | 55% | 45% | - |
| Classes 3 to 5 | 50% | 35% | 15% |

**Science lab branch** (owner, 2026-12-21; before that Classes 3 to 5 were 60% / 40%). Science shares the same 100%,
so totals stay comparable on the all-class board and the younger classes are not left behind. It always counts in
Classes 3 to 5, like the Creative zone (the lab is open for children). Skill: Explain answers (`rateScience`, its
own Glicko-2 branch `s`). Progress (`SCIENCE`): own class's experiments watched 25% and explained 25%, Try at home
recorded 15% (reference 10), Build it finished 15% (reference 9), consistency 20%. The science points and skill
are kept inside the board entry's model (`m.sp`, `m.ss`, with `m.s` and `m.es`). Since 2026-12-22 the points are
also a top-level field `sp` on Class 3 to 5 entries only (devices and the nightly job write it; the rules allow it
as an optional bounded number; 5 more indexes, 45 in all), so the board sorts by Science lab. Entries sent before
that read `m.sp` until their next send or nightly refresh. The Science lab board holds only entries with `sp`,
so its "of N" count uses `sp >= 0`. The nightly fair-play
check counts science games with the textbook games (science answers are answers in the evidence).

Younger children learn more through play, so the Creative zone weighs more in the lower classes. The weights are
a value judgement, as the OECD handbook says weights always are: they are written here and in one array, and
shown on the method page, so they can be changed openly.

**Leagues** (the five medal colours): Bronze from 0, Silver 500, Gold 1,000, Platinum 1,500, Diamond 2,000.
A settled, regular learner is around 1,000 to 1,400; Diamond needs strong skill and steady progress in both
branches.

**Comparing classes on one board.** Higher-class questions start harder (1400 + 50 x class), and calibrated
difficulties come from everyone's answers, so a Class 5 learner answering Class 5 questions earns more skill than
a Class 1 learner with the same accuracy on Class 1 questions. That is intended: the all-class board shows overall
learning, and the class filter gives a fair board within a class.

## 6. How it runs (free Spark plan, no Cloud Functions)

| Piece | Where |
|---|---|
| Pure arithmetic, shared by browser and nightly job (types in `engine.d.mts`) | `src/lib/rating/engine.mjs` |
| Learner state, history bootstrap, board snapshot | `src/lib/rating/learner.ts` |
| Store hooks, sending the board entry, reading difficulties | `src/lib/rating/live.ts` (started in `src/main.tsx`) |
| Firebase: send, read difficulties, live board subscription, own place | `src/lib/rating/liveCloud.ts` (loaded on demand) |
| Creative zone level results | `rating.level(...)` in `src/thinking/pages/PlayLevel.tsx` |
| Rating state in the learner's progress (syncs with the account; the state with more games wins a merge) | `KidProgress.rating`, `setRating` in `src/lib/progress/`, `mergeRating` used by `src/lib/cloud/merge.ts` |
| Nightly upkeep (pure, tested) and its call in the job | `scripts/analytics/liveBoard.mjs`, `liveBoard()` in `scripts/analytics/rollup.mjs` |
| Rules and indexes | `firestore.rules` (`live_ratings`, `rating_public`), `firestore.indexes.json` (45 composite indexes), `firebase.json` |
| Children's pages | `src/pages/Leaderboards.tsx`, `src/components/leaderboards/LiveBoard.tsx`, `src/pages/RatingMethod.tsx` (`#/leaderboards/how`) |
| Admin: hiding a name removes the live entry at once; deleted or unregistered learners stay on the board, flagged, until the owner presses Remove | `setAdminHidden`, `deleteLiveRating`, `markLearnerDeleted`, `deleteLearnerData` in `src/admin/data.ts`; live view of `src/admin/tabs/Leaderboards.tsx` |
| Fair-play check and weekly rating challenge (pure, tested) and their call in the job | `scripts/analytics/fairPlay.mjs`, `fairPlay()` in `scripts/analytics/rollup.mjs`; state in `rating_checks/state` |
| Admin fair-play list (Hide, Looks fine) | `FairPlay` in `src/admin/tabs/Leaderboards.tsx`, `loadFairPlay`, `markFine` in `src/admin/data.ts` |
| Result chip, rank-up toast, rating card | `src/components/rating/RatingChip.tsx` (quiz and level result screens), `RankUpToast.tsx` (every page), `LearningRatingCard` in `src/pages/Stickers.tsx` |

**On the device.** The store's `answer` (first tries), `playRound` and `finishQuiz` are wrapped like the activity
recorder does; levels call `rating.level`. Each event updates the rating in the learner's progress at once, so
the learner's own card moves straight away, even offline. A learner with history and no rating gets one the
first time they are picked: all of their history is rated as **one Glicko-2 rating period** (per question, right
first tries are wins and lapses are losses; per level, its best stars), which is what Glicko-2 rating periods are
for. A restored backup does not carry the rating; it is rebuilt from the history the same way.

**Sending.** `live_ratings/{childId}` is written whole: 3 s after a quiz or level, otherwise at most every 20 s
after a change, when the page is hidden, and 10 s into a visit (which also refreshes a learner who was away).
Never under 12 s apart (rules refuse under 10 s). Unchanged entries are not sent. Only the published site and
emulator runs send; plain `npm run dev` keeps the rating on the device. If a send is refused (the learner is not
in the registry yet, or is hidden) it is tried again a minute later.

**Entry** (`LiveEntry` in `learner.ts`): `k` student code, `n` nickname, `a` avatar, `c` colour, `cl` class, `co`
country, `di` district (Bangladesh only), `rating`, `tb` and `cz` (branch points), `ts` and `cs` (skill parts),
`cons` (0 to 100), `stars`, `xp`, `medals` (tiers reached), `quizzes`, `streak`, `levels`, `d0` and `dd` (the
rating at the start of day `dd`, for the "today" arrow), `m` (the model: both Glicko-2 states, progress without
consistency, active days, streak day and count; the nightly job needs it), `v`, `updatedAt`. About 1 KB.

**Reading.** The board page listens to one query (`onSnapshot`): optional class and place filters, ordered by the
chosen sort, top 50. Every change anyone makes arrives within a second and the rows slide to their new places.
The learner's own place is two count queries (learners above, learners on the board), run again when their own
value changes.

**Nightly job** (after the points boards): writes `rating_public/items`; reads every entry; refreshes entries not
written today (RD widened by the idle days, consistency faded, a streak with a missed day set to 0, `d0` reset);
never deletes an entry: learners that were deleted, hidden by the owner or are not registered are left as they
are (frozen). Taking an entry off the board is always the owner's hand action in the admin Leaderboards tab, which
marks such entries "Deleted", "Not registered", "Hidden" or "Inactive" (no play for 30 days) and has a "To remove"
filter. Report: `analytics_system/lastRun.live` = `{ entries, refreshed, difficulties }`.

**Fair-play check (phase 3, nightly, after the upkeep).** Each device works out its own rating, so a grown-up who
edits the browser's storage could raise it. The job compares how much each entry grew since a **baseline** with how
much the learner was **seen playing** in the activity sessions: first-try answers and Pre-School rounds against the
textbook branch's games (`m.t.n`), Creative zone levels started against `m.c.n`, plus XP and quizzes finished. The
evidence is the learner's summed totals (`students/{id}.totals`: `answers`, `preschoolRounds`, `levelsStarted`,
`xp`, `quizzes`, the last two new and summed from 2026-12-19) plus today's sessions so far (one extra query). An
entry may run ahead by an allowance (`SLACK` in `fairPlay.mjs`: 50 answers, 15 levels, 600 XP, 8 quizzes, plus a
quarter of the real growth), which covers sessions sent late. Beyond that the entry is **flagged** with its gaps.
Nothing is hidden automatically: the admin Leaderboards tab lists flagged learners with Hide and Looks fine. Looks
fine sets `learners.<id>.reset`, and the next run takes a new baseline. A learner seen for the first time, or
whose progress was reset (fewer games than the baseline), gets a new baseline. `rating_checks/state` is one
document (`{ learners: { id: { b, f?, wk?, reset? } }, flagged }`), about 250 bytes a learner, so it holds about
4,000 learners before it needs splitting. The check cannot stop someone who also forges activity sessions (devices
write those too); it catches the plain storage edit, the gap that phase 1 left open.
Report: `lastRun.fair` = `{ checked, flagged, newFlags, awards }`.

**Weekly rating challenge (phase 4, nightly).** The same state keeps each learner's rating at the start of the
week (`wk`, Monday to Sunday, Bangladesh time). The run after a Sunday gives the 10 learners of each class whose
rating grew most that week a medal (`students/{id}.awards`, category `rating-class<N>`, score = the gain; equal
gains share a place). Flagged learners and learners whose rating did not grow take no part. Because it rewards
growth, a new learner can win. The medals show with the weekly points medals on the Achievements page.

**On the device (phase 4).** `live.ts` remembers the rating at the first rated answer of a quiz or level (a pause
of 30 minutes starts afresh) and, when the quiz or level ends, the result screen shows the change ("Rating 637
+18", and "New league: Silver!" when one is reached; `RatingChip`). After each send, one count query finds the
learner's place on the whole board (at most every 15 s); when it is better than the last place kept on the device
(`khelaghor.livePlace.v1`), a toast says "You moved up to place 13!" (`RankUpToast`). The Medals tab of
Achievements starts with the learner's rating card (rating, league, today's change, both branches and the way to
the next league); it replaces the old nightly per-category ratings, which the live board retired.

## 7. Rules (fair play)

`live_ratings/{childId}`:

- Created or updated only by a device listed in `students/{childId}.devices`, only for a learner that is not
  deleted and not hidden by the owner (`adminHidden`). So nobody can write another family's learner.
- `k`, `n` and `cl` must equal the registry's `code`, `nickname` and `classNo`: only names the owner can moderate
  appear, and a learner cannot pose as another class.
- Fixed keys; whole numbers in bounds (rating up to 6,000, and so on); `updatedAt` is the server time; updates at
  least 10 s apart.
- Read (get, list and count queries) by anyone signed in, anonymous included. Deleted by the owner or a holding
  device.

`rating_public/{doc}`: read by anyone signed in; written only by the nightly job (Admin SDK).

What rules cannot stop: a determined person editing their own browser storage can raise their own learner's
numbers within the bounds. Mitigations: question difficulties never come from devices; the owner can hide a name
at once (it disappears from the live board immediately); phase 3 adds a nightly check of each entry against the
activity sessions (section 12).

Tests: `tests/rules/liveRatings.rules.test.ts` (9 tests).

## 8. Cost on the free plan

| Action | Reads | Writes |
|---|---|---|
| A quiz of 10 questions | 1 (rules read the registry) | 1 to 2 |
| A visit with 3 quizzes and 5 levels | about 5 | about 5 |
| Opening the board | 50 + 2 counts (1 read per 1,000 entries each) | 0 |
| Board open while others play | 1 per changed row in the top 50 | 0 |
| Nightly job | one per entry + 1 | one per learner not seen today + 1 |

At 500 active learners a day that is roughly 3,000 writes and 15,000 reads, inside the Spark limits (20,000 and
50,000 a day) together with everything else. Past about 2,000 daily learners, show the top 20 instead of 50 and
pause the listener when the page is hidden; past that, see the archived plan's "When it outgrows the free plan".

## 9. Children's pages

- `#/leaderboards`: a switch **Live | Week | Month | All time**. Live is the default. Old `mode=rating` links open
  the live board.
- **Own card**: picture, nickname, place ("Place 6 of 21"), the rating with its league and today's change, and the
  two branches with their weights for the learner's class. Worked out on the device, so it is instant.
- **Filters**: Class (all classes by default, Pre-School, Class 1 to 5; a "My class board" shortcut), Where
  (everyone, country, district), Sort by (rating, textbook, Creative zone, Science lab, stars, XP, streak, medals, quizzes).
- **Board**: top 50 with medals for the top three, the learner's own row highlighted, the class on every row.
  Desktop shows every column with the sorted one highlighted; phones show the sorted value, the league colour,
  today's change and, under the name, the textbook, Creative zone and Science lab parts. Rows animate to their new place when the order changes.
- `#/leaderboards/how`: the method page, naming each method, with the formulas typeset in LaTeX by KaTeX (no
  scroll boxes; long formulas wrap on phones), the weights (read from `engine.mjs`, so the page never disagrees
  with the code), the leagues, fair play and the references.

## 10. References

1. Elo, A. E. (1978). *The Rating of Chessplayers, Past and Present.* New York: Arco.
2. Rasch, G. (1960). *Probabilistic Models for Some Intelligence and Attainment Tests.* Copenhagen: Danish
   Institute for Educational Research.
3. Glickman, M. E. (1999). Parameter estimation in large dynamic paired comparison experiments. *Journal of the
   Royal Statistical Society, Series C (Applied Statistics), 48*(3), 377-394.
4. Glickman, M. E. (2001). Dynamic paired comparison models with stochastic variances. *Journal of Applied
   Statistics, 28*(6), 673-689.
5. Glickman, M. E. (2012). *Example of the Glicko-2 system.* Boston University (technical note).
6. Herbrich, R., Minka, T., & Graepel, T. (2007). TrueSkill: A Bayesian skill rating system. *Advances in Neural
   Information Processing Systems 19*, 569-576.
7. Klinkenberg, S., Straatemeier, M., & van der Maas, H. L. J. (2011). Computer adaptive practice of Maths ability
   using a new item response model for on the fly ability and difficulty estimation. *Computers & Education,
   57*(2), 1813-1824.
8. Pelanek, R. (2016). Applications of the Elo rating system in adaptive educational systems. *Computers &
   Education, 98*, 169-179.
9. OECD & JRC (2008). *Handbook on Constructing Composite Indicators: Methodology and User Guide.* Paris: OECD
   Publishing.
10. Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall
    tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354-380.
11. Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term
    retention. *Psychological Science, 17*(3), 249-255.

## 11. Adding a new branch or measure (story books; Science corner done 2026-12-21, see section 5)

The rating is built to grow. To add reading or science:

1. **Skill**: add a Glicko-2 branch state to `RatingState` (for example `r` for reading) with its own opponents
   (comprehension questions after a story; prediction questions in an experiment) and priors in `opponent()`.
   Bootstrap it from history in `bootstrap()`.
2. **Progress**: add a weights table in `engine.mjs` (for example `READING`) with measures, weights adding to 1 and
   references, and its values in `indicators()`.
3. **Overall**: change `TEXTBOOK_WEIGHT` into a table of branch weights per class that adds to 1 (for example
   textbook 50%, Creative zone 30%, reading 20%). Keep `combine()` the single place the total is made.
4. Add the branch points to `LiveEntry`, the rules' key list and bounds, `firestore.indexes.json` if it becomes a
   sort, the board columns, `refreshEntry()` in `scripts/analytics/liveBoard.mjs` and the method page.
5. Unit tests for the new branch, a rules test for the new field, and update section 5 of this file.

## 12. Phases and checks

| Phase | Work | Done when |
|---|---|---|
| [x] 1 | Engine (Glicko-2, opponents, composite index, consistency, overall, leagues), learner state, bootstrap, merge across devices, store hooks, sending the entry, rules, indexes, nightly upkeep, published difficulties, admin hide and delete (2026-12-19) | Glickman's example reproduced; ratings move both ways; rules tests pass; an entry sent by a real device in the emulator; the nightly job refreshes an idle learner and removes a hidden one |
| [x] 2 | Live board page (own card, class, place and sort filters, live rows), method page, privacy text, What's new note (2026-12-19) | A change made elsewhere moves the board without a reload; phone (390 px) and desktop (1280 px) in Bangla and English with no sideways scroll; navigation test passes |
| [x] 3 | Fair play check (2026-12-19): the nightly job compares each entry with the learner's activity sessions (answers and levels in the last days against `m.t.n` and `m.c.n` growth) and flags gaps on the admin Leaderboards tab, with a one-click hide | A forged entry is listed; real learners are not |
| [x] 4 | Delight (2026-12-19; the weekly challenge rewards the week's rating gain): "+12" rating chip on the quiz and level result screens; a rank-up toast when the learner passes someone; a weekly rating challenge medal using the live board | Seen on phone and desktop in both languages |
| [~] 5 | Science branch from the Science corner ([science-corner.md](science-corner.md)): **done 2026-12-21** (Classes 3 to 5, 15%, section 5). Reading branch from story books ([storybooks.md](storybooks.md)) as section 11 describes: open | Both branches rated and shown, method page updated |

Checks run for phases 3 and 4 (2026-12-19): `npx tsc -b`; `npm run lint` (no new warnings); `npx vitest run`
(469 passed, 6 new for fair play and the rating challenge); `npm run test:rules` (89 passed, 1 new for
`rating_checks`); `tests/e2e/rollup.e2e.mjs` with new steps (a forged entry is flagged and a real learner is not,
Looks fine starts a new baseline, the rating medal goes to the biggest gain and not to a flagged learner, the new
week starts from the rating now); in the browser against the emulators: a quiz and a Creative zone level show the
chip (+18, +221), the rank-up toast appears after the level ("You moved up to place 13!"), the rating card on
Achievements, in Bangla at 390 px and English at 1280 px with no sideways scroll; the admin list shows a flagged
learner and Looks fine writes the reset.

Checks run for phases 1 and 2 (2026-12-19): `npx tsc -b`; `npm run lint` (no new warnings); `npx vitest run`
(462 passed, 18 of them for the rating); `npm run test:rules` (88 passed, 9 new); `tests/e2e/rollup.e2e.mjs` and
`tests/e2e/leaderboard-navigation.e2e.mjs` (updated for the live board) against the emulator; a look at the live
board with 20 sample learners and one real device in both languages at 390 and 1280 px, including a change made
from outside that moved a learner to the top within a second.

### Owner steps (once)

1. Deploy the rules **and the indexes** (the indexes take a few minutes to build; until then the class, country
   and district filters show "needs the internet"):
   `npx -y firebase-tools@13.35.1 deploy --only firestore:rules,firestore:indexes --project kids-learning-academy-efd6e`
2. The next nightly run (or Actions > Daily statistics > Run workflow) publishes `rating_public/items`. Until then
   devices use the starting difficulties, which is fine.

## 13. Open questions for the owner

1. Weights by class (section 5): keep 50/50, 55/45 and 60/40, or change them?
2. League thresholds (0, 500, 1,000, 1,500, 2,000): adjust once real numbers come in?
3. Weekly rating challenge: built in phase 4 as top 10 of each class by rating gain in the week. Keep 10 places, or fewer?
4. Fair-play allowances (`SLACK` in `scripts/analytics/fairPlay.mjs`): loosen them if real learners appear on the list.
