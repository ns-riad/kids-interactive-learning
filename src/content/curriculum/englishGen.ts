/**
 * Question builders for the English books. The instruction is shown in both languages; what is
 * spoken is English (a word, a line, a question), so the child hears the book's English.
 */
import { keyOf, pickOthers, Q, say } from './build'
import type { Choice, QuizItem } from './types'

/** A word from the book with a picture (emoji), when there is a clear one. */
export type Word = [word: string, emoji?: string]

const en = (text: string) => say(text, 'en')
const pic = (emoji?: string): Choice['pic'] => (emoji ? { emoji } : undefined)

/** Letters a to z, for distractors. */
export const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('')

/** Number words one to twenty. */
export const numberWords = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
  'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven', 'twenty-eight',
  'twenty-nine', 'thirty',
]

/** Picture shown, pick the word. */
export const whatIsThis = (p: string, w: Word, others: string[]) =>
  Q(p, `pic-${keyOf(w[0])}`, { bn: 'ছবিতে কী আছে?', en: 'What is this?' }, [w[0], ...others], {
    say: en('What is this?'),
    show: { pic: pic(w[1]), text: w[1] ? undefined : '?' },
  })

/** Hear a word, pick its picture. Every word given must have an emoji. */
export const hearPick = (p: string, w: Word, others: Word[]) =>
  Q(p, `hear-${keyOf(w[0])}`, { bn: 'শোনো, কোন ছবিটি?', en: 'Listen. Which picture?' }, [w, ...others].map(([, e]) => ({ pic: pic(e) })), {
    say: en(w[0]),
  })

/** Which letter does the word start with? */
export const firstLetter = (p: string, w: Word, seed = 0) => {
  const l = w[0][0].toLowerCase()
  return Q(p, `first-${keyOf(w[0])}`, { bn: `"${w[0]}" কোন বর্ণ দিয়ে শুরু?`, en: `Which letter does "${w[0]}" start with?` }, [l, ...pickOthers(ABC, [l], 3, seed)], {
    say: en(w[0]),
    show: { pic: pic(w[1]), text: w[0] },
  })
}

/** Which word starts with this letter? */
export const wordFor = (p: string, letter: string, right: string, wrong: string[]) =>
  Q(p, `word-for-${letter.toLowerCase()}`, { bn: `কোন শব্দটি ${letter.toLowerCase()} দিয়ে শুরু?`, en: `Which word starts with ${letter.toLowerCase()}?` }, [right, ...wrong], {
    say: en(`Which word starts with ${letter.toUpperCase()}?`),
    show: { text: `${letter.toLowerCase()} ${letter.toUpperCase()}` },
  })

/** Small letter shown, pick the capital (or the other way round). */
export const bigOf = (p: string, l: string, seed = 0) =>
  Q(p, `big-${l}`, { bn: `"${l}" এর বড় হাতের বর্ণ কোনটি?`, en: `Which is capital "${l}"?` }, [l.toUpperCase(), ...pickOthers(ABC, [l], 3, seed).map((x) => x.toUpperCase())], {
    say: en(`Find capital ${l.toUpperCase()}.`),
    show: { text: l },
  })
export const smallOf = (p: string, l: string, seed = 0) =>
  Q(p, `small-${l}`, { bn: `"${l.toUpperCase()}" এর ছোট হাতের বর্ণ কোনটি?`, en: `Which is small "${l.toUpperCase()}"?` }, [l, ...pickOthers(ABC, [l], 3, seed)], {
    say: en(`Find small ${l}.`),
    show: { text: l.toUpperCase() },
  })

/** Hear a letter name, pick it. */
export const hearLetter = (p: string, l: string, seed = 0) =>
  Q(p, `hear-letter-${l}`, { bn: 'শোনো, কোন বর্ণটি?', en: 'Listen. Which letter?' }, [`${l}${l.toUpperCase()}`, ...pickOthers(ABC, [l], 3, seed).map((x) => `${x}${x.toUpperCase()}`)], {
    say: en(`The letter ${l.toUpperCase()}.`),
  })

/** What comes after this letter? */
export const letterAfter = (p: string, l: string, seed = 0) => {
  const i = ABC.indexOf(l)
  const right = ABC[i + 1]
  return Q(p, `after-${l}`, { bn: `"${l}" এর পরে কোন বর্ণ?`, en: `What comes after "${l}"?` }, [right, ...pickOthers(ABC, [right, l], 3, seed)], {
    say: en(`What comes after ${l.toUpperCase()}?`),
    show: { text: `${l}  _` },
  })
}

/** Count the pictures, pick the number word. */
export const countWord = (p: string, emoji: string, n: number) =>
  Q(p, `count-${n}`, { bn: 'কয়টি আছে? ইংরেজিতে বলো।', en: 'How many?' }, [numberWords[n], ...[n + 1, n - 1, n + 2].filter((x) => x > 0 && x < numberWords.length).map((x) => numberWords[x])], {
    say: en('How many?'),
    show: { text: emoji.repeat(n) },
  })

/** Digit shown, pick the word; or hear the word, pick the digit. */
export const digitWord = (p: string, n: number) =>
  Q(p, `word-${n}`, { bn: `${n} ইংরেজিতে কী?`, en: `How do we write ${n} in words?` }, [numberWords[n], ...[n + 1, n - 1, n + 3].filter((x) => x > 0 && x < numberWords.length).map((x) => numberWords[x])], {
    say: en('Read the number.'),
    show: { text: String(n) },
  })
export const hearNumber = (p: string, n: number) =>
  Q(p, `hear-${n}`, { bn: 'শোনো, কোন সংখ্যা?', en: 'Listen. Which number?' }, [String(n), ...[n + 1, n - 1, n + 2].filter((x) => x > 0).map(String)], {
    say: en(numberWords[n]),
  })

/** A line from the book; pick the right reply. */
export const reply = (p: string, key: string, line: string, right: string, wrong: string[]) =>
  Q(p, `reply-${key}`, { bn: 'উত্তরে কী বলবে?', en: 'What do you say?' }, [right, ...wrong], { say: en(line), show: { text: line } })

/** A line with a gap ("___"); pick the missing word. */
export const fill = (p: string, key: string, line: string, right: string, wrong: string[]) =>
  Q(p, `fill-${key}`, { bn: 'খালি জায়গায় কোন শব্দ বসবে?', en: 'Which word fits?' }, [right, ...wrong], {
    say: en(line.replace(/_+/g, '...')),
    show: { text: line },
  })

/** A picture of something to do; pick the instruction that fits. */
export const instruction = (p: string, key: string, emoji: string, right: string, wrong: string[]) =>
  Q(p, `do-${key}`, { bn: 'শিক্ষক কী বলছেন?', en: 'What does the teacher say?' }, [right, ...wrong], {
    say: en('What does the teacher say?'),
    show: { pic: { emoji } },
  })

/** Any question with an English prompt that is also spoken. */
export const ask = (p: string, key: string, prompt: { bn: string; en: string }, right: string | Choice, wrong: (string | Choice)[], show?: Choice) =>
  Q(p, key, prompt, [right, ...wrong], { say: en(prompt.en), show })

/** Questions for a "letter pair" lesson: the book's words, their letters, capitals. */
export function letterLesson(p: string, letters: string[], words: Word[], pool: Word[]): QuizItem[] {
  const out: QuizItem[] = []
  const withPic = pool.filter((w) => w[1])
  words.forEach((w, i) => {
    const others = pickOthers(pool.map((x) => x[0]), words.map((x) => x[0]), 3, i)
    if (w[1]) {
      out.push(whatIsThis(p, w, others))
      const wrongPics = pickOthers(withPic, words, 3, i + 2)
      out.push(hearPick(p, w, wrongPics))
    }
    out.push(firstLetter(p, w, i))
  })
  letters.forEach((l, i) => {
    out.push(bigOf(p, l, i))
    out.push(smallOf(p, l, i + 3))
    out.push(hearLetter(p, l, i + 5))
    const word = words.find((w) => w[0].startsWith(l))
    if (word) out.push(wordFor(p, l, word[0], pickOthers(pool.map((x) => x[0]).filter((x) => !x.startsWith(l)), [], 2, i)))
  })
  return out
}
