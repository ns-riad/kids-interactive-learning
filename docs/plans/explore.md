# Explore further (enrichment)

Part of the [master plan](../../MASTERPLAN.md). Last updated: 2026-12-16.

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
- [ ] Review and enable future chess safety and checkmate puzzles with upper-class content.
- [x] Symmetry drawing.
- [ ] Step-by-step drawing.
- [ ] Magic squares and simple logic grids for Class 2.

## Class bands (2026-12-15)

Five playable ladders have 60 levels each. Pre-School uses 1–20, Class 1 uses 21–40,
and Class 2 uses 41–60. Each band's final level is its champion. Existing star keys
are preserved, though the difficulty assigned to those levels has changed.
Class labels are enrichment difficulty guides. Mental maths uses the available textbook
topics; chess and tangram are enrichment activities, not textbook coverage claims.

The six-band structure reserves 61–120 for Classes 3–5. Future generators remain
inactive until their content is reviewed alongside the new books. The active-band count
is in src/thinking/bands.ts. Coming soon shows route puzzles, bridge building and coding pictures.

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
  rotate to fit automatically; different triangle sizes remain distinct.
- Tangram uses a compact two-column desktop picker and a three-column tray below
  the board on phones. Hints highlight the matching target as well as orienting the piece.
