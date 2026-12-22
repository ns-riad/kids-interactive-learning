import { ArrowLeft, ArrowRight, SkipForward, Volume2, VolumeX } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useT } from '../i18n/useT'
import { useStore } from '../lib/progress/ProgressContext'
import { newSeed, withSeed } from '../lib/seeded'
import { playTryAgain } from '../lib/sfx'
import { stopSpeaking, toggleMuted, useSoundMuted } from '../lib/speech'
import { useCelebrate } from './Celebrate'
import { Mascot } from './Mascot'

export type QuizOption = { key: string; content: ReactNode; correct: boolean; label?: string }
export type QuizRound = {
  prompt: ReactNode
  options: QuizOption[]
  /** Spoken automatically when the round starts and when the Listen button is pressed. */
  speakPrompt?: () => void
}

/**
 * Generic "pick the right answer" game used by the letter, counting, shape,
 * pattern, sum and odd-one-out activities. Wrong answers wobble softly; a right
 * answer gives a star, confetti and moves on.
 */
export function Quiz({
  activityId,
  hint,
  makeRound,
  optionClass = 'text-6xl',
}: {
  activityId: string
  hint: string
  makeRound: () => QuizRound
  optionClass?: string
}) {
  const { t, L } = useT()
  const muted = useSoundMuted()
  const navigate = useNavigate()
  const celebrate = useCelebrate()
  const store = useStore()
  // The round is rebuilt from its seed whenever makeRound changes (a language switch), so the
  // same question shows in the new language straight away.
  const [seed, setSeed] = useState(newSeed)
  const round = useMemo(() => withSeed(seed, makeRound), [seed, makeRound])
  const [wrong, setWrong] = useState<Set<string>>(new Set())
  const [solved, setSolved] = useState(false)
  const advance = useRef<number | undefined>(undefined)

  const next = useCallback(() => {
    window.clearTimeout(advance.current)
    setSeed(newSeed())
    setWrong(new Set())
    setSolved(false)
  }, [])

  useEffect(() => {
    round.speakPrompt?.()
  }, [round])

  useEffect(() => () => window.clearTimeout(advance.current), [])

  const choose = (opt: QuizOption) => {
    if (solved) return
    if (opt.correct) {
      setSolved(true)
      store.playRound(activityId, wrong.size === 0)
      celebrate(activityId)
      advance.current = window.setTimeout(next, 2200)
    } else {
      playTryAgain()
      setWrong((w) => new Set(w).add(opt.key))
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <Mascot size={90} say={solved ? t('wellDone') : wrong.size > 0 ? t('tryAgain') : hint} mood={solved ? 'wow' : 'happy'} />
      <div className="flex w-full flex-col items-center gap-3 rounded-[2rem] bg-white p-5 shadow-md">
        {round.prompt}
        {round.speakPrompt && (
          <div className="flex items-center gap-2">
            <button onClick={round.speakPrompt} disabled={muted} className={`lift flex items-center gap-2 rounded-full bg-sun px-5 py-2 text-xl font-bold shadow ${muted ? 'opacity-50' : ''}`}>
              <Volume2 size={22} /> {t('listen')}
            </button>
            <button
              type="button"
              onClick={toggleMuted}
              aria-label={muted ? L('শব্দ চালু করুন', 'Turn sound on') : L('শব্দ বন্ধ করুন', 'Turn sound off')}
              title={muted ? L('শব্দ চালু করুন', 'Turn sound on') : L('শব্দ বন্ধ করুন', 'Turn sound off')}
              className={`lift flex size-11 items-center justify-center rounded-full shadow ${muted ? 'bg-berry/15 text-berry' : 'bg-cream text-ink/75'}`}
            >
              {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          </div>
        )}
      </div>
      <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
        {round.options.map((opt) => {
          const isWrong = wrong.has(opt.key)
          const isRight = solved && opt.correct
          return (
            <motion.button
              key={opt.key}
              onClick={() => choose(opt)}
              aria-label={opt.label}
              animate={isWrong ? { x: [0, -10, 10, -6, 6, 0] } : isRight ? { scale: [1, 1.2, 1.1] } : {}}
              transition={{ duration: 0.45 }}
              whileTap={{ scale: 0.92 }}
              whileHover={solved ? undefined : { y: -5, scale: 1.03 }}
              className={`flex min-h-32 items-center justify-center rounded-3xl p-3 font-extrabold shadow-[0_6px_0_rgba(0,0,0,0.12)] ${optionClass} ${
                isRight ? 'bg-leaf text-white' : isWrong ? 'bg-ink/10 opacity-50' : 'bg-white'
              }`}
            >
              {opt.content}
            </motion.button>
          )
        })}
      </div>
      <div className="flex w-full items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => {
            window.clearTimeout(advance.current)
            stopSpeaking()
            navigate(-1)
          }}
          className="lift flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xl font-bold shadow"
        >
          <ArrowLeft size={22} strokeWidth={2.5} /> {L('আগে', 'Back')}
        </button>
        {solved ? (
          <button type="button" onClick={next} className="lift flex items-center gap-2 rounded-full bg-tiger px-8 py-3 text-2xl font-bold text-white shadow">
            {t('next')} <ArrowRight size={24} strokeWidth={2.6} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              stopSpeaking()
              next()
            }}
            className="lift flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xl font-bold shadow"
          >
            {L('এড়িয়ে যাই', 'Skip')} <SkipForward size={20} strokeWidth={2.4} />
          </button>
        )}
      </div>
    </div>
  )
}

// ---- small helpers for building rounds ----
export const randInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const pickOne = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]
/** The answer plus (n-1) distinct distractors, shuffled. */
export function withDistractors<T>(answer: T, pool: T[], n = 4, same: (a: T, b: T) => boolean = (a, b) => a === b): T[] {
  const others = shuffle(pool.filter((p) => !same(p, answer))).slice(0, n - 1)
  return shuffle([answer, ...others])
}
