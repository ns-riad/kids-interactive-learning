/**
 * Every Pre-School activity (early games before Class 1). The Pre-School and module pages are built from this
 * list, so adding an activity = add a page component + one entry here (and a route in App.tsx).
 * `lessons` lists textbook lessons it helps with: they show it as "Practise more".
 * Quizzes (`quiz: true`) are graded like lesson quizzes; their questions are in content/preschool-quiz.ts.
 */
import { Apple, Baby, Brain, CircleHelp, Ear, Image, Music, PenLine, Plus, Puzzle, Search, Shapes, ShoppingBasket, type LucideIcon } from 'lucide-react'
import type { AgeBand, Bi } from '../lib/types'

/** An activity's badge: a short text (a letter or number) or a line icon. */
export type BadgeIcon = string | LucideIcon

export type ModuleId = 'bangla' | 'english' | 'math' | 'rhymes'

export type Activity = {
  id: string
  module: ModuleId
  path: string
  icon: BadgeIcon
  title: Bi
  ages: AgeBand[]
  /** Textbook lesson ids this activity practises, e.g. 'c1-bangla:19'. */
  lessons?: string[]
  /** A graded quiz (questions in content/preschool-quiz.ts under the same id). */
  quiz?: true
}

export const modules: { id: ModuleId; icon: BadgeIcon; title: Bi; color: string; cover: string }[] = [
  { id: 'bangla', icon: 'অ', title: { bn: 'বাংলা', en: 'Bangla' }, color: 'bg-tiger', cover: 'covers/pre-bangla.webp' },
  { id: 'english', icon: 'A', title: { bn: 'ইংরেজি', en: 'English' }, color: 'bg-sky', cover: 'covers/pre-english.webp' },
  { id: 'math', icon: '১২৩', title: { bn: 'গণিত', en: 'Math' }, color: 'bg-leaf', cover: 'covers/pre-math.webp' },
  { id: 'rhymes', icon: Music, title: { bn: 'ছড়া', en: 'Rhymes' }, color: 'bg-grape', cover: 'covers/pre-rhymes.webp' },
]

export const activities: Activity[] = [
  // Bangla
  { id: 'bn-vowels', module: 'bangla', path: '/preschool/bangla/vowels', icon: 'অ', title: { bn: 'স্বরবর্ণ', en: 'Vowels' }, ages: ['1-3', '4-6'], lessons: ['c1-bangla:10', 'c1-bangla:11', 'c1-bangla:12', 'c1-bangla:13', 'c1-bangla:14', 'c1-bangla:15', 'c1-bangla:16'] },
  { id: 'bn-consonants', module: 'bangla', path: '/preschool/bangla/consonants', icon: 'ক', title: { bn: 'ব্যঞ্জনবর্ণ', en: 'Consonants' }, ages: ['1-3', '4-6'], lessons: ['c1-bangla:19', 'c1-bangla:20', 'c1-bangla:23', 'c1-bangla:24', 'c1-bangla:26', 'c1-bangla:30', 'c1-bangla:32', 'c1-bangla:33', 'c1-bangla:39'] },
  { id: 'bn-words', module: 'bangla', path: '/preschool/bangla/words', icon: Baby, title: { bn: 'প্রথম শব্দ', en: 'First words' }, ages: ['1-3'] },
  { id: 'bn-trace', module: 'bangla', path: '/preschool/bangla/trace', icon: PenLine, title: { bn: 'বর্ণ লিখি', en: 'Trace letters' }, ages: ['4-6'], lessons: ['c1-bangla:10', 'c1-bangla:11', 'c1-bangla:12', 'c1-bangla:13', 'c1-bangla:14', 'c1-bangla:15', 'c1-bangla:16', 'c1-bangla:19', 'c1-bangla:20', 'c1-bangla:23', 'c1-bangla:24', 'c1-bangla:26', 'c1-bangla:30', 'c1-bangla:32', 'c1-bangla:33', 'c1-bangla:39'] },
  { id: 'bn-find', module: 'bangla', path: '/preschool/bangla/find', icon: Ear, title: { bn: 'শুনে খুঁজি', en: 'Hear & find' }, ages: ['4-6'], lessons: ['c1-bangla:16', 'c1-bangla:39'] },
  { id: 'bn-picture', module: 'bangla', path: '/preschool/bangla/picture', icon: Image, title: { bn: 'ছবি দেখে বর্ণ', en: 'Picture → letter' }, ages: ['4-6'], lessons: ['c1-bangla:35', 'c1-bangla:39'] },
  { id: 'q-bn-vowels', module: 'bangla', path: '/preschool/quiz/q-bn-vowels', icon: CircleHelp, title: { bn: 'স্বরবর্ণ কুইজ', en: 'Vowels quiz' }, ages: ['4-6'], quiz: true },
  { id: 'q-bn-consonants', module: 'bangla', path: '/preschool/quiz/q-bn-consonants', icon: CircleHelp, title: { bn: 'ব্যঞ্জনবর্ণ কুইজ', en: 'Consonants quiz' }, ages: ['4-6'], quiz: true },
  // English
  { id: 'en-letters', module: 'english', path: '/preschool/english/letters', icon: 'A', title: { bn: 'A থেকে Z', en: 'A to Z' }, ages: ['1-3', '4-6'], lessons: ['c1-english:7', 'c1-english:8', 'c1-english:9', 'c1-english:10', 'c1-english:11', 'c1-english:12', 'c1-english:13', 'c1-english:14', 'c1-english:15', 'c1-english:16', 'c1-english:17', 'c1-english:18', 'c1-english:19', 'c1-english:20', 'c1-english:21', 'c1-english:22', 'c1-english:23', 'c1-english:24', 'c1-english:25', 'c1-english:26', 'c1-english:27'] },
  { id: 'en-words', module: 'english', path: '/preschool/english/words', icon: Baby, title: { bn: 'প্রথম ইংরেজি শব্দ', en: 'First words' }, ages: ['1-3'] },
  { id: 'en-trace', module: 'english', path: '/preschool/english/trace', icon: PenLine, title: { bn: 'ইংরেজি লিখি', en: 'Trace letters' }, ages: ['4-6'], lessons: ['c1-english:7', 'c1-english:8', 'c1-english:9', 'c1-english:10', 'c1-english:11', 'c1-english:12', 'c1-english:13', 'c1-english:14', 'c1-english:15', 'c1-english:16', 'c1-english:17', 'c1-english:18', 'c1-english:19', 'c1-english:20', 'c1-english:21', 'c1-english:22', 'c1-english:23', 'c1-english:24', 'c1-english:25', 'c1-english:26', 'c1-english:27'] },
  { id: 'en-find', module: 'english', path: '/preschool/english/find', icon: Ear, title: { bn: 'শুনে খুঁজি', en: 'Hear & find' }, ages: ['4-6'], lessons: ['c1-english:27'] },
  { id: 'en-picture', module: 'english', path: '/preschool/english/picture', icon: Image, title: { bn: 'ছবি দেখে বর্ণ', en: 'Picture → letter' }, ages: ['4-6'], lessons: ['c1-english:27', 'c2-english:4', 'c2-english:6', 'c2-english:9', 'c2-english:11', 'c2-english:13'] },
  { id: 'q-en-letters', module: 'english', path: '/preschool/quiz/q-en-letters', icon: CircleHelp, title: { bn: 'A থেকে Z কুইজ', en: 'A to Z quiz' }, ages: ['4-6'], quiz: true },
  // Math
  { id: 'bn-numbers', module: 'math', path: '/preschool/math/numbers', icon: '১', title: { bn: 'বাংলা সংখ্যা', en: 'Bangla numbers' }, ages: ['1-3', '4-6'], lessons: ['c1-bangla:51', 'c1-math:3', 'c1-math:6'] },
  { id: 'math-trace', module: 'math', path: '/preschool/math/trace', icon: PenLine, title: { bn: 'সংখ্যা লিখি', en: 'Trace numbers' }, ages: ['4-6'], lessons: ['c1-math:3', 'c1-math:6'] },
  { id: 'math-count', module: 'math', path: '/preschool/math/count', icon: Apple, title: { bn: 'গুনে দেখি', en: 'Let’s count' }, ages: ['1-3', '4-6'], lessons: ['c1-math:2', 'c1-math:3', 'c1-math:6'] },
  { id: 'math-shapes', module: 'math', path: '/preschool/math/shapes', icon: Shapes, title: { bn: 'আকার চিনি', en: 'Shapes' }, ages: ['1-3', '4-6'], lessons: ['c1-math:12', 'c2-math:15'] },
  { id: 'math-sort', module: 'math', path: '/preschool/math/sort', icon: ShoppingBasket, title: { bn: 'ঝুড়িতে সাজাই', en: 'Sort into baskets' }, ages: ['1-3', '4-6'], lessons: ['c1-math:12'] },
  { id: 'math-patterns', module: 'math', path: '/preschool/math/patterns', icon: Puzzle, title: { bn: 'এরপর কী?', en: 'What comes next?' }, ages: ['4-6'], lessons: ['c1-math:13', 'c2-math:16'] },
  { id: 'math-add', module: 'math', path: '/preschool/math/add', icon: Plus, title: { bn: 'যোগ-বিয়োগ', en: 'Add & take away' }, ages: ['4-6'], lessons: ['c1-math:4', 'c1-math:5', 'c1-math:7', 'c1-math:8', 'c1-math:15', 'c1-math:16'] },
  { id: 'math-odd', module: 'math', path: '/preschool/math/odd', icon: Search, title: { bn: 'কোনটি আলাদা?', en: 'Odd one out' }, ages: ['4-6'], lessons: ['c1-math:1'] },
  { id: 'math-puzzle', module: 'math', path: '/preschool/math/puzzle', icon: Brain, title: { bn: 'মাথা খাটাই', en: 'Brain puzzles' }, ages: ['4-6'], lessons: ['c2-math:6'] },
  { id: 'q-bn-numbers', module: 'math', path: '/preschool/quiz/q-bn-numbers', icon: CircleHelp, title: { bn: 'সংখ্যার কুইজ', en: 'Numbers quiz' }, ages: ['4-6'], quiz: true },
  { id: 'q-math', module: 'math', path: '/preschool/quiz/q-math', icon: CircleHelp, title: { bn: 'গণিত কুইজ', en: 'Math quiz' }, ages: ['4-6'], quiz: true },
  // Rhymes
  { id: 'rhymes', module: 'rhymes', path: '/preschool/rhymes', icon: Music, title: { bn: 'ছড়া ও কবিতা', en: 'Rhymes' }, ages: ['1-3', '4-6'] },
  { id: 'q-rhymes', module: 'rhymes', path: '/preschool/quiz/q-rhymes', icon: CircleHelp, title: { bn: 'ছড়ার কুইজ', en: 'Rhymes quiz' }, ages: ['4-6'], quiz: true },
]

export const ageBands: { id: AgeBand; label: Bi }[] = [
  { id: '1-3', label: { bn: '১ থেকে ৩ বছর', en: 'Ages 1 to 3' } },
  { id: '4-6', label: { bn: '৪ থেকে ৬ বছর', en: 'Ages 4 to 6' } },
]
