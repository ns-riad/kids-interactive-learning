/**
 * The ladder: levels laid out on a winding snake path, row by row, turning at the ends.
 * Each class band (5 rows of 4) starts under a banner and ends in a crowned champion level.
 * Done levels show their stars, the next level glows with the child's avatar, later ones are locked.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { Crown, Lock, Star, Trophy } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Avatar } from '../../components/Avatar'
import { useT } from '../../i18n/useT'
import type { Profile } from '../../lib/progress/ProgressStore'
import { ACTIVE_BANDS, BANDS, PER_BAND, place } from '../bands'
import { stageOf, type ThinkGame } from '../ladder'

const W = 400
const ROW = 120
const PAD_X = 52
const PAD_TOP = 120
/** Extra space between class bands, for the band banner. */
const GAP = 64
const PER_ROW = 4
const ROWS_PER_BAND = PER_BAND / PER_ROW

type Point = { x: number; y: number }

/** Node positions: 4 to a row, left to right then right to left. */
function layout(count: number, perRow: number): Point[] {
  const step = (W - 2 * PAD_X) / (perRow - 1)
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / perRow)
    const col = i % perRow
    const x = PAD_X + (row % 2 === 0 ? col : perRow - 1 - col) * step
    // A gentle wave inside each row makes the path feel like a snake, not a grid.
    const band = Math.min(Math.floor(row / ROWS_PER_BAND), BANDS.length - 1)
    const y = PAD_TOP + row * ROW + band * GAP + (col % 2 === 0 ? -10 : 10)
    return { x, y }
  })
}

/** Where the banner of a band sits: above its first row, in the gap. */
const bannerY = (band: number) => PAD_TOP + band * (ROWS_PER_BAND * ROW + GAP) - (band === 0 ? 74 : (ROW + GAP) / 2)

/** A smooth path through the points; at the end of a row it swings round the side. */
function pathThrough(pts: Point[], perRow: number) {
  if (!pts.length) return ''
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]
    const b = pts[i]
    if (i % perRow === 0) {
      // Turning: bulge outwards past the edge.
      const side = a.x > W / 2 ? 1 : -1
      const out = a.x + side * (b.y - a.y > ROW + 20 ? 56 : 46)
      d += ` C ${out} ${a.y}, ${out} ${b.y}, ${b.x} ${b.y}`
    } else {
      const mx = (a.x + b.x) / 2
      d += ` C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`
    }
  }
  return d
}

export function LadderMap({
  game,
  stars,
  next,
  open,
  home,
  profile,
  onOpen,
}: {
  game: ThinkGame
  /** Best stars per level. */
  stars: number[]
  /** The level to play next (stars.length when all are done). */
  next: number
  /** Which levels can be played. */
  open: boolean[]
  /** The child's own band (their class). */
  home: number
  profile?: Pick<Profile, 'avatar' | 'color'>
  onOpen: (level: number) => void
}) {
  const { L, N, pick } = useT()
  const reduce = useReducedMotion()
  const perRow = PER_ROW
  const count = game.levels
  const pts = layout(count + 1, perRow) // one extra point: the trophy at the end
  const H = pts[count].y + ROW
  const full = pathThrough(pts, perRow)
  const done = pathThrough(pts.slice(0, Math.min(next, count) + 1), perRow)
  const currentRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
  }, [reduce])

  const pct = (p: Point) => ({ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` })

  return (
    <div className="relative mx-auto w-full max-w-xl select-none" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={`trail-${game.id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={H}>
            {game.stages.map((s, b) => (
              <stop key={s.from} offset={Math.max(0, bannerY(b) / H)} stopColor={s.color} />
            ))}
          </linearGradient>
        </defs>
        {/* The road still ahead: wide, soft and dotted. */}
        <path d={full} fill="none" stroke="#ffffff" strokeWidth={26} strokeLinecap="round" opacity={0.9} />
        <path d={full} fill="none" stroke="#2b1a10" strokeOpacity={0.15} strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" />
        {/* The road travelled: coloured by stage, drawn in. */}
        {next > 0 && (
          <motion.path
            d={done}
            fill="none"
            stroke={`url(#trail-${game.id})`}
            strokeWidth={12}
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
          />
        )}
      </svg>

      {/* A banner for each class band, above its first row. */}
      {BANDS.slice(0, ACTIVE_BANDS).map((b, k) => {
        const from = k * PER_BAND
        if (from >= count) return null
        let got = 0
        for (let i = from; i < from + PER_BAND; i++) got += stars[i] ?? 0
        const mine = k === home
        return (
          <motion.div
            key={b.classNo}
            className="pointer-events-none absolute left-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-white shadow-md"
            style={{ top: `${(bannerY(k) / H) * 100}%`, background: b.color }}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="text-base font-extrabold leading-snug sm:text-lg">{pick(b.title)}</span>
            <span className="flex items-center gap-0.5 rounded-full bg-white/25 px-2 text-sm font-bold leading-snug">
              <Star size={13} fill="currentColor" /> {N(got)}/{N(PER_BAND * 3)}
            </span>
            {mine && <span className="rounded-full bg-white px-2 text-sm font-extrabold leading-snug" style={{ color: b.color }}>{L('তোমার শ্রেণি', 'Your class')}</span>}
          </motion.div>
        )
      })}

      {Array.from({ length: count }, (_, i) => {
        const p = pts[i]
        const st = stars[i] ?? 0
        const canPlay = open[i] ?? false
        const isNext = i === next
        const color = stageOf(game, i).color
        const champion = place(i).champion
        return (
          <motion.button
            key={i}
            ref={isNext ? currentRef : undefined}
            disabled={!canPlay}
            onClick={() => onOpen(i)}
            initial={reduce ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: reduce ? 0 : Math.min(i * 0.03, 0.8), type: 'spring', stiffness: 260, damping: 18 }}
            whileHover={canPlay ? { scale: 1.15, rotate: -4 } : undefined}
            whileTap={canPlay ? { scale: 0.9 } : undefined}
            className={`absolute flex aspect-square -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 text-xl font-extrabold shadow-[0_5px_0_rgba(0,0,0,0.15)] disabled:cursor-not-allowed sm:text-2xl ${champion ? 'w-[18%] border-sun' : 'w-[15%] border-white'}`}
            style={{ ...pct(p), background: canPlay ? color : '#e9e1d6', color: canPlay ? 'white' : '#2b1a1066' }}
            aria-label={
              (champion ? L('চ্যাম্পিয়ন ', 'Champion ') : '') +
              (canPlay ? L(`ধাপ ${N(i + 1)}, ${N(st)} তারা`, `level ${i + 1}, ${st} stars`) : L(`ধাপ ${N(i + 1)}, বন্ধ`, `level ${i + 1}, locked`))
            }
          >
            {isNext && !reduce && (
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{ boxShadow: `0 0 0 0 ${color}` }}
                animate={{ boxShadow: [`0 0 0 0 ${color}aa`, `0 0 0 14px ${color}00`] }}
                transition={{ duration: 1.4, repeat: Infinity }}
              />
            )}
            {champion && (
              <motion.span
                className="pointer-events-none absolute -top-[42%] text-sun drop-shadow"
                animate={reduce ? undefined : { y: [0, -4, 0], rotate: [0, -6, 6, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Crown size={30} fill="currentColor" stroke="#2b1a10" strokeWidth={1.4} />
              </motion.span>
            )}
            {canPlay ? N(i + 1) : <Lock size={20} />}
            {st > 0 && (
              <span className="absolute -bottom-3 flex">
                {[1, 2, 3].map((k) => (
                  <Star key={k} size={14} className={k <= st ? 'text-sun' : 'text-white/80'} fill="currentColor" stroke="#2b1a10" strokeWidth={1.2} />
                ))}
              </span>
            )}
            {isNext && profile && (
              <motion.span
                className="pointer-events-none absolute -left-[38%] -top-[38%] z-20"
                animate={reduce ? undefined : { y: [0, -8, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Avatar profile={profile} size={36} className="ring-4 ring-white" />
              </motion.span>
            )}
          </motion.button>
        )
      })}

      {/* The trophy at the top of the ladder. */}
      <motion.span
        className={`absolute flex aspect-square w-[17%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white shadow-lg ${next >= count ? 'bg-sun text-white' : 'bg-white text-ink/30'}`}
        style={pct(pts[count])}
        animate={next >= count && !reduce ? { rotate: [0, -8, 8, 0], scale: [1, 1.08, 1] } : undefined}
        transition={{ duration: 2, repeat: Infinity }}
        aria-label={L('শেষ ধাপ', 'The top')}
      >
        <Trophy size={32} />
      </motion.span>
    </div>
  )
}
