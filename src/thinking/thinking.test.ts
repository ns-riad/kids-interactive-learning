import { beforeEach, describe, expect, it } from 'vitest'
import { freshPuzzle } from './fresh'
import { makeRound, MENTAL_LEVELS, mentalStars, ROUND, type MathQ } from './games/mental'
import { box, countSolutions, makeSudoku, SUDOKU_LEVELS, sudokuSig, sudokuStars } from './games/sudoku'
import { isGiven, makeSymmetry, mirrorOf, symMistakes, symSig, SYMMETRY_LEVELS } from './games/symmetry'
import { GAMES, isOpen, nextLevel, stageOf, starKey } from './ladder'
import { makeRng } from './rng'
import { emptyKid } from '../lib/progress/ProgressStore'

describe('mini sudoku', () => {
  it('makes valid puzzles with exactly one answer at every level', () => {
    SUDOKU_LEVELS.forEach((spec, level) => {
      const s = makeSudoku(spec, makeRng(1000 + level))
      const { n } = spec
      // The solution is a real sudoku.
      for (let k = 0; k < n; k++) {
        const row = s.solution.slice(k * n, k * n + n)
        const col = s.solution.filter((_, i) => i % n === k)
        const bx = s.solution.filter((_, i) => box(spec, i) === k)
        for (const set of [row, col, bx]) expect(new Set(set).size).toBe(n)
      }
      // The puzzle agrees with it, has one answer and about the right number of clues.
      s.puzzle.forEach((v, i) => v && expect(v).toBe(s.solution[i]))
      expect(countSolutions(spec, s.puzzle)).toBe(1)
      const clues = s.puzzle.filter(Boolean).length
      expect(clues).toBeGreaterThanOrEqual(spec.givens)
      expect(clues).toBeLessThanOrEqual(spec.givens + (n === 9 ? 6 : 3))
    })
  })

  it('does not repeat puzzles', () => {
    const sigs = new Set(Array.from({ length: 40 }, (_, i) => sudokuSig(makeSudoku(SUDOKU_LEVELS[12], makeRng(i)))))
    expect(sigs.size).toBe(40)
  })

  it('gives fewer stars for more mistakes', () => {
    expect([0, 1, 2, 3, 9].map(sudokuStars)).toEqual([3, 2, 2, 1, 1])
  })
})

describe('mental maths', () => {
  const check = (m: MathQ) => {
    const toNum = (x: number | string) => (x === '?' ? m.answer : Number(x))
    const p = m.parts
    if (p[0] === '½ ×') return expect(Number(p[1]) / 2).toBe(m.answer)
    const eq = p.indexOf('=')
    const left = p.slice(0, eq)
    const right = toNum(p[eq + 1])
    let total = toNum(left[0])
    for (let i = 1; i < left.length; i += 2) {
      const x = toNum(left[i + 1])
      total = left[i] === '+' ? total + x : left[i] === '−' ? total - x : left[i] === '×' ? total * x : total / x
    }
    expect(total).toBe(right)
  }

  it('makes 10 different, correct questions at every level', () => {
    MENTAL_LEVELS.forEach((level, i) => {
      const round = makeRound(level, makeRng(i))
      expect(round).toHaveLength(ROUND)
      round.forEach((m) => {
        check(m)
        expect(m.answer).toBeGreaterThanOrEqual(0)
        expect(Number.isInteger(m.answer)).toBe(true)
      })
      if (i > 0) expect(new Set(round.map((m) => m.key)).size).toBe(ROUND)
    })
  })

  it('avoids the facts of recent rounds', () => {
    const level = MENTAL_LEVELS[12]
    const first = makeRound(level, makeRng(1))
    const second = makeRound(level, makeRng(2), new Set(first.map((m) => m.key)))
    expect(second.filter((m) => first.some((f) => f.key === m.key))).toHaveLength(0)
  })

  it('gives stars for right answers', () => {
    expect([10, 9, 8, 7, 6, 5].map(mentalStars)).toEqual([3, 2, 2, 1, 1, 0])
  })
})

describe('symmetry', () => {
  it('makes a symmetric picture with every colour, at every level', () => {
    SYMMETRY_LEVELS.forEach((spec, level) => {
      const p = makeSymmetry(spec, makeRng(level))
      const n = spec.rows * spec.cols
      for (let i = 0; i < n; i++) {
        if (spec.axis !== 'horizontal') expect(p.target[mirrorOf(spec, i, 'vertical')]).toBe(p.target[i])
        if (spec.axis !== 'vertical') expect(p.target[mirrorOf(spec, i, 'horizontal')]).toBe(p.target[i])
      }
      for (let c = 1; c <= spec.colors; c++) expect(p.target).toContain(c)
      // Something to paint on the child's side.
      expect(p.target.some((t, i) => t && !isGiven(spec, i))).toBe(true)
    })
  })

  it('counts mistakes only where the child paints', () => {
    const p = makeSymmetry(SYMMETRY_LEVELS[3], makeRng(5))
    expect(symMistakes(p, p.target)).toEqual([])
    const blank = p.target.map((t, i) => (p.given[i] ? t : 0))
    expect(symMistakes(p, blank).length).toBe(p.target.filter((t, i) => t && !p.given[i]).length)
  })

  it('does not repeat pictures', () => {
    const sigs = new Set(Array.from({ length: 40 }, (_, i) => symSig(makeSymmetry(SYMMETRY_LEVELS[6], makeRng(i)))))
    expect(sigs.size).toBe(40)
  })
})

describe('ladder', () => {
  it('opens a level after the one before has a star', () => {
    const g = GAMES[1]
    const kid = emptyKid()
    expect(nextLevel(kid, g)).toBe(0)
    expect(isOpen(kid, g, 1)).toBe(false)
    kid.stars[starKey(g.id, 0)] = 2
    expect(nextLevel(kid, g)).toBe(1)
    expect(isOpen(kid, g, 1)).toBe(true)
    expect(isOpen(kid, g, 2)).toBe(false)
  })

  it('has stages that start at 0 and fit the levels', () => {
    for (const g of GAMES) {
      expect(g.stages[0].from).toBe(0)
      expect(g.stages.at(-1)!.from).toBeLessThan(g.levels)
      expect(stageOf(g, g.levels - 1)).toBe(g.stages.at(-1))
    }
  })
})

describe('fresh puzzles', () => {
  beforeEach(() => {
    const m = new Map<string, string>()
    globalThis.localStorage = {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
      clear: () => m.clear(),
      key: () => null,
      length: 0,
    } as Storage
  })

  it('does not give a child the same puzzle twice', () => {
    // A tiny generator with only 3 puzzles: it must cycle through all of them before repeating.
    const seen = Array.from({ length: 3 }, () => freshPuzzle('kid', 'test', (r) => r.int(1, 3), String))
    expect(new Set(seen).size).toBe(3)
  })
})
