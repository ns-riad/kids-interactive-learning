/**
 * Class 1 Bangla (আমার বাংলা বই): the interactive layer of each lesson, by lesson number.
 * Lessons not listed here still show their book pages.
 * Text is copied from the book; please keep it exactly as printed.
 */
import { bnLetterPool, fillWord, hearLetter, hearWord, letterInWord, pictureToWord, whichCategory } from '../quizBuilders'
import type { LessonContent, QuizItem } from '../types'

const vowels = ['অ', 'আ', 'ই', 'ঈ', 'উ', 'ঊ', 'ঋ', 'এ', 'ঐ', 'ও', 'ঔ']
const consonants = bnLetterPool.slice(bnLetterPool.indexOf('ক'), bnLetterPool.indexOf('ৎ') + 1) // ক to ৎ (36 letters)

/** Letters to choose from: the lesson's own letters plus their neighbours in the alphabet. */
function neighbours(letters: string[], group: string[]) {
  const first = group.indexOf(letters[0])
  const last = group.indexOf(letters[letters.length - 1])
  return group.slice(Math.max(0, first - 2), Math.min(group.length, last + 3))
}

/** A "বর্ণ শিখি" lesson whose own pictures are not entered yet: tracing + hear-the-letter. */
function letterLesson(no: number, letters: string[], group: string[]): LessonContent {
  const pool = neighbours(letters, group)
  return {
    steps: [{ kind: 'trace', glyphs: letters }],
    quiz: letters.map((l, i) => hearLetter(`c1-bangla:${no}`, l, pool, i)),
  }
}

// ---- পাঠ ১৯: বর্ণ শিখি : ক খ গ ঘ ঙ (pages 26 to 27) ----
const L19 = 'c1-bangla:19'
const l19Book = ['kol', 'khoi', 'gom', 'ghor', 'langol', 'kola', 'khor', 'goyna', 'ghori', 'bang']
const kaFamily = ['koi', 'kola', 'kodom', 'kak', 'kokil', 'kabab']
const l19Letters = ['ক', 'খ', 'গ', 'ঘ', 'ঙ']

const l19Quiz: QuizItem[] = [
  ...l19Letters.map((l, i) => hearLetter(L19, l, [...l19Letters, 'চ', 'ছ'], i)),
  ...l19Book.map((id, i) => pictureToWord(L19, id, l19Book, i)),
  ...l19Book.map((id, i) => letterInWord(L19, id, l19Letters, i)),
  fillWord(L19, 'kol', '___ থেকে জল পড়ে।', 'kol', l19Book, 0),
  fillWord(L19, 'khoi', '___ খাই মজা করে।', 'khoi', l19Book, 1),
  fillWord(L19, 'gom', '___ থেকে আটা পাই।', 'gom', l19Book, 2),
  fillWord(L19, 'ghor', '___ থেকে মাঠে যাই।', 'ghor', l19Book, 3),
  fillWord(L19, 'kola', 'আমি ___ খাই।', 'kola', l19Book, 4),
  fillWord(L19, 'khor', 'গরু ___ খায়।', 'khor', l19Book, 5),
  fillWord(L19, 'ghori', '___ টিকটিক করে চলে।', 'ghori', l19Book, 6),
  ...['koi', 'kola', 'kodom', 'kak', 'kabab'].map((id, i) => whichCategory(L19, id, kaFamily, i)),
  ...kaFamily.map((id, i) => hearWord(L19, id, kaFamily, i)),
]

const L19Content: LessonContent = {
  steps: [
    {
      kind: 'letters',
      title: { bn: 'শুনি ও বলি', en: 'Listen and say' },
      letters: [
        { letter: 'ক', word: 'কল', sentence: 'কল থেকে জল পড়ে।' },
        { letter: 'খ', word: 'খই', sentence: 'খই খাই মজা করে।' },
        { letter: 'গ', word: 'গম', sentence: 'গম থেকে আটা পাই।' },
        { letter: 'ঘ', word: 'ঘর', sentence: 'ঘর থেকে মাঠে যাই।' },
        { letter: 'ঙ', word: 'লাঙল', sentence: 'লাঙল নিয়ে চলছে চাষি। চাষির মুখে মধুর হাসি।' },
      ],
    },
    { kind: 'words', title: { bn: 'ছবি দেখি শব্দ বলি', en: 'Look and say the word' }, words: ['kola', 'khor', 'goyna', 'ghori', 'bang'] },
    {
      kind: 'read',
      title: { bn: 'শুনি ও বলি', en: 'Listen and say' },
      lines: ['আমি কলা খাই।', 'গরু খড় খায়।', 'মেয়েটি গয়না পরেছে।', 'ঘড়ি টিকটিক করে চলে।', 'ব্যাঙ ডাকে ঘ্যাঙ ঘ্যাঙ।'],
    },
    { kind: 'trace', title: { bn: 'লিখি', en: 'Write' }, glyphs: l19Letters },
    { kind: 'words', title: { bn: 'ক দিয়ে শব্দ: মাছ, ফল, ফুল, পাখি, খাবার', en: 'Words with ক: fish, fruit, flower, birds, food' }, words: kaFamily },
  ],
  quiz: l19Quiz,
  explore: [
    {
      title: { bn: 'ক দিয়ে আরও শব্দ', en: 'More ক words' },
      body: {
        bn: 'ঘরে আর বাইরে ক দিয়ে কী কী আছে খুঁজে বের করো: কাঁঠাল, কুমড়া, কুকুর, কলম... তোমার খাতায় ছবি এঁকে নাম লেখো।',
        en: 'Find things around you that start with ক: কাঁঠাল (jackfruit), কুমড়া (pumpkin), কুকুর (dog), কলম (pen)... Draw them and write their names.',
      },
    },
    {
      title: { bn: 'শব্দের মালা', en: 'Word chain' },
      body: {
        bn: 'একটি শব্দের শেষ বর্ণ দিয়ে নতুন শব্দ বলো: কলম → মটর → রস → সাপ ... কে বেশি বলতে পারে?',
        en: 'Say a new word that starts with the last letter of the previous one: কলম → মটর → রস → সাপ ... Who can go longest?',
      },
    },
  ],
  teacherNotes: {
    bn: 'প্রতিটি বর্ণের জন্য বইয়ের বাক্যটি শিশুকে দিয়ে বলান। তারপর ঘরের জিনিস দেখিয়ে জিজ্ঞেস করুন: এটা কোন বর্ণ দিয়ে শুরু? ক দিয়ে মাছ, ফল, ফুল, পাখি, খাবারের নাম খুঁজতে দিন।',
    en: 'Have the child say the book sentence for each letter. Then point at things at home and ask which letter they start with. Ask for a fish, fruit, flower, bird and food that start with ক.',
  },
}

export const c1BanglaLessons: Record<number, LessonContent> = {
  10: letterLesson(10, ['অ', 'আ'], vowels),
  11: letterLesson(11, ['ই', 'ঈ'], vowels),
  12: letterLesson(12, ['উ', 'ঊ'], vowels),
  13: letterLesson(13, ['ঋ'], vowels),
  14: letterLesson(14, ['এ', 'ঐ'], vowels),
  15: letterLesson(15, ['ও', 'ঔ'], vowels),
  16: {
    steps: [{ kind: 'trace', glyphs: vowels }],
    quiz: vowels.map((l, i) => hearLetter('c1-bangla:16', l, vowels, i)),
  },
  19: L19Content,
  20: letterLesson(20, ['চ', 'ছ', 'জ', 'ঝ', 'ঞ'], consonants),
  23: letterLesson(23, ['ট', 'ঠ', 'ড', 'ঢ', 'ণ'], consonants),
  24: letterLesson(24, ['ত', 'থ', 'দ', 'ধ', 'ন'], consonants),
  26: letterLesson(26, ['প', 'ফ', 'ব', 'ভ', 'ম'], consonants),
  30: letterLesson(30, ['য', 'র', 'ল'], consonants),
  32: letterLesson(32, ['শ', 'ষ', 'স', 'হ'], consonants),
  33: letterLesson(33, ['ড়', 'ঢ়', 'য়', 'ৎ'], consonants),
  39: {
    steps: [{ kind: 'trace', glyphs: consonants }],
    quiz: consonants.map((l, i) => hearLetter('c1-bangla:39', l, consonants, i)),
  },
}
