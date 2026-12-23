import { describe, expect, it } from 'vitest'
import { hitMark, lineDist, moveMark, rubInk, segDist, shapePath, simplify, topMarkAt } from './geometry'
import type { Mark } from './notes'

const ink = (pts: number[], id = 'a'): Mark => ({ t: 'ink', id, at: 1, tool: 'pen', color: '#000', w: 0.01, pts }) as Mark
const shape = (over: Record<string, unknown> = {}): Mark => ({ t: 'shape', id: 's', at: 1, kind: 'rect', x1: 0.2, y1: 0.2, x2: 0.6, y2: 0.6, stroke: '#000', w: 0.01, ...over }) as Mark

describe('story mark geometry', () => {
  it('measures distance to a segment, fairly across and down', () => {
    expect(segDist({ x: 0.5, y: 0.5 }, { x: 0, y: 0 }, { x: 1, y: 0 }, 1)).toBeCloseTo(0.5)
    // On a tall page (aspect 0.5) half the page height is a whole page width.
    expect(segDist({ x: 0.5, y: 0.5 }, { x: 0, y: 0 }, { x: 1, y: 0 }, 0.5)).toBeCloseTo(1)
    expect(segDist({ x: 2, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }, 1)).toBeCloseTo(1)
    expect(lineDist({ x: 0.3, y: 0.3 }, [0.3, 0.3], 1)).toBe(0)
  })

  it('hits a line near it and an empty shape only on its edge', () => {
    expect(hitMark(ink([0.1, 0.1, 0.9, 0.1]), { x: 0.5, y: 0.11 }, 0.01, 1)).toBe(true)
    expect(hitMark(ink([0.1, 0.1, 0.9, 0.1]), { x: 0.5, y: 0.3 }, 0.01, 1)).toBe(false)
    expect(hitMark(shape(), { x: 0.4, y: 0.2 }, 0.01, 1)).toBe(true)
    expect(hitMark(shape(), { x: 0.4, y: 0.4 }, 0.01, 1)).toBe(false)
    expect(hitMark(shape({ fill: '#f00' }), { x: 0.4, y: 0.4 }, 0.01, 1)).toBe(true)
  })

  it('finds the topmost mark', () => {
    const marks = [ink([0, 0.5, 1, 0.5], 'under'), ink([0, 0.5, 1, 0.5], 'over')]
    expect(topMarkAt(marks, { x: 0.5, y: 0.5 }, 0.01, 1)?.id).toBe('over')
    expect(topMarkAt(marks, { x: 0.5, y: 0.9 }, 0.01, 1)).toBeUndefined()
  })

  it('moves marks', () => {
    const m = moveMark(ink([0.1, 0.2, 0.3, 0.4]), 0.1, -0.1) as Extract<Mark, { t: 'ink' }>
    expect(m.pts.map((v) => +v.toFixed(5))).toEqual([0.2, 0.1, 0.4, 0.3])
    const s = moveMark(shape(), 0.1, 0.1) as Extract<Mark, { t: 'shape' }>
    expect([s.x1, s.y2].map((v) => +v.toFixed(5))).toEqual([0.3, 0.7])
  })

  it('rubs out the middle of a line and keeps both ends', () => {
    const pts = [0, 0, 0.1, 0, 0.2, 0, 0.3, 0, 0.4, 0, 0.5, 0, 0.6, 0]
    const pieces = rubInk(pts, { x: 0.3, y: 0 }, 0.05, 1)
    expect(pieces).toEqual([
      [0, 0, 0.1, 0, 0.2, 0],
      [0.4, 0, 0.5, 0, 0.6, 0],
    ])
    expect(rubInk([0.3, 0, 0.31, 0], { x: 0.3, y: 0 }, 0.05, 1)).toEqual([])
  })

  it('thins a straight line to its ends but keeps corners', () => {
    expect(simplify([0, 0, 0.1, 0.0001, 0.2, 0, 0.3, 0.0001, 0.4, 0], 0.003, 1)).toEqual([0, 0, 0.4, 0])
    expect(simplify([0, 0, 0.2, 0.2, 0.4, 0], 0.003, 1)).toEqual([0, 0, 0.2, 0.2, 0.4, 0])
  })

  it('draws every shape kind', () => {
    for (const k of ['rect', 'ellipse', 'line', 'arrow', 'star', 'tick', 'cross'] as const) expect(shapePath(k, 10, 10, 100, 80)).toMatch(/^M/)
  })
})
