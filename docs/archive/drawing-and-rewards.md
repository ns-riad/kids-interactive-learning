# Drawing on book pages, My drawings, and rewards

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-19.

## Where things are

| What | Where |
|---|---|
| Drawing layer and tools | `src/components/PageDrawing.tsx`, `src/components/BookPageView.css` |
| Bucket fill and whole-shape eraser | `src/lib/floodFill.ts` (tested) |
| Drawing storage on the device (IndexedDB) and sync bookkeeping | `src/lib/drawings.ts` |
| My drawings gallery and single-page drawing | `src/pages/Drawings.tsx` (routes `/drawings`, `/drawings/:bookId/:page`) |
| Sticker albums | `src/content/stickers.ts` |
| Achievement medals | `src/content/achievements.ts` |
| Rewards page (sticker book and medals tabs) | `src/pages/Stickers.tsx` (route `/stickers`) |
| Star, sticker and medal pop-ups | `src/components/Celebrate.tsx` |

## Drawing

- [x] Draw and colour on any book page; the paint layer uses "multiply", so the printed outlines always show.
- [x] Tools: brush (sizes), bucket fill bounded by the page's lines, eraser with "Rub out" and "Whole shape"
  (tap or rub), undo, redo, clear, 12 colours.
- [x] Fill acts on a tap only, so scrolling never fills by accident; phones start with the brush.
- [x] Desktop: all controls in one panel on the right; phone: compact toolbar.
- [x] Desktop panel order (2026-12-17): the drawing tools open right under "Draw and colour" and push the
  notes, Quiz and Next part card down, in every class's books.
- [x] Tool order (2026-12-19): Brush/Pen comes first, followed by Fill, Eraser and Trace on both desktop and mobile.
- [x] Saved per child and page on the device.
- [x] My drawings gallery (2026-12-15): grouped by book, thumbnails over the page, keep drawing, save as a
  picture (PNG of page plus colours), delete with a confirm step; link on the home page.
- [x] Cloud sync of drawings (2026-12-15): see [accounts-and-teaching.md](accounts-and-teaching.md).

### Not started

- [ ] Stickers placed on a drawing (drag a collected sticker onto the page).

## Stream E (2026-12-15): trace, print, weekly goal

- [x] Trace detection (2026-12-15): `src/lib/trace.ts` (tested) scores brush strokes against the page's printed
  dotted or dark lines: share of the path on the lines, share of those line pixels still painted, traced length.
- [x] Trace UI (2026-12-15): a "Trace" tool in the drawing tools (draws like the brush, all sizes), with a gentle
  progress pill floating over the bottom of the page and a "Stay on the dots" hint; undo, eraser and clear lower it.
- [x] Trace celebration (2026-12-15): "Well done!" with confetti and a sound once about 15% of the page height of
  line is traced and covered; the first time on a page also gives one star. Then it starts again for the next line.
- [x] Print from My drawings (2026-12-15): page plus colours on one A4 page with the book and page as a caption,
  printed from a hidden frame (`src/lib/printDrawing.ts`, shared with "Save as a picture").
- [x] Print from the drawing toolbar (2026-12-15): a labelled button in the desktop and tablet panel; phones print
  from My drawings (the phone toolbar has no room).
- [x] Weekly goal logic (2026-12-15): `src/lib/weeklyGoal.ts` (tested), 3 activities a week (week starts
  Saturday) from the quiz log, lessons read to the end and games played; nothing new is stored.
- [x] Weekly goal UI (2026-12-15): card on the learner home under the stats, with a progress ring, what is left and
  the days left, a confetti cheer once a week when reached, and a weeks-reached badge linking to the Medals tab.
- [x] Weekly medal (2026-12-15): "Weekly goals reached" in the Medals tab (1, 4, 10, 25, 52 weeks); the "New medal!"
  card shows when a tier is reached.

## Rewards

- [x] Stars for right answers; streaks; points.
- [x] Renamed (2026-12-17): the page holding the sticker book and the medals is "Achievements" ("অর্জন"), at
  `#/achievements`; the old `#/stickers` link still opens it.
- [x] Sticker book (2026-12-15): 180 stickers in 12 themed albums of 15. The first 30 stickers keep their old
  place and price (5 stars), later albums cost 6 to 15 stars each, about 1,700 stars for the full book. A test
  guards the first 30.
- [x] Achievement medals (2026-12-15), chess.com style: bronze, silver, gold, platinum, diamond.
  - Class medals: one per book of the learner's class (share of lessons done), or per Pre-School subject.
  - General medals: stars, days in a row, quizzes finished, perfect quizzes, points, questions learned well,
    game rounds, drawings.
  - A "New medal!" card appears the moment one is earned.
- [x] Tap to show a reward big (2026-12-16): tapping a sticker or a medal brings it to the middle of the screen
  with a spring, turning rays, a glow in its colour, sprinkles and the happy sound
  (`src/components/RewardSpotlight.tsx`). A medal not yet won is shown quietly, without sprinkles; a locked
  sticker wiggles. Closes with a tap, the close button or Escape.
- [x] Sharp art (2026-12-17): stickers and pictures are Noto Emoji SVGs bundled in `public/emoji`
  (`npm run emoji` fetches any missing ones; `src/components/Emoji.tsx`), so a zoomed sticker stays sharp.
  Medals are drawn by `src/components/MedalArt.tsx`: ribbon, milled rim, metal per tier (bronze to diamond),
  laurel, embossed emblem and a gleam when zoomed; ratings and weekly awards use the same art.

### Not started

- [ ] Avatar items unlocked by medals (hats, frames).
