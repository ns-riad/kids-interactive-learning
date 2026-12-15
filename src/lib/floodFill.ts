/**
 * Paint-bucket fill for colouring book pages.
 *
 * `page` is the book page (RGBA); its dark pixels are the walls (the printed outlines).
 * `paint` is the child's paint layer (RGBA), changed in place.
 *  - Tapping an unpainted spot fills the unpainted area around it; the child's own brush
 *    strokes count as walls too, so dotted outlines can be traced first and then filled.
 *  - Tapping a painted spot changes that patch of colour to the new one.
 * Returns how many pixels were filled.
 */
export function floodFill(
  page: Uint8ClampedArray,
  paint: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  color: [number, number, number],
  darkness = 150,
): number {
  if (x < 0 || y < 0 || x >= width || y >= height) return 0
  const lum = (i: number) => 0.299 * page[i] + 0.587 * page[i + 1] + 0.114 * page[i + 2]
  const wall = (p: number) => lum(p * 4) < darkness
  const seed = y * width + x
  if (wall(seed)) return 0

  const s4 = seed * 4
  const seedPainted = paint[s4 + 3] > 0
  const [sr, sg, sb] = [paint[s4], paint[s4 + 1], paint[s4 + 2]]
  if (seedPainted && sr === color[0] && sg === color[1] && sb === color[2]) return 0

  const near = (i: number) => Math.abs(paint[i] - sr) + Math.abs(paint[i + 1] - sg) + Math.abs(paint[i + 2] - sb) < 60
  const inside = (p: number) => {
    if (wall(p)) return false
    const i = p * 4
    return seedPainted ? paint[i + 3] > 0 && near(i) : paint[i + 3] === 0
  }

  const seen = new Uint8Array(width * height)
  const stack = [seed]
  seen[seed] = 1
  let count = 0
  while (stack.length) {
    const p = stack.pop()!
    const i = p * 4
    paint[i] = color[0]
    paint[i + 1] = color[1]
    paint[i + 2] = color[2]
    paint[i + 3] = 255
    count++
    const px = p % width
    const neighbours = [px > 0 ? p - 1 : -1, px < width - 1 ? p + 1 : -1, p - width, p + width]
    for (const n of neighbours) {
      if (n < 0 || n >= width * height || seen[n]) continue
      seen[n] = 1
      if (inside(n)) stack.push(n)
    }
  }
  return count
}

/** "#ff8a3d" -> [255, 138, 61] */
export const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
