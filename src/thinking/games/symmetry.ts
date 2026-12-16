/**
 * Symmetry: half of a picture is shown on a grid; the child paints the mirror image.
 * Levels go from a small one-colour picture with a standing mirror, to more colours, a lying
 * mirror (top and bottom), and finally two mirrors (four quarters).
 */
import type { Rng } from '../rng'

export type Axis = 'vertical' | 'horizontal' | 'both'

export type SymSpec = { rows: number; cols: number; axis: Axis; colors: number; fill: number }

export type SymPuzzle = {
  spec: SymSpec
  /** The full answer, row by row; 0 = empty, 1..colors = a colour. */
  target: number[]
  /** Cells the child sees from the start (the given part). */
  given: boolean[]
}

/** Paint colours, picked to read well on white and for colour-blind children (also numbered). */
export const SYM_COLORS = ['#ff8a3d', '#4aa8ff', '#3bb273', '#8e6cf0', '#e0526b']

const v = (rows: number, cols: number, colors: number, fill = 0.5): SymSpec => ({ rows, cols, axis: 'vertical', colors, fill })
const h = (rows: number, cols: number, colors: number, fill = 0.5): SymSpec => ({ rows, cols, axis: 'horizontal', colors, fill })
const b = (rows: number, cols: number, colors: number, fill = 0.5): SymSpec => ({ rows, cols, axis: 'both', colors, fill })

export const SYMMETRY_LEVELS: SymSpec[] = [
  v(3, 4, 1), v(4, 4, 1), v(4, 6, 1), v(5, 6, 1), v(6, 6, 1),
  v(5, 6, 2), v(6, 6, 2), v(6, 8, 2), v(7, 8, 3), v(8, 8, 3),
  h(4, 5, 1), h(6, 5, 2), h(6, 6, 2), h(8, 6, 3), h(8, 8, 3),
  b(4, 4, 1), b(6, 6, 2), b(6, 8, 2), b(8, 8, 3), b(8, 8, 4, 0.55),
]

/** The cell that a cell mirrors onto, for each mirror. */
export const mirrorOf = (spec: SymSpec, i: number, axis: 'vertical' | 'horizontal') => {
  const r = Math.floor(i / spec.cols)
  const c = i % spec.cols
  return axis === 'vertical' ? r * spec.cols + (spec.cols - 1 - c) : (spec.rows - 1 - r) * spec.cols + c
}

/** Is a cell in the part the child is given? */
export function isGiven(spec: SymSpec, i: number) {
  const r = Math.floor(i / spec.cols)
  const c = i % spec.cols
  const left = c < spec.cols / 2
  const top = r < spec.rows / 2
  return spec.axis === 'vertical' ? left : spec.axis === 'horizontal' ? top : left && top
}

export function makeSymmetry(spec: SymSpec, rng: Rng): SymPuzzle {
  const n = spec.rows * spec.cols
  const given = [...Array(n).keys()].map((i) => isGiven(spec, i))
  const half = new Array<number>(n).fill(0)
  // Grow a few blobs from random seeds so the picture looks drawn, not like noise.
  const inGiven = [...Array(n).keys()].filter((i) => given[i])
  const want = Math.max(2, Math.round(inGiven.length * spec.fill))
  let painted = 0
  for (let guard = 0; painted < want && guard < 500; guard++) {
    const colour = rng.int(1, spec.colors)
    let cell = rng.pick(inGiven)
    const steps = rng.int(2, 5)
    for (let s = 0; s < steps && painted < want; s++) {
      if (!half[cell]) painted++
      half[cell] = colour
      const r = Math.floor(cell / spec.cols)
      const c = cell % spec.cols
      const next = [cell - spec.cols, cell + spec.cols, c > 0 ? cell - 1 : -1, c < spec.cols - 1 ? cell + 1 : -1].filter(
        (x) => x >= 0 && x < n && given[x] && Math.abs(Math.floor(x / spec.cols) - r) <= 1,
      )
      if (!next.length) break
      cell = rng.pick(next)
    }
  }
  // Make sure the picture touches the mirror, so the child has to think about the middle too.
  const nearMirror = inGiven.filter((i) => {
    const r = Math.floor(i / spec.cols)
    const c = i % spec.cols
    return (spec.axis !== 'horizontal' && c === spec.cols / 2 - 1) || (spec.axis !== 'vertical' && r === spec.rows / 2 - 1)
  })
  if (!nearMirror.some((i) => half[i])) half[rng.pick(nearMirror)] = rng.int(1, spec.colors)
  // Every colour in use at least once.
  for (let c = 1; c <= spec.colors; c++) if (!half.includes(c)) half[rng.pick(inGiven)] = c

  const target = [...half]
  for (let i = 0; i < n; i++) {
    if (!given[i]) continue
    if (spec.axis !== 'horizontal') target[mirrorOf(spec, i, 'vertical')] = half[i]
    if (spec.axis !== 'vertical') target[mirrorOf(spec, i, 'horizontal')] = half[i]
    if (spec.axis === 'both') target[mirrorOf(spec, mirrorOf(spec, i, 'vertical'), 'horizontal')] = half[i]
  }
  return { spec, target, given }
}

export const symSig = (p: SymPuzzle) => `${p.spec.rows}x${p.spec.cols}${p.spec.axis[0]}:${p.target.join('')}`

/** Cells the child got wrong (only in the part they paint). */
export const symMistakes = (p: SymPuzzle, painted: number[]) => p.target.flatMap((t, i) => (!p.given[i] && painted[i] !== t ? [i] : []))

/** 3 stars when right at the first check, 2 at the second, then 1. */
export const symStars = (checks: number) => (checks <= 1 ? 3 : checks === 2 ? 2 : 1)
