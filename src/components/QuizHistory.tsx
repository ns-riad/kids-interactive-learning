import { History, TrendingDown, TrendingUp, Zap } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../i18n/useT'
import { attemptsFor } from '../lib/grades'
import type { KidProgress } from '../lib/progress/ProgressStore'
import { GradeBadge } from './GradeBadge'

/** Every earlier try of a quiz: when, score, grade and points, newest first. */
export function QuizHistory({ kid, lessonId, compact = false }: { kid: KidProgress; lessonId: string | null; compact?: boolean }) {
  const { L, N } = useT()
  const [all, setAll] = useState(false)
  const tries = attemptsFor(kid, lessonId)
  if (tries.length === 0) return compact ? null : <p className="text-lg text-ink/60">{L('এখনো কোনো চেষ্টা নেই।', 'No tries yet.')}</p>

  const best = tries.reduce((b, t) => (t.accuracy > b.accuracy ? t : b), tries[0])
  const shown = all ? tries : tries.slice(0, compact ? 3 : 6)
  const when = (t: number) =>
    new Date(t).toLocaleString(L('bn-BD', 'en-GB'), { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  const trend = tries.length > 1 ? tries[0].accuracy - tries[1].accuracy : 0

  return (
    <div className="w-full rounded-3xl bg-white p-4 text-left shadow">
      <div className="flex flex-wrap items-center gap-2">
        <History size={22} className="text-grape" />
        <h3 className="flex-1 text-xl font-extrabold">
          {L('আগের চেষ্টাগুলো', 'Past tries')} ({N(tries.length)})
        </h3>
        <span className="flex items-center gap-1 text-lg">
          {L('সেরা', 'Best')} <GradeBadge grade={best.grade} size={28} />
        </span>
        {trend > 0 && <TrendingUp className="text-leaf" aria-label={L('আগের চেয়ে ভালো', 'Better than before')} />}
        {trend < 0 && <TrendingDown className="text-berry" aria-label={L('আগের চেয়ে কম', 'Lower than before')} />}
      </div>
      <ul className="mt-2">
        {shown.map((t, i) => (
          <li key={`${t.at}-${i}`} className={`flex items-center gap-2 border-b border-ink/5 py-2 text-base sm:gap-3 sm:text-lg ${t === best ? 'font-bold' : ''}`}>
            <span className="w-24 shrink-0 text-sm text-ink/70 sm:w-40 sm:text-base">{when(t.at)}</span>
            <span className="w-10 shrink-0 sm:w-14">
              {N(t.firstTry)}/{N(t.asked)}
            </span>
            <span className="hidden h-2 flex-1 overflow-hidden rounded-full bg-cream sm:block">
              <span className="block h-full rounded-full bg-grape" style={{ width: `${t.accuracy * 100}%` }} />
            </span>
            <span className="ml-auto w-11 shrink-0 text-right sm:ml-0 sm:w-12">{N(Math.round(t.accuracy * 100))}%</span>
            <GradeBadge grade={t.grade} size={28} />
            <span className="flex w-12 shrink-0 items-center justify-end gap-0.5 text-sm sm:w-16 sm:gap-1 sm:text-base">
              <Zap size={14} className="text-tiger" />+{N(t.xp)}
            </span>
          </li>
        ))}
      </ul>
      {tries.length > shown.length && (
        <button onClick={() => setAll(true)} className="mt-2 underline">
          {L(`সব দেখাও (${N(tries.length)})`, `Show all (${tries.length})`)}
        </button>
      )}
    </div>
  )
}
