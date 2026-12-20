import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { TrendingUp, X } from 'lucide-react'
import { useEffect, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { useT } from '../../i18n/useT'
import { useProgress } from '../../lib/progress/ProgressContext'
import { dismissRankUp, lastRankUp, subscribeRating } from '../../lib/rating/live'

/**
 * Shown on any page when the learner moves up the live leaderboard (everyone, by rating), a few seconds after a
 * quiz or level: "You moved up to place 12!". Closes by itself after a few seconds.
 */
export function RankUpToast() {
  const { L, N } = useT()
  const reduce = useReducedMotion()
  const data = useProgress()
  const r = useSyncExternalStore(subscribeRating, lastRankUp, () => null)
  const show = !!r && r.kidId === data.activeId
  useEffect(() => {
    if (!show) return
    const t = window.setTimeout(dismissRankUp, 7000)
    return () => window.clearTimeout(t)
  }, [show, r])
  const passed = r ? r.from - r.to : 0
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-3" aria-live="polite">
      <AnimatePresence>
        {show && r && (
          <motion.div
            key={r.at}
            role="status"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            className="pointer-events-auto flex max-w-full items-center gap-3 rounded-3xl bg-white py-2.5 pr-2 pl-3 shadow-2xl ring-2 ring-sun"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sun text-ink">
              <TrendingUp size={24} />
            </span>
            <Link to="/leaderboards" onClick={dismissRankUp} className="min-w-0">
              <p className="text-lg leading-tight font-extrabold">{L(`তুমি ${N(r.to)} নম্বরে উঠে এসেছ!`, `You moved up to place ${r.to}!`)}</p>
              <p className="text-sm text-ink/65">{L(`লিডারবোর্ডে ${N(passed)} জনকে পেছনে ফেলেছ`, `You passed ${passed} ${passed === 1 ? 'learner' : 'learners'} on the leaderboard`)}</p>
            </Link>
            <button onClick={dismissRankUp} className="rounded-full p-1.5 text-ink/50 hover:bg-ink/5" aria-label={L('বন্ধ করো', 'Close')}>
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
