/** Class journey (adventure mode): a winding map with a stop per question; the class earns stars together. */
import { motion, useReducedMotion } from 'framer-motion'
import { Star } from 'lucide-react'
import type { JourneyWorld } from '../engine/types'
import { WORLDS } from './worlds'
import { useT } from '../../i18n/useT'
import { journeySummary, REST, stopStars, windingRows } from '../engine/journey'

const STAR_BG = ['#c9a08a', 'var(--color-sun)', 'var(--color-sky)', 'var(--color-leaf)']

/**
 * @param path percent right per question so far (REST for a stop without marks)
 * @param total number of questions (stops on the map)
 * @param per stops per row
 */
export function JourneyMap({ path, total, per, big, ended, world = 'meadow' }: { path: number[]; total: number; per: number; big?: boolean; ended?: boolean; world?: JourneyWorld }) {
  const w = WORLDS[world] ?? WORLDS.meadow
  const { L, N } = useT()
  const reduce = useReducedMotion()
  const sum = journeySummary(path)
  const rows = windingRows(total, per)
  const here = path.length - 1
  const size = big ? 'size-14' : 'size-10'
  const icon = big ? 28 : 20
  // Rows of `per` cells; a cell is as wide as the map allows, and the lines run from centre to centre.
  return (
    <div
      className={`w-full rounded-3xl text-left shadow-sm ${big ? 'p-6' : 'p-4'}`}
      style={{ background: w.ground }}
      data-journey={sum.stars}
      data-journey-stops={path.length}
      data-journey-world={world}
    >
      <div className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1 ${big ? 'text-3xl' : 'text-xl'}`}>
        <span className="flex items-center gap-2 font-extrabold">
          <w.badge className="shrink-0 text-tiger-deep" size={big ? 36 : 24} />
          {L('ক্লাসের অভিযান', 'Class journey')}
        </span>
        <span className="flex items-center gap-1 font-extrabold" aria-label={L(`${N(sum.stars)}টি তারা, ${N(sum.maxStars)}টির মধ্যে`, `${sum.stars} of ${sum.maxStars} stars`)}>
          <Star className="text-sun" fill="currentColor" size={big ? 30 : 22} /> {N(sum.stars)} / {N(sum.maxStars)}
        </span>
      </div>
      <ol className="mt-4 flex flex-col" aria-label={L('অভিযানের পথ', 'Journey map')}>
        {rows.map((row, r) => (
          <li key={r} className="grid" style={{ gridTemplateColumns: `repeat(${per}, minmax(0, 1fr))` }}>
            {row.map((i) => {
              // windingRows already lists odd rows backwards; place each stop by its own number.
              const col = r % 2 ? per - (i % per) : (i % per) + 1
              const done = i <= here
              const pct = done ? path[i] : undefined
              const rest = pct === REST
              const stars = pct !== undefined && !rest ? stopStars(pct) : 0
              const last = i === total - 1
              const Icon = last ? w.goal : rest ? w.rest : w.marks[i % w.marks.length]
              const nextInRow = (i + 1) % per !== 0 && i + 1 < total
              const down = (i + 1) % per === 0 && i < total - 1
              const lineDone = i < here
              const line = lineDone ? 'border-ink/35 border-solid' : 'border-ink/15 border-dashed'
              return (
                <div key={i} className={`relative flex flex-col items-center ${big ? 'pb-6' : 'pb-4'}`} style={{ gridColumn: col, gridRow: 1 }}>
                  {nextInRow && (
                    <span aria-hidden className={`absolute border-t-4 ${line} ${big ? 'top-7' : 'top-5'}`} style={r % 2 ? { right: '50%', width: '100%' } : { left: '50%', width: '100%' }} />
                  )}
                  {down && <span aria-hidden className={`absolute left-1/2 h-full -translate-x-1/2 border-l-4 ${line} ${big ? 'top-7' : 'top-5'}`} />}
                  <motion.span
                    className={`relative z-[1] grid ${size} place-items-center rounded-full shadow-sm ${done ? 'text-white' : 'bg-cream text-ink/40'} ${i === here && !ended ? 'ring-4 ring-ink/70' : ''}`}
                    style={done ? { background: rest ? 'var(--color-grape)' : STAR_BG[stars] } : undefined}
                    initial={i === here && !reduce ? { scale: 0.4 } : false}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                    title={
                      done
                        ? rest
                          ? L(`প্রশ্ন ${N(i + 1)}: বিশ্রাম`, `Question ${i + 1}: rest stop`)
                          : L(`প্রশ্ন ${N(i + 1)}: ${N(pct!)}% ঠিক`, `Question ${i + 1}: ${pct}% right`)
                        : L(`প্রশ্ন ${N(i + 1)}`, `Question ${i + 1}`)
                    }
                    data-stop={i}
                    data-stars={done && !rest ? stars : undefined}
                  >
                    {done || last ? <Icon size={icon} aria-hidden /> : <span className={`font-extrabold ${big ? 'text-xl' : 'text-base'}`}>{N(i + 1)}</span>}
                  </motion.span>
                  {done && !rest && (
                    <span className="relative z-[1] mt-0.5 flex" aria-hidden>
                      {[0, 1, 2].map((s) => (
                        <Star key={s} size={big ? 16 : 11} className={s < stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" />
                      ))}
                    </span>
                  )}
                </div>
              )
            })}
          </li>
        ))}
      </ol>
      <p className={`text-ink/70 ${big ? 'text-xl' : 'text-base'}`}>
        {ended
          ? L(`অভিযান শেষ: ${N(sum.marked)}টি থামার ${N(sum.passed)}টিতে অন্তত একটি তারা`, `Journey complete: at least one star at ${sum.passed} of ${sum.marked} stops`)
          : L('যত বেশি জন ঠিক উত্তর দেবে, থামায় তত বেশি তারা।', 'The more of the class gets it right, the more stars at each stop.')}
      </p>
    </div>
  )
}
