/**
 * Small helpers that turn word-bank words and letters into quiz questions.
 * Choices are listed with the right answer first; the quiz shuffles them on screen.
 * Distractors are picked in a fixed way, so a question's id always means the same question.
 */
import { categories, bnWord, type Word, type WordCategory } from '../wordbank/bn'
import type { Choice, QuizItem } from './types'

/** n items from pool (without `skip`), starting at a position that depends on `seed`. */
function others<T>(pool: T[], skip: (t: T) => boolean, n: number, seed: number): T[] {
  const rest = pool.filter((t) => !skip(t))
  const out: T[] = []
  for (let i = 0; i < rest.length && out.length < n; i++) out.push(rest[(seed + i * 3) % rest.length])
  return [...new Set(out)].slice(0, n)
}

const wordChoice = (w: Word, withPic = false): Choice => (withPic ? { text: w.bn, pic: w.pic } : { text: w.bn })
const sayWord = (w: Word) => ({ text: w.bn, lang: 'bn' as const, clip: `word-${w.bn}` })

/** Picture shown: which word is it? */
export function pictureToWord(prefix: string, wordId: string, poolIds: string[], seed = 0): QuizItem {
  const w = bnWord(wordId)
  const wrong = others(poolIds.map(bnWord), (x) => x.id === w.id, 3, seed)
  return {
    id: `${prefix}:pic-${w.id}`,
    prompt: { bn: 'ছবিটি কী?', en: 'What is in the picture?' },
    show: { pic: w.pic },
    choices: [w, ...wrong].map((x) => wordChoice(x)),
    answer: 0,
  }
}

/** Hear a word: tap its picture. */
export function hearWord(prefix: string, wordId: string, poolIds: string[], seed = 0): QuizItem {
  const w = bnWord(wordId)
  const wrong = others(poolIds.map(bnWord), (x) => x.id === w.id, 3, seed)
  return {
    id: `${prefix}:hear-${w.id}`,
    prompt: { bn: 'শোনো, তারপর ছবিটি খুঁজে বের করো', en: 'Listen, then find the picture' },
    say: sayWord(w),
    choices: [w, ...wrong].map((x) => ({ pic: x.pic })),
    answer: 0,
  }
}

/** Picture + word shown (letter hidden): which letter is in it? */
export function letterInWord(prefix: string, wordId: string, letters: string[], seed = 0): QuizItem {
  const w = bnWord(wordId)
  const wrong = others(letters, (l) => l === w.letter || w.bn.includes(l), 3, seed)
  return {
    id: `${prefix}:letter-${w.id}`,
    prompt: { bn: `"${w.bn}" শব্দে কোন বর্ণটি আছে?`, en: `Which letter is in "${w.bn}"?` },
    say: sayWord(w),
    show: { pic: w.pic },
    choices: [w.letter, ...wrong].map((text) => ({ text })),
    answer: 0,
  }
}

/** Word family: which one is a fish / fruit / flower ...? */
export function whichCategory(prefix: string, wordId: string, poolIds: string[], seed = 0): QuizItem {
  const w = bnWord(wordId)
  const pool = poolIds.map(bnWord)
  const wrong = others(pool, (x) => x.cat === w.cat, 3, seed)
  const cat = categories[w.cat as WordCategory]
  return {
    id: `${prefix}:cat-${w.id}`,
    prompt: { bn: `কোনটি ${cat.bn}?`, en: `Which one is a ${cat.en.toLowerCase()}?` },
    say: { text: `কোনটি ${cat.bn}?`, lang: 'bn' },
    choices: [w, ...wrong].map((x) => wordChoice(x, true)),
    answer: 0,
  }
}

/** Hear a letter's name: tap the letter. */
export function hearLetter(prefix: string, letter: string, letters: string[], seed = 0): QuizItem {
  const wrong = others(letters, (l) => l === letter, 3, seed)
  return {
    id: `${prefix}:name-${letter}`,
    prompt: { bn: 'শোনো, তারপর বর্ণটি ছুঁয়ে দাও', en: 'Listen, then tap the letter' },
    say: { text: letter, lang: 'bn', clip: `name-${letter}` },
    choices: [letter, ...wrong].map((text) => ({ text })),
    answer: 0,
  }
}

/** A sentence with a gap: pick the missing word. `sentence` uses ___ for the gap. */
export function fillWord(prefix: string, key: string, sentence: string, wordId: string, poolIds: string[], seed = 0): QuizItem {
  const w = bnWord(wordId)
  const wrong = others(poolIds.map(bnWord), (x) => x.id === w.id, 3, seed)
  return {
    id: `${prefix}:fill-${key}`,
    prompt: { bn: 'খালি জায়গায় কোন শব্দ বসবে?', en: 'Which word fits the gap?' },
    show: { text: sentence },
    say: { text: sentence.replace('___', w.bn), lang: 'bn' },
    choices: [w, ...wrong].map((x) => wordChoice(x, true)),
    answer: 0,
  }
}

/** All the Bangla letters, for distractors. */
export const bnLetterPool = [
  'অ', 'আ', 'ই', 'ঈ', 'উ', 'ঊ', 'ঋ', 'এ', 'ঐ', 'ও', 'ঔ',
  'ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ', 'ঝ', 'ঞ', 'ট', 'ঠ', 'ড', 'ঢ', 'ণ', 'ত', 'থ', 'দ', 'ধ', 'ন',
  'প', 'ফ', 'ব', 'ভ', 'ম', 'য', 'র', 'ল', 'শ', 'ষ', 'স', 'হ', 'ড়', 'ঢ়', 'য়', 'ৎ', 'ং', 'ঃ', 'ঁ',
]

/**
 * Any question with text choices (right answer first), e.g. about a story or a picture.
 * `key` must be short and never change.
 */
export function mcq(prefix: string, key: string, prompt: { bn: string; en: string }, choices: string[], opts: { say?: boolean; show?: Choice } = {}): QuizItem {
  return {
    id: `${prefix}:q-${key}`,
    prompt,
    say: opts.say === false ? undefined : { text: prompt.bn, lang: 'bn' },
    show: opts.show,
    choices: choices.map((text) => ({ text })),
    answer: 0,
  }
}

/** Which word starts with / contains this letter? Words shown as text. */
export function wordWithLetter(prefix: string, letter: string, right: string, wrong: string[]): QuizItem {
  return {
    id: `${prefix}:which-${letter}`,
    prompt: { bn: `কোন শব্দে "${letter}" আছে?`, en: `Which word has "${letter}"?` },
    say: { text: `কোন শব্দে ${letter} আছে?`, lang: 'bn' },
    choices: [right, ...wrong].map((text) => ({ text })),
    answer: 0,
  }
}
