import confetti from 'canvas-confetti'
import { motion, useReducedMotion } from 'framer-motion'
import { CalendarCheck, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useT } from '../i18n/useT'
import { now } from '../lib/clock'
import { weeklyGoal, weeksReached } from '../lib/weeklyGoal'
import { useKid, useProgress } from '../lib/progress/ProgressContext'
import { playCorrect } from '../lib/sfx'

/** For each child, the week whose reached goal was already celebrated (so it happens once). */
const SEEN_KEY = 'khelaghor.weeklyGoal.celebrated.v1'
function celebratedWeek(kidId: string): number | undefined {
  try {
    return (JSON.parse(localStorage.getItem(SEEN_KEY) ?? '{}') as Record<string, number>)[kidId]
  } catch {
    return undefined
  }
}
function markCelebrated(kidId: string, week: number) {
  try {
    const m = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '{}') as Record<string, number>
    m[kidId] = week
    localStorage.setItem(SEEN_KEY, JSON.stringify(m))
  } catch {
    /* storage blocked: the card still shows the goal as reached */
  }
}

/** "This week's goal": a ring that fills with each lesson, quiz or game, and a cheer when it is full. */
export function WeeklyGoal() {
  const { L, N } = useT()
  const kid = useKid()
  const { activeId } = useProgress()
  const reduce = useReducedMotion()
  const g = weeklyGoal(kid, now())
  const weeks = weeksReached(kid)
  // A gentle pulse when the goal was reached since the last visit (the cheer itself is below).
  const [cheer] = useState(() => g.reached && !!activeId && celebratedWeek(activeId) !== g.start)

  useEffect(() => {
    if (!g.reached || !activeId || celebratedWeek(activeId) === g.start) return
    markCelebrated(activeId, g.start)
    playCorrect()
    void confetti({ particleCount: 90, spread: 80, origin: { y: 0.35 }, colors: ['#ffcf4a', '#ff8a3d', '#3bb273', '#4aa8ff', '#e0526b', '#8e6cf0'], disableForReducedMotion: true })
  }, [g.reached, g.start, activeId])

  const share = Math.min(1, g.done / g.goal)
  const R = 26
  const C = 2 * Math.PI * R
  const left = g.goal - g.done

  return (
    <motion.section
      whileHover={{ y: -3 }}
      animate={cheer && !reduce ? { scale: [1, 1.03, 1] } : undefined}
      transition={{ duration: 0.6 }}
      className={`home-goal flex min-w-0 items-center gap-3 rounded-3xl px-3 py-2 shadow ${g.reached ? 'bg-leaf/15 ring-2 ring-leaf/40' : 'bg-white'}`}
      aria-label={L('এই সপ্তাহের লক্ষ্য', 'This week’s goal')}
    >
      <div className="relative size-12 shrink-0">
        <svg viewBox="0 0 64 64" className="size-12 -rotate-90" aria-hidden>
          <circle cx="32" cy="32" r={R} fill="none" stroke="currentColor" strokeWidth="8" className="text-ink/10" />
          <motion.circle
            cx="32"
            cy="32"
            r={R}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            className={g.reached ? 'text-leaf' : 'text-tiger'}
            strokeDasharray={C}
            initial={{ strokeDashoffset: C }}
            animate={{ strokeDashoffset: C * (1 - share) }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold">
          {g.reached ? (
            <motion.span animate={reduce ? undefined : { y: [0, -2, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}>
              <Trophy size={20} className="text-leaf" />
            </motion.span>
          ) : (
            `${N(g.done)}/${N(g.goal)}`
          )}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-lg leading-snug font-extrabold">{L('এই সপ্তাহের লক্ষ্য', 'This week’s goal')}</h2>
        <p className={`truncate text-sm leading-snug font-bold ${g.reached ? 'text-leaf' : 'text-ink/55'}`}>
          {g.reached
            ? L('লক্ষ্য পূরণ! শনিবার নতুন লক্ষ্য।', 'Goal reached! New goal on Saturday.')
            : L(`আর ${N(left)}টি বাকি · ${N(g.daysLeft)} দিন আছে`, `${left} more · ${g.daysLeft} day${g.daysLeft === 1 ? '' : 's'} left`)}
        </p>
      </div>
      {weeks > 0 && (
        <Link
          to="/achievements?tab=medals"
          className="lift flex shrink-0 items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-base font-extrabold"
          title={L(`${N(weeks)} সপ্তাহের লক্ষ্য পূরণ`, `Weekly goals reached: ${weeks}`)}
        >
          <CalendarCheck size={18} className="text-leaf" />
          {N(weeks)}
        </Link>
      )}
    </motion.section>
  )
}
