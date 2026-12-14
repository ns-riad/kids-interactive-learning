import { numbers, toBnDigits } from '../../content/numbers'
import type { Lang } from '../../lib/types'

export const fmt = (n: number, lang: Lang) => (lang === 'bn' ? toBnDigits(n) : String(n))

/** Spoken form of a number (0–20 uses the word list; larger numbers use digits). */
export const numWord = (n: number, lang: Lang) =>
  n >= 0 && n <= 20 ? (lang === 'bn' ? numbers[n].bnWord : numbers[n].enWord) : String(n)

/** Answer + 3 nearby wrong numbers (never negative), shuffled. */
export function numberChoices(answer: number, spread = 3, min = 0): number[] {
  const set = new Set([answer])
  let guard = 0
  while (set.size < 4 && guard++ < 100) {
    const d = Math.floor(Math.random() * (spread * 2 + 1)) - spread
    const v = answer + d
    if (v >= min) set.add(v)
  }
  return [...set].sort(() => Math.random() - 0.5)
}
