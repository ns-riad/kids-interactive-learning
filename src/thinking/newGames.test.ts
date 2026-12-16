import { expect, it } from 'vitest'
import { CHESS_LEVELS, fewestMoves, makeChess } from './games/chess'
import { TANGRAM_LEVELS, fitOf, makeTangram, overlaps, sameShape, shapeOf, slotCentre } from './games/tangram'
import { makeRng } from './rng'
import { GAMES, isOpen, nextLevel } from './ladder'
import { emptyKid } from '../lib/progress/ProgressStore'

it('generates solvable chess puzzles throughout the available class bands', () => {
  CHESS_LEVELS.forEach((spec, i) => {
    for (let seed = 0; seed < 3; seed++) {
      const p = makeChess(spec, makeRng(i * 100 + seed))
      expect(fewestMoves(p)).toBeGreaterThan(0)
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
    expect(g.levels).toBe(60)
    expect(nextLevel(kid,g,2)).toBe(40)
    expect(isOpen(kid,g,40,2)).toBe(true)
    expect(isOpen(kid,g,41,2)).toBe(false)
    expect(g.topic(19).en).toContain('champion')
    expect(g.topic(39).en).toContain('champion')
    expect(g.topic(59).en).toContain('champion')
  }
})

it('parental override opens only available levels and preserves normal locks', () => {
  const kid = emptyKid()
  const game = GAMES[0]
  expect(isOpen(kid, game, 59, 0, true)).toBe(true)
  expect(isOpen(kid, game, 59, 0, false)).toBe(false)
  expect(isOpen(kid, game, 60, 0, true)).toBe(false)
  expect(kid.stars).toEqual({})
})

it('each selectable chess piece has a solvable puzzle in its band', () => {
  CHESS_LEVELS.forEach((spec, level) => {
    const choices = level < 20 ? ['R', 'B', 'K'] as const : level < 40 ? ['R', 'B', 'K', 'N'] as const : ['R', 'B', 'K', 'N', 'Q', 'P'] as const
    for (const piece of choices) {
      const puzzle = makeChess({ ...spec, pieces: [piece] }, makeRng(level + piece.charCodeAt(0)))
      expect(fewestMoves(puzzle)).toBeGreaterThan(0)
    }
  })
}, 20000)
