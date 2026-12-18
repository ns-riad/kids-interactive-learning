/**
 * Class journey (adventure mode): the class travels a map together, one stop per question. A stop earns
 * 0 to 3 stars from the share of the class that got it right; questions that are not marked (polls, word
 * clouds, slides) and skipped ones are rest stops without stars.
 */

/** A stop on the board: percent of the class right, or REST for a stop without marks. */
export const REST = -1

/** Stars for one stop: 3 from 75%, 2 from 50%, 1 from 25%. */
export const stopStars = (pct: number): number => (pct < 0 ? 0 : pct >= 75 ? 3 : pct >= 50 ? 2 : pct >= 25 ? 1 : 0)

export type JourneySummary = { stars: number; maxStars: number; marked: number; passed: number }

/** Stars so far, and how many marked stops the class passed (at least one star). */
export function journeySummary(path: number[]): JourneySummary {
  const marked = path.filter((p) => p >= 0)
  return {
    stars: marked.reduce((a, p) => a + stopStars(p), 0),
    maxStars: marked.length * 3,
    marked: marked.length,
    passed: marked.filter((p) => stopStars(p) > 0).length,
  }
}

/** Splits the stops into rows of `per`, every other row running backwards, so the path winds like a board game. */
export function windingRows(count: number, per: number): number[][] {
  const rows: number[][] = []
  for (let i = 0; i < count; i += per) {
    const row = Array.from({ length: Math.min(per, count - i) }, (_, k) => i + k)
    rows.push(rows.length % 2 ? row.reverse() : row)
  }
  return rows
}
