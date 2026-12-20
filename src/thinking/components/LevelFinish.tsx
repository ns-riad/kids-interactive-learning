/** The card at the end of a level: stars pop in one by one, then next level, again, or back to the ladder. */
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronRight, Map as MapIcon, RotateCcw, Star } from 'lucide-react'
import { useT } from '../../i18n/useT'
import { RatingChip } from '../../components/rating/RatingChip'

export function StarRow({ stars, size = 22 }: { stars: number; size?: number }) {
  return (
    <span className="inline-flex">
      {[1, 2, 3].map((k) => (
        <Star key={k} size={size} className={k <= stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" />
      ))}
    </span>
  )
}

export function LevelFinish({
  stars,
  best,
  detail,
  hasNext,
  onNext,
  onAgain,
  onLadder,
}: {
  stars: number
  /** Best stars before this try. */
  best: number
  detail: string
  hasNext: boolean
  onNext: () => void
  onAgain: () => void
  onLadder: () => void
}) {
  const { L } = useT()
  const reduce = useReducedMotion()
  const title = stars === 3 ? L('অসাধারণ!', 'Brilliant!') : stars === 2 ? L('দারুণ হয়েছে!', 'Great job!') : stars === 1 ? L('পেরেছ!', 'You did it!') : L('আরেকবার চেষ্টা করো!', 'Try once more!')
  const btn = 'lift flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xl font-extrabold shadow'
  return (
    <motion.div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/40 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="dialog" aria-modal="true" aria-label={title}>
      <motion.div
        className="w-full max-w-sm rounded-[2rem] bg-white p-6 text-center shadow-2xl"
        initial={reduce ? false : { scale: 0.6, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 18 }}
      >
        <div className="flex justify-center gap-1">
          {[1, 2, 3].map((k) => (
            <motion.span
              key={k}
              initial={reduce ? false : { scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.25 + k * 0.25, type: 'spring', stiffness: 300, damping: 12 }}
              className={k === 2 ? '-mt-4' : ''}
            >
              <Star size={k === 2 ? 72 : 56} className={k <= stars ? 'text-sun drop-shadow' : 'text-ink/10'} fill="currentColor" />
            </motion.span>
          ))}
        </div>
        <h2 className="mt-2 text-3xl font-extrabold">{title}</h2>
        <div className="mt-2">
          <RatingChip compact />
        </div>
        <p className="mt-1 text-lg text-ink/70">{detail}</p>
        {stars > best && best > 0 && <p className="mt-1 font-bold text-leaf">{L('নতুন সেরা!', 'New best!')}</p>}
        <div className="mt-5 flex flex-col gap-2">
          {stars > 0 && hasNext && (
            <button className={`${btn} bg-tiger text-white`} onClick={onNext} autoFocus>
              {L('পরের ধাপ', 'Next level')} <ChevronRight />
            </button>
          )}
          <button className={`${btn} ${stars > 0 && hasNext ? 'bg-cream' : 'bg-tiger text-white'}`} onClick={onAgain} autoFocus={!(stars > 0 && hasNext)}>
            <RotateCcw size={20} /> {stars === 3 ? L('নতুন ধাঁধা', 'A new puzzle') : L('আবার চেষ্টা', 'Try again')}
          </button>
          <button className={`${btn} bg-cream`} onClick={onLadder}>
            <MapIcon size={20} /> {L('সিঁড়িতে ফিরি', 'Back to the ladder')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
