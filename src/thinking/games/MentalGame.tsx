import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Delete, Play, Timer } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useT } from '../../i18n/useT'
import { playPop, playTryAgain } from '../../lib/sfx'
import { recent, remember } from '../fresh'
import { makeRng } from '../rng'
import { makeRound, MENTAL_LEVELS, mentalStars, ROUND, type MathQ } from './mental'
import type { GameProps } from './types'

type Mark = 'right' | 'wrong' | 'missed'

export function MentalGame({ level, kidId, onFinish }: GameProps) {
  const { L, N } = useT()
  const reduce = useReducedMotion()
  const spec = MENTAL_LEVELS[level]
  const [round] = useState<MathQ[]>(() => makeRound(spec, makeRng(), recent(kidId, `mental-${level}`)))
  const [started, setStarted] = useState(false)
  const [idx, setIdx] = useState(0)
  const [input, setInput] = useState('')
  const [marks, setMarks] = useState<Mark[]>([])
  const [flash, setFlash] = useState<null | { ok: boolean; answer: number }>(null)
  const [left, setLeft] = useState(spec.seconds * 1000)
  const endAt = useRef(0)
  const over = useRef(false)

  const finish = useCallback(
    (final: Mark[]) => {
      if (over.current) return
      over.current = true
      remember(
        kidId,
        `mental-${level}`,
        round.map((m) => m.key),
      )
      const right = final.filter((m) => m === 'right').length
      const secs = Math.round((spec.seconds * 1000 - Math.max(0, endAt.current - Date.now())) / 1000)
      onFinish(mentalStars(right), L(`${N(ROUND)}টির মধ্যে ${N(right)}টি ঠিক, ${N(secs)} সেকেন্ডে।`, `${right} of ${ROUND} right, in ${secs} seconds.`))
    },
    [kidId, level, round, spec.seconds, onFinish, L, N],
  )

  // The clock.
  useEffect(() => {
    if (!started) return
    const t = setInterval(() => {
      const ms = Math.max(0, endAt.current - Date.now())
      setLeft(ms)
      if (ms === 0) {
        clearInterval(t)
        setMarks((m) => {
          const final = [...m, ...Array<Mark>(ROUND - m.length).fill('missed')]
          finish(final)
          return final
        })
      }
    }, 100)
    return () => clearInterval(t)
  }, [started, finish])

  const start = () => {
    endAt.current = Date.now() + spec.seconds * 1000
    setStarted(true)
  }

  const submit = () => {
    if (!input || flash || over.current) return
    const q = round[idx]
    const ok = Number(input) === q.answer
    if (ok) playPop()
    else playTryAgain()
    const next = [...marks, ok ? ('right' as const) : ('wrong' as const)]
    setMarks(next)
    setFlash({ ok, answer: q.answer })
    setTimeout(
      () => {
        setFlash(null)
        setInput('')
        if (next.length >= ROUND) finish(next)
        else setIdx((i) => i + 1)
      },
      ok ? 350 : 1300,
    )
  }

  const press = (k: string) => {
    if (flash) return
    if (k === 'del') setInput((x) => x.slice(0, -1))
    else if (k === 'ok') submit()
    else setInput((x) => (x.length < 4 ? (x === '0' ? k : x + k) : x))
  }

  useEffect(() => {
    if (!started) return
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace') press('del')
      else if (e.key === 'Enter') press('ok')
      else return
      e.preventDefault()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  if (!started)
    return (
      <div className="flex flex-col items-center gap-4 py-3 text-center sm:gap-5 sm:py-6">
        <motion.div
          animate={reduce ? undefined : { rotate: [0, -6, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex size-20 items-center justify-center rounded-full bg-tiger text-white shadow-lg sm:size-28"
        >
          <Timer className="size-11 sm:size-[60px]" />
        </motion.div>
        <p className="text-2xl font-bold">{L(`${N(ROUND)}টি অঙ্ক, ${N(spec.seconds)} সেকেন্ড।`, `${ROUND} sums in ${spec.seconds} seconds.`)}</p>
        <p className="text-lg text-ink/70">
          {L('উদাহরণ:', 'For example:')} <Expr q={round[0]} input="" />
        </p>
        <motion.button
          whileHover={{ scale: 1.06, y: -3 }}
          whileTap={{ scale: 0.95 }}
          onClick={start}
          className="flex items-center gap-2 rounded-full bg-leaf px-10 py-4 text-3xl font-extrabold text-white shadow-[0_6px_0_rgba(0,0,0,0.15)]"
          autoFocus
        >
          <Play size={32} fill="currentColor" /> {L('শুরু!', 'Go!')}
        </motion.button>
      </div>
    )

  const share = left / (spec.seconds * 1000)
  const q = round[idx]
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 sm:gap-4 [@media(height<600px)]:gap-2">
      <div className="flex items-center gap-3">
        <Timer className={share < 0.25 ? 'text-berry' : 'text-ink/60'} />
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-white shadow-inner">
          <motion.div className="h-full rounded-full" style={{ width: `${share * 100}%`, background: share < 0.25 ? '#e0526b' : share < 0.5 ? '#ffcf4a' : '#3bb273' }} />
        </div>
        <span className="w-12 text-right text-xl font-extrabold tabular-nums">{N(Math.ceil(left / 1000))}</span>
      </div>

      <div className="flex justify-center gap-1.5" aria-label={L('অগ্রগতি', 'Progress')}>
        {Array.from({ length: ROUND }, (_, i) => (
          <span key={i} className={`size-4 rounded-full ${marks[i] === 'right' ? 'bg-leaf' : marks[i] ? 'bg-berry' : i === idx ? 'bg-tiger' : 'bg-white shadow-inner'}`} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={reduce ? false : { x: 80, opacity: 0, rotate: 4 }}
          animate={flash && !flash.ok && !reduce ? { x: [0, -10, 10, -6, 0], opacity: 1, rotate: 0 } : { x: 0, opacity: 1, rotate: 0 }}
          exit={reduce ? undefined : { x: -80, opacity: 0, rotate: -4 }}
          className={`rounded-[2rem] p-4 text-center shadow-lg sm:p-6 [@media(height<600px)]:p-2 ${flash ? (flash.ok ? 'bg-leaf/15' : 'bg-berry/15') : 'bg-white'}`}
        >
          <div className="text-5xl font-extrabold sm:text-6xl" aria-live="polite">
            <Expr q={q} input={input} />
          </div>
          <div className="mt-2 h-8 text-xl font-bold">
            {flash && (flash.ok ? <span className="text-leaf">{L('ঠিক!', 'Right!')}</span> : <span className="text-berry">{L(`উত্তর ${N(flash.answer)}`, `It is ${flash.answer}`)}</span>)}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map((k) => (
          <motion.button
            key={k}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => press(k)}
            className={`flex h-14 items-center sm:h-16 [@media(height<600px)]:h-11 justify-center rounded-2xl text-3xl font-extrabold shadow-[0_4px_0_rgba(0,0,0,0.12)] ${k === 'ok' ? 'bg-leaf text-white' : k === 'del' ? 'bg-cream text-ink/60' : 'bg-white'}`}
            aria-label={k === 'ok' ? L('উত্তর দাও', 'Answer') : k === 'del' ? L('মুছুন', 'Delete') : k}
          >
            {k === 'ok' ? <Check size={34} /> : k === 'del' ? <Delete size={30} /> : N(Number(k))}
          </motion.button>
        ))}
      </div>
    </div>
  )
}

/** The sum, with a box where the answer goes. */
function Expr({ q, input }: { q: MathQ; input: string }) {
  const { N, pick } = useT()
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-x-3">
      {q.parts.map((p, i) =>
        p === '?' ? (
          <span key={i} className="inline-flex min-w-[2.2ch] justify-center rounded-2xl border-4 border-dashed border-tiger px-2 text-tiger">
            {input ? N(Number(input)) : '?'}
          </span>
        ) : (
          <span key={i}>{typeof p === 'number' ? N(p) : typeof p === 'string' ? p : pick(p)}</span>
        ),
      )}
    </span>
  )
}
