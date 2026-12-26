import { motion, useReducedMotion, type PanInfo } from 'framer-motion'
import { Apple, ArrowRight, Car, LogOut, PawPrint, RotateCcw, ShoppingBasket, SkipForward, Star, Volume2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useCelebrate } from '../../components/Celebrate'
import { Mascot } from '../../components/Mascot'
import { countsToday } from '../../components/Quiz'
import { useT } from '../../i18n/useT'
import { useKid, useProgress, useStore } from '../../lib/progress/ProgressContext'
import { playTryAgain } from '../../lib/sfx'
import { gradeFor, starsFor } from '../../lib/srs'
import { speak } from '../../lib/speech'
import { fits, levelAfter, makeSortRound, sortColours, sortLevels, sortPrompts, startLevel, type KindId, type SortBasket, type SortItem, type SortShapeId } from './sorting'

const ACTIVITY = 'math-sort'
/** Rounds in one set; then the result, like the other Pre-School games. */
const SORT_SET = 5

const shapePath: Record<SortShapeId, (fill: string) => ReactNode> = {
  circle: (f) => <circle cx="50" cy="50" r="42" fill={f} />,
  square: (f) => <rect x="12" y="12" width="76" height="76" rx="6" fill={f} />,
  triangle: (f) => <polygon points="50,8 94,90 6,90" fill={f} />,
  star: (f) => <polygon points="50,4 62,38 98,38 69,60 80,95 50,74 20,95 31,60 2,38 38,38" fill={f} />,
  heart: (f) => <path d="M50 90 C10 62 4 36 19 20 C33 7 47 14 50 28 C53 14 67 7 81 20 C96 36 90 62 50 90 Z" fill={f} />,
}

function Shape({ shape, fill, className = 'h-14 w-14', outline }: { shape: SortShapeId; fill: string; className?: string; outline?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <g stroke={outline ? '#2b1a10' : 'none'} strokeWidth={outline ? 7 : 0} strokeDasharray={outline ? '10 8' : undefined} strokeLinejoin="round">
        {shapePath[shape](fill)}
      </g>
    </svg>
  )
}

const kindIcon: Record<KindId, typeof Apple> = { fruit: Apple, animal: PawPrint, vehicle: Car }

/** The picture of an item: a coloured shape or an emoji. */
function ItemPicture({ item, small }: { item: SortItem; small?: boolean }) {
  if (item.emoji) return <span className={`emoji ${small ? 'text-3xl' : 'text-5xl sm:text-6xl'}`}>{item.emoji}</span>
  return <Shape shape={item.shape!} fill={sortColours[item.colour!].hex} className={small ? 'h-8 w-8' : 'h-14 w-14 sm:h-16 sm:w-16'} />
}

/** The label picture of a basket: its colour, its shape outline or its group icon. */
function BasketSign({ basket }: { basket: SortBasket }) {
  if (basket.colour) return <span className="h-10 w-10 rounded-full border-4 border-white shadow" style={{ background: sortColours[basket.colour].hex }} />
  if (basket.shape) return <Shape shape={basket.shape} fill="#fff8ec" outline className="h-11 w-11" />
  const Icon = kindIcon[basket.kind!]
  return <Icon size={36} strokeWidth={2.4} className="text-tiger" />
}

/**
 * Sorting game: drag each item (or tap it, then tap a basket) into the right basket, by colour,
 * then by shape, then by kind. A finished round counts as one game round (right first time when
 * no item went to a wrong basket) and gives a star. Two clean rounds in a row move up a level. A set has
 * SORT_SET rounds, then a result; the first set of the day counts, later ones are practice.
 */
export function SortGame() {
  const kid = useKid()
  const [run, setRun] = useState(0)
  const [counts, setCounts] = useState(() => countsToday(kid.play?.[ACTIVITY]?.lastAt))
  return (
    <SortSet
      key={run}
      counts={counts}
      onRestart={(lastAt) => {
        setCounts(countsToday(lastAt))
        setRun((r) => r + 1)
      }}
    />
  )
}

function SortSet({ counts, onRestart }: { counts: boolean; onRestart: (lastAt: number | undefined) => void }) {
  const navigate = useNavigate()
  const kid = useKid()
  const { L, N, pick, lang } = useT()
  const { settings } = useProgress()
  const store = useStore()
  const celebrate = useCelebrate()
  const reduce = useReducedMotion()

  const [level, setLevel] = useState(() => startLevel(settings.ageBand))
  const [round, setRound] = useState(() => makeSortRound(startLevel(settings.ageBand)))
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [mistakes, setMistakes] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [shake, setShake] = useState<{ id: string; n: number } | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [wrongLast, setWrongLast] = useState(false)
  const clean = useRef(0)
  /** The level the next round is played at (set when a round is finished). */
  const upcoming = useRef(level)
  const advance = useRef<number | undefined>(undefined)
  /** Each round of the set: right first time, after a retry, or skipped (null). */
  const [results, setResults] = useState<(boolean | null)[]>([])
  const [finished, setFinished] = useState(false)

  const solved = round.items.every((it) => placed[it.id])

  // Spoken when a round starts and again when the language is switched.
  const sayPrompt = useCallback(() => void speak(sortPrompts[round.mode][lang], lang), [round.mode, lang])

  const start = useCallback((lv: number) => {
    window.clearTimeout(advance.current)
    upcoming.current = lv
    setLevel(lv)
    setRound(makeSortRound(lv))
    setPlaced({})
    setMistakes(0)
    setSelected(null)
    setShake(null)
    setWrongLast(false)
  }, [])

  useEffect(() => {
    sayPrompt()
  }, [round, sayPrompt])
  useEffect(() => () => window.clearTimeout(advance.current), [])

  const next = () => {
    if (results.length < SORT_SET) start(upcoming.current)
  }
  const leave = () => {
    window.clearTimeout(advance.current)
    navigate('/preschool/math')
  }
  const skipRound = () => {
    const done = [...results, null]
    setResults(done)
    if (done.length < SORT_SET) start(upcoming.current)
    else setFinished(true)
  }

  const drop = (item: SortItem, basketId: string) => {
    if (solved || placed[item.id]) return
    setSelected(null)
    if (!fits(item, basketId)) {
      playTryAgain()
      setMistakes((m) => m + 1)
      setWrongLast(true)
      setShake((s) => ({ id: item.id, n: (s?.n ?? 0) + 1 }))
      return
    }
    setWrongLast(false)
    const now = { ...placed, [item.id]: basketId }
    setPlaced(now)
    const basket = round.baskets.find((b) => b.id === basketId)!
    void speak(pick(round.mode === 'kind' ? item.name : basket.name), lang)
    if (round.items.every((it) => now[it.id])) {
      const firstTry = mistakes === 0
      clean.current = firstTry ? clean.current + 1 : 0
      if (counts) store.playRound(ACTIVITY, firstTry)
      celebrate(ACTIVITY, { star: counts })
      const up = levelAfter(level, clean.current)
      if (up !== level) clean.current = 0
      upcoming.current = up
      const done = [...results, firstTry]
      setResults(done)
      advance.current = window.setTimeout(() => (done.length < SORT_SET ? start(up) : setFinished(true)), 2600)
    }
  }

  /** The basket under a screen point (the dragged item itself is skipped). */
  const basketAt = (x: number, y: number) => {
    for (const el of document.elementsFromPoint(x, y)) {
      const id = (el as HTMLElement).dataset?.basket
      if (id) return id
    }
    return null
  }
  const pointOf = (e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if ('clientX' in e) return { x: e.clientX, y: e.clientY }
    const t = e.changedTouches?.[0]
    return t ? { x: t.clientX, y: t.clientY } : { x: info.point.x - window.scrollX, y: info.point.y - window.scrollY }
  }

  const left = round.items.filter((it) => !placed[it.id])
  const lv = sortLevels[level]
  const hint = solved ? L('দারুণ! সব ঠিক ঝুড়িতে!', 'Well done! All sorted!') : wrongLast ? L('অন্য ঝুড়িতে দেখো', 'Try another basket') : pick(sortPrompts[round.mode])

  if (finished) {
    const played = results.filter((r) => r !== null)
    const right = played.filter(Boolean).length
    const accuracy = played.length ? right / played.length : 0
    const stars = played.length ? starsFor(accuracy) : 0
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <Mascot size={110} say={accuracy >= 0.6 ? L('দারুণ সাজিয়েছো!', 'Great sorting!') : L('ভালো চেষ্টা! আবার খেলি?', 'Good try! Shall we play again?')} mood="wow" />
        <div className="flex gap-2" aria-label={L(`${N(stars)}টি তারা`, `${stars} stars`)}>
          {[1, 2, 3].map((n) => (
            <motion.span key={n} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: n * 0.2 }}>
              <Star size={64} className={n <= stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" strokeWidth={1.2} />
            </motion.span>
          ))}
        </div>
        <div className="grid w-full max-w-md grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white p-3 shadow">
            <div className="text-3xl font-extrabold">
              {N(right)}/{N(SORT_SET)}
            </div>
            <div className="text-sm text-ink/60">{L('প্রথমবারেই ঠিক', 'Right first time')}</div>
          </div>
          <div className="rounded-2xl bg-white p-3 shadow">
            <div className="text-3xl font-extrabold">{played.length ? gradeFor(accuracy) : '-'}</div>
            <div className="text-sm text-ink/60">{L('গ্রেড', 'Grade')}</div>
          </div>
        </div>
        {!counts && (
          <p className="max-w-md text-lg text-ink/70">
            {L(
              'আজ এই খেলাটি একবার গোনা হয়েছে, তাই এটি ছিল অনুশীলন। কাল আবার তারা আর পয়েন্ট পাবে।',
              'This game already counted once today, so this set was practice. Play tomorrow for new stars and points.',
            )}
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={() => onRestart(kid.play?.[ACTIVITY]?.lastAt)} className="lift flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xl font-bold shadow">
            <RotateCcw size={22} /> {L('আবার খেলি', 'Play again')}
          </button>
          <button onClick={leave} className="lift flex items-center gap-2 rounded-full bg-tiger px-8 py-3 text-xl font-bold text-white shadow">
            {L('এগিয়ে যাই', 'Continue')} <ArrowRight size={22} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      {!counts && (
        <p className="rounded-full bg-white/70 px-4 py-1 text-center text-base text-ink/70 shadow-sm">
          {L('অনুশীলন: আজ এই খেলার তারা আর পয়েন্ট একবার পাওয়া হয়ে গেছে', 'Practice: today’s stars and points for this game are already won')}
        </p>
      )}
      {/* The rounds of this set */}
      <div
        className="flex items-center justify-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-base font-bold text-ink/70 shadow-sm"
        role="status"
        aria-label={L(`খেলা ${N(Math.min(results.length + 1, SORT_SET))}/${N(SORT_SET)}`, `Round ${Math.min(results.length + 1, SORT_SET)} of ${SORT_SET}`)}
      >
        <span aria-hidden>
          {L('খেলা', 'Round')} {N(Math.min(results.length + 1, SORT_SET))}/{N(SORT_SET)}
        </span>
        {Array.from({ length: SORT_SET }, (_, i) => {
          const r = results[i]
          const current = i === results.length || (solved && i === results.length - 1)
          return (
            <span
              key={i}
              aria-hidden
              className={`size-3.5 rounded-full ${
                r === true ? 'bg-leaf' : r === false ? 'bg-sun' : r === null ? 'border-2 border-amber-400 bg-amber-50' : current ? 'bg-tiger ring-2 ring-tiger/30' : 'border border-ink/20 bg-white'
              }`}
            />
          )
        })}
      </div>
      {/* Levels: tap to choose; two clean rounds move up by themselves. */}
      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label={L('ধাপ', 'Level')}>
        {sortLevels.map((l, i) => (
          <button
            key={i}
            onClick={() => start(i)}
            aria-pressed={i === level}
            className={`lift flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-lg font-extrabold shadow ${i === level ? 'bg-grape text-white' : 'bg-white text-ink/70'}`}
            title={pick({ colour: { bn: 'রং', en: 'Colours' }, shape: { bn: 'আকার', en: 'Shapes' }, kind: { bn: 'দল', en: 'Groups' } }[l.mode])}
          >
            {N(i + 1)}
          </button>
        ))}
      </div>

      <Mascot size={80} say={hint} mood={solved ? 'wow' : 'happy'} />

      <div className="flex items-center gap-3">
        <span className="rounded-full bg-white px-4 py-1 text-lg font-bold text-ink/70 shadow-sm">
          {L(`ধাপ ${N(level + 1)}`, `Level ${level + 1}`)} · {N(round.items.length - left.length)}/{N(round.items.length)}
        </span>
        <button onClick={sayPrompt} className="lift flex items-center gap-2 rounded-full bg-sun px-4 py-1.5 text-lg font-bold shadow" aria-label={L('শোনো', 'Listen')}>
          <Volume2 size={20} /> {L('শোনো', 'Listen')}
        </button>
      </div>

      {/* Baskets */}
      <div className={`grid w-full gap-3 sm:gap-5 ${lv.baskets === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {round.baskets.map((b) => {
          const inside = round.items.filter((it) => placed[it.id] === b.id)
          const active = hover === b.id || (selected !== null && !solved)
          return (
            <motion.button
              key={b.id}
              data-basket={b.id}
              onClick={() => {
                const it = round.items.find((x) => x.id === selected)
                if (it) drop(it, b.id)
              }}
              aria-label={L(`${pick(b.name)} ঝুড়ি`, `${pick(b.name)} basket`)}
              animate={hover === b.id ? { scale: 1.06 } : { scale: 1 }}
              className={`relative flex min-h-44 flex-col items-center justify-start gap-2 rounded-[2rem] border-4 p-3 pt-4 shadow-[0_6px_0_rgba(0,0,0,0.1)] transition-colors ${
                hover === b.id ? 'border-tiger bg-sun/40' : active ? 'border-dashed border-tiger/70 bg-white' : 'border-transparent bg-white'
              }`}
              style={b.colour ? { borderColor: hover === b.id ? undefined : sortColours[b.colour].hex } : undefined}
            >
              <span data-basket={b.id} className="flex items-center gap-2">
                <BasketSign basket={b} />
              </span>
              <span data-basket={b.id} className="text-xl leading-snug font-extrabold sm:text-2xl">
                {pick(b.name)}
              </span>
              <span data-basket={b.id} className="flex min-h-10 flex-wrap items-center justify-center gap-1">
                {inside.map((it) => (
                  <motion.span key={it.id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}>
                    <ItemPicture item={it} small />
                  </motion.span>
                ))}
              </span>
              <ShoppingBasket data-basket={b.id} size={34} strokeWidth={2} className="mt-auto text-ink/25" aria-hidden />
            </motion.button>
          )
        })}
      </div>

      {/* Items to sort */}
      <div className="flex min-h-32 w-full flex-wrap items-center justify-center gap-3 rounded-[2rem] bg-white/60 p-4 sm:gap-4">
        {left.map((it, i) => (
          <motion.button
            key={it.id}
            drag
            dragSnapToOrigin
            dragElastic={0.9}
            dragMomentum={false}
            whileDrag={{ scale: 1.15, zIndex: 50, cursor: 'grabbing' }}
            whileHover={{ y: -6, scale: 1.05 }}
            onDrag={(e, info) => {
              const p = pointOf(e, info)
              const id = basketAt(p.x, p.y)
              if (id !== hover) setHover(id)
            }}
            onDragEnd={(e, info) => {
              const p = pointOf(e, info)
              const id = basketAt(p.x, p.y)
              setHover(null)
              if (id) drop(it, id)
            }}
            onTap={() => setSelected((s) => (s === it.id ? null : it.id))}
            onKeyDown={(e) => {
              // Enter is a tap already; Space selects too.
              if (e.key === ' ') {
                e.preventDefault()
                setSelected((s) => (s === it.id ? null : it.id))
              }
            }}
            aria-pressed={selected === it.id}
            aria-label={pick(it.name)}
            style={{ touchAction: 'none' }}
            className={`relative flex h-24 w-24 cursor-grab items-center justify-center rounded-3xl bg-white shadow-[0_6px_0_rgba(0,0,0,0.12)] sm:h-28 sm:w-28 ${
              selected === it.id ? 'ring-4 ring-tiger ring-offset-2' : ''
            }`}
          >
            <motion.span
              key={shake?.id === it.id ? shake.n : 0}
              animate={shake?.id === it.id ? { x: [0, -10, 10, -6, 6, 0] } : reduce ? {} : { y: [0, -4, 0] }}
              transition={shake?.id === it.id ? { duration: 0.45 } : { duration: 2.6 + (i % 3) * 0.4, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none flex items-center justify-center"
            >
              <ItemPicture item={it} />
            </motion.span>
          </motion.button>
        ))}
        {solved && (
          <button
            onClick={results.length < SORT_SET ? next : () => (window.clearTimeout(advance.current), setFinished(true))}
            className="lift flex items-center gap-2 rounded-full bg-tiger px-8 py-3 text-2xl font-bold text-white shadow"
          >
            {L('পরেরটা', 'Next')} <ArrowRight size={24} strokeWidth={2.6} />
          </button>
        )}
      </div>
      {!solved && <p className="text-center text-base text-ink/55">{L('টেনে ঝুড়িতে রাখো, অথবা ছুঁয়ে তারপর ঝুড়ি ছোঁও', 'Drag into a basket, or tap one and then tap a basket')}</p>}
      <div className="flex w-full items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={leave}
          aria-label={L('খেলা থেকে বের হই', 'Exit the game')}
          className="lift flex items-center gap-2 rounded-full bg-white px-4 py-3 text-lg font-bold shadow sm:px-5"
        >
          <LogOut size={20} strokeWidth={2.4} /> {L('বের হই', 'Exit')}
        </button>
        {!solved && (
          <button type="button" onClick={skipRound} className="lift flex items-center gap-2 rounded-full bg-white px-4 py-3 text-lg font-bold shadow sm:px-5 sm:text-xl">
            {L('এড়িয়ে যাই', 'Skip')} <SkipForward size={20} strokeWidth={2.4} />
          </button>
        )}
      </div>
    </div>
  )
}
