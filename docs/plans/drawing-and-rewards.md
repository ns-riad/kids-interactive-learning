# Drawing on book pages, My drawings, and rewards

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-15.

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
- [x] Saved per child and page on the device.
- [x] My drawings gallery (2026-12-15): grouped by book, thumbnails over the page, keep drawing, save as a
  picture (PNG of page plus colours), delete with a confirm step; link on the home page.
- [x] Cloud sync of drawings (2026-12-15): see [accounts-and-teaching.md](accounts-and-teaching.md).

### Not started

- [ ] Trace-the-dots mode on book pages with a completion check (reuse the coverage logic of `TraceCanvas`).
- [ ] Stickers placed on a drawing (drag a collected sticker onto the page).
- [ ] Print a drawing directly.

## Rewards

- [x] Stars for right answers; streaks; points.
- [x] Sticker book (2026-12-15): 180 stickers in 12 themed albums of 15. The first 30 stickers keep their old
  place and price (5 stars), later albums cost 6 to 15 stars each, about 1,700 stars for the full book. A test
  guards the first 30.
- [x] Achievement medals (2026-12-15), chess.com style: bronze, silver, gold, platinum, diamond.
  - Class medals: one per book of the learner's class (share of lessons done), or per Pre-School subject.
  - General medals: stars, days in a row, quizzes finished, perfect quizzes, points, questions learned well,
    game rounds, drawings.
  - A "New medal!" card appears the moment one is earned.

### Not started

- [ ] Avatar items unlocked by medals (hats, frames).
- [ ] Weekly goal ("3 lessons this week") with a small reward.
