/**
 * Question builders for the Bangla books, for words that are not in the word bank: the picture
 * is an emoji (or nothing), the word is the book's spelling.
 */
import { keyOf, pickOthers, Q, say } from './build'
import type { Choice, QuizItem, Step } from './types'

/** A word from the book with a picture (emoji) when there is a clear one. */
export type BnWord = [word: string, emoji?: string]

const pic = (emoji?: string): Choice | undefined => (emoji ? { pic: { emoji } } : undefined)

/** Picture shown, pick the word. */
export const picWord = (p: string, w: BnWord, others: string[]) =>
  Q(p, `pic-${keyOf(w[0])}`, { bn: 'ছবিটি কী?', en: 'What is in the picture?' }, [w[0], ...others], { show: pic(w[1]) })

/** Hear a word, pick it (reading). */
export const hearRead = (p: string, word: string, others: string[]) =>
  Q(p, `read-${keyOf(word)}`, { bn: 'শোনো, তারপর শব্দটি খুঁজে বের করো', en: 'Listen, then find the word' }, [word, ...others], { say: say(word) })

/** Which letter does the word start with? (Or, for letters that come later in it, such as ঞ in মিঞ: which letter is in it?) */
export function startsWith(p: string, w: BnWord, letter: string, pool: string[], seed = 0) {
  const first = w[0].startsWith(letter)
  const prompt = first
    ? { bn: `"${w[0]}" শব্দটি কোন বর্ণ দিয়ে শুরু?`, en: `Which letter does "${w[0]}" start with?` }
    : { bn: `"${w[0]}" শব্দে কোন বর্ণটি আছে?`, en: `Which letter is in "${w[0]}"?` }
  const wrong = pickOthers(pool.filter((l) => !w[0].includes(l)), [letter], 3, seed)
  return Q(p, `first-${keyOf(w[0])}`, prompt, [letter, ...wrong], {
    show: { text: w[0], pic: w[1] ? { emoji: w[1] } : undefined },
    say: say(w[0]),
  })
}

/** A sentence with a gap ("___"); pick the missing word. */
export const fillBn = (p: string, key: string, sentence: string, right: string, wrong: string[]) =>
  Q(p, `fill-${key}`, { bn: 'খালি জায়গায় কোন শব্দ বসবে?', en: 'Which word fits the gap?' }, [right, ...wrong], {
    show: { text: sentence },
    say: say(sentence.replace(/_+/g, ' ... ')),
  })

/** Any question; the Bangla prompt is spoken. */
export const askBn = (p: string, key: string, prompt: { bn: string; en: string }, right: string | Choice, wrong: (string | Choice)[], show?: Choice) =>
  Q(p, key, prompt, [right, ...wrong], { show })

/** Which word has this vowel sign? */
export const hasSign = (p: string, signName: string, sign: string, right: string, wrong: string[]) =>
  Q(p, `sign-${keyOf(right)}`, { bn: `কোন শব্দে ${signName} (◌${sign}) আছে?`, en: `Which word has the sign ◌${sign}?` }, [right, ...wrong])

/** A "শুনি ও বলি" letter row: letter, word, sentence, picture. */
export type LetterRow = { letter: string; word: string; sentence: string; emoji?: string }

export const letterCards = (rows: LetterRow[]): Step => ({
  kind: 'letters',
  title: { bn: 'শুনি ও বলি', en: 'Listen and say' },
  letters: rows.map((r) => ({ letter: r.letter, word: r.word, sentence: r.sentence, pic: r.emoji ? { emoji: r.emoji } : undefined })),
})

export const readStep = (title: { bn: string; en: string }, lines: string[]): Step => ({ kind: 'read', title, lines })

/** Questions for a "বর্ণ শিখি" lesson from its rows and its "ছবি দেখি শব্দ বলি" words. */
export function letterRowsQuiz(p: string, rows: LetterRow[], pictureWords: BnWord[], pool: string[]): QuizItem[] {
  const out: QuizItem[] = []
  const words = [...rows.map((r): BnWord => [r.word, r.emoji]), ...pictureWords]
  const allWords = words.map((w) => w[0])
  rows.forEach((r, i) => {
    out.push(startsWith(p, [r.word, r.emoji], r.letter, pool, i))
    // The sentence with its word taken out.
    if (r.sentence.includes(r.word)) out.push(fillBn(p, keyOf(r.word), r.sentence.replace(r.word, '___'), r.word, pickOthers(allWords, [r.word], 2, i)))
  })
  pictureWords.forEach((w, i) => {
    if (w[1]) out.push(picWord(p, w, pickOthers(allWords, [w[0]], 2, i + 1)))
    out.push(hearRead(p, w[0], pickOthers(allWords, [w[0]], 2, i + 3)))
  })
  return out
}
