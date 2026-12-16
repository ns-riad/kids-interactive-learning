import { motion, useReducedMotion } from 'framer-motion'
import { Circle, Eraser, Heart, Lightbulb, Square, Triangle, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useT } from '../../i18n/useT'
import { playPop, playTryAgain } from '../../lib/sfx'
import { freshPuzzle } from '../fresh'
import { box, makeSudoku, SUDOKU_LEVELS, sudokuSig, sudokuStars } from './sudoku'
import type { GameProps } from './types'

const SHAPES: { icon: LucideIcon; color: string }[] = [
  { icon: Circle, color: '#e0526b' },
  { icon: Square, color: '#4aa8ff' },
  { icon: Triangle, color: '#3bb273' },
  { icon: Heart, color: '#ff8a3d' },
]

export function SudokuGame({ level, kidId, onFinish }: GameProps) {
  const { L, N } = useT()
  const reduce = useReducedMotion()
  const spec = SUDOKU_LEVELS[level]
  const [s] = useState(() => freshPuzzle(kidId, `sudoku-${level}`, (rng) => makeSudoku(spec, rng), sudokuSig))
  const { n } = spec
  const [values, setValues] = useState(() => [...s.puzzle])
  const [sel, setSel] = useState(() => s.puzzle.findIndex((v) => !v))
  const [mistakes, setMistakes] = useState(0)
  const [wrong, setWrong] = useState<number | null>(null)
  const [justPlaced, setJustPlaced] = useState<number | null>(null)

  const given = s.puzzle
  const solved = values.every((v, i) => v === s.solution[i])

  useEffect(() => {
    if (solved) {
      const t = setTimeout(
        () => onFinish(sudokuStars(mistakes), mistakes === 0 ? L('একটিও ভুল ছাড়া!', 'Not a single mistake!') : L(`${N(mistakes)}টি ভুল হয়েছিল।`, `${mistakes} mistake${mistakes > 1 ? 's' : ''} on the way.`)),
        700,
      )
      return () => clearTimeout(t)
    }
  }, [solved]) // eslint-disable-line react-hooks/exhaustive-deps

  const place = (v: number) => {
    if (sel < 0 || given[sel] || solved) return
    if (v === 0) return setValues((x) => x.map((y, i) => (i === sel ? 0 : y)))
    if (s.solution[sel] !== v) {
      playTryAgain()
      setMistakes((m) => m + 1)
      setWrong(sel)
      setTimeout(() => setWrong(null), 650)
      return
    }
    playPop()
    const next = values.map((y, i) => (i === sel ? v : y))
    setValues(next)
    setJustPlaced(sel)
    // Move to the next empty box, to keep the flow going.
    const after = next.findIndex((y, i) => i > sel && !y)
    setSel(after >= 0 ? after : next.findIndex((y) => !y))
  }

  const hint = () => {
    const at = sel >= 0 && !values[sel] ? sel : values.findIndex((v) => !v)
    if (at < 0) return
    setMistakes((m) => m + 1)
    setValues((x) => x.map((y, i) => (i === at ? s.solution[at] : y)))
    setJustPlaced(at)
  }

  // Keyboard: arrows move, digits place, Backspace clears.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const r = Math.floor(sel / n)
      const c = sel % n
      if (e.key === 'ArrowRight') setSel(r * n + Math.min(n - 1, c + 1))
      else if (e.key === 'ArrowLeft') setSel(r * n + Math.max(0, c - 1))
      else if (e.key === 'ArrowDown') setSel(Math.min(n - 1, r + 1) * n + c)
      else if (e.key === 'ArrowUp') setSel(Math.max(0, r - 1) * n + c)
      else if (e.key === 'Backspace' || e.key === 'Delete') place(0)
      else if (/^[1-9]$/.test(e.key) && Number(e.key) <= n) place(Number(e.key))
      else return
      e.preventDefault()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const peers = useMemo(() => {
    if (sel < 0) return new Set<number>()
    const r = Math.floor(sel / n)
    const c = sel % n
    const b = box(spec, sel)
    return new Set([...Array(n * n).keys()].filter((i) => Math.floor(i / n) === r || i % n === c || box(spec, i) === b))
  }, [sel, n, spec])

  const symbol = (v: number, size: number) => {
    if (!v) return null
    if (spec.shapes) {
      const { icon: Icon, color } = SHAPES[v - 1]
      return <Icon size={size} color={color} fill={color} strokeWidth={1.5} />
    }
    return N(v)
  }

  const cellText = n === 4 ? 'text-5xl' : n === 6 ? 'text-4xl' : 'text-2xl sm:text-3xl'
  const iconSize = n === 4 ? 44 : 30
  const left = values.filter((v) => !v).length

  return (
    <div className="flex flex-col items-center gap-4 lg:flex-row lg:items-start lg:justify-center">
      <div
        className="grid aspect-square w-full max-w-[min(92vw,30rem)] overflow-hidden rounded-3xl border-4 border-ink bg-ink shadow-xl"
        style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}
        role="grid"
        aria-label={L('সুডোকু', 'Sudoku')}
      >
        {values.map((v, i) => {
          const r = Math.floor(i / n)
          const c = i % n
          const isGiven = Boolean(given[i])
          const same = v && sel >= 0 && values[sel] === v
          const bg = i === sel ? '#ffcf4a' : same ? '#ffe9a8' : peers.has(i) ? '#fff3dc' : (Math.floor(r / spec.boxR) + Math.floor(c / spec.boxC)) % 2 ? '#fffdf8' : '#fff8ec'
          return (
            <motion.button
              key={i}
              role="gridcell"
              onClick={() => setSel(i)}
              animate={wrong === i && !reduce ? { x: [0, -8, 8, -6, 6, 0] } : justPlaced === i && !reduce ? { scale: [0.6, 1.15, 1] } : undefined}
              transition={{ duration: 0.45 }}
              whileHover={{ scale: isGiven ? 1 : 1.04 }}
              className={`flex aspect-square items-center justify-center font-extrabold ${cellText} ${isGiven ? 'text-ink' : 'text-grape'}`}
              style={{
                background: wrong === i ? '#ffd5dc' : bg,
                borderColor: '#2b1a10',
                borderStyle: 'solid',
                borderRightWidth: c === n - 1 ? 0 : c % spec.boxC === spec.boxC - 1 ? 4 : 1,
                borderBottomWidth: r === n - 1 ? 0 : r % spec.boxR === spec.boxR - 1 ? 4 : 1,
              }}
              aria-label={L(`সারি ${N(r + 1)}, কলাম ${N(c + 1)}`, `Row ${r + 1}, column ${c + 1}`) + (v ? `: ${v}` : '')}
              aria-selected={i === sel}
            >
              {symbol(v, iconSize)}
            </motion.button>
          )
        })}
      </div>

      <div className="flex w-full max-w-[30rem] flex-col gap-3 lg:w-64">
        <div className={`grid gap-2 ${n === 9 ? 'grid-cols-5 lg:grid-cols-3' : n === 6 ? 'grid-cols-6 lg:grid-cols-3' : 'grid-cols-4 lg:grid-cols-2'}`}>
          {Array.from({ length: n }, (_, k) => k + 1).map((v) => (
            <motion.button
              key={v}
              whileHover={{ y: -4, scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => place(v)}
              className="flex aspect-square items-center justify-center rounded-2xl bg-white text-3xl font-extrabold text-grape shadow-[0_4px_0_rgba(0,0,0,0.12)]"
              aria-label={spec.shapes ? L(`আকার ${N(v)}`, `Shape ${v}`) : String(v)}
            >
              {symbol(v, 34)}
            </motion.button>
          ))}
          <motion.button whileHover={{ y: -4 }} whileTap={{ scale: 0.9 }} onClick={() => place(0)} className="flex aspect-square items-center justify-center rounded-2xl bg-cream text-ink/60 shadow" aria-label={L('মুছুন', 'Clear')}>
            <Eraser size={28} />
          </motion.button>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/80 p-3 text-lg font-bold shadow">
          <span>{L(`বাকি ${N(left)}টি`, `${left} to go`)}</span>
          <span className={mistakes ? 'text-berry' : 'text-leaf'}>{L(`ভুল ${N(mistakes)}`, `Mistakes ${mistakes}`)}</span>
        </div>
        <motion.button whileHover={{ y: -3 }} whileTap={{ scale: 0.95 }} onClick={hint} className="flex items-center justify-center gap-2 rounded-full bg-sun/90 px-4 py-2 text-lg font-bold shadow">
          <Lightbulb size={20} /> {L('একটা সাহায্য (১ ভুল ধরা হবে)', 'A hint (counts as 1 mistake)')}
        </motion.button>
      </div>
    </div>
  )
}
