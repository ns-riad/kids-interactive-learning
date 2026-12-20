/**
 * Tangram: the seven classic pieces (two large, one medium and two small triangles, a square and a
 * parallelogram). Shapes are built new each time by joining pieces edge to edge without overlaps,
 * so the child always gets a fresh silhouette. Champion levels use the classic square.
 * Units: the square piece has side 1; the whole set has area 8.
 */
import type { Bi } from '../../lib/types'
import { LEVELS, place, step } from '../bands'
import type { Rng } from '../rng'

export type Kind = 'L' | 'M' | 'S' | 'Q' | 'P'
export type Pt = [number, number]

const R2 = Math.SQRT2

/** Piece outlines before turning, counter-clockwise. */
// prettier-ignore
export const SHAPES: Record<Kind, Pt[]> = {
  L: [[0, 0], [2, 0], [0, 2]],
  M: [[0, 0], [R2, 0], [0, R2]],
  S: [[0, 0], [1, 0], [0, 1]],
  Q: [[0, 0], [1, 0], [1, 1], [0, 1]],
  P: [[0, 0], [1, 0], [2, 1], [1, 1]],
}

/** The full set, in the order pieces are added for smaller puzzles (friendly pieces first). */
export const SET: Kind[] = ['Q', 'S', 'S', 'M', 'L', 'P', 'L']

export const PIECE_COLORS: Record<Kind, string> = { L: '#ff8a3d', M: '#3bb273', S: '#4aa8ff', Q: '#ffcf4a', P: '#e0526b' }

const centroid = (pts: Pt[]): Pt => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]

/** A piece's outline around its centre, turned by rot × 45° and flipped if asked. */
export function shapeOf(kind: Kind, rot: number, flip: boolean): Pt[] {
  const base = SHAPES[kind]
  const [cx, cy] = centroid(base)
  const a = (rot * Math.PI) / 4
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  const pts = base.map(([x, y]): Pt => {
    const px = flip ? -(x - cx) : x - cx
    const py = y - cy
    return [px * cos - py * sin, px * sin + py * cos]
  })
  // A flip reverses the corner order; put it back so every outline runs the same way round.
  return flip ? pts.reverse() : pts
}

export const placeShape = (kind: Kind, rot: number, flip: boolean, x: number, y: number): Pt[] => shapeOf(kind, rot, flip).map(([px, py]) => [px + x, py + y])

/** Do two convex shapes overlap (touching is fine)? Separating-axis test. */
export function overlaps(a: Pt[], b: Pt[]) {
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i]
      const [x2, y2] = poly[(i + 1) % poly.length]
      const nx = y2 - y1
      const ny = x1 - x2
      const pa = a.map(([x, y]) => x * nx + y * ny)
      const pb = b.map(([x, y]) => x * nx + y * ny)
      if (Math.max(...pa) <= Math.min(...pb) + 1e-6 || Math.max(...pb) <= Math.min(...pa) + 1e-6) return false
    }
  }
  return true
}

/** Same outline (in any vertex order), within a tolerance. */
export function sameShape(a: Pt[], b: Pt[], tol = 0.08) {
  if (a.length !== b.length) return false
  return a.every((p) => b.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < tol))
}

export type Slot = { kind: Kind; pts: Pt[] }

export type Tangram = {
  slots: Slot[]
  /** Show the lines between pieces in the shadow (easier). */
  outlines: boolean
  /** Pieces start already turned the right way (easier). */
  upright: boolean
}

/** The classic square: all seven pieces. */
// prettier-ignore
export const CLASSIC_SQUARE: Slot[] = [
  { kind: 'L', pts: [[2, 0], [0, 2], [2, 2]] },
  { kind: 'L', pts: [[0, 2], [2, 4], [2, 2]] },
  { kind: 'M', pts: [[4, 2], [3, 1], [3, 3]] },
  { kind: 'S', pts: [[2, 0], [3, 1], [2, 1]] },
  { kind: 'Q', pts: [[2, 1], [3, 1], [3, 2], [2, 2]] },
  { kind: 'S', pts: [[2, 2], [3, 2], [2, 3]] },
  { kind: 'P', pts: [[2, 4], [3, 3], [3, 2], [2, 3]] },
]

const bbox = (slots: Slot[]) => {
  const pts = slots.flatMap((s) => s.pts)
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
}

/** Moves a figure so its box starts at (0, 0). */
export function normalise(slots: Slot[]): Slot[] {
  const { x0, y0 } = bbox(slots)
  return slots.map((s) => ({ ...s, pts: s.pts.map(([x, y]) => [x - x0, y - y0] as Pt) }))
}

export const figureSize = (slots: Slot[]) => {
  const b = bbox(slots)
  return { w: b.x1 - b.x0, h: b.y1 - b.y0 }
}

/** Turns a whole figure by rot × 45° (for variety). */
export function turnFigure(slots: Slot[], rot: number): Slot[] {
  const a = (rot * Math.PI) / 4
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  return normalise(slots.map((s) => ({ ...s, pts: s.pts.map(([x, y]) => [x * cos - y * sin, x * sin + y * cos] as Pt) })))
}

/**
 * Builds a new figure from the given pieces: each new piece is laid along an outside edge of the
 * figure so far, without overlapping. Among a few random tries it keeps the most compact one.
 */
export function buildFigure(kinds: Kind[], rng: Rng): Slot[] {
  const slots: Slot[] = [{ kind: kinds[0], pts: placeShape(kinds[0], rng.int(0, 1) * 2, false, 0, 0) }]
  for (const kind of kinds.slice(1)) {
    const options: Slot[] = []
    for (let tries = 0; tries < 400 && options.length < 8; tries++) {
      const host = rng.pick(slots)
      const i = rng.int(0, host.pts.length - 1)
      const a = host.pts[i]
      const b = host.pts[(i + 1) % host.pts.length]
      const len = Math.hypot(b[0] - a[0], b[1] - a[1])
      const rot = rng.int(0, 7)
      const flip = kind === 'P' && rng.chance(0.5)
      const local = shapeOf(kind, rot, flip)
      // Find an edge of the new piece running opposite to a→b and not longer than it.
      for (let k = 0; k < local.length; k++) {
        const p = local[k]
        const q = local[(k + 1) % local.length]
        const l2 = Math.hypot(q[0] - p[0], q[1] - p[1])
        if (l2 > len + 1e-6) continue
        const dirA = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]
        const dirP = [(q[0] - p[0]) / l2, (q[1] - p[1]) / l2]
        if (Math.abs(dirA[0] + dirP[0]) > 1e-6 || Math.abs(dirA[1] + dirP[1]) > 1e-6) continue
        // Line up q with a point along a→b: at the start, at the end, or in the middle.
        const offsets = [0, len - l2, (len - l2) / 2].filter((o, n, all) => all.indexOf(o) === n)
        const o = rng.pick(offsets)
        const qx = a[0] + dirA[0] * o
        const qy = a[1] + dirA[1] * o
        const pts = local.map(([x, y]) => [x - q[0] + qx, y - q[1] + qy] as Pt)
        if (slots.some((s) => overlaps(s.pts, pts))) continue
        options.push({ kind, pts })
        break
      }
    }
    if (!options.length) throw new Error('no place for piece')
    // The most compact option, so the figure looks like a shape and not a long snake.
    const score = (o: Slot) => {
      const { w, h } = figureSize([...slots, o])
      return Math.max(w, h) + rng.next() * 0.6
    }
    slots.push(options.reduce((best, o) => (score(o) < score(best) ? o : best)))
  }
  return normalise(slots)
}

export type TangramSpec = { pieces: number; outlines: boolean; upright: boolean; classic: boolean; topic: Bi }

/** Fewer pieces with lines and ready-turned pieces at first; seven pieces as a plain shadow later. */
export function tangramLevel(level: number): TangramSpec {
  const { band, j, t, champion } = place(level)
  const classic = champion && band >= 3
  const topic = (bn: string, en: string): Bi => ({ bn, en })
  switch (band) {
    case 0:
      return { pieces: step(2, 3, t), outlines: true, upright: true, classic: false, topic: topic('২-৩টি টুকরো', '2 or 3 pieces') }
    case 1:
      return { pieces: step(3, 4, t), outlines: true, upright: j < 10, classic: false, topic: j < 10 ? topic('৩-৪টি টুকরো', '3 or 4 pieces') : topic('ঘুরিয়ে বসাই', 'Turn to fit') }
    case 2:
      return { pieces: step(4, 5, t), outlines: j < 10, upright: false, classic: false, topic: j < 10 ? topic('৪-৫টি টুকরো', '4 or 5 pieces') : topic('শুধু ছায়া', 'Shadow only') }
    case 3:
      return { pieces: step(5, 7, t), outlines: j < 8, upright: false, classic, topic: classic ? topic('বড় বর্গ', 'The big square') : topic('৫-৭টি টুকরো', '5 to 7 pieces') }
    case 4:
      return { pieces: 7, outlines: j < 4, upright: false, classic, topic: classic ? topic('বড় বর্গ', 'The big square') : topic('সাতটি টুকরো', 'All seven pieces') }
    default:
      return { pieces: 7, outlines: false, upright: false, classic, topic: classic ? topic('বড় বর্গ', 'The big square') : topic('সাত টুকরোর ছায়া', 'Seven-piece shadows') }
  }
}

export const TANGRAM_LEVELS: TangramSpec[] = Array.from({ length: LEVELS }, (_, i) => tangramLevel(i))

export function makeTangram(spec: TangramSpec, rng: Rng): Tangram {
  if (spec.classic) return { slots: turnFigure(CLASSIC_SQUARE, rng.int(0, 3) * 2), outlines: spec.outlines, upright: spec.upright }
  for (let tries = 0; ; tries++) {
    try {
      const kinds = rng.shuffle(SET.slice(0, spec.pieces))
      // Start from a big piece when there is one, which gives sturdier shapes.
      kinds.sort((a, b) => (a === 'L' ? -1 : b === 'L' ? 1 : 0))
      const fig = buildFigure(kinds, rng)
      const { w, h } = figureSize(fig)
      if (Math.max(w, h) > 6.5 && tries < 20) continue
      return { slots: fig, outlines: spec.outlines, upright: spec.upright }
    } catch {
      if (tries > 30) throw new Error('could not build a tangram')
    }
  }
}

export const tangramSig = (t: Tangram) =>
  t.slots
    .map((s) => s.kind + s.pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).sort().join(';'))
    .sort()
    .join('|')

/** The turn and flip that make a piece match a slot's outline (shape only, not position). */
export function fitOf(kind: Kind, slot: Pt[]): { rot: number; flip: boolean } {
  const c = centroid(slot)
  const rel = slot.map(([x, y]) => [x - c[0], y - c[1]] as Pt)
  for (const flip of [false, true]) for (let rot = 0; rot < 8; rot++) if (sameShape(shapeOf(kind, rot, flip), rel)) return { rot, flip }
  return { rot: 0, flip: false }
}

export const slotCentre = (s: Slot) => centroid(s.pts)

/** 3 stars with no help, 2 with one hint, else 1. */
export const tangramStars = (hints: number) => (hints === 0 ? 3 : hints === 1 ? 2 : 1)

// ---------- Free placement: any arrangement that fills the shadow is right ----------

export type Placed = { piece: number; kind: Kind; rot: number; flip: boolean; pts: Pt[] }

const EPS = 1e-4

export function area(pts: Pt[]) {
  let s = 0
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[(i + 1) % pts.length]
    s += x1 * y2 - x2 * y1
  }
  return Math.abs(s) / 2
}

/** The part of convex polygon a inside convex polygon b (Sutherland and Hodgman clipping). */
function clip(a: Pt[], b: Pt[]): Pt[] {
  // Clip edges must run counter-clockwise; flip b's order if it runs the other way.
  let s = 0
  for (let i = 0; i < b.length; i++) s += b[i][0] * b[(i + 1) % b.length][1] - b[(i + 1) % b.length][0] * b[i][1]
  const edge = s >= 0 ? b : [...b].reverse()
  let out = a
  for (let i = 0; i < edge.length && out.length; i++) {
    const [ex1, ey1] = edge[i]
    const [ex2, ey2] = edge[(i + 1) % edge.length]
    const side = ([x, y]: Pt) => (ex2 - ex1) * (y - ey1) - (ey2 - ey1) * (x - ex1)
    const input = out
    out = []
    for (let j = 0; j < input.length; j++) {
      const p = input[j]
      const q = input[(j + 1) % input.length]
      const sp = side(p)
      const sq = side(q)
      if (sp >= -1e-9) out.push(p)
      if (sp >= -1e-9 !== sq >= -1e-9) {
        const t = sp / (sp - sq)
        out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])])
      }
    }
  }
  return out
}

/** Area two convex shapes share (0 when they only touch). */
export const shared = (a: Pt[], b: Pt[]) => (a.length && b.length ? area(clip(a, b)) : 0)

/** Inside the shadow (the union of the solution's pieces) and clear of the pieces already placed. */
export function canPlace(pts: Pt[], slots: Slot[], placed: Placed[]) {
  const inside = slots.reduce((s, sl) => s + shared(pts, sl.pts), 0)
  if (inside < area(pts) - EPS) return false
  return placed.every((p) => shared(pts, p.pts) < EPS)
}

export function contains(pts: Pt[], [x, y]: Pt) {
  let sign = 0
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[(i + 1) % pts.length]
    const c = (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)
    if (Math.abs(c) < 1e-9) continue
    if (sign === 0) sign = Math.sign(c)
    else if (Math.sign(c) !== sign) return false
  }
  return true
}

/** Lengths of the pieces' sides: a piece corner can land this far along any side of the shadow or a placed piece. */
const SIDES = [1, R2, 2, 2 * R2]

/** Points a piece corner may snap to: every corner of the shadow and of the placed pieces, and points along their sides. */
export function snapPoints(slots: Slot[], placed: Placed[]): Pt[] {
  const seen = new Map<string, Pt>()
  const add = (p: Pt) => seen.set(`${p[0].toFixed(3)},${p[1].toFixed(3)}`, p)
  for (const poly of [...slots.map((s) => s.pts), ...placed.map((p) => p.pts)]) {
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length]
      add(a)
      const len = Math.hypot(b[0] - a[0], b[1] - a[1])
      const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]
      for (const s of SIDES)
        if (s < len - EPS) {
          add([a[0] + d[0] * s, a[1] + d[1] * s])
          add([b[0] - d[0] * s, b[1] - d[1] * s])
        }
    })
  }
  return [...seen.values()]
}

/**
 * Turns tried for a piece. A tap keeps exactly the child's turn and flip: finding the orientation is the point of
 * the puzzle, so no piece turns by itself. Only a hint (which costs a star) may try every turn and flip.
 */
const turnsFor = (rot: number, flip: boolean, anyTurn: boolean) =>
  anyTurn ? [false, true].flatMap((f) => Array.from({ length: 8 }, (_, r) => ({ rot: (rot + r) % 8, flip: f !== flip }))) : [{ rot, flip }]

/** Every place the piece fits now, corners snapped: in the child's turn, or in any turn for a hint. */
export function placements(kind: Kind, rot: number, flip: boolean, slots: Slot[], placed: Placed[], anyTurn = false) {
  const points = snapPoints(slots, placed)
  const out: { rot: number; flip: boolean; pts: Pt[] }[] = []
  const seen = new Set<string>()
  for (const t of turnsFor(rot, flip, anyTurn)) {
    const local = shapeOf(kind, t.rot, t.flip)
    for (const v of local)
      for (const s of points) {
        const pts = local.map(([x, y]) => [x - v[0] + s[0], y - v[1] + s[1]] as Pt)
        const key = pts
          .map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`)
          .sort()
          .join(';')
        if (seen.has(key)) continue
        seen.add(key)
        if (canPlace(pts, slots, placed)) out.push({ ...t, pts })
      }
  }
  return out
}

/** Where a tap puts the piece: the fitting place that covers the tap, or failing that has its centre nearest it. */
export function placeAt(kind: Kind, rot: number, flip: boolean, tap: Pt, slots: Slot[], placed: Placed[]) {
  const dist = (pts: Pt[]) => {
    const [cx, cy] = centroid(pts)
    return Math.hypot(cx - tap[0], cy - tap[1])
  }
  const options = placements(kind, rot, flip, slots, placed).filter((o) => contains(o.pts, tap) || dist(o.pts) < 0.5)
  if (!options.length) return null
  // Prefer covering the tap, then the nearest centre.
  const score = (o: { pts: Pt[] }) => (contains(o.pts, tap) ? 0 : 10) + dist(o.pts)
  return options.reduce((best, o) => (score(o) < score(best) ? o : best))
}
