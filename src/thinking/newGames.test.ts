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

it('allows same-size triangles to exchange targets regardless of rotation', async () => {
  const { fitsSlot, placeShape } = await import('./games/tangram')
  for (const kind of ['S', 'M', 'L'] as const) {
    const slot = { kind, pts: placeShape(kind, 3, false, 4, 5) }
    for (let rot = 0; rot < 8; rot++) expect(fitsSlot(kind, rot, false, slot)).toBe(true)
    expect(fitsSlot('Q', 0, false, slot)).toBe(false)
  }
  expect(fitsSlot('S', 0, false, { kind: 'L', pts: placeShape('L', 0, false, 0, 0) })).toBe(false)
  const square = { kind: 'Q' as const, pts: placeShape('Q', 0, false, 0, 0) }
  expect(fitsSlot('Q', 0, false, square)).toBe(true)
  expect(fitsSlot('Q', 1, false, square)).toBe(false)
})
