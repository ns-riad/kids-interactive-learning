import { Calculator, FlaskConical, Globe2, Languages, MoonStar, PenLine, type LucideIcon } from 'lucide-react'
import type { Bi } from '../../lib/types'
import { books } from './index'
import type { Book, ClassNo } from './types'

/**
 * The home shelf for every class: the subjects a class has, the book when its lessons are ready, and
 * otherwise a cover with a "coming soon" sign. Classes 1 and 2 have three subjects; Classes 3 to 5 have six.
 * A book appears as soon as it is listed in `books` with the same class and subject.
 */
export type ShelfSubject = 'bangla' | 'english' | 'math' | 'science' | 'bgs' | 'religion'

export const shelfSubjects: Record<ShelfSubject, { title: Bi; book: Bi; icon: LucideIcon; bg: string; text: string; from: string; to: string }> = {
  bangla: { title: { bn: 'বাংলা', en: 'Bangla' }, book: { bn: 'আমার বাংলা বই', en: 'My Bangla Book' }, icon: PenLine, bg: 'bg-tiger', text: 'text-tiger', from: '#ffb37a', to: '#ff8a3d' },
  english: { title: { bn: 'ইংরেজি', en: 'English' }, book: { bn: 'English for Today', en: 'English for Today' }, icon: Languages, bg: 'bg-sky', text: 'text-sky', from: '#8cc9ff', to: '#4aa8ff' },
  math: { title: { bn: 'গণিত', en: 'Math' }, book: { bn: 'প্রাথমিক গণিত', en: 'Primary Mathematics' }, icon: Calculator, bg: 'bg-leaf', text: 'text-leaf', from: '#7fd6a3', to: '#3bb273' },
  science: { title: { bn: 'বিজ্ঞান', en: 'Science' }, book: { bn: 'প্রাথমিক বিজ্ঞান', en: 'Primary Science' }, icon: FlaskConical, bg: 'bg-grape', text: 'text-grape', from: '#b9a3ff', to: '#8e6cf0' },
  bgs: {
    title: { bn: 'বিশ্বপরিচয়', en: 'Global Studies' },
    book: { bn: 'বাংলাদেশ ও বিশ্বপরিচয়', en: 'Bangladesh and Global Studies' },
    icon: Globe2,
    bg: 'bg-berry',
    text: 'text-berry',
    from: '#f590a2',
    to: '#e0526b',
  },
  religion: {
    title: { bn: 'ধর্ম', en: 'Religion' },
    book: { bn: 'ইসলাম ও নৈতিক শিক্ষা', en: 'Islam and Moral Education' },
    icon: MoonStar,
    bg: 'bg-sun',
    text: 'text-[#b07b00]',
    from: '#ffd970',
    to: '#e8a400',
  },
}

const three: ShelfSubject[] = ['bangla', 'english', 'math']
const six: ShelfSubject[] = ['bangla', 'english', 'math', 'science', 'bgs', 'religion']

/** Covers taken from the printed books, for subjects whose lessons are not ready yet. */
const covers: Partial<Record<`${ClassNo}-${ShelfSubject}`, string>> = {
  '3-bangla': 'covers/c3-bangla.webp',
  '3-english': 'covers/c3-english.webp',
  '3-math': 'covers/c3-math.webp',
  '3-science': 'covers/c3-science.webp',
  '3-bgs': 'covers/c3-bgs.webp',
  '3-religion': 'covers/c3-religion.webp',
  '4-bangla': 'covers/c4-bangla.webp',
  '4-english': 'covers/c4-english.webp',
  '4-math': 'covers/c4-math.webp',
  '4-science': 'covers/c4-science.webp',
  '4-bgs': 'covers/c4-bgs.webp',
  '4-religion': 'covers/c4-religion.webp',
}

export type ShelfItem = { classNo: ClassNo; subject: ShelfSubject; book?: Book; cover?: string }

/** The subjects shown on the shelf for a class (none for Pre-School, which has its own cards). */
export function shelfFor(classNo: ClassNo): ShelfItem[] {
  if (classNo === 0) return []
  return (classNo <= 2 ? three : six).map((subject) => {
    const book = books.find((b) => b.classNo === classNo && (b.subject as string) === subject)
    const cover = book?.cover ?? covers[`${classNo}-${subject}`]
    return { classNo, subject, book, cover: cover ? `${import.meta.env.BASE_URL}${cover}` : undefined }
  })
}
