/**
 * Trace the dots: how well a child's brush strokes follow the printed (often dotted) lines of a
 * book page. Works on the page's own pixels, like the coverage check of TraceCanvas.
 *
 * Along each traced stroke we look at points a few pixels apart:
 *  - "on the line": the brush there touches a dark page pixel (a dot or a line);
 *  - "covered": of the dark pixels under the strokes' path, how many still have paint on them
 *    (so undo and the eraser lower the score again).
 */
export type Pt = { x: number; y: number }
/** One traced stroke: its points (page pixels) and the brush radius. */
export type TraceStroke = { r: number; pts: Pt[] }
export type TraceScore = {
  /** Share of the path that runs over the printed lines, 0..1. */
  accuracy: number
  /** Share of the printed line pixels under the path that are painted, 0..1. */
  coverage: number
  /** Length of path (page pixels) that runs over the printed lines. */
  lineLength: number
}

const ACCURACY = 0.7
const COVERAGE = 0.7

export function traceScore(page: Uint8ClampedArray, paint: Uint8ClampedArray, width: number, height: number, strokes: TraceStroke[], darkness = 160): TraceScore {
  const dark = (p: number) => {
    const i = p * 4
    return 0.299 * page[i] + 0.587 * page[i + 1] + 0.114 * page[i + 2] < darkness
  }
  const seen = new Uint8Array(width * height)
  let samples = 0
  let onLine = 0
  let lineLength = 0
  let darkCount = 0
  let covered = 0

  for (const s of strokes) {
    const reach = Math.max(2, Math.round(s.r + 2))
    const gap = Math.max(2, s.r / 2)
    // Points every `gap` pixels along the stroke (a tap is one point).
    const pts: Pt[] = s.pts.length ? [s.pts[0]] : []
    let carry = 0
    for (let k = 1; k < s.pts.length; k++) {
      const a = s.pts[k - 1]
      const b = s.pts[k]
      const len = Math.hypot(b.x - a.x, b.y - a.y)
      let d = gap - carry
      for (; d <= len; d += gap) pts.push({ x: a.x + ((b.x - a.x) * d) / len, y: a.y + ((b.y - a.y) * d) / len })
      carry = len - (d - gap)
    }
    for (const p of pts) {
      const cx = Math.round(p.x)
      const cy = Math.round(p.y)
      let hit = false
      for (let dy = -reach; dy <= reach; dy++) {
        const y = cy + dy
        if (y < 0 || y >= height) continue
        for (let dx = -reach; dx <= reach; dx++) {
          const x = cx + dx
          if (x < 0 || x >= width || dx * dx + dy * dy > reach * reach) continue
          const q = y * width + x
          if (!dark(q)) continue
          hit = true
          if (seen[q]) continue
          seen[q] = 1
          darkCount++
          if (paint[q * 4 + 3] > 0) covered++
        }
      }
      samples++
      if (hit) {
        onLine++
        lineLength += gap
      }
    }
  }
  return {
    accuracy: samples ? onLine / samples : 0,
    coverage: darkCount ? covered / darkCount : 0,
    lineLength,
  }
}

/** Enough of a line traced, staying on it, and the paint still there. */
export const traceDone = (s: TraceScore, minLength: number) => s.accuracy >= ACCURACY && s.coverage >= COVERAGE && s.lineLength >= minLength

/** 0..1 for the progress bar: traced length, held back while the paint does not cover the dots. */
export const traceProgress = (s: TraceScore, minLength: number) => Math.min(1, (s.lineLength / minLength) * Math.min(1, s.coverage / COVERAGE))

/** True when the strokes (at least one) mostly miss the lines, to show a gentle hint. */
export const traceOffLine = (s: TraceScore) => s.accuracy < ACCURACY
