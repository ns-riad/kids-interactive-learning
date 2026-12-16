/** Helpers shared by the math steps (no components here, so fast refresh keeps working). */
import { useT } from '../../../i18n/useT'
import { speak } from '../../../lib/speech'
import type { Bi } from '../../../lib/types'

export { playCorrect, playPop, playTryAgain } from '../../../lib/sfx'

/** Says something in the screen's language. */
export function useSay() {
  const { lang, pick } = useT()
  return (text: Bi | string) => void speak(typeof text === 'string' ? text : pick(text), lang)
}

/** Three answers to pick from, in order, the right one among them. Never below `lo`. */
export function numOptions(answer: number, lo = 0, gap = 1): number[] {
  const out = [answer]
  for (const d of [gap, -gap, 2 * gap, -2 * gap, 3 * gap]) if (answer + d >= lo && out.length < 3) out.push(answer + d)
  return out.sort((a, b) => a - b)
}

/** Hundreds, tens and ones of n (n up to 999). */
export const places = (n: number): [number, number, number] => [Math.floor(n / 100), Math.floor((n % 100) / 10), n % 10]

/** "3 + 4 = 7" in the screen's digits (the minus is a real minus sign). */
export const equation = (N: (n: number) => string, parts: (number | string)[]) => parts.map((p) => (typeof p === 'number' ? N(p) : p === '-' ? '−' : p)).join(' ')
