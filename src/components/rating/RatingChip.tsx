import { motion, useReducedMotion } from 'framer-motion'
import { Gauge, Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { useMemo, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { TIERS } from '../../content/achievements'
import { useT } from '../../i18n/useT'
import { now } from '../../lib/clock'
import { useProgress, useStore } from '../../lib/progress/ProgressContext'
import { leagueOf } from '../../lib/rating/engine.mjs'
import { entryFor, lastFinish, subscribeRating } from '../../lib/rating/live'
import { MedalArt } from '../MedalArt'

/** How long after the end of a quiz or level its chip still shows. */
const FRESH = 5 * 60_000

/**
 * The "+12" chip on the quiz and level result screens: how much this quiz or level moved the Khelaghor Learning
 * Rating, and a new league when one was reached. Reads the change worked out on the device (src/lib/rating/live.ts),
 * so it shows at once, even offline.
 */
export function RatingChip({ compact = false }: { compact?: boolean }) {
  const { L, N, pick } = useT()
  const store = useStore()
  const data = useProgress()
  const reduce = useReducedMotion()
  const f = useSyncExternalStore(subscribeRating, lastFinish, () => null)
  const fresh = !!f && f.kidId === data.activeId && now() - f.at < FRESH
  const rating = useMemo(() => (fresh && f ? (entryFor(store, f.kidId)?.rating ?? null) : null), [fresh, f, store, data]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!fresh || !f || rating == null) return null
  const delta = rating - f.before
  const up = leagueOf(rating) > leagueOf(f.before) ? leagueOf(rating) : null
  const Icon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus
  const tone = delta > 0 ? 'bg-leaf/15 text-emerald-800' : delta < 0 ? 'bg-berry/10 text-berry' : 'bg-ink/5 text-ink/70'
  const sign = delta > 0 ? '+' : delta < 0 ? '−' : ''
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.9, type: 'spring', stiffness: 260, damping: 18 }}
      className="flex flex-col items-center gap-2"
    >
      <Link
        to="/leaderboards"
        className={`lift inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-extrabold ${compact ? 'text-base' : 'text-lg'} ${tone}`}
        aria-label={L(`রেটিং ${N(rating)}, পরিবর্তন ${sign}${N(Math.abs(delta))}`, `Rating ${rating}, change ${sign}${Math.abs(delta)}`)}
      >
        <Gauge size={compact ? 18 : 20} className="text-grape" />
        <span>
          {L('রেটিং', 'Rating')} {N(rating)}
        </span>
        <span className="inline-flex items-center gap-0.5 tabular-nums">
          <Icon size={compact ? 16 : 18} />
          {delta === 0 ? L('একই', 'same') : `${sign}${N(Math.abs(delta))}`}
        </span>
      </Link>
      {up != null && (
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-base font-extrabold shadow" style={{ color: TIERS[up].color }}>
          <MedalArt tier={up} emblem={Gauge} size={28} />
          {L(`নতুন লিগ: ${pick(TIERS[up].name)}!`, `New league: ${pick(TIERS[up].name)}!`)}
        </span>
      )}
      {delta < 0 && !compact && <span className="text-sm text-ink/60">{L('আবার অনুশীলন করলেই আবার উঠবে।', 'A little more practice brings it back up.')}</span>}
    </motion.div>
  )
}
