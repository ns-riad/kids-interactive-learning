import { expect, it } from 'vitest'
import { applyMove, CHESS_LEVELS, fewestMoves, isMate, legalMoves, makeChess } from './games/chess'
import { TANGRAM_LEVELS, fitOf, makeTangram, overlaps, sameShape, shapeOf, slotCentre } from './games/tangram'
import { makeRng } from './rng'
import { GAMES, isOpen, nextLevel } from './ladder'
import { emptyKid } from '../lib/progress/ProgressStore'

const isSolvableChess = (p: ReturnType<typeof makeChess>) =>
  p.spec.mode === 'mate' ? legalMoves(p.board, p.spec.n, true).some((m) => isMate(applyMove(p.board, p.spec.n, m), p.spec.n, false)) : fewestMoves(p) > 0

it('generates solvable chess puzzles throughout the available class bands', () => {
  CHESS_LEVELS.forEach((spec, i) => {
    for (let seed = 0; seed < 3; seed++) {
      const p = makeChess(spec, makeRng(i * 100 + seed))
      expect(isSolvableChess(p)).toBe(true)
    }
  })
}, 20000)

it('generates tangrams whose pieces fit without overlap', () => {
  TANGRAM_LEVELS.forEach((spec, i) => {
    const p = makeTangram(spec, makeRng(i))
    expect(p.slots).toHaveLength(spec.pieces)
    p.slots.forEach((s,j) => {
      const fit = fitOf(s.kind,s.pts), [x,y] = slotCentre(s)
      expect(sameShape(shapeOf(s.kind,fit.rot,fit.flip),s.pts.map(([a,b])=>[a-x,b-y]))).toBe(true)
      for(const other of p.slots.slice(j+1)) expect(overlaps(s.pts,other.pts)).toBe(false)
    })
  })
})

it('opens the correct class entry and marks each champion', () => {
  const kid = emptyKid()
  for(const g of GAMES) {
    expect(g.levels).toBe(120)
    expect(nextLevel(kid,g,5)).toBe(100)
    expect(isOpen(kid,g,100,5)).toBe(true)
    expect(isOpen(kid,g,101,5)).toBe(false)
    for (const champ of [19, 39, 59, 79, 99, 119]) {
      expect(g.topic(champ).en).toContain('champion')
    }
  }
})

it('parental override opens only available levels and preserves normal locks', () => {
  const kid = emptyKid()
  const game = GAMES[0]
  expect(isOpen(kid, game, 119, 0, true)).toBe(true)
  expect(isOpen(kid, game, 119, 0, false)).toBe(false)
  expect(isOpen(kid, game, 120, 0, true)).toBe(false)
  expect(kid.stars).toEqual({})
})

it('each selectable chess piece has a solvable puzzle in its band', () => {
  CHESS_LEVELS.forEach((spec, level) => {
    const band = Math.floor(level / 20)
    const choices =
      band === 0
        ? (['R', 'B', 'K'] as const)
        : band === 1
          ? (['R', 'B', 'K', 'N'] as const)
          : band === 2
            ? (['R', 'B', 'K', 'N', 'Q', 'P'] as const)
            : band === 3
              ? (['R', 'B', 'K', 'N', 'Q'] as const)
              : band === 4
                ? (['Q', 'R'] as const)
                : (['Q', 'R', 'B', 'N'] as const)
    for (const piece of choices) {
      const pieces = spec.mode === 'mate' && (piece === 'B' || piece === 'N') ? [piece, 'R' as const] : [piece]
      const puzzle = makeChess({ ...spec, pieces }, makeRng(level + piece.charCodeAt(0)))
      expect(isSolvableChess(puzzle)).toBe(true)
    }
  })
}, 30000)

it('accepts any arrangement that fills the shadow, not only the generated one', async () => {
  const { CLASSIC_SQUARE, placeAt, fitOf, canPlace, slotCentre } = await import('./games/tangram')
  type P = import('./games/tangram').Placed
  // The classic square mirrored left to right: the two large triangles fill the other half.
  const mirror = CLASSIC_SQUARE.map((s) => ({ kind: s.kind, pts: s.pts.map(([x, y]) => [4 - x, y] as [number, number]) }))
  const placed: P[] = []
  mirror.forEach((s, i) => {
    const fit = fitOf(s.kind, s.pts)
    // Turned the wrong way, a piece does not go in: the child must find the orientation.
    if (s.kind !== 'Q') expect(placeAt(s.kind, fit.rot + 1, fit.flip, slotCentre(s), CLASSIC_SQUARE, placed), `piece ${i} turned`).toBeNull()
    const got = placeAt(s.kind, fit.rot, fit.flip, slotCentre(s), CLASSIC_SQUARE, placed)
    expect(got, `piece ${i}`).not.toBeNull()
    placed.push({ piece: i, kind: s.kind, ...got! })
  })
  expect(placed).toHaveLength(7)
  // Nothing fits outside the shadow or over a placed piece.
  expect(
    canPlace(
      [
        [4, 2],
        [6, 2],
        [4, 4],
      ],
      CLASSIC_SQUARE,
      [],
    ),
  ).toBe(false)
  expect(canPlace(mirror[0].pts, CLASSIC_SQUARE, [placed[0]])).toBe(false)
})

it('places every generated tangram again from its own solution', async () => {
  const { placeAt, fitOf, slotCentre } = await import('./games/tangram')
  TANGRAM_LEVELS.forEach((spec, n) => {
    if (n % 7) return
    const p = makeTangram(spec, makeRng(n))
    const placed: import('./games/tangram').Placed[] = []
    p.slots.forEach((s, i) => {
      const fit = fitOf(s.kind, s.pts)
      const got = placeAt(s.kind, fit.rot, fit.flip, slotCentre(s), p.slots, placed)
      expect(got, `level ${n} piece ${i}`).not.toBeNull()
      placed.push({ piece: i, kind: s.kind, ...got! })
    })
  })
}, 30000)
