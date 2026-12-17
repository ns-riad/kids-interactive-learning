/** Readable names for the ids the statistics store (books, lessons, games, countries, districts, events). */
import { bookById, lessonById, quizItemById } from '../content/curriculum'
import type { Choice } from '../content/curriculum/types'
import { countries, districts } from '../content/site/places'
import { GAMES } from '../thinking/ladder'
import type { Bi } from '../lib/types'

/** A number in Bangla digits. */
export const toBn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])

type Pick = (b: Bi) => string
type LFn = (bn: string, en: string) => string

/** A book's title with its class (both classes have books of the same name). */
export const bookName = (id: string, pick: Pick, L: LFn) => {
  const b = bookById(id as never)
  return b ? `${pick(b.title)} (${L(`শ্রেণি ${toBn(b.classNo)}`, `Class ${b.classNo}`)})` : id
}

/** A short book name for chart axes: "Bangla 1". */
export const bookShort = (id: string, L: LFn) => {
  const b = bookById(id as never)
  if (!b) return id
  const s = { bangla: ['বাংলা', 'Bangla'], english: ['ইংরেজি', 'English'], math: ['গণিত', 'Math'] }[b.subject]
  return L(`${s[0]} ${toBn(b.classNo)}`, `${s[1]} ${b.classNo}`)
}

export function lessonName(id: string, pick: Pick, L: LFn) {
  const l = lessonById(id)
  if (!l) return id
  return `${bookShort(l.book.id, L)} · ${L(`পাঠ ${toBn(l.no)}`, `Lesson ${l.no}`)}: ${pick(l.title)}`
}

export const gameName = (id: string, pick: Pick) => {
  const g = GAMES.find((x) => x.id === id)
  return g ? pick(g.title) : id
}

export const countryName = (code: string, pick: Pick) => {
  const c = countries.find((x) => x.code === code)
  return c ? pick(c.name) : code
}

export const districtName = (en: string, pick: Pick) => {
  const d = districts.find((x) => x.en === en)
  return d ? pick(d) : en
}

export function classLabel(k: string | number | null | undefined, L: LFn) {
  if (k === 0 || k === '0') return L('প্রাক-প্রাথমিক', 'Pre-School')
  if (k === null || k === undefined || k === 'none' || k === 'unknown') return L('জানা নেই', 'Not known')
  return L(`শ্রেণি ${toBn(k)}`, `Class ${k}`)
}

export const notSet = (k: string, L: LFn) => (k === 'not set' || k === 'unknown' || k === 'none' ? L('দেওয়া হয়নি', 'Not given') : k)

const choiceText = (c: Choice | undefined, i: number, L: LFn) => (c?.text ? c.text : c?.pic && 'emoji' in c.pic ? c.pic.emoji : L(`ছবি ${toBn(i + 1)}`, `Picture ${i + 1}`))

/** A quiz item's prompt and choices, for the most-missed list. */
export function itemInfo(id: string, pick: Pick, L: LFn) {
  const q = quizItemById(id)
  if (!q) return { prompt: id, choice: (i: number) => L(`উত্তর ${toBn(i + 1)}`, `Choice ${i + 1}`), answer: '', where: id }
  const lessonId = id.split(':').slice(0, 2).join(':')
  const where = lessonById(lessonId) ? lessonName(lessonId, pick, L) : L('প্রাক-প্রাথমিক কুইজ', 'Pre-School quiz')
  const show = q.show ? choiceText(q.show, 0, L) : ''
  return {
    prompt: `${pick(q.prompt)}${show ? ` (${show})` : ''}`,
    choice: (i: number) => choiceText(q.choices[i], i, L),
    answer: choiceText(q.choices[q.answer], q.answer, L),
    where,
  }
}

export function eventLabel(type: string, L: LFn) {
  const m: Record<string, [string, string]> = {
    created: ['তৈরি হলো', 'Created'],
    registered: ['তালিকায় এল', 'Registered'],
    seenOnDevice: ['নতুন যন্ত্রে দেখা গেল', 'Seen on a new device'],
    progressReset: ['অগ্রগতি মুছে নতুন শুরু', 'Progress reset'],
    deleted: ['মুছে ফেলা হলো', 'Deleted'],
    renamed: ['নাম বদল', 'Renamed'],
    classChanged: ['শ্রেণি বদল', 'Class changed'],
    edited: ['তথ্য বদল', 'Details changed'],
    lessonDone: ['পাঠ শেষ', 'Lesson finished'],
    quizDone: ['কুইজ শেষ', 'Quiz finished'],
    levelCleared: ['সৃজনশীল লেভেল পার', 'Creative zone level cleared'],
    liveResult: ['লাইভ কুইজ বা হোমওয়ার্ক', 'Live quiz or homework'],
  }
  const t = m[type]
  return t ? L(t[0], t[1]) : type
}

export const WEEKDAYS: [string, string][] = [
  ['রবি', 'Sun'],
  ['সোম', 'Mon'],
  ['মঙ্গল', 'Tue'],
  ['বুধ', 'Wed'],
  ['বৃহঃ', 'Thu'],
  ['শুক্র', 'Fri'],
  ['শনি', 'Sat'],
]

/** "2026-12-16" as "16 Dec" (or with the year). */
export function dateLabel(date: string, lang: 'bn' | 'en', year = false) {
  const d = new Date(date + 'T00:00:00Z')
  return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: year ? 'numeric' : undefined, timeZone: 'UTC' })
}

export function timeLabel(ms: number, lang: 'bn' | 'en') {
  return new Date(ms).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Dhaka' })
}
