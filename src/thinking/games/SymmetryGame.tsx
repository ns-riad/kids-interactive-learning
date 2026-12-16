import { motion, useReducedMotion } from 'framer-motion'
import { Check, Eraser, RotateCcw, RotateCw } from 'lucide-react'
import { useRef, useState } from 'react'
import { useT } from '../../i18n/useT'
import { playPop, playTryAgain } from '../../lib/sfx'
import { freshPuzzle } from '../fresh'
import { makeSymmetry, symMistakes, SYM_COLORS, symSig, symStars, SYMMETRY_LEVELS } from './symmetry'
import type { GameProps } from './types'

export function SymmetryGame({ level, kidId, onFinish }: GameProps) {
  const { L, N } = useT()
  const reduce = useReducedMotion()
  const spec = SYMMETRY_LEVELS[level]
  const [p] = useState(() => freshPuzzle(kidId, `symmetry-${level}`, (rng) => makeSymmetry(spec, rng), symSig))
  const start = () => p.target.map((t, i) => (p.given[i] ? t : 0))
  const [paint, setPaint] = useState(start)
  const [colour, setColour] = useState(1)
  const [checks, setChecks] = useState(0)
  const [wrong, setWrong] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const drawing = useRef(false)

  const apply = (i: number) => {
    if (p.given[i] || done) return
    setPaint((x) => (x[i] === colour ? x : x.map((y, j) => (j === i ? colour : y))))
    setWrong((w) => w.filter((j) => j !== i))
  }

  const check = () => {
    const miss = symMistakes(p, paint)
    const n = checks + 1
    setChecks(n)
    if (!miss.length) {
      playPop()
      setDone(true)
      setTimeout(() => onFinish(symStars(n), n === 1 ? L('প্রথম বারেই ঠিক!', 'Right first time!') : L(`${N(n)} বার দেখে ঠিক হলো।`, `Right after ${n} checks.`)), 900)
    } else {
      playTryAgain()
      setWrong(miss)
    }
  }

  const { rows, cols, axis } = spec
  const cell = `min(${Math.floor(88 / cols)}vw, ${Math.floor(30 / Math.max(rows, cols) * 1.1)}rem)`

  return (
    <div className="fit-col flex flex-col items-center gap-3 sm:gap-4">
      <div className="fit-stage flex w-full justify-center">
      <div
        className="relative touch-none rounded-3xl bg-white p-2 shadow-xl"
        onPointerUp={() => (drawing.current = false)}
        onPointerLeave={() => (drawing.current = false)}
      >
        <div className="sym-grid grid gap-1" style={{ ['--cols' as string]: cols, ['--rows' as string]: rows, ['--cell' as string]: cell }}>
          {paint.map((v, i) => {
            const given = p.given[i]
            const isWrong = wrong.includes(i)
            return (
              <motion.button
                key={i}
                onPointerDown={(e) => {
                  // Touch captures the pointer on the first square; let go so dragging paints the others.
                  const el = e.target as HTMLElement
                  if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId)
                  drawing.current = true
                  apply(i)
                }}
                onPointerEnter={() => drawing.current && apply(i)}
                animate={done && !reduce ? { scale: [1, 1.15, 1] } : isWrong && !reduce ? { scale: [1, 0.85, 1] } : undefined}
                transition={{ duration: 0.5, delay: done ? (i % cols) * 0.03 : 0, repeat: isWrong && !reduce ? 1 : 0 }}
                whileHover={given || done ? undefined : { scale: 1.08 }}
                className={`aspect-square rounded-lg ${given ? 'cursor-default' : 'cursor-pointer'} ${isWrong ? 'ring-4 ring-berry' : ''}`}
                style={{
                  background: v ? SYM_COLORS[v - 1] : given ? '#f3ece2' : '#ffffff',
                  border: v ? 'none' : given ? '2px solid #e6dccd' : '2px dashed #d6c8b5',
                  opacity: given && !done ? 0.95 : 1,
                }}
                aria-label={(given ? L('দেওয়া ঘর', 'Given square') : L('রং করার ঘর', 'Square to paint')) + (v ? ` ${v}` : '')}
              />
            )
          })}
        </div>
        {/* The mirror line(s). */}
        {(axis === 'vertical' || axis === 'both') && <Mirror vertical reduce={reduce} />}
        {(axis === 'horizontal' || axis === 'both') && <Mirror vertical={false} reduce={reduce} />}
        {axis === 'diagonal' && (
          <svg className="pointer-events-none absolute inset-2" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <motion.line x1="0" y1="0" x2="100" y2="100" stroke="#4aa8ff" strokeWidth="1.6" vectorEffect="non-scaling-stroke" style={{ filter: 'drop-shadow(0 0 4px #4aa8ff)' }} animate={reduce ? undefined : { opacity: [0.6, 1, 0.6] }} transition={{ duration: 2, repeat: Infinity }} />
          </svg>
        )}
        {axis === 'turn' && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-sky text-white shadow-lg"
            animate={reduce ? undefined : { rotate: [0, 180] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.6 }}
          >
            <RotateCw size={22} />
          </motion.span>
        )}
      </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {SYM_COLORS.slice(0, spec.colors).map((c, k) => (
          <motion.button
            key={c}
            whileHover={{ y: -4, scale: 1.08 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setColour(k + 1)}
            className={`flex size-12 items-center justify-center rounded-full text-xl font-extrabold text-white sm:size-14 shadow-[0_4px_0_rgba(0,0,0,0.15)] ${colour === k + 1 ? 'ring-4 ring-ink ring-offset-2' : ''}`}
            style={{ background: c }}
            aria-label={L(`রং ${N(k + 1)}`, `Colour ${k + 1}`)}
            aria-pressed={colour === k + 1}
          >
            {spec.colors > 1 ? N(k + 1) : null}
          </motion.button>
        ))}
        <motion.button whileHover={{ y: -4 }} whileTap={{ scale: 0.9 }} onClick={() => setColour(0)} className={`flex size-12 items-center justify-center rounded-full bg-cream text-ink/70 shadow sm:size-14 ${colour === 0 ? 'ring-4 ring-ink ring-offset-2' : ''}`} aria-label={L('রবার', 'Eraser')} aria-pressed={colour === 0}>
          <Eraser />
        </motion.button>
        <motion.button whileHover={{ y: -4, rotate: -30 }} whileTap={{ scale: 0.9 }} onClick={() => { setPaint(start()); setWrong([]) }} className="flex size-12 items-center justify-center rounded-full bg-cream text-ink/70 shadow sm:size-14" aria-label={L('আবার শুরু', 'Start over')}>
          <RotateCcw />
        </motion.button>
      </div>

      {wrong.length > 0 && (
        <p className="text-center text-base font-bold text-berry sm:text-lg" role="status">
          {L(`লাল দাগের ${N(wrong.length)}টি ঘর এখনো আয়নার মতো হয়নি।`, `${wrong.length} square${wrong.length > 1 ? 's' : ''} with a red ring do not match the mirror yet.`)}
        </p>
      )}
      <motion.button
        whileHover={{ scale: 1.05, y: -3 }}
        whileTap={{ scale: 0.95 }}
        onClick={check}
        disabled={done}
        className="flex items-center gap-2 rounded-full bg-leaf px-8 py-2 text-xl font-extrabold whitespace-nowrap text-white shadow-[0_6px_0_rgba(0,0,0,0.15)] disabled:opacity-60 sm:py-3 sm:text-2xl"
      >
        <Check size={28} /> {L('মিলিয়ে দেখি', 'Check')}
      </motion.button>
    </div>
  )
}

/** A shiny mirror line through the middle of the grid. */
function Mirror({ vertical, reduce }: { vertical: boolean; reduce: boolean | null }) {
  return (
    <motion.span
      aria-hidden
      className={`pointer-events-none absolute rounded-full ${vertical ? 'inset-y-1 left-1/2 w-1.5 -translate-x-1/2' : 'inset-x-1 top-1/2 h-1.5 -translate-y-1/2'}`}
      style={{ background: 'linear-gradient(90deg, #4aa8ff, #bfe3ff, #4aa8ff)', boxShadow: '0 0 12px #4aa8ff' }}
      animate={reduce ? undefined : { opacity: [0.6, 1, 0.6] }}
      transition={{ duration: 2, repeat: Infinity }}
    />
  )
}
