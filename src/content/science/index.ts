import type { Experiment, ExperimentInfo } from './types'
import { bookById, lessonsOf } from '../curriculum'
import type { Lesson } from '../curriculum/types'

/**
 * The Science corner's catalogue: small enough to import anywhere (the corner list, the book lessons).
 * The experiments themselves load per class with `loadClass`. A test checks the two agree.
 */
// prettier-ignore
export const catalogue: ExperimentInfo[] = [
  { id: 'c3-sci-stem-water', classNo: 3, bookId: 'c3-science', page: 3, title: { bn: 'কাণ্ডের মাধ্যমে পানি পরিবহণ', en: 'Water moves up the stem' } },
  { id: 'c3-sci-shapes', classNo: 3, bookId: 'c3-science', page: 44, title: { bn: 'ইরেজার ও পানির আকৃতি পরীক্ষা', en: 'Shape of an eraser and of water' } },
  { id: 'c3-sci-magnet', classNo: 3, bookId: 'c3-science', page: 51, title: { bn: 'বিভিন্ন পদার্থের প্রতি চুম্বকের আচরণ', en: 'What does a magnet pull?' } },
  { id: 'c3-sci-syringe-air', classNo: 3, bookId: 'c3-science', page: 72, title: { bn: 'বলের প্রভাবে আয়তন পরিবর্তন', en: 'Squeeze the air in a syringe' } },
  { id: 'c3-sci-soil-water', classNo: 3, bookId: 'c3-science', page: 98, title: { bn: 'মাটির পানিধারণ ক্ষমতা', en: 'Which soil holds water?' } },
  { id: 'c3-sci-shadow', classNo: 3, bookId: 'c3-science', page: 116, title: { bn: 'ছায়া পর্যবেক্ষণ', en: 'Shadow of a stick through the day' } },
  { id: 'c3-sci-x-float', classNo: 3, bookId: 'c3-science', page: 44, extra: true, title: { bn: 'ভাসে না ডোবে? আগে অনুমান করি', en: 'Sink or float? Guess first' } },
  { id: 'c3-sci-x-dissolve', classNo: 3, bookId: 'c3-science', page: 44, extra: true, title: { bn: 'চিনি কোথায় গেল?', en: 'Where did the sugar go?' } },
  { id: 'c3-sci-x-shadow-puppets', classNo: 3, bookId: 'c3-science', page: 116, extra: true, title: { bn: 'হাতের ছায়ার খেলা', en: 'Shadow puppets' } },
  { id: 'c4-sci-germination', classNo: 4, bookId: 'c4-science', page: 1, title: { bn: 'বীজের অঙ্কুরোদ্গম পরীক্ষা', en: 'Seed germination test' } },
  { id: 'c4-sci-air-weight', classNo: 4, bookId: 'c4-science', page: 39, title: { bn: 'বাতাসের ওজন আছে', en: 'Air has weight' } },
  { id: 'c4-sci-rust', classNo: 4, bookId: 'c4-science', page: 47, title: { bn: 'মরিচা ধরার কারণ অনুসন্ধান', en: 'Why iron rusts' } },
  { id: 'c4-sci-moon-phases', classNo: 4, bookId: 'c4-science', page: 96, title: { bn: 'পূর্ণিমা ও অমাবস্যার মডেল', en: 'Full moon and new moon model' } },
  { id: 'c4-sci-cloud-bottle', classNo: 4, bookId: 'c4-science', page: 120, title: { bn: 'বোতলে মেঘ তৈরি', en: 'Cloud in a bottle' } },
  { id: 'c4-sci-condensation', classNo: 4, bookId: 'c4-science', page: 120, title: { bn: 'জলীয় বাষ্প থেকে পানি তৈরি', en: 'Water from water vapour' } },
  { id: 'c4-sci-x-egg', classNo: 4, bookId: 'c4-science', page: 39, extra: true, title: { bn: 'ভাসমান ডিম', en: 'The floating egg' } },
  { id: 'c4-sci-x-drying', classNo: 4, bookId: 'c4-science', page: 120, extra: true, title: { bn: 'কোন রুমাল আগে শুকায়?', en: 'Which cloth dries first?' } },
  { id: 'c4-sci-x-string-phone', classNo: 4, bookId: 'c4-science', page: 53, extra: true, title: { bn: 'সুতার টেলিফোন', en: 'String telephone' } },
  { id: 'c5-sci-magnet-separate', classNo: 5, bookId: 'c5-science', page: 44, title: { bn: 'মিশ্রণের উপাদান পৃথক করা', en: 'Separate sand and iron filings' } },
  { id: 'c5-sci-bulb', classNo: 5, bookId: 'c5-science', page: 51, title: { bn: 'শক্তির রূপান্তরের পরীক্ষা', en: 'Battery, wire and bulb' } },
  { id: 'c5-sci-conduction', classNo: 5, bookId: 'c5-science', page: 52, title: { bn: 'পরিবহণ পদ্ধতিতে তাপ সঞ্চালন', en: 'Heat travels along a spoon' } },
  { id: 'c5-sci-light-line', classNo: 5, bookId: 'c5-science', page: 56, title: { bn: 'আলো চলার পথ পর্যবেক্ষণ', en: 'Light travels in straight lines' } },
  { id: 'c5-sci-lever', classNo: 5, bookId: 'c5-science', page: 67, title: { bn: 'সরল যন্ত্র দিয়ে কাজ করি (লিভার)', en: 'A lever' } },
  { id: 'c5-sci-greenhouse', classNo: 5, bookId: 'c5-science', page: 109, title: { bn: 'পরীক্ষণে গ্রিনহাউস প্রভাব', en: 'Greenhouse in a glass' } },
  { id: 'c5-sci-x-conductors', classNo: 5, bookId: 'c5-science', page: 51, extra: true, title: { bn: 'কোন জিনিস বিদ্যুৎ চলতে দেয়?', en: 'Which things let electricity through?' } },
  { id: 'c5-sci-x-warm-sugar', classNo: 5, bookId: 'c5-science', page: 52, extra: true, title: { bn: 'ঠান্ডা আর গরম পানিতে চিনি', en: 'Sugar in warm and cold water' } },
  { id: 'c5-sci-x-erosion', classNo: 5, bookId: 'c5-science', page: 80, extra: true, title: { bn: 'মাটির ঢালে বৃষ্টি', en: 'Rain on a hill of soil' } },
]

export const SCIENCE_CLASSES = [3, 4, 5] as const
export type ScienceClass = (typeof SCIENCE_CLASSES)[number]

export const infoById = (id: string) => catalogue.find((e) => e.id === id)

/** The book lesson (chapter) an experiment comes from. */
export function lessonOf(e: Pick<ExperimentInfo, 'bookId' | 'page'>): Lesson | undefined {
  const book = bookById(e.bookId)
  return book ? lessonsOf(book).find((l) => l.pages.includes(e.page)) : undefined
}

/** Experiments from a book lesson, and the extra experiments that grow from it, for its "See it in the Science Lab" links. */
export const experimentsForLesson = (lesson: Lesson) => catalogue.filter((e) => e.bookId === lesson.book.id && lesson.pages.includes(e.page))

/** Loads one class's experiments (a separate download per class). */
export function loadClass(classNo: ScienceClass): Promise<Experiment[]> {
  const load = { 3: () => import('./c3'), 4: () => import('./c4'), 5: () => import('./c5') }[classNo]
  return load().then((m) => m.experiments)
}

/** Progress markers kept in KidProgress.completed (merged across devices); phase 5 adds the science progress record. */
export const doneKey = {
  predicted: (id: string) => `sci:${id}:predict`,
  watched: (id: string) => `sci:${id}:watch`,
  explained: (id: string) => `sci:${id}:explain`,
}
