# Explore further (enrichment)

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-18.

Optional, harder challenges for curious children, in the spirit of East Asian enrichment: puzzles, mental maths,
logic, chess and art. Always marked as optional, never needed to unlock lessons.

## Where things are

| What | Where |
|---|---|
| Explore page (`/explore`) | `src/pages/Explore.tsx` |
| Per-lesson items | `explore` in lesson content (`ExploreItem` in `src/content/curriculum/types.ts`) |

## Done

- [x] Equal-height Thinking Ladders cards in both languages, including wrapped English text (2026-12-15).

- [x] Explore page with three games: brain puzzles, what comes next, odd one out.
- [x] "Coming soon" list on the page.
- [x] Explore items for 4 Class 1 Bangla lessons.

## Not done

- [ ] Per-lesson items for every book (1 to 3 each): Bangla riddles and word families, making sentences from word
  cards, story order; Math patterns and puzzles; English phonics blending and sight words.
- [x] Sudoku with pictures and numbers, symmetry and mental maths ladders.
- [x] Tangram with tap placement, rotation, flipping and hints (2026-12-15).
- [ ] Mental maths with a bead frame (soroban style).
- [x] Chess movement and capture puzzles for the active class bands (2026-12-15).
- [x] Review and enable future chess safety and checkmate puzzles with upper-class content (2026-12-18).
- [x] Symmetry drawing.
- [ ] Step-by-step drawing.
- [ ] Magic squares and simple logic grids for Class 2.

## Class bands (2026-12-18)

Five playable ladders now have 120 levels each (`ACTIVE_BANDS = 6` in `src/thinking/bands.ts`):
Pre-School uses 1–20, Class 1 uses 21–40, Class 2 uses 41–60, Class 3 uses 61–80,
Class 4 uses 81–100, and Class 5 uses 101–120. Each band's final level is its champion.
Existing star keys are preserved.
Class labels are enrichment difficulty guides: Sudoku scales up to 9×9 (easy to hard),
Symmetry adds two-axis, diagonal and half-turn reflection, Mental maths covers Classes 3–5
topics (tables, division, LCM/HCF, squares/cubes, fractions, percentages, averages, decimals, brackets),
Tangram scales to 7-piece shadow puzzles and the classic square, and Chess introduces
safe-square navigation (Class 3) and checkmate-in-one puzzles (Classes 4–5).
Coming soon shows route puzzles, bridge building and coding pictures.

Tangram uses keyboard-accessible selection and tap placement, with rotation, flipping
and hints. Free dragging is still a possible enhancement. Chess is a puzzle activity,
not a full opponent game. Both award and save stars through the existing level flow.

## Game controls (2026-12-16)

- Chess move markers are centered. Original shaded vector pieces replace font glyphs.
- Piece selection starts a new solvable puzzle. Rook, Bishop and King are offered in
  Pre-School, Knight from Class 1, and Queen and Pawn from Class 2.
- Tangram has larger piece previews in a side panel. Each placed polygon keeps the
  selected piece's colour. SVG focus uses a thin stroke instead of the global outline.
- Parental Control has a device setting to unlock all available ladder levels or restore
  normal progression. This preserves stars and applies to both maps and direct routes.

## Chess reference design (2026-12-16)

- Blue and pale-grey textured squares, board coordinates, and classic white/charcoal
  vector pieces replace the coloured piece theme.
- The compact desktop picker sizes to its contents with two columns. On phones it
  sits below the board, with centered choices and no stretched empty panel.
- Blocked squares use centered crossed markers, with a bilingual explanation.
- The artwork is a local vector recreation of the supplied visual reference.

## Puzzle panel refinements (2026-12-16)

- Chess uses plain blue squares. The desktop picker and board share the same grid row.
- Sudoku has a centered full-width keypad, status row and hint below its board.
- Tangram previews share a common scale. Equal-size triangles exchange slots and
  rotate to fit automatically (replaced on 2026-12-19: pieces no longer turn by themselves); different triangle sizes remain distinct.
- Tangram uses a compact two-column desktop picker and a three-column tray below
  the board on phones. Hints highlight the matching target as well as orienting the piece.

## Tangram: every right answer counts (2026-12-19)

- Placement is free: the child picks a piece and taps the shadow, and the piece snaps into the nearest place it
  fits (`placeAt` in `src/thinking/games/tangram.ts`). A place fits when the piece lies inside the shadow and
  over no placed piece (convex clipping areas), so any arrangement that fills the shadow wins, not only the one
  the puzzle was built from (for example the big square with both large triangles on the other half).
- Corners snap to the corners of the shadow and of placed pieces and to points along their sides at the piece
  side lengths (1, the square root of 2, 2 and twice that), so every tiling can be built in some order.
  Every piece keeps exactly the child's turn and flip, triangles included: finding the orientation is the point
  of the puzzle, so a piece turned the wrong way does not go in. Only a hint may turn the piece (and costs a star).
- Tapping a placed piece lifts it back to the tray; Undo lifts the last one. Hints show a free place from the
  puzzle's own solution, else any place the piece fits now, else say to lift a piece.
- Tray tiles share one true scale, so small, medium and large triangles are clearly different sizes, and each
  tile's label names its size.

## Phone fit and game cards (2026-12-16)

- Game home card: level, stars and crowns are three equal tiles; the stage line and the Start or Continue
  button sit in their own rows (button full width on phones), so English and Bangla line up the same way.
  The English font was measured and is not the cause: at the same size Baloo Da 2 is narrower than Nunito,
  Andika or Quicksand. The old card let chips wrap freely, which moved the button.
- Level page header is smaller on phones (one chip row, shorter hint line).
- Chess: Restart sits on the title row above the board. On phones the board is sized from the screen height,
  so title, board and piece picker fit without scrolling (checked at 390x844 and 360x844). On desktop the
  board also stays within the window height.
- Tangram: piece previews are scaled between their own size and the largest piece, so small pieces are bigger
  but still look smaller than big ones. Phones: shorter board, four pieces per row, Turn, Flip and Hint in one
  row, all on one screen. Desktop: smaller board, wider piece panel (28rem) with three larger tiles per row.

## Every phone, one screen (2026-12-16)

- On phones the level page is exactly one screen tall (`src/thinking/fit.css`): the header and each game's
  controls keep their size and the board takes the height that is left (CSS container units), so a child never
  scrolls between the board and its controls. Larger screens keep the normal page.
- Chess, sudoku, symmetry and tangram boards size themselves this way; mental maths and the sudoku keypad are
  more compact on short screens; the sudoku status and hint share one row.
- Mirror drawing: the three mirror choices are an even row of buttons (name, then "2 copies" and so on) that
  cannot spill onto a second line; colours are one row and brush sizes, Eraser, Clear and Save another, and the
  canvas fills the rest.
- Phones keep a bottom gap of at least 1.25rem (more on phones with rounded corners and a swipe bar, via
  `env(safe-area-inset-bottom)`), and the instruction line sits below the controls, so the controls are
  never cut by the corners or covered by the swipe bar (2026-12-16).
- Top bar on phones: tighter spacing and a title that scales with the screen, so game names stay on one line.
- Checked with Safari's engine (WebKit) and Chrome at iPhone 17 (402x770 visible), Pixel 9 (412x830),
  iPhone SE (375x560) and a small Android (360x640), in Bangla and English: no page scrolls and no button
  label wraps. Desktop at 1280x860 also fits.

## Navigation reliability (2026-12-16)

- Thinking-game routes are included with the app to avoid waiting for a separate route download on first entry.
- Brain puzzles, patterns and odd-one-out retain Explore as their back destination when opened there, including
  after a refresh. Entry from Math and direct links continue to return to the Math hub.

Regression check: `BASE_URL=http://localhost:5276/ node tests/e2e/explore-navigation.e2e.mjs`
checks all five ladders and shared-game back navigation at phone and desktop widths in both languages.

## Name on the home page (2026-12-16)

- The home shortcut and the `/explore` page title read **Creative zone / সৃজনশীল জগৎ**, highlighted as the
  first shortcut. See [homepage.md](../archive/homepage.md#creative-zone-shortcut-2026-12-16).
