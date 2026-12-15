/**
 * The general question builder every book uses. Choices are given right answer first (the quiz
 * shuffles them on screen); repeated choices are dropped. Ids are "<prefix>:<key>": keep keys
 * short and never change a published one (spaced repetition remembers each child by it).
 */
import type { Bi, Lang } from '../../lib/types'
import type { Choice, QuizItem, Say } from './types'

export type QOpts = {
  /** What is spoken. Default: the Bangla prompt. `null`: nothing. */
  say?: Say | null
  show?: Choice
}

export function Q(prefix: string, key: string, prompt: Bi, choices: (string | Choice)[], opts: QOpts = {}): QuizItem {
  const seen = new Set<string>()
  const list = choices
    .map((c) => (typeof c === 'string' ? { text: c } : c))
    .filter((c) => {
      const k = JSON.stringify(c)
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
  return {
    id: `${prefix}:${key}`,
    prompt,
    say: opts.say === null ? undefined : (opts.say ?? { text: prompt.bn, lang: 'bn' }),
    show: opts.show,
    choices: list,
    answer: 0,
  }
}

export const say = (text: string, lang: Lang = 'bn'): Say => ({ text, lang })

/** A short, file-name-safe key from any text (Bangla included). */
export const keyOf = (text: string) =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\s,.?!'"।:;()]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)

/** Picks n items from `pool` other than those in `not`, in a fixed order that depends on `seed`. */
export function pickOthers<T>(pool: T[], not: T[], n: number, seed = 0): T[] {
  const rest = pool.filter((x) => !not.includes(x))
  const out: T[] = []
  for (let i = 0; i < rest.length && out.length < n; i++) {
    const x = rest[(seed * 7 + i * 5) % rest.length]
    if (!out.includes(x)) out.push(x)
  }
  for (const x of rest) if (out.length < n && !out.includes(x)) out.push(x)
  return out
}
