import type { Bi } from '../../lib/types'
import type { SciQuestion } from './types'

/** A text in both languages. */
export const b = (bn: string, en: string): Bi => ({ bn, en })

/** A question: the first choice is the right one. */
export const q = (prompt: Bi, choices: Bi[], why?: Bi): SciQuestion => ({ prompt, choices, why })
