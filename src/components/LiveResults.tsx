/**
 * Live quiz games saved to a learner (the grown-up allowed it and the child chose it when joining): totals and one
 * row per game, newest first. Shown in the gradebook for parents and for teachers who follow the learner.
 */
import { BookCheck, ChevronDown, Medal, Minus, Radio, TrendingDown, TrendingUp, Trophy } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../i18n/useT'
import { liveAccuracy, liveSummary, liveTrend } from '../lib/liveGrades'
import type { LiveResult } from '../lib/progress/ProgressStore'
import { gradeFor } from '../lib/srs'
import { PercentLine } from '../play/components/charts'
import { BADGE_ART, badgeName } from '../play/components/rewardText'
import type { BadgeId } from '../play/engine/badges'
import { GradeBadge } from './GradeBadge'
import { MedalArt } from './MedalArt'

const SHOWN = 8

export function LiveResults({ live }: { live: LiveResult[] }) {
  const { L, N } = useT()
  const [all, setAll] = useState(false)
  const s = liveSummary(live)
  const rows = [...live].reverse()
  const shown = all ? rows : rows.slice(0, SHOWN)
  const trend = liveTrend(live)
  // Within one point a game either way counts as steady.
  const dir = trend.slope >= 1 ? 'up' : trend.slope <= -1 ? 'down' : 'flat'
  return (
    <section className="mt-6 overflow-hidden rounded-[2rem] bg-white shadow" data-live-results={s.games}>
      <div className="flex flex-wrap items-center gap-3 bg-berry px-4 py-3 text-white">
        <Radio className="shrink-0" />
        <h2 className="min-w-0 flex-1 text-2xl font-extrabold">{L('লাইভ কুইজ', 'Live quizzes')}</h2>
        <GradeBadge grade={s.grade} size={40} />
      </div>
      <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
        <Stat label={L('খেলা', 'Games')} value={N(s.games)} />
        <Stat label={L('ঠিক উত্তর', 'Right answers')} value={s.accuracy === null ? '–' : `${N(Math.round(s.accuracy * 100))}%`} />
        <Stat label={L('সেরা তিনে', 'Top three')} value={N(s.podiums)} />
        <Stat label={L('ব্যাজ', 'Badges')} value={N(s.badges)} />
      </div>
      {trend.points.length >= 3 && (
        <div className="border-t border-ink/5 px-4 py-3" data-live-trend={dir}>
          <p className="mb-1 flex items-center gap-2 font-bold">
            {dir === 'up' ? <TrendingUp size={20} className="text-leaf" /> : dir === 'down' ? <TrendingDown size={20} className="text-berry" /> : <Minus size={20} className="text-ink/50" />}
            {dir === 'up'
              ? L('ঠিক উত্তরের হার বাড়ছে', 'Right answers are rising')
              : dir === 'down'
                ? L('ঠিক উত্তরের হার কমছে', 'Right answers are falling')
                : L('ঠিক উত্তরের হার প্রায় একই', 'Right answers are steady')}
            <span className="text-sm font-normal text-ink/60">{L(`শেষ ${N(trend.points.length)}টি খেলা`, `last ${trend.points.length} games`)}</span>
          </p>
          <PercentLine points={trend.points} labels={trend.dates.map((t) => new Date(t).toLocaleDateString(L('bn-BD', 'en-GB'), { day: 'numeric', month: 'short' }))} height={180} num={N} />
        </div>
      )}
      <ul>
        {shown.map((g) => {
          const acc = liveAccuracy(g)
          return (
            <li key={g.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink/5 px-4 py-2" data-live-game>
              <span className="flex min-w-0 basis-full items-center gap-2 sm:basis-0 sm:flex-1">
                {g.mode === 'homework' ? <BookCheck size={18} className="shrink-0 text-sky" /> : <Radio size={18} className="shrink-0 text-berry" />}
                <b className="min-w-0 truncate">{g.title}</b>
              </span>
              <span className="text-sm text-ink/60">{new Date(g.at).toLocaleDateString(L('bn-BD', 'en-GB'))}</span>
              <span className="flex items-center gap-1" title={L('ঠিক উত্তর', 'Right answers')}>
                {acc === null ? '–' : L(`${N(g.marked)}টির ${N(g.right)}টি ঠিক`, `${g.right} of ${g.marked} right`)}
                {acc !== null && <GradeBadge grade={gradeFor(acc)} size={26} />}
              </span>
              {g.players > 1 && (
                <span className="flex items-center gap-1 text-ink/70">
                  <Trophy size={16} className="text-sun" />
                  {L(`${N(g.players)} জনের মধ্যে ${N(g.rank)}`, `${g.rank} of ${g.players}`)}
                </span>
              )}
              {g.badges.length > 0 && (
                <span className="flex gap-1" aria-label={g.badges.map((b) => badgeName(L, N, { id: b.id as BadgeId, n: b.n })).join(', ')}>
                  {g.badges.map((b) => (
                    <MedalArt key={b.id} tier={b.tier} emblem={BADGE_ART[b.id as BadgeId] ?? Medal} size={26} />
                  ))}
                </span>
              )}
            </li>
          )
        })}
      </ul>
      {rows.length > SHOWN && (
        <button onClick={() => setAll(!all)} className="lift m-3 flex items-center gap-2 rounded-full bg-cream px-4 py-1 font-bold">
          <ChevronDown size={18} className={all ? 'rotate-180' : ''} />
          {all ? L('কম দেখাও', 'Show fewer') : L(`সব ${N(rows.length)}টি দেখাও`, `Show all ${rows.length}`)}
        </button>
      )}
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-cream/60 py-2 text-center">
      <b className="text-2xl">{value}</b>
      <span className="text-sm text-ink/70">{label}</span>
    </div>
  )
}
