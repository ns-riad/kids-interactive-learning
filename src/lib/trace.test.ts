import { describe, expect, it } from 'vitest'
import { traceDone, traceOffLine, traceProgress, traceScore, type TraceStroke } from './trace'

const W = 120
const H = 120

/** A white page with a dotted vertical line at x = 40 (dots 4 px long, 3 px apart), from y = 10 to 110. */
function dottedPage() {
  const data = new Uint8ClampedArray(W * H * 4).fill(255)
  for (let y = 10; y < 110; y++) {
    if (y % 7 >= 4) continue
    for (const x of [40, 41]) data.set([60, 60, 60, 255], (y * W + x) * 4)
  }
  return data
}

/** Paints a stroke the way the brush does: a disc of radius r around every point. */
function paintStroke(paint: Uint8ClampedArray, s: TraceStroke) {
  for (let k = 0; k < s.pts.length; k++) {
    const a = s.pts[Math.max(0, k - 1)]
    const b = s.pts[k]
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)))
    for (let j = 0; j <= n; j++) {
      const cx = a.x + ((b.x - a.x) * j) / n
      const cy = a.y + ((b.y - a.y) * j) / n
      for (let y = Math.floor(cy - s.r); y <= cy + s.r; y++)
        for (let x = Math.floor(cx - s.r); x <= cx + s.r; x++) {
          if (x < 0 || y < 0 || x >= W || y >= H || (x - cx) ** 2 + (y - cy) ** 2 > s.r * s.r) continue
          paint.set([255, 0, 0, 255], (y * W + x) * 4)
        }
    }
  }
}

const line = (x: number, y0: number, y1: number, r = 4): TraceStroke => ({
  r,
  pts: [
    { x, y: y0 },
    { x, y: y1 },
  ],
})

describe('traceScore', () => {
  it('scores a stroke along the dots as accurate and covered', () => {
    const page = dottedPage()
    const paint = new Uint8ClampedArray(W * H * 4)
    const s = line(40.5, 12, 108)
    paintStroke(paint, s)
    const score = traceScore(page, paint, W, H, [s])
    expect(score.accuracy).toBeGreaterThan(0.95)
    expect(score.coverage).toBeGreaterThan(0.95)
    expect(score.lineLength).toBeGreaterThan(80)
    expect(traceDone(score, 80)).toBe(true)
    expect(traceProgress(score, 80)).toBe(1)
  })

  it('does not count a stroke beside the line', () => {
    const page = dottedPage()
    const paint = new Uint8ClampedArray(W * H * 4)
    const s = line(80, 12, 108)
    paintStroke(paint, s)
    const score = traceScore(page, paint, W, H, [s])
    expect(score.accuracy).toBe(0)
    expect(score.lineLength).toBe(0)
    expect(traceDone(score, 80)).toBe(false)
    expect(traceOffLine(score)).toBe(true)
  })

  it('needs enough of the line: a short trace is only part of the way', () => {
    const page = dottedPage()
    const paint = new Uint8ClampedArray(W * H * 4)
    const s = line(40.5, 12, 40)
    paintStroke(paint, s)
    const score = traceScore(page, paint, W, H, [s])
    expect(traceDone(score, 80)).toBe(false)
    const p = traceProgress(score, 80)
    expect(p).toBeGreaterThan(0.2)
    expect(p).toBeLessThan(0.6)
  })

  it('drops again when the paint is taken away (undo or eraser)', () => {
    const page = dottedPage()
    const s = line(40.5, 12, 108)
    const score = traceScore(page, new Uint8ClampedArray(W * H * 4), W, H, [s])
    expect(score.coverage).toBe(0)
    expect(traceDone(score, 80)).toBe(false)
    expect(traceProgress(score, 80)).toBe(0)
  })

  it('adds up several strokes', () => {
    const page = dottedPage()
    const paint = new Uint8ClampedArray(W * H * 4)
    const a = line(40.5, 12, 60)
    const b = line(40.5, 60, 108)
    paintStroke(paint, a)
    paintStroke(paint, b)
    expect(traceDone(traceScore(page, paint, W, H, [a]), 80)).toBe(false)
    expect(traceDone(traceScore(page, paint, W, H, [a, b]), 80)).toBe(true)
  })

  it('handles no strokes and strokes at the edge of the page', () => {
    const page = dottedPage()
    const paint = new Uint8ClampedArray(W * H * 4)
    expect(traceScore(page, paint, W, H, [])).toEqual({ accuracy: 0, coverage: 0, lineLength: 0 })
    const edge = {
      r: 6,
      pts: [
        { x: -3, y: -3 },
        { x: 0, y: 119 },
      ],
    }
    expect(() => traceScore(page, paint, W, H, [edge])).not.toThrow()
  })
})

describe('traceScore with many short moves', () => {
  it('measures the length of a stroke made of points closer than the sampling gap', () => {
    const page = dottedPage()
    const paint = new Uint8ClampedArray(W * H * 4)
    const pts = Array.from({ length: 49 }, (_, i) => ({ x: 40.5, y: 12 + i * 2 }))
    const s = { r: 11, pts }
    paintStroke(paint, s)
    const score = traceScore(page, paint, W, H, [s])
    expect(score.lineLength).toBeGreaterThan(85)
    expect(score.lineLength).toBeLessThan(105)
  })
})
