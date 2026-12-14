import type { LetterItem } from '../content/bangla-alphabet'
import type { Lang } from '../lib/types'

/** The sentence spoken for a letter card: "অ-তে অজগর" / "A is for Apple". */
export function letterSentence(item: LetterItem, lang: Lang) {
  const name = item.say ?? item.letter
  return lang === 'bn' ? `${name}। ${item.letter}-তে ${item.word}` : `${name}. ${name} is for ${item.word}`
}

export const letterDisplay = (item: LetterItem) => item.display ?? item.letter
