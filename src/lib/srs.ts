/**
 * Spaced repetition (Leitner boxes), points and grades. Pure functions, no React.
 *
 * Every quiz question a child has seen gets a card. A right answer moves the card up a box
 * and it comes back later; a wrong answer sends it back to box 1, so it returns tomorrow
 * (and, inside a quiz, a few questions later).
 */

export type Card = {
  /** 0 = new, 1..5 = how well it is known. */
  box: number
  /** When it should be practised again (ms since 1970). */
  due: number
  /** How many times it was answered wrong. */
  lapses: number
  /** How many times it was asked. */
  seen: number
  last: number
}

export const DAY = 24 * 60 * 60 * 1000
/** Days until the next practice, by box. */
export const INTERVAL_DAYS = [0, 1, 3, 7, 16, 35]
export const MAX_BOX = INTERVAL_DAYS.length - 1
/** A card in this box or higher counts as learned ("mastered"). */
export const MASTERED_BOX = 3

export const newCard = (now: number): Card => ({ box: 0, due: now, lapses: 0, seen: 0, last: now })

/** Next state of a card after an answer. Only the first try at a question counts. */
export function review(card: Card | undefined, correct: boolean, now: number): Card {
  const c = card ?? newCard(now)
  const box = correct ? Math.min(MAX_BOX, c.box + 1) : 1
  return {
    box,
    due: now + INTERVAL_DAYS[box] * DAY,
    lapses: c.lapses + (correct ? 0 : 1),
    seen: c.seen + 1,
    last: now,
  }
}

/** Ids of cards due now, most overdue and weakest first. */
export function dueIds(cards: Record<string, Card>, now: number, limit = 15): string[] {
  return Object.entries(cards)
    .filter(([, c]) => c.due <= now)
    .sort(([, a], [, b]) => a.box - b.box || a.due - b.due)
    .slice(0, limit)
    .map(([id]) => id)
}

/** Share (0..1) of the items that are learned. Items never seen count as not learned. */
export function mastery(itemIds: string[], cards: Record<string, Card>): number {
  if (itemIds.length === 0) return 0
  return itemIds.filter((id) => (cards[id]?.box ?? 0) >= MASTERED_BOX).length / itemIds.length
}

/**
 * Pick the questions for one quiz: due ones first, then new ones, then the rest
 * (weakest first), up to `size`.
 */
export function pickSession(itemIds: string[], cards: Record<string, Card>, now: number, size = 8, rand = Math.random): string[] {
  const shuffled = [...itemIds].sort(() => rand() - 0.5)
  const due = shuffled.filter((id) => cards[id] && cards[id].due <= now).sort((a, b) => cards[a].box - cards[b].box)
  const fresh = shuffled.filter((id) => !cards[id])
  const rest = shuffled.filter((id) => cards[id] && cards[id].due > now).sort((a, b) => cards[a].box - cards[b].box)
  return [...due, ...fresh, ...rest].slice(0, size)
}

/** Where a wrongly answered question goes back into the quiz queue: 2 or 3 questions later. */
export function requeueIndex(position: number, queueLength: number, rand = Math.random): number {
  return Math.min(queueLength, position + 2 + Math.floor(rand() * 2))
}

// ---- Points, stars, grades ----

export const XP_FIRST_TRY = 10
export const XP_AFTER_RETRY = 5

/** 1 to 3 stars for a finished quiz, by the share of questions right on the first try. */
export const starsFor = (accuracy: number) => (accuracy >= 0.9 ? 3 : accuracy >= 0.6 ? 2 : 1)

/** Bangladeshi letter grades: A+ 80 to 100, A 70 to 79, A- 60 to 69, B 50 to 59, C 40 to 49, D 33 to 39, F below 33. */
export type Grade = 'A+' | 'A' | 'A-' | 'B' | 'C' | 'D' | 'F'
export const gradeBands: { grade: Grade; from: number }[] = [
  { grade: 'A+', from: 80 },
  { grade: 'A', from: 70 },
  { grade: 'A-', from: 60 },
  { grade: 'B', from: 50 },
  { grade: 'C', from: 40 },
  { grade: 'D', from: 33 },
  { grade: 'F', from: 0 },
]
export const gradeFor = (accuracy: number): Grade => {
  const pct = Math.round(accuracy * 100)
  return (gradeBands.find((b) => pct >= b.from) ?? gradeBands[gradeBands.length - 1]).grade
}

/** Local calendar day, e.g. "2026-12-14". */
export function dayKey(t: number): string {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export type Streak = { count: number; lastDay: string | null }

/** Streak after learning on the day of `now`: +1 if yesterday was the last day, reset if a day was missed. */
export function bumpStreak(s: Streak, now: number): Streak {
  const today = dayKey(now)
  if (s.lastDay === today) return s
  const yesterday = dayKey(now - DAY)
  return { count: s.lastDay === yesterday ? s.count + 1 : 1, lastDay: today }
}

/** The streak as it stands today (0 if the last learning day was before yesterday). */
export function currentStreak(s: Streak, now: number): number {
  if (!s.lastDay) return 0
  return s.lastDay === dayKey(now) || s.lastDay === dayKey(now - DAY) ? s.count : 0
}
