/**
 * The current time. For testing spaced repetition, add ?now=+3d (or +12h, -1d) to the
 * address before the #, e.g. http://localhost:5173/?now=+1d#/review
 */
const offset = (() => {
  if (typeof location === 'undefined') return 0
  // In a query string "+" means a space, so " 1d" is read as "+1d".
  const raw = (new URLSearchParams(location.search).get('now') ?? '').trim()
  const m = /^([+-]?\d+(?:\.\d+)?)([dh])$/.exec(raw)
  if (!m) return 0
  return Number(m[1]) * (m[2] === 'd' ? 86_400_000 : 3_600_000)
})()

export const now = () => Date.now() + offset
