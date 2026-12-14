/**
 * Every activity in the app. The home screen and module pages are built from this list,
 * so adding an activity = add a page component + one entry here (and a route in App.tsx).
 */
import { Apple, Brain, Ear, Image, Music, PenLine, Plus, Puzzle, Search, Shapes, type LucideIcon } from 'lucide-react'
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
}

export const modules: { id: ModuleId; icon: BadgeIcon; title: Bi; color: string }[] = [
  { id: 'bangla', icon: 'অ', title: { bn: 'বাংলা', en: 'Bangla' }, color: 'bg-tiger' },
  { id: 'english', icon: 'A', title: { bn: 'ইংরেজি', en: 'English' }, color: 'bg-sky' },
  { id: 'math', icon: '১২৩', title: { bn: 'গণিত', en: 'Math' }, color: 'bg-leaf' },
  { id: 'rhymes', icon: Music, title: { bn: 'ছড়া', en: 'Rhymes' }, color: 'bg-grape' },
]

export const activities: Activity[] = [
  // Bangla
  { id: 'bn-vowels', module: 'bangla', path: '/bangla/vowels', icon: 'অ', title: { bn: 'স্বরবর্ণ', en: 'Vowels' }, ages: ['1-3', '4-6'] },
  { id: 'bn-consonants', module: 'bangla', path: '/bangla/consonants', icon: 'ক', title: { bn: 'ব্যঞ্জনবর্ণ', en: 'Consonants' }, ages: ['1-3', '4-6'] },
  { id: 'bn-numbers', module: 'bangla', path: '/bangla/numbers', icon: '১', title: { bn: 'বাংলা সংখ্যা', en: 'Bangla numbers' }, ages: ['1-3', '4-6'] },
  { id: 'bn-trace', module: 'bangla', path: '/bangla/trace', icon: PenLine, title: { bn: 'বর্ণ লিখি', en: 'Trace letters' }, ages: ['4-6', '7-10'] },
  { id: 'bn-find', module: 'bangla', path: '/bangla/find', icon: Ear, title: { bn: 'শুনে খুঁজি', en: 'Hear & find' }, ages: ['4-6', '7-10'] },
  { id: 'bn-picture', module: 'bangla', path: '/bangla/picture', icon: Image, title: { bn: 'ছবি দেখে বর্ণ', en: 'Picture → letter' }, ages: ['4-6', '7-10'] },
  // English
  { id: 'en-letters', module: 'english', path: '/english/letters', icon: 'A', title: { bn: 'A থেকে Z', en: 'A to Z' }, ages: ['1-3', '4-6'] },
  { id: 'en-trace', module: 'english', path: '/english/trace', icon: PenLine, title: { bn: 'ইংরেজি লিখি', en: 'Trace letters' }, ages: ['4-6', '7-10'] },
  { id: 'en-find', module: 'english', path: '/english/find', icon: Ear, title: { bn: 'শুনে খুঁজি', en: 'Hear & find' }, ages: ['4-6', '7-10'] },
  { id: 'en-picture', module: 'english', path: '/english/picture', icon: Image, title: { bn: 'ছবি দেখে বর্ণ', en: 'Picture → letter' }, ages: ['4-6', '7-10'] },
  // Math
  { id: 'math-count', module: 'math', path: '/math/count', icon: Apple, title: { bn: 'গুনে দেখি', en: 'Let’s count' }, ages: ['1-3', '4-6'] },
  { id: 'math-shapes', module: 'math', path: '/math/shapes', icon: Shapes, title: { bn: 'আকার চিনি', en: 'Shapes' }, ages: ['1-3', '4-6'] },
  { id: 'math-patterns', module: 'math', path: '/math/patterns', icon: Puzzle, title: { bn: 'এরপর কী?', en: 'What comes next?' }, ages: ['4-6', '7-10'] },
  { id: 'math-add', module: 'math', path: '/math/add', icon: Plus, title: { bn: 'যোগ-বিয়োগ', en: 'Add & take away' }, ages: ['4-6', '7-10'] },
  { id: 'math-odd', module: 'math', path: '/math/odd', icon: Search, title: { bn: 'কোনটি আলাদা?', en: 'Odd one out' }, ages: ['4-6', '7-10'] },
  { id: 'math-puzzle', module: 'math', path: '/math/puzzle', icon: Brain, title: { bn: 'মাথা খাটাই', en: 'Brain puzzles' }, ages: ['7-10'] },
  // Rhymes
  { id: 'rhymes', module: 'rhymes', path: '/rhymes', icon: Music, title: { bn: 'ছড়া ও কবিতা', en: 'Rhymes' }, ages: ['1-3', '4-6', '7-10'] },
]

export const ageBands: { id: AgeBand; label: Bi }[] = [
  { id: '1-3', label: { bn: '১ থেকে ৩ বছর', en: 'Ages 1 to 3' } },
  { id: '4-6', label: { bn: '৪ থেকে ৬ বছর', en: 'Ages 4 to 6' } },
  { id: '7-10', label: { bn: '৭ থেকে ১০ বছর', en: 'Ages 7 to 10' } },
]
