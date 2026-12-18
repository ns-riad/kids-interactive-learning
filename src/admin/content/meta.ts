/** Helpers for the admin Content section that need no network: book ids, guessing a subject, build stages, checks. */
import type { Book, LessonContent, QuizItem } from '../../content/curriculum/types'
import { useT } from '../../i18n/useT'
import type { ShelfSubject } from '../../content/curriculum/shelf'
import type { JobStep, Run } from './github'

export const SUBJECTS: ShelfSubject[] = ['bangla', 'english', 'math', 'science', 'bgs', 'religion']
export const CLASSES = [1, 2, 3, 4, 5] as const
export const subjectsOf = (classNo: number): ShelfSubject[] => (classNo <= 2 ? SUBJECTS.slice(0, 3) : SUBJECTS)
export const bookIdOf = (classNo: number, subject: string) => `c${classNo}-${subject}`

/** The class and subject a PDF's file name suggests (the same words the build script knows). */
export function guessFromFileName(name: string): { classNo?: number; subject?: ShelfSubject } {
  const n = name.toLowerCase()
  // Bangla last: "Bangladesh and Global Studies" and "Math_G4_Bangla" (the Bangla-medium print) also say "bangla".
  const rules: [RegExp, ShelfSubject][] = [
    [/bgs|global|bangladesh|বিশ্বপরিচয়/, 'bgs'],
    [/math|গণিত/, 'math'],
    [/science|বিজ্ঞান/, 'science'],
    [/english|ইংরেজি/, 'english'],
    [/religion|islam|hindu|buddh|christ|ধর্ম/, 'religion'],
    [/bangla|bengali|বাংলা/, 'bangla'],
  ]
  const subject = rules.find(([re]) => re.test(n))?.[1]
  const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, i: 1, ii: 2, iii: 3, iv: 4, v: 5 }
  const digit = /class[\s_-]*0?([1-5])(?!\d)/.exec(n) ?? /(?<![a-z])[cg]([1-5])(?!\d)/.exec(n)
  const word = /class[\s_-]*(one|two|three|four|five|iii|ii|iv|v|i)(?![a-z])/.exec(n) ?? /(one|two|three|four|five)[\s_-]*class/.exec(n)
  return { classNo: digit ? Number(digit[1]) : word ? words[word[1]] : undefined, subject }
}

export const newRequestId = () => `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

// ---------- build stages ----------

export type StageKey = 'upload' | 'queue' | 'prepare' | 'fetch' | 'build' | 'save' | 'done'
export const STAGES: { key: StageKey; bn: string; en: string; hint: { bn: string; en: string } }[] = [
  { key: 'upload', bn: 'আপলোড', en: 'Upload', hint: { bn: 'পিডিএফ গিটহাবে পাঠানো হচ্ছে', en: 'Sending the PDF to GitHub' } },
  { key: 'queue', bn: 'অপেক্ষা', en: 'Queued', hint: { bn: 'গিটহাব একটি কম্পিউটার দিচ্ছে', en: 'Waiting for a GitHub runner' } },
  { key: 'prepare', bn: 'প্রস্তুতি', en: 'Preparing', hint: { bn: 'ওসিআর ও ছবির টুল বসানো হচ্ছে', en: 'Installing OCR and image tools' } },
  { key: 'fetch', bn: 'পিডিএফ পড়া', en: 'Reading the PDF', hint: { bn: 'আপলোড করা ফাইল আনা হচ্ছে', en: 'Fetching the uploaded file' } },
  {
    key: 'build',
    bn: 'বই তৈরি',
    en: 'Building',
    hint: { bn: 'পাতার ছবি, লেখা পড়া (ওসিআর), অধ্যায় খোঁজা, খেলা ও কুইজ: কয়েক মিনিট লাগে', en: 'Page images, reading the text (OCR), chapters, steps and quizzes: a few minutes' },
  },
  { key: 'save', bn: 'খসড়া রাখা', en: 'Saving the draft', hint: { bn: 'খসড়া শাখায় জমা হচ্ছে', en: 'Committing to the draft branch' } },
  { key: 'done', bn: 'পর্যালোচনার জন্য তৈরি', en: 'Ready to review', hint: { bn: 'খসড়া দেখে প্রকাশ করুন', en: 'Review the draft, then publish' } },
]

/** Which stage a workflow run is in, from its job steps (the step names in book-pipeline.yml). */
export function stageOf(run: Run | null, steps: JobStep[]): { stage: StageKey; failed: boolean } {
  if (!run) return { stage: 'queue', failed: false }
  const failed = run.status === 'completed' && run.conclusion !== 'success'
  if (run.status === 'completed' && run.conclusion === 'success') return { stage: 'done', failed: false }
  const order: [RegExp, StageKey][] = [
    [/save the draft/i, 'save'],
    [/build the book/i, 'build'],
    [/get the pdf/i, 'fetch'],
    [/./, 'prepare'],
  ]
  const active = steps.find((s) => s.status === 'in_progress') ?? (failed ? steps.find((s) => s.conclusion === 'failure') : undefined)
  if (!active) return { stage: steps.length ? 'prepare' : 'queue', failed }
  return { stage: order.find(([re]) => re.test(active.name))![1], failed }
}

// ---------- draft checks ----------

export type Check = { level: 'error' | 'warning'; bn: string; en: string }

/** What would stop a draft from publishing (the site's tests run before every deploy) and what to look at. */
export function checkDraft(book: Book, lessons: Record<number, LessonContent>): Check[] {
  const out: Check[] = []
  const toc = book.toc
  for (let i = 0; i < toc.length; i++) {
    const t = toc[i]
    if (!t.title.bn.trim() || !t.title.en.trim()) out.push({ level: 'error', bn: `অধ্যায় ${t.no}: নাম খালি`, en: `Chapter ${t.no}: the title is empty` })
    if (!Number.isInteger(t.start) || t.start < 1 || t.start > book.lastPage)
      out.push({ level: 'error', bn: `অধ্যায় ${t.no}: শুরুর পাতা ১ থেকে ${book.lastPage} এর মধ্যে হতে হবে`, en: `Chapter ${t.no}: the start page must be 1 to ${book.lastPage}` })
    if (i > 0 && t.start <= toc[i - 1].start) out.push({ level: 'error', bn: `অধ্যায় ${t.no} আগের অধ্যায়ের পরে শুরু হতে হবে`, en: `Chapter ${t.no} must start after chapter ${toc[i - 1].no}` })
    const quiz = lessons[t.no]?.quiz ?? []
    if (quiz.length < 5)
      out.push({ level: 'error', bn: `অধ্যায় ${t.no}: কুইজে অন্তত ৫টি প্রশ্ন লাগবে (আছে ${quiz.length})`, en: `Chapter ${t.no}: the quiz needs at least 5 questions (has ${quiz.length})` })
    for (const q of quiz) {
      const keys = q.choices.map((c) => c.text?.trim() ?? '')
      if (keys.some((k) => !k)) out.push({ level: 'error', bn: `অধ্যায় ${t.no}: একটি উত্তর খালি`, en: `Chapter ${t.no}: an answer choice is empty` })
      else if (new Set(keys).size !== keys.length) out.push({ level: 'error', bn: `অধ্যায় ${t.no}: একই উত্তর দুবার`, en: `Chapter ${t.no}: a question repeats a choice` })
    }
    if (t.title.en === t.title.bn && book.lang === 'bn') out.push({ level: 'warning', bn: `অধ্যায় ${t.no}: ইংরেজি নাম দেওয়া হয়নি`, en: `Chapter ${t.no}: no English title yet` })
  }
  if (JSON.stringify({ book, lessons }).includes('\u2014')) out.push({ level: 'error', bn: 'লম্বা ড্যাশ (em dash) আছে', en: 'The text contains a long em dash' })
  return out
}

/** A new question id that stays unique inside a lesson. */
export function newQuestionId(bookId: string, no: number, quiz: QuizItem[]): string {
  let n = quiz.length + 1
  while (quiz.some((q) => q.id === `${bookId}:${no}:admin-${n}`)) n++
  return `${bookId}:${no}:admin-${n}`
}

/** "3 minutes ago" in the interface language. */
export function useAgo() {
  const { lang } = useT()
  const rtf = new Intl.RelativeTimeFormat(lang === 'bn' ? 'bn-BD' : 'en', { numeric: 'auto' })
  return (iso: string, now: number) => {
    const s = (new Date(iso).getTime() - now) / 1000
    const abs = Math.abs(s)
    if (abs < 60) return rtf.format(Math.round(s), 'second')
    if (abs < 3600) return rtf.format(Math.round(s / 60), 'minute')
    if (abs < 86400) return rtf.format(Math.round(s / 3600), 'hour')
    return rtf.format(Math.round(s / 86400), 'day')
  }
}

export const pageFile = (pdfPage: number) => `p${String(pdfPage).padStart(3, '0')}.webp`
