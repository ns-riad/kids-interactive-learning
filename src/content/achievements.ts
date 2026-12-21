/**
 * Achievement medals, worked out from a child's progress (nothing extra is stored).
 * Each achievement has five goals: bronze, silver, gold, platinum and diamond.
 * "Class" achievements follow the books of the child's own class (or the Pre-School subjects).
 */
import { Brain, CalendarCheck, CircleHelp, Flame, FlaskConical, Gamepad2, Globe2, House, Microscope, MoonStar, Palette, SlidersHorizontal, Star, Target, Zap, type LucideIcon } from 'lucide-react'
import { modules } from './activities'
import { booksForClass, lessonsOf } from './curriculum'
import type { ClassNo } from './curriculum/types'
import { moduleProgress } from '../lib/preschool'
import { weeksReached } from '../lib/weeklyGoal'
import type { KidProgress } from '../lib/progress/ProgressStore'
import type { Bi } from '../lib/types'

export const TIERS: { name: Bi; color: string; ring: string }[] = [
  { name: { bn: 'ব্রোঞ্জ', en: 'Bronze' }, color: '#c27a3a', ring: '#f3d2b3' },
  { name: { bn: 'রুপা', en: 'Silver' }, color: '#8a99a8', ring: '#dde3ea' },
  { name: { bn: 'সোনা', en: 'Gold' }, color: '#e0a100', ring: '#ffe9a6' },
  { name: { bn: 'প্লাটিনাম', en: 'Platinum' }, color: '#1aa5a0', ring: '#bdeeea' },
  { name: { bn: 'হীরা', en: 'Diamond' }, color: '#7c5cf0', ring: '#ddd3ff' },
]

export type Achievement = {
  id: string
  group: 'class' | 'general'
  icon: LucideIcon | string
  title: Bi
  /** What is counted, e.g. "stars" or "% of lessons". */
  unit: Bi
  value: number
  /** One goal per tier, rising. */
  goals: number[]
  /** Goals are percentages (shown with %). */
  percent?: true
}

/** How many tiers are reached (0 = none yet, 5 = diamond). */
export const tierOf = (a: Achievement) => a.goals.filter((g) => a.value >= g).length

const DAY = 86_400_000
/** The longest run of days in a row with a finished quiz, or today's streak if longer. */
export function bestStreak(kid: KidProgress) {
  const days = [...new Set(kid.log.map((l) => Math.floor(l.at / DAY)))].sort((a, b) => a - b)
  let best = 0
  let run = 0
  days.forEach((d, i) => {
    run = i > 0 && d === days[i - 1] + 1 ? run + 1 : 1
    best = Math.max(best, run)
  })
  return Math.max(best, kid.streak.count)
}

export function achievements(kid: KidProgress, classNo: ClassNo, drawings: number): Achievement[] {
  const stars = Object.values(kid.stars).reduce((a, b) => a + b, 0)
  const rounds = Object.values(kid.play ?? {}).reduce((n, p) => n + p.rounds, 0)
  const perfect = kid.log.filter((l) => l.asked >= 5 && l.firstTry === l.asked).length
  const known = Object.values(kid.cards).filter((c) => c.box >= 3).length

  const general: Achievement[] = [
    { id: 'stars', group: 'general', icon: Star, title: { bn: 'তারা সংগ্রহ', en: 'Star collector' }, unit: { bn: 'তারা', en: 'stars' }, value: stars, goals: [25, 100, 300, 750, 1500] },
    {
      id: 'streak',
      group: 'general',
      icon: Flame,
      title: { bn: 'রোজ রোজ শিখি', en: 'Day after day' },
      unit: { bn: 'দিন পরপর', en: 'days in a row' },
      value: bestStreak(kid),
      goals: [2, 5, 10, 20, 40],
    },
    {
      id: 'quizzes',
      group: 'general',
      icon: CircleHelp,
      title: { bn: 'কুইজ অভিযাত্রী', en: 'Quiz explorer' },
      unit: { bn: 'কুইজ শেষ', en: 'quizzes finished' },
      value: kid.log.length,
      goals: [1, 10, 30, 75, 150],
    },
    {
      id: 'perfect',
      group: 'general',
      icon: Target,
      title: { bn: 'সব ঠিক!', en: 'All right!' },
      unit: { bn: 'কুইজে সব প্রথমবারেই ঠিক', en: 'quizzes all right first time' },
      value: perfect,
      goals: [1, 5, 15, 40, 100],
    },
    {
      id: 'weekly',
      group: 'general',
      icon: CalendarCheck,
      title: { bn: 'সাপ্তাহিক লক্ষ্য পূরণ', en: 'Weekly goals reached' },
      unit: { bn: 'সপ্তাহে লক্ষ্য পূরণ', en: 'weeks with the goal reached' },
      value: weeksReached(kid),
      goals: [1, 4, 10, 25, 52],
    },
    { id: 'xp', group: 'general', icon: Zap, title: { bn: 'পয়েন্টের পাহাড়', en: 'Point mountain' }, unit: { bn: 'পয়েন্ট', en: 'points' }, value: kid.xp, goals: [100, 500, 1500, 4000, 10000] },
    {
      id: 'memory',
      group: 'general',
      icon: Brain,
      title: { bn: 'মনে রাখার জাদু', en: 'Memory magic' },
      unit: { bn: 'প্রশ্ন ভালো করে শেখা', en: 'questions learned well' },
      value: known,
      goals: [10, 50, 150, 400, 800],
    },
    { id: 'games', group: 'general', icon: Gamepad2, title: { bn: 'খেলার সাথী', en: 'Game buddy' }, unit: { bn: 'খেলার রাউন্ড', en: 'game rounds' }, value: rounds, goals: [10, 50, 150, 400, 1000] },
    { id: 'art', group: 'general', icon: Palette, title: { bn: 'ছোট্ট শিল্পী', en: 'Little artist' }, unit: { bn: 'আঁকা ছবি', en: 'drawings' }, value: drawings, goals: [1, 5, 15, 30, 60] },
  ]

  const ofClass: Achievement[] =
    classNo === 0
      ? modules.map((m) => ({
          id: `pre-${m.id}`,
          group: 'class' as const,
          icon: m.icon as LucideIcon | string,
          title: m.title,
          unit: { bn: '% শেষ', en: '% done' },
          value: Math.round(moduleProgress(kid, m.id).share * 100),
          goals: [10, 25, 50, 75, 100],
          percent: true as const,
        }))
      : booksForClass(classNo).map((b) => {
          const ls = lessonsOf(b)
          const done = ls.filter((l) => kid.lessons[l.id]).length
          return {
            id: `book-${b.id}`,
            group: 'class' as const,
            icon: { bangla: 'অ', english: 'A', math: '১২৩', science: FlaskConical, bgs: Globe2, religion: MoonStar }[b.subject] ?? 'অ',
            title: b.title,
            unit: { bn: '% পাঠ শেষ', en: '% of lessons done' },
            value: ls.length ? Math.round((done / ls.length) * 100) : 0,
            goals: [10, 25, 50, 75, 100],
            percent: true as const,
          }
        })

  return [...ofClass, ...general, ...science(kid)]
}

/**
 * Science Lab medals (docs/plans/science-corner.md, section 8). Shown once the child has done anything in the lab,
 * so children who never open it are not shown empty medals.
 */
function science(kid: KidProgress): Achievement[] {
  const keys = Object.keys(kid.completed).filter((k) => k.startsWith('sci:'))
  if (!keys.length && !kid.science) return []
  const watched = keys.filter((k) => k.endsWith(':watch')).length
  const sims = keys.filter((k) => k.startsWith('sci:sim:')).length
  const home = Object.values(kid.science ?? {}).filter((r) => r.doneAt).length
  return [
    {
      id: 'scientist',
      group: 'general',
      icon: Microscope,
      title: { bn: 'খুদে বিজ্ঞানী', en: 'Young scientist' },
      unit: { bn: 'পরীক্ষা দেখা', en: 'experiments watched' },
      value: watched,
      goals: [1, 5, 15, 30, 50],
    },
    {
      id: 'fair-tester',
      group: 'general',
      icon: SlidersHorizontal,
      title: { bn: 'ন্যায্য পরীক্ষক', en: 'Fair tester' },
      unit: { bn: 'সিমুলেশন চ্যালেঞ্জ', en: 'simulator challenges' },
      value: sims,
      goals: [1, 3, 6, 10, 15],
    },
    {
      id: 'home-lab',
      group: 'general',
      icon: House,
      title: { bn: 'ঘরের ল্যাব', en: 'Home lab' },
      unit: { bn: 'বাড়িতে করা পরীক্ষা', en: 'experiments done at home' },
      value: home,
      goals: [1, 3, 8, 15, 25],
    },
  ]
}
