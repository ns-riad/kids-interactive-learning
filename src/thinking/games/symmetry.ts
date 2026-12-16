/**
 * Symmetry: part of a picture is shown on a grid; the child paints the rest so it is symmetric.
 * Pre-school: a standing mirror and one colour. Then more colours, a lying mirror, two mirrors,
 * a diagonal mirror (Class 3), half-turn symmetry (Class 4), and big mixed pictures (Class 5).
 */
import type { Bi } from '../../lib/types'
import { even, LEVELS, place, step } from '../bands'
import type { Rng } from '../rng'

export type Axis = 'vertical' | 'horizontal' | 'both' | 'diagonal' | 'turn'

export type SymSpec = { rows: number; cols: number; axis: Axis; colors: number; fill: number }

export type SymPuzzle = {
  spec: SymSpec
  /** The full answer, row by row; 0 = empty, 1..colors = a colour. */
  target: number[]
  /** Cells the child sees from the start (the given part). */
  given: boolean[]
}

/** Paint colours, picked to read well on white (they are also numbered). */
export const SYM_COLORS = ['#ff8a3d', '#4aa8ff', '#3bb273', '#8e6cf0', '#e0526b']

export const AXIS_TITLE: Record<Axis, Bi> = {
  vertical: { bn: 'দাঁড়ানো আয়না', en: 'Standing mirror' },
  horizontal: { bn: 'শোয়ানো আয়না', en: 'Lying mirror' },
  both: { bn: 'দুটো আয়না', en: 'Two mirrors' },
  diagonal: { bn: 'কোনাকুনি আয়না', en: 'Diagonal mirror' },
  turn: { bn: 'অর্ধেক ঘোরানো', en: 'Half-turn' },
}

const spec = (axis: Axis, rows: number, cols: number, colors: number, fill = 0.5): SymSpec => ({ axis, rows, cols, colors, fill })

/** The spec for a level, growing through the class bands. */
export function symmetryLevel(level: number): SymSpec {
  const { band, j, t } = place(level)
  const a = j / 9 // through the first half of a band
  const b = (j - 10) / 9 // through the second half
  switch (band) {
    case 0:
      return spec('vertical', step(3, 6, t), even(4, 6, t), j === 19 ? 2 : 1)
    case 1:
      return j < 12 ? spec('vertical', step(5, 8, j / 11), even(6, 8, j / 11), 2) : spec('horizontal', even(4, 6, (j - 12) / 7), step(5, 7, (j - 12) / 7), j < 16 ? 1 : 2)
    case 2:
      return j < 10 ? spec('horizontal', even(6, 8, a), step(6, 8, a), step(2, 3, a)) : spec('both', even(4, 6, b), even(4, 6, b), step(1, 2, b))
    case 3:
      return j < 10 ? spec('both', even(6, 8, a), even(6, 8, a), step(2, 3, a)) : spec('diagonal', step(5, 7, b), step(5, 7, b), step(1, 2, b))
    case 4:
      return j < 10 ? spec('diagonal', step(7, 9, a), step(7, 9, a), step(2, 3, a)) : spec('turn', step(4, 6, b), even(4, 6, b), step(1, 2, b))
    default: {
      if (j < 10) return spec('turn', step(6, 8, a), even(6, 8, a), step(2, 3, a))
      const axis = (['vertical', 'horizontal', 'both', 'diagonal', 'turn'] as const)[j % 5]
      const size = even(8, 10, b)
      return spec(axis, size, size, step(3, 4, b), 0.55)
    }
  }
}

export const SYMMETRY_LEVELS: SymSpec[] = Array.from({ length: LEVELS }, (_, i) => symmetryLevel(i))

const rc = (s: SymSpec, i: number) => [Math.floor(i / s.cols), i % s.cols] as const
const at = (s: SymSpec, r: number, c: number) => r * s.cols + c

/** Is a cell in the part the child is given? */
export function isGiven(s: SymSpec, i: number) {
  const [r, c] = rc(s, i)
  const left = c < s.cols / 2
  const top = r < s.rows / 2
  switch (s.axis) {
    case 'vertical':
    case 'turn':
      return left
    case 'horizontal':
      return top
    case 'both':
      return left && top
    case 'diagonal':
      return c >= r
  }
}

/** The images of a cell under the picture's symmetry (including itself). */
export function images(s: SymSpec, i: number): number[] {
  const [r, c] = rc(s, i)
  const mr = s.rows - 1 - r
  const mc = s.cols - 1 - c
  switch (s.axis) {
    case 'vertical':
      return [i, at(s, r, mc)]
    case 'horizontal':
      return [i, at(s, mr, c)]
    case 'both':
      return [i, at(s, r, mc), at(s, mr, c), at(s, mr, mc)]
    case 'diagonal':
      return [i, at(s, c, r)]
    case 'turn':
      return [i, at(s, mr, mc)]
  }
}

export function makeSymmetry(s: SymSpec, rng: Rng): SymPuzzle {
  const n = s.rows * s.cols
  const given = [...Array(n).keys()].map((i) => isGiven(s, i))
  const half = new Array<number>(n).fill(0)
  const inGiven = [...Array(n).keys()].filter((i) => given[i])
  const neighbours = (i: number) => {
    const [r, c] = rc(s, i)
    return [r > 0 ? i - s.cols : -1, r < s.rows - 1 ? i + s.cols : -1, c > 0 ? i - 1 : -1, c < s.cols - 1 ? i + 1 : -1].filter((x) => x >= 0)
  }
  // Grow a few blobs from random seeds so the picture looks drawn, not like noise.
  const want = Math.max(2, Math.round(inGiven.length * s.fill))
  let painted = 0
  for (let guard = 0; painted < want && guard < 500; guard++) {
    const colour = rng.int(1, s.colors)
    let cell = rng.pick(inGiven)
    const steps = rng.int(2, 5)
    for (let k = 0; k < steps && painted < want; k++) {
      if (!half[cell]) painted++
      half[cell] = colour
      const next = neighbours(cell).filter((x) => given[x])
      if (!next.length) break
      cell = rng.pick(next)
    }
  }
  // The picture should touch the edge of the given part, so the child thinks about the middle too.
  const edge = inGiven.filter((i) => neighbours(i).some((x) => !given[x]))
  if (edge.length && !edge.some((i) => half[i])) half[rng.pick(edge)] = rng.int(1, s.colors)
  // Every colour in use at least once.
  for (let c = 1; c <= s.colors; c++) if (!half.includes(c)) half[rng.pick(inGiven)] = c

  const target = [...half]
  for (const i of inGiven) for (const j of images(s, i)) if (!given[j]) target[j] = half[i]
  return { spec: s, target, given }
}

export const symSig = (p: SymPuzzle) => `${p.spec.rows}x${p.spec.cols}${p.spec.axis}:${p.target.join('')}`

/** Cells the child got wrong (only in the part they paint). */
export const symMistakes = (p: SymPuzzle, painted: number[]) => p.target.flatMap((t, i) => (!p.given[i] && painted[i] !== t ? [i] : []))

/** 3 stars when right at the first check, 2 at the second, then 1. */
export const symStars = (checks: number) => (checks <= 1 ? 3 : checks === 2 ? 2 : 1)
