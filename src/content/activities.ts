/**
 * Every activity in the app. The home screen and module pages are built from this list,
 * so adding an activity = add a page component + one entry here (and a route in App.tsx).
 */
import type { AgeBand, Bi } from '../lib/types'

export type ModuleId = 'bangla' | 'english' | 'math' | 'rhymes'

export type Activity = {
  id: string
  module: ModuleId
  path: string
  icon: string
  title: Bi
  ages: AgeBand[]
}

export const modules: { id: ModuleId; icon: string; title: Bi; color: string }[] = [
  { id: 'bangla', icon: 'অ', title: { bn: 'বাংলা', en: 'Bangla' }, color: 'bg-tiger' },
  { id: 'english', icon: 'A', title: { bn: 'ইংরেজি', en: 'English' }, color: 'bg-sky' },
  { id: 'math', icon: '১২৩', title: { bn: 'গণিত', en: 'Math' }, color: 'bg-leaf' },
  { id: 'rhymes', icon: '🎵', title: { bn: 'ছড়া', en: 'Rhymes' }, color: 'bg-grape' },
]

export const activities: Activity[] = [
  // Bangla
  { id: 'bn-vowels', module: 'bangla', path: '/bangla/vowels', icon: 'অ', title: { bn: 'স্বরবর্ণ', en: 'Vowels' }, ages: ['1-3', '4-6'] },
  { id: 'bn-consonants', module: 'bangla', path: '/bangla/consonants', icon: 'ক', title: { bn: 'ব্যঞ্জনবর্ণ', en: 'Consonants' }, ages: ['1-3', '4-6'] },
  { id: 'bn-numbers', module: 'bangla', path: '/bangla/numbers', icon: '১', title: { bn: 'বাংলা সংখ্যা', en: 'Bangla numbers' }, ages: ['1-3', '4-6'] },
  { id: 'bn-trace', module: 'bangla', path: '/bangla/trace', icon: '✏️', title: { bn: 'বর্ণ লিখি', en: 'Trace letters' }, ages: ['4-6', '7-10'] },
  { id: 'bn-find', module: 'bangla', path: '/bangla/find', icon: '👂', title: { bn: 'শুনে খুঁজি', en: 'Hear & find' }, ages: ['4-6', '7-10'] },
  { id: 'bn-picture', module: 'bangla', path: '/bangla/picture', icon: '🖼️', title: { bn: 'ছবি দেখে বর্ণ', en: 'Picture → letter' }, ages: ['4-6', '7-10'] },
  // English
  { id: 'en-letters', module: 'english', path: '/english/letters', icon: 'A', title: { bn: 'A থেকে Z', en: 'A to Z' }, ages: ['1-3', '4-6'] },
  { id: 'en-trace', module: 'english', path: '/english/trace', icon: '✏️', title: { bn: 'ইংরেজি লিখি', en: 'Trace letters' }, ages: ['4-6', '7-10'] },
  { id: 'en-find', module: 'english', path: '/english/find', icon: '👂', title: { bn: 'শুনে খুঁজি', en: 'Hear & find' }, ages: ['4-6', '7-10'] },
  { id: 'en-picture', module: 'english', path: '/english/picture', icon: '🖼️', title: { bn: 'ছবি দেখে বর্ণ', en: 'Picture → letter' }, ages: ['4-6', '7-10'] },
  // Math
  { id: 'math-count', module: 'math', path: '/math/count', icon: '🍎', title: { bn: 'গুনে দেখি', en: 'Let’s count' }, ages: ['1-3', '4-6'] },
  { id: 'math-shapes', module: 'math', path: '/math/shapes', icon: '🔺', title: { bn: 'আকার চিনি', en: 'Shapes' }, ages: ['1-3', '4-6'] },
  { id: 'math-patterns', module: 'math', path: '/math/patterns', icon: '🧩', title: { bn: 'এরপর কী?', en: 'What comes next?' }, ages: ['4-6', '7-10'] },
  { id: 'math-add', module: 'math', path: '/math/add', icon: '➕', title: { bn: 'যোগ-বিয়োগ', en: 'Add & take away' }, ages: ['4-6', '7-10'] },
  { id: 'math-odd', module: 'math', path: '/math/odd', icon: '🔍', title: { bn: 'কোনটি আলাদা?', en: 'Odd one out' }, ages: ['4-6', '7-10'] },
  { id: 'math-puzzle', module: 'math', path: '/math/puzzle', icon: '🧠', title: { bn: 'মাথা খাটাই', en: 'Brain puzzles' }, ages: ['7-10'] },
  // Rhymes
  { id: 'rhymes', module: 'rhymes', path: '/rhymes', icon: '🎵', title: { bn: 'ছড়া ও কবিতা', en: 'Rhymes' }, ages: ['1-3', '4-6', '7-10'] },
]

export const ageBands: { id: AgeBand; label: Bi; icon: string }[] = [
  { id: '1-3', label: { bn: '১–৩ বছর', en: '1–3 years' }, icon: '🍼' },
  { id: '4-6', label: { bn: '৪–৬ বছর', en: '4–6 years' }, icon: '🎒' },
  { id: '7-10', label: { bn: '৭–১০ বছর', en: '7–10 years' }, icon: '🚀' },
]
