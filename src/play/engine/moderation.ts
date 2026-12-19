/**
 * Checks a quiz before it goes into the public library (Phase 9). They only point things out: an administrator
 * reads every quiz before it is shown to others, and these flags tell them where to look first. Pure functions.
 */
import { hasBlockedWord } from './names'
import type { QuizDoc } from './types'

export type ModFlag = 'words' | 'link' | 'email' | 'phone' | 'short'
export const MOD_FLAGS: ModFlag[] = ['words', 'link', 'email', 'phone', 'short']
/** Fewer questions than this is flagged as too short to be useful to others. */
export const MIN_PUBLIC_QUESTIONS = 3

// Keys whose values are pictures or ids, not text a person wrote.
const SKIP = new Set(['id', 'type', 'image', 'pic', 'ownerUid', 'ownerName', 'folder', 'status', 'lang', 'lessonId', 'itemId', 'voice'])

/** Every piece of text in a quiz (title, description, questions, options, explanations, notes, code). */
export function quizText(quiz: QuizDoc): string[] {
  const out: string[] = []
  const walk = (v: unknown, key = '') => {
    if (SKIP.has(key)) return
    if (typeof v === 'string') {
      if (v && !v.startsWith('data:')) out.push(v)
    } else if (Array.isArray(v)) v.forEach((x) => walk(x))
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k)
  }
  walk({ title: quiz.title, description: quiz.description, questions: quiz.questions })
  return out
}

const LINK = /https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com|net|org|io|xyz|ru|info|biz|me|ly|co|app|site|top|link|click|tk)\b/i
const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i
// Nine or more digits in a row, spaces, dashes and a leading + allowed (Bangla digits too).
const PHONE = /(?:\+?\d[\s-]?){9,}\d/

const asciiDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))

export function quizFlags(quiz: QuizDoc): ModFlag[] {
  const text = quizText(quiz)
  const flags = new Set<ModFlag>()
  for (const t of text) {
    if (hasBlockedWord(t)) flags.add('words')
    if (EMAIL.test(t)) flags.add('email')
    else if (LINK.test(t)) flags.add('link')
    if (PHONE.test(asciiDigits(t))) flags.add('phone')
  }
  if (quiz.questions.length < MIN_PUBLIC_QUESTIONS) flags.add('short')
  return MOD_FLAGS.filter((f) => flags.has(f))
}
