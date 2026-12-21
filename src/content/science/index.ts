import type { Experiment, ExperimentInfo } from './types'
import { bookById, lessonsOf } from '../curriculum'
import type { Lesson } from '../curriculum/types'

/**
 * The Science corner's catalogue: small enough to import anywhere (the corner list, the book lessons).
 * The experiments themselves load per class with `loadClass`. A test checks the two agree.
 */
// prettier-ignore
export const catalogue: ExperimentInfo[] = [
  { id: 'c3-sci-plant-parts', classNo: 3, bookId: 'c3-science', page: 1, home: true, title: { bn: 'উদ্ভিদের অংশ পর্যবেক্ষণ', en: 'Observe the parts of a plant' } },
  { id: 'c3-sci-stem-water', classNo: 3, bookId: 'c3-science', page: 3, home: true, title: { bn: 'কাণ্ডের মাধ্যমে পানি পরিবহণ', en: 'Water moves up the stem' } },
  { id: 'c3-sci-animals', classNo: 3, bookId: 'c3-science', page: 11, home: true, title: { bn: 'আশপাশের প্রাণী পর্যবেক্ষণ', en: 'Observe animals around us' } },
  { id: 'c3-sci-insect', classNo: 3, bookId: 'c3-science', page: 19, home: true, title: { bn: 'কীটপতঙ্গের দেহের অংশ', en: 'Observe the parts of an insect' } },
  { id: 'c3-sci-ball-orange', classNo: 3, bookId: 'c3-science', page: 39, home: true, title: { bn: 'ফুটবল আর কমলার তুলনা', en: 'Compare a football and an orange' } },
  { id: 'c3-sci-stone-volume', classNo: 3, bookId: 'c3-science', page: 40, home: true, title: { bn: 'কোনটির আয়তন বেশি?', en: 'Find the bigger one' } },
  { id: 'c3-sci-shapes', classNo: 3, bookId: 'c3-science', page: 44, home: true, title: { bn: 'ইরেজার ও পানির আকৃতি পরীক্ষা', en: 'Shape of an eraser and of water' } },
  { id: 'c3-sci-water-states', classNo: 3, bookId: 'c3-science', page: 47, home: true, title: { bn: 'পানির অবস্থার পরিবর্তন', en: 'Water changes state' } },
  { id: 'c3-sci-solids', classNo: 3, bookId: 'c3-science', page: 50, home: true, title: { bn: 'বিভিন্ন কঠিন পদার্থ স্পর্শ করি', en: 'Feel different solids' } },
  { id: 'c3-sci-magnet', classNo: 3, bookId: 'c3-science', page: 51, home: true, title: { bn: 'বিভিন্ন পদার্থের প্রতি চুম্বকের আচরণ', en: 'What does a magnet pull?' } },
  { id: 'c3-sci-force-shape', classNo: 3, bookId: 'c3-science', page: 70, home: true, title: { bn: 'বল প্রয়োগে আকারের পরিবর্তন', en: 'A force changes shape' } },
  { id: 'c3-sci-syringe-air', classNo: 3, bookId: 'c3-science', page: 72, home: true, title: { bn: 'বলের প্রভাবে আয়তন পরিবর্তন', en: 'Squeeze the air in a syringe' } },
  { id: 'c3-sci-forces', classNo: 3, bookId: 'c3-science', page: 74, home: true, title: { bn: 'ছবিতে বলের নাম বলি', en: 'Name the force in each picture' } },
  { id: 'c3-sci-soil-layers', classNo: 3, bookId: 'c3-science', page: 95, home: true, title: { bn: 'মাটিতে কী কী আছে?', en: 'What is in soil?' } },
  { id: 'c3-sci-soil-kinds', classNo: 3, bookId: 'c3-science', page: 97, home: true, title: { bn: 'তিন ধরনের মাটি', en: 'Three kinds of soil' } },
  { id: 'c3-sci-soil-water', classNo: 3, bookId: 'c3-science', page: 98, home: true, title: { bn: 'মাটির পানিধারণ ক্ষমতা', en: 'Which soil holds water?' } },
  { id: 'c3-sci-shadow', classNo: 3, bookId: 'c3-science', page: 116, home: true, title: { bn: 'ছায়া পর্যবেক্ষণ', en: 'Shadow of a stick through the day' } },
  { id: 'c3-sci-x-float', classNo: 3, bookId: 'c3-science', page: 44, extra: true, home: true, title: { bn: 'ভাসে না ডোবে? আগে অনুমান করি', en: 'Sink or float? Guess first' } },
  { id: 'c3-sci-x-dissolve', classNo: 3, bookId: 'c3-science', page: 44, extra: true, home: true, title: { bn: 'চিনি কোথায় গেল?', en: 'Where did the sugar go?' } },
  { id: 'c3-sci-x-shadow-puppets', classNo: 3, bookId: 'c3-science', page: 116, extra: true, home: true, title: { bn: 'হাতের ছায়ার খেলা', en: 'Shadow puppets' } },
  { id: 'c4-sci-germination', classNo: 4, bookId: 'c4-science', page: 1, home: true, title: { bn: 'বীজের অঙ্কুরোদ্গম পরীক্ষা', en: 'Seed germination test' } },
  { id: 'c4-sci-plant-needs', classNo: 4, bookId: 'c4-science', page: 2, home: true, title: { bn: 'গাছের বৃদ্ধিতে কী লাগে?', en: 'What a plant needs to grow' } },
  { id: 'c4-sci-flower', classNo: 4, bookId: 'c4-science', page: 4, home: true, title: { bn: 'ফুলের বিভিন্ন অংশ', en: 'Parts of a flower' } },
  { id: 'c4-sci-fruit-seeds', classNo: 4, bookId: 'c4-science', page: 6, home: true, title: { bn: 'ফলের ভেতরে বীজ', en: 'Seeds inside fruits' } },
  { id: 'c4-sci-push-back', classNo: 4, bookId: 'c4-science', page: 39, home: true, title: { bn: 'পদার্থ বাধা দেয়', en: 'Matter pushes back' } },
  { id: 'c4-sci-air-weight', classNo: 4, bookId: 'c4-science', page: 39, home: true, title: { bn: 'বাতাসের ওজন আছে', en: 'Air has weight' } },
  { id: 'c4-sci-heat-ice', classNo: 4, bookId: 'c4-science', page: 41, title: { bn: 'বরফে তাপ দিই', en: 'Heat ice' } },
  { id: 'c4-sci-rust-hunt', classNo: 4, bookId: 'c4-science', page: 46, home: true, title: { bn: 'মরিচা খুঁজি', en: 'Look for rust' } },
  { id: 'c4-sci-rust', classNo: 4, bookId: 'c4-science', page: 47, home: true, title: { bn: 'মরিচা ধরার কারণ অনুসন্ধান', en: 'Why iron rusts' } },
  { id: 'c4-sci-motion', classNo: 4, bookId: 'c4-science', page: 68, home: true, title: { bn: 'বল প্রয়োগে গতির পরিবর্তন', en: 'Force changes motion' } },
  { id: 'c4-sci-moon-watch', classNo: 4, bookId: 'c4-science', page: 94, home: true, title: { bn: 'চাঁদ পর্যবেক্ষণ', en: 'Watch the Moon' } },
  { id: 'c4-sci-moon-phases', classNo: 4, bookId: 'c4-science', page: 96, home: true, title: { bn: 'পূর্ণিমা ও অমাবস্যার মডেল', en: 'Full moon and new moon model' } },
  { id: 'c4-sci-light-sources', classNo: 4, bookId: 'c4-science', page: 98, home: true, title: { bn: 'কোনগুলো আলো তৈরি করে?', en: 'Which things make light?' } },
  { id: 'c4-sci-temp-graph', classNo: 4, bookId: 'c4-science', page: 117, home: true, title: { bn: 'সময় ও তাপমাত্রার লেখচিত্র', en: 'Time and temperature graph' } },
  { id: 'c4-sci-cloud-bottle', classNo: 4, bookId: 'c4-science', page: 120, title: { bn: 'বোতলে মেঘ তৈরি', en: 'Cloud in a bottle' } },
  { id: 'c4-sci-condensation', classNo: 4, bookId: 'c4-science', page: 120, home: true, title: { bn: 'জলীয় বাষ্প থেকে পানি তৈরি', en: 'Water from water vapour' } },
  { id: 'c4-sci-x-egg', classNo: 4, bookId: 'c4-science', page: 39, extra: true, home: true, title: { bn: 'ভাসমান ডিম', en: 'The floating egg' } },
  { id: 'c4-sci-x-drying', classNo: 4, bookId: 'c4-science', page: 120, extra: true, home: true, title: { bn: 'কোন রুমাল আগে শুকায়?', en: 'Which cloth dries first?' } },
  { id: 'c4-sci-x-string-phone', classNo: 4, bookId: 'c4-science', page: 53, extra: true, home: true, title: { bn: 'সুতার টেলিফোন', en: 'String telephone' } },
  { id: 'c5-sci-chalk', classNo: 5, bookId: 'c5-science', page: 40, home: true, title: { bn: 'চক ভেঙে ছোটো করা', en: 'Breaking chalk smaller and smaller' } },
  { id: 'c5-sci-mixture', classNo: 5, bookId: 'c5-science', page: 43, home: true, title: { bn: 'মিশ্রণ ও তার উপাদান', en: 'A mixture and its parts' } },
  { id: 'c5-sci-magnet-separate', classNo: 5, bookId: 'c5-science', page: 44, home: true, title: { bn: 'মিশ্রণের উপাদান পৃথক করা', en: 'Separate sand and iron filings' } },
  { id: 'c5-sci-bulb', classNo: 5, bookId: 'c5-science', page: 51, home: true, title: { bn: 'শক্তির রূপান্তরের পরীক্ষা', en: 'Battery, wire and bulb' } },
  { id: 'c5-sci-conduction', classNo: 5, bookId: 'c5-science', page: 52, home: true, title: { bn: 'পরিবহণ পদ্ধতিতে তাপ সঞ্চালন', en: 'Heat travels along a spoon' } },
  { id: 'c5-sci-convection', classNo: 5, bookId: 'c5-science', page: 53, title: { bn: 'পরিচলন: গরম পানির স্রোত', en: 'Convection: currents in warm water' } },
  { id: 'c5-sci-radiation', classNo: 5, bookId: 'c5-science', page: 54, home: true, title: { bn: 'বিকিরণ: মাঝে কিছু ছাড়াই তাপ', en: 'Radiation: heat with nothing in between' } },
  { id: 'c5-sci-light-line', classNo: 5, bookId: 'c5-science', page: 56, home: true, title: { bn: 'আলো চলার পথ পর্যবেক্ষণ', en: 'Light travels in straight lines' } },
  { id: 'c5-sci-push-van', classNo: 5, bookId: 'c5-science', page: 61, home: true, title: { bn: 'বল প্রয়োগে চলা', en: 'A push that makes things move' } },
  { id: 'c5-sci-friction', classNo: 5, bookId: 'c5-science', page: 63, home: true, title: { bn: 'ঘর্ষণ: মসৃণ মেঝে আর ঘাস', en: 'Friction: a smooth floor and grass' } },
  { id: 'c5-sci-falling', classNo: 5, bookId: 'c5-science', page: 65, home: true, title: { bn: 'সব কিছু নিচে পড়ে কেন?', en: 'Why do things fall down?' } },
  { id: 'c5-sci-lever', classNo: 5, bookId: 'c5-science', page: 67, home: true, title: { bn: 'সরল যন্ত্র দিয়ে কাজ করি (লিভার)', en: 'A lever' } },
  { id: 'c5-sci-land-change', classNo: 5, bookId: 'c5-science', page: 80, home: true, title: { bn: 'পানি আর বাতাসে ভূমির পরিবর্তন', en: 'How water and wind change the land' } },
  { id: 'c5-sci-seasons', classNo: 5, bookId: 'c5-science', page: 94, home: true, title: { bn: 'ঋতু পরিবর্তন কেন হয়?', en: 'Why do the seasons change?' } },
  { id: 'c5-sci-greenhouse', classNo: 5, bookId: 'c5-science', page: 109, home: true, title: { bn: 'পরীক্ষণে গ্রিনহাউস প্রভাব', en: 'Greenhouse in a glass' } },
  { id: 'c5-sci-x-conductors', classNo: 5, bookId: 'c5-science', page: 51, extra: true, home: true, title: { bn: 'কোন জিনিস বিদ্যুৎ চলতে দেয়?', en: 'Which things let electricity through?' } },
  { id: 'c5-sci-x-warm-sugar', classNo: 5, bookId: 'c5-science', page: 52, extra: true, home: true, title: { bn: 'ঠান্ডা আর গরম পানিতে চিনি', en: 'Sugar in warm and cold water' } },
  { id: 'c5-sci-x-erosion', classNo: 5, bookId: 'c5-science', page: 80, extra: true, home: true, title: { bn: 'মাটির ঢালে বৃষ্টি', en: 'Rain on a hill of soil' } },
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

/** Progress markers kept in KidProgress.completed (merged across devices). Scores and home results are in KidProgress.science. */
export const doneKey = {
  predicted: (id: string) => `sci:${id}:predict`,
  watched: (id: string) => `sci:${id}:watch`,
  explained: (id: string) => `sci:${id}:explain`,
}

/** Try at home: whether a home experiment that was started can be recorded yet (after its waiting days). */
export const homeReady = (startedAt: number, days: number | undefined, now: number) => now - startedAt >= (days ?? 0) * 86_400_000 - 3_600_000
