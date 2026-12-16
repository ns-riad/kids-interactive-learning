/**
 * Mini sudoku: 4x4 with shapes (Pre-school), then numbers, 6x6 (Classes 1 and 2) and 9x9 (Classes 3 to 5).
 * Every puzzle is new (a shuffled solved grid with clues taken away) and has exactly one answer.
 */
import type { Bi } from '../../lib/types'
import { LEVELS, place, step } from '../bands'
import type { Rng } from '../rng'

export type SudokuSpec = { n: 4 | 6 | 9; boxR: number; boxC: number; givens: number; shapes: boolean }

export type Sudoku = {
  spec: SudokuSpec
  /** Row by row; 0 = empty, otherwise 1..n. */
  puzzle: number[]
  solution: number[]
}

const S4 = { n: 4, boxR: 2, boxC: 2 } as const
const S6 = { n: 6, boxR: 2, boxC: 3 } as const
const S9 = { n: 9, boxR: 3, boxC: 3 } as const

/** The spec for a level: shapes for Pre-school, then numbers, 6×6, and 9×9 with fewer and fewer clues. */
export function sudokuLevel(level: number): SudokuSpec & { topic: Bi } {
  const { band, j, t } = place(level)
  const shapes4: Bi = { bn: 'আকারের ৪×৪', en: 'Shapes 4×4' }
  switch (band) {
    case 0:
      return { ...S4, givens: step(14, 6, t), shapes: true, topic: shapes4 }
    case 1:
      return j < 10
        ? { ...S4, givens: step(11, 5, j / 9), shapes: false, topic: { bn: 'সংখ্যার ৪×৪', en: 'Numbers 4×4' } }
        : { ...S6, givens: step(32, 24, (j - 10) / 9), shapes: false, topic: { bn: 'সহজ ৬×৬', en: 'Easy 6×6' } }
    case 2:
      return { ...S6, givens: step(26, 13, t), shapes: false, topic: { bn: '৬×৬', en: '6×6' } }
    case 3:
      return { ...S9, givens: step(62, 44, t), shapes: false, topic: { bn: 'সহজ ৯×৯', en: 'Easy 9×9' } }
    case 4:
      return { ...S9, givens: step(46, 34, t), shapes: false, topic: { bn: '৯×৯', en: '9×9' } }
    default:
      return { ...S9, givens: step(36, 26, t), shapes: false, topic: { bn: 'কঠিন ৯×৯', en: 'Hard 9×9' } }
  }
}

export const SUDOKU_LEVELS: SudokuSpec[] = Array.from({ length: LEVELS }, (_, i) => sudokuLevel(i))

export const box = (spec: Pick<SudokuSpec, 'n' | 'boxR' | 'boxC'>, i: number) => {
  const r = Math.floor(i / spec.n)
  const c = i % spec.n
  return Math.floor(r / spec.boxR) * (spec.n / spec.boxC) + Math.floor(c / spec.boxC)
}

/** Counts solutions, stopping at `limit`. */
export function countSolutions(spec: Pick<SudokuSpec, 'n' | 'boxR' | 'boxC'>, grid: number[], limit = 2): number {
  const { n } = spec
  const g = [...grid]
  const rows = new Array(n).fill(0)
  const cols = new Array(n).fill(0)
  const boxes = new Array(n).fill(0)
  for (let i = 0; i < n * n; i++) {
    const v = g[i]
    if (!v) continue
    const bit = 1 << v
    const r = Math.floor(i / n)
    const c = i % n
    const b = box(spec, i)
    if (rows[r] & bit || cols[c] & bit || boxes[b] & bit) return 0
    rows[r] |= bit
    cols[c] |= bit
    boxes[b] |= bit
  }
  let found = 0
  const solve = (): void => {
    if (found >= limit) return
    // Fill the empty cell with the fewest options first: fast enough for 9x9.
    let best = -1
    let bestMask = 0
    let bestCount = 99
    for (let i = 0; i < n * n; i++) {
      if (g[i]) continue
      const used = rows[Math.floor(i / n)] | cols[i % n] | boxes[box(spec, i)]
      let mask = 0
      let count = 0
      for (let v = 1; v <= n; v++)
        if (!(used & (1 << v))) {
          mask |= 1 << v
          count++
        }
      if (count < bestCount) {
        best = i
        bestMask = mask
        bestCount = count
        if (count <= 1) break
      }
    }
    if (best === -1) {
      found++
      return
    }
    const r = Math.floor(best / n)
    const c = best % n
    const b = box(spec, best)
    for (let v = 1; v <= n; v++) {
      if (!(bestMask & (1 << v))) continue
      const bit = 1 << v
      g[best] = v
      rows[r] |= bit
      cols[c] |= bit
      boxes[b] |= bit
      solve()
      rows[r] &= ~bit
      cols[c] &= ~bit
      boxes[b] &= ~bit
      g[best] = 0
      if (found >= limit) return
    }
  }
  solve()
  return found
}

/** A random solved grid: a base pattern with rows, columns, bands, stacks and digits shuffled. */
export function solvedGrid(spec: Pick<SudokuSpec, 'n' | 'boxR' | 'boxC'>, rng: Rng): number[] {
  const { n, boxR, boxC } = spec
  const bands = n / boxR
  const stacks = n / boxC
  const rowOrder = rng.shuffle([...Array(bands).keys()]).flatMap((b) => rng.shuffle([...Array(boxR).keys()]).map((r) => b * boxR + r))
  const colOrder = rng.shuffle([...Array(stacks).keys()]).flatMap((s) => rng.shuffle([...Array(boxC).keys()]).map((c) => s * boxC + c))
  const digits = rng.shuffle([...Array(n).keys()].map((d) => d + 1))
  const base = (r: number, c: number) => (boxC * (r % boxR) + Math.floor(r / boxR) + c) % n
  const grid: number[] = []
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) grid.push(digits[base(rowOrder[r], colOrder[c])])
  // Square boxes can also be mirrored on the diagonal.
  if (boxR === boxC && rng.chance(0.5)) return grid.map((_, i) => grid[(i % n) * n + Math.floor(i / n)])
  return grid
}

export function makeSudoku(spec: SudokuSpec, rng: Rng): Sudoku {
  const solution = solvedGrid(spec, rng)
  const puzzle = [...solution]
  let filled = spec.n * spec.n
  for (const i of rng.shuffle([...puzzle.keys()])) {
    if (filled <= spec.givens) break
    const v = puzzle[i]
    puzzle[i] = 0
    if (countSolutions(spec, puzzle) === 1) filled--
    else puzzle[i] = v
  }
  return { spec, puzzle, solution }
}

export const sudokuSig = (s: Sudoku) => s.puzzle.join('')

/** 3 stars with no mistakes, 2 with up to 2, else 1. */
export const sudokuStars = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1)
