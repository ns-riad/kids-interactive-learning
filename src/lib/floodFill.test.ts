import { describe, expect, it } from 'vitest'
import { eraseObject, floodFill } from './floodFill'

/** A small page from text: '#' = black outline, '.' = white paper. */
function page(rows: string[]) {
  const w = rows[0].length
  const h = rows.length
  const data = new Uint8ClampedArray(w * h * 4)
  rows.forEach((r, y) => [...r].forEach((c, x) => data.set(c === '#' ? [0, 0, 0, 255] : [255, 255, 255, 255], (y * w + x) * 4)))
  return { data, w, h, paint: new Uint8ClampedArray(w * h * 4) }
}
const painted = (paint: Uint8ClampedArray, w: number, x: number, y: number) => paint[(y * w + x) * 4 + 3] > 0
const RED: [number, number, number] = [255, 0, 0]
const BLUE: [number, number, number] = [0, 0, 255]

const box = ['.......', '.#####.', '.#...#.', '.#...#.', '.#####.', '.......']

describe('floodFill', () => {
  it('fills inside an outline and stops at it', () => {
    const p = page(box)
    expect(floodFill(p.data, p.paint, p.w, p.h, 3, 2, RED)).toBe(6)
    expect(painted(p.paint, p.w, 2, 3)).toBe(true)
    expect(painted(p.paint, p.w, 0, 0)).toBe(false)
    expect(painted(p.paint, p.w, 1, 1)).toBe(false) // the outline itself
  })

  it('does nothing when tapping the outline', () => {
    const p = page(box)
    expect(floodFill(p.data, p.paint, p.w, p.h, 1, 1, RED)).toBe(0)
  })

  it('recolours a painted patch', () => {
    const p = page(box)
    floodFill(p.data, p.paint, p.w, p.h, 3, 2, RED)
    expect(floodFill(p.data, p.paint, p.w, p.h, 2, 2, BLUE)).toBe(6)
    expect([...p.paint.slice((2 * p.w + 2) * 4, (2 * p.w + 2) * 4 + 3)]).toEqual([0, 0, 255])
  })

  it('treats the child’s own strokes as walls (for dotted outlines)', () => {
    const p = page(['.....', '.....', '.....'])
    // a painted vertical line at x = 2
    for (let y = 0; y < 3; y++) p.paint.set([0, 128, 0, 255], (y * p.w + 2) * 4)
    expect(floodFill(p.data, p.paint, p.w, p.h, 0, 0, RED)).toBe(6)
    expect(painted(p.paint, p.w, 4, 1)).toBe(false)
  })
})

describe('eraseObject', () => {
  const W = 10
  const H = 4
  const paintWith = (cells: [number, number, [number, number, number]][]) => {
    const p = new Uint8ClampedArray(W * H * 4)
    for (const [x, y, c] of cells) p.set([...c, 255], (y * W + x) * 4)
    return p
  }
  const red: [number, number, number] = [229, 57, 53]
  const blue: [number, number, number] = [74, 168, 255]

  it('takes the faint edge of a stroke with it, but not a solid shape beside it', () => {
    const p = paintWith([[0, 0, red], [1, 0, red], [3, 0, blue]])
    p.set([12, 200, 90, 20], 2 * 4) // faint edge pixel with a junk colour
    expect(eraseObject(p, W, H, 0, 0)).toBe(3)
    expect(p[2 * 4 + 3]).toBe(0)
    expect(p[3 * 4 + 3]).toBe(255)
  })

  it('removes one touching shape of one colour and leaves the rest', () => {
    const p = paintWith([[0, 0, red], [1, 0, red], [2, 0, red], [3, 0, blue], [6, 0, red]])
    expect(eraseObject(p, W, H, 1, 0)).toBe(3)
    expect(p[3 * 4 + 3]).toBe(255) // blue stays
    expect(p[6 * 4 + 3]).toBe(255) // separate red stays
  })

  it('finds a thin line next to the tap', () => {
    const p = paintWith([[5, 2, blue]])
    expect(eraseObject(p, W, H, 4, 1, 4)).toBe(1)
  })

  it('does nothing on empty paper', () => {
    expect(eraseObject(new Uint8ClampedArray(W * H * 4), W, H, 2, 2, 2)).toBe(0)
  })
})
