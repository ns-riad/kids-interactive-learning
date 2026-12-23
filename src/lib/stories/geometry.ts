/**
 * Geometry for the marks in a story book (src/lib/stories/notes.ts): what a tap or the eraser touches, moving a
 * mark, rubbing out part of a line, and thinning lines before they are saved. Positions are page fractions;
 * `aspect` is the page's width / height, so distances are measured fairly across and down.
 */
import type { Mark, ShapeKind } from './notes'

type Pt = { x: number; y: number }

/** Distance from p to the segment a-b, in page-width units. */
export function segDist(p: Pt, a: Pt, b: Pt, aspect: number): number {
  const sy = 1 / aspect // a page-height fraction in page-width units
  const ax = a.x,
    ay = a.y * sy,
    bx = b.x,
    by = b.y * sy,
    px = p.x,
    py = p.y * sy
  const dx = bx - ax,
    dy = by - ay
  const len2 = dx * dx + dy * dy
  const t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

const pointsOf = (pts: number[]): Pt[] => {
  const out: Pt[] = []
  for (let i = 0; i + 1 < pts.length; i += 2) out.push({ x: pts[i], y: pts[i + 1] })
  return out
}

/** Distance from p to a polyline (flat x, y list), in page-width units. */
export function lineDist(p: Pt, pts: number[], aspect: number): number {
  const ps = pointsOf(pts)
  if (ps.length === 1) return segDist(p, ps[0], ps[0], aspect)
  let d = Infinity
  for (let i = 1; i < ps.length; i++) d = Math.min(d, segDist(p, ps[i - 1], ps[i], aspect))
  return d
}

/** The box a mark takes on the page (fractions), used for hit tests and the selection frame. */
export function markBox(m: Mark, aspect: number): { x1: number; y1: number; x2: number; y2: number } {
  switch (m.t) {
    case 'ink': {
      const ps = pointsOf(m.pts)
      const pad = m.w / 2
      return {
        x1: Math.min(...ps.map((p) => p.x)) - pad,
        y1: Math.min(...ps.map((p) => p.y)) - pad * aspect,
        x2: Math.max(...ps.map((p) => p.x)) + pad,
        y2: Math.max(...ps.map((p) => p.y)) + pad * aspect,
      }
    }
    case 'shape':
      return { x1: Math.min(m.x1, m.x2), y1: Math.min(m.y1, m.y2), x2: Math.max(m.x1, m.x2), y2: Math.max(m.y1, m.y2) }
    case 'text':
      return { x1: m.x, y1: m.y, x2: m.x + m.w, y2: m.y + m.size * 1.6 * Math.max(1, m.text.split('\n').length) }
    case 'note':
      return { x1: m.x - 0.03, y1: m.y - 0.03 * aspect, x2: m.x + 0.03, y2: m.y + 0.03 * aspect }
    case 'sticker':
      return { x1: m.x - m.s / 2, y1: m.y - (m.s / 2) * aspect, x2: m.x + m.s / 2, y2: m.y + (m.s / 2) * aspect }
    case 'hl':
      return { x1: 0, y1: 0, x2: 0, y2: 0 }
  }
}

/** Whether a tap at p (with a reach of r page widths) touches the mark. Word highlights are hit through the text. */
export function hitMark(m: Mark, p: Pt, r: number, aspect: number): boolean {
  switch (m.t) {
    case 'ink':
      return lineDist(p, m.pts, aspect) <= r + m.w / 2
    case 'shape': {
      if (m.kind === 'line' || m.kind === 'arrow') return segDist(p, { x: m.x1, y: m.y1 }, { x: m.x2, y: m.y2 }, aspect) <= r + m.w / 2
      const b = markBox(m, aspect)
      const inside = p.x >= b.x1 && p.x <= b.x2 && p.y >= b.y1 && p.y <= b.y2
      if (m.fill || m.kind === 'star' || m.kind === 'tick' || m.kind === 'cross') return inside || nearBox(p, b, r, aspect)
      return nearBox(p, b, r + m.w / 2, aspect) && !insideBy(p, b, r + m.w / 2, aspect)
    }
    case 'hl':
      return false
    default: {
      const b = markBox(m, aspect)
      return nearBox(p, b, r, aspect)
    }
  }
}

function nearBox(p: Pt, b: { x1: number; y1: number; x2: number; y2: number }, r: number, aspect: number) {
  return p.x >= b.x1 - r && p.x <= b.x2 + r && p.y >= b.y1 - r * aspect && p.y <= b.y2 + r * aspect
}
function insideBy(p: Pt, b: { x1: number; y1: number; x2: number; y2: number }, r: number, aspect: number) {
  return p.x > b.x1 + r && p.x < b.x2 - r && p.y > b.y1 + r * aspect && p.y < b.y2 - r * aspect
}

/** The topmost mark under p, if any (marks later in the list lie on top). */
export function topMarkAt(marks: Mark[], p: Pt, r: number, aspect: number): Mark | undefined {
  for (let i = marks.length - 1; i >= 0; i--) if (hitMark(marks[i], p, r, aspect)) return marks[i]
  return undefined
}

/** A mark moved by dx, dy (page fractions). */
export function moveMark<M extends Mark>(m: M, dx: number, dy: number): M {
  switch (m.t) {
    case 'ink':
      return { ...m, pts: m.pts.map((v, i) => (i % 2 ? v + dy : v + dx)) }
    case 'shape':
      return { ...m, x1: m.x1 + dx, x2: m.x2 + dx, y1: m.y1 + dy, y2: m.y2 + dy }
    case 'hl':
      return m
    default:
      return { ...m, x: (m as { x: number }).x + dx, y: (m as { y: number }).y + dy }
  }
}

/**
 * Rubs out the part of a line within r of p: returns the pieces left (empty when all of it went). A piece of a
 * single point is dropped.
 */
export function rubInk(pts: number[], p: Pt, r: number, aspect: number): number[][] {
  const ps = pointsOf(pts)
  const pieces: number[][] = []
  let cur: number[] = []
  for (const q of ps) {
    if (segDist(p, q, q, aspect) <= r) {
      if (cur.length >= 4) pieces.push(cur)
      cur = []
    } else cur.push(q.x, q.y)
  }
  if (cur.length >= 4) pieces.push(cur)
  return pieces
}

/** Ramer-Douglas-Peucker: drops points that lie within eps (page widths) of the line, so saved lines stay small. */
export function simplify(pts: number[], eps: number, aspect: number): number[] {
  const ps = pointsOf(pts)
  if (ps.length <= 2) return pts.slice()
  const keep = new Array(ps.length).fill(false)
  keep[0] = keep[ps.length - 1] = true
  const stack: [number, number][] = [[0, ps.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()!
    let max = 0
    let at = -1
    for (let i = a + 1; i < b; i++) {
      const d = segDist(ps[i], ps[a], ps[b], aspect)
      if (d > max) {
        max = d
        at = i
      }
    }
    if (max > eps && at > 0) {
      keep[at] = true
      stack.push([a, at], [at, b])
    }
  }
  return ps.flatMap((q, i) => (keep[i] ? [round(q.x), round(q.y)] : []))
}

/** Four decimals are finer than any screen pixel and keep the saved record small. */
export const round = (v: number) => Math.round(v * 10000) / 10000

/** SVG path for a shape in a box of width W and height H (the page in SVG units). */
export function shapePath(kind: ShapeKind, x1: number, y1: number, x2: number, y2: number): string {
  const l = Math.min(x1, x2),
    r = Math.max(x1, x2),
    t = Math.min(y1, y2),
    b = Math.max(y1, y2)
  const w = r - l,
    h = b - t,
    cx = l + w / 2,
    cy = t + h / 2
  switch (kind) {
    case 'rect':
      return `M${l},${t}H${r}V${b}H${l}Z`
    case 'ellipse':
      return `M${l},${cy}A${w / 2},${h / 2} 0 1 0 ${r},${cy}A${w / 2},${h / 2} 0 1 0 ${l},${cy}Z`
    case 'line':
      return `M${x1},${y1}L${x2},${y2}`
    case 'arrow': {
      const ang = Math.atan2(y2 - y1, x2 - x1)
      const len = Math.min(Math.hypot(x2 - x1, y2 - y1) * 0.35, 40)
      const a1 = ang + Math.PI * 0.82,
        a2 = ang - Math.PI * 0.82
      return `M${x1},${y1}L${x2},${y2}M${x2 + Math.cos(a1) * len},${y2 + Math.sin(a1) * len}L${x2},${y2}L${x2 + Math.cos(a2) * len},${y2 + Math.sin(a2) * len}`
    }
    case 'star': {
      const pts: string[] = []
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? 0.42 : 1
        const a = -Math.PI / 2 + (i * Math.PI) / 5
        pts.push(`${cx + Math.cos(a) * (w / 2) * rr},${cy + Math.sin(a) * (h / 2) * rr}`)
      }
      return `M${pts.join('L')}Z`
    }
    case 'tick':
      return `M${l + w * 0.05},${t + h * 0.55}L${l + w * 0.38},${b - h * 0.05}L${r - w * 0.03},${t + h * 0.05}`
    case 'cross':
      return `M${l},${t}L${r},${b}M${r},${t}L${l},${b}`
  }
}
