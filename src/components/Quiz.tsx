import { ArrowLeft, ArrowRight, Check, LogOut, RotateCcw, SkipForward, Star, Volume2, VolumeX, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { activities } from '../content/activities'
import { useT } from '../i18n/useT'
import { now } from '../lib/clock'
import { useKid, useStore } from '../lib/progress/ProgressContext'
import { newSeed, withSeed } from '../lib/seeded'
import { playTryAgain } from '../lib/sfx'
import { dayKey, gradeFor, starsFor, XP_AFTER_RETRY, XP_FIRST_TRY } from '../lib/srs'
import { stopSpeaking, toggleMuted, useSoundMuted } from '../lib/speech'
import { useCelebrate } from './Celebrate'
import { Mascot } from './Mascot'

export type QuizOption = { key: string; content: ReactNode; correct: boolean; label?: string }
export type QuizRound = {
  prompt: ReactNode
  options: QuizOption[]
  /** Spoken automatically when the round starts and when the Listen button is pressed. */
  speakPrompt?: () => void
  /** What makes two rounds the same question; one set never asks the same one twice. Defaults to the right answer's key. */
  id?: string
}

/** Questions in one set of a Pre-School game (fewer when the game has fewer different questions). */
export const QUIZ_SET_SIZE = 10

const roundId = (r: QuizRound) => r.id ?? r.options.find((o) => o.correct)?.key ?? ''

/** Seeds for up to `size` different questions. */
export function pickSeeds(makeRound: () => QuizRound, size: number) {
  const seeds: number[] = []
  const seen = new Set<string>()
  for (let tries = 0; seeds.length < size && tries < size * 40; tries++) {
    const seed = newSeed()
    const id = roundId(withSeed(seed, makeRound))
    if (seen.has(id)) continue
    seen.add(id)
    seeds.push(seed)
  }
  return seeds
}

/**
 * A game's first set on a day counts (stars, points, the grade and the rating); later sets that day are
 * practice, so playing the same questions again and again earns nothing more.
 */
export const countsToday = (lastAt: number | undefined) => !lastAt || dayKey(lastAt) !== dayKey(now())

/**
 * Generic "pick the right answer" game used by the letter, counting, shape, pattern, sum and odd-one-out
 * activities: a set of different questions with a navigator, Previous, Skip and Exit, like the class quizzes,
 * then a result. A wrong answer wobbles and the child tries again; only the first answer counts.
 */
export function Quiz({
  activityId,
  hint,
  makeRound,
  optionClass = 'text-6xl',
  size = QUIZ_SET_SIZE,
}: {
  activityId: string
  hint: string
  makeRound: () => QuizRound
  optionClass?: string
  size?: number
}) {
  const kid = useKid()
  const [run, setRun] = useState(0)
  // Decided when a set starts, so a set that counts keeps counting to its end.
  const [counts, setCounts] = useState(() => countsToday(kid.play?.[activityId]?.lastAt))
  return (
    <QuizSet
      key={run}
      activityId={activityId}
      hint={hint}
      makeRound={makeRound}
      optionClass={optionClass}
      size={size}
      counts={counts}
      onRestart={(lastAt) => {
        setCounts(countsToday(lastAt))
        setRun((r) => r + 1)
      }}
    />
  )
}

function QuizSet({
  activityId,
  hint,
  makeRound,
  optionClass,
  size,
  counts,
  onRestart,
}: {
  activityId: string
  hint: string
  makeRound: () => QuizRound
  optionClass: string
  size: number
  counts: boolean
  onRestart: (lastAt: number | undefined) => void
}) {
  const { t, L, N } = useT()
  const muted = useSoundMuted()
  const navigate = useNavigate()
  const celebrate = useCelebrate()
  const store = useStore()
  const kid = useKid()
  // The questions are rebuilt from their seeds whenever makeRound changes (a language switch), so the
  // same questions show in the new language straight away.
  const [seeds] = useState(() => pickSeeds(makeRound, size))
  const rounds = useMemo(() => seeds.map((s) => withSeed(s, makeRound)), [seeds, makeRound])
  const [pos, setPos] = useState(0)
  const [wrong, setWrong] = useState<Set<string>>(new Set())
  const [solved, setSolved] = useState<Set<number>>(new Set())
  const [missed, setMissed] = useState<Set<number>>(new Set())
  const [skipped, setSkipped] = useState<Set<number>>(new Set())
  const [finished, setFinished] = useState(false)
  const advance = useRef<number | undefined>(undefined)
  const round = rounds[pos]
  const isSolved = solved.has(pos)
  const open = rounds.map((_, i) => i).filter((i) => !solved.has(i))

  const hub = activities.find((a) => a.id === activityId)
  const leave = () => {
    window.clearTimeout(advance.current)
    stopSpeaking()
    if (hub) navigate(`/preschool/${hub.module}`)
    else navigate(-1)
  }

  const jumpTo = useCallback((i: number) => {
    window.clearTimeout(advance.current)
    stopSpeaking()
    setWrong(new Set())
    setPos(i)
  }, [])

  /** The next question not yet solved after this one (wrapping round), or the result when all are solved. */
  const goOn = (solvedNow: Set<number>) => {
    const left = rounds.map((_, i) => i).filter((i) => !solvedNow.has(i))
    if (left.length === 0) {
      window.clearTimeout(advance.current)
      setFinished(true)
      return
    }
    jumpTo(left.find((i) => i > pos) ?? left[0])
  }

  useEffect(() => {
    if (!finished) round?.speakPrompt?.()
  }, [round, finished])

  useEffect(
    () => () => {
      window.clearTimeout(advance.current)
      stopSpeaking()
    },
    [],
  )

  const choose = (opt: QuizOption) => {
    if (isSolved) return
    if (opt.correct) {
      const firstTry = !missed.has(pos)
      const now = new Set(solved).add(pos)
      setSolved(now)
      setSkipped((s) => {
        const c = new Set(s)
        c.delete(pos)
        return c
      })
      if (counts) store.playRound(activityId, firstTry)
      celebrate(activityId, { star: counts })
      advance.current = window.setTimeout(() => goOn(now), 2000)
    } else {
      playTryAgain()
      setWrong((w) => new Set(w).add(opt.key))
      setMissed((m) => new Set(m).add(pos))
    }
  }

  if (finished || rounds.length === 0) {
    const asked = solved.size
    const right = [...solved].filter((i) => !missed.has(i)).length
    const accuracy = asked ? right / asked : 0
    const stars = asked ? starsFor(accuracy) : 0
    const xp = counts ? right * XP_FIRST_TRY + (asked - right) * XP_AFTER_RETRY : 0
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <Mascot size={110} say={accuracy >= 0.6 ? L('দারুণ খেলেছো!', 'Great playing!') : L('ভালো চেষ্টা! আবার খেলি?', 'Good try! Shall we play again?')} mood="wow" />
        <div className="flex gap-2" aria-label={L(`${N(stars)}টি তারা`, `${stars} stars`)}>
          {[1, 2, 3].map((s) => (
            <motion.span key={s} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: s * 0.2 }}>
              <Star size={64} className={s <= stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" strokeWidth={1.2} />
            </motion.span>
          ))}
        </div>
        <div className="grid w-full max-w-md grid-cols-3 gap-3">
          <Stat label={L('প্রথমবারেই ঠিক', 'Right first time')} value={`${N(right)}/${N(rounds.length)}`} />
          <Stat label={L('পয়েন্ট', 'Points')} value={`+${N(xp)}`} icon={<Zap size={18} className="text-tiger" />} />
          <Stat label={L('গ্রেড', 'Grade')} value={asked ? gradeFor(accuracy) : '-'} />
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
          <button onClick={() => onRestart(kid.play?.[activityId]?.lastAt)} className="lift flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xl font-bold shadow">
            <RotateCcw size={22} /> {L('আবার খেলি', 'Play again')}
          </button>
          <button onClick={leave} className="lift flex items-center gap-2 rounded-full bg-tiger px-8 py-3 text-xl font-bold text-white shadow">
            {L('এগিয়ে যাই', 'Continue')} <ArrowRight size={22} />
          </button>
        </div>
      </div>
    )
  }

  const last = open.length === 1 && open[0] === pos

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      {!counts && (
        <p className="rounded-full bg-white/70 px-4 py-1 text-center text-base text-ink/70 shadow-sm">
          {L('অনুশীলন: আজ এই খেলার তারা আর পয়েন্ট একবার পাওয়া হয়ে গেছে', 'Practice: today’s stars and points for this game are already won')}
        </p>
      )}
      <div className="h-4 w-full overflow-hidden rounded-full bg-white shadow-inner" role="progressbar" aria-valuemin={0} aria-valuemax={rounds.length} aria-valuenow={solved.size}>
        <motion.div className="h-full rounded-full bg-leaf" animate={{ width: `${(solved.size / rounds.length) * 100}%` }} />
      </div>
      <div className="flex w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-white/80 px-3 py-2 shadow-sm" role="navigation" aria-label={L('প্রশ্ন তালিকা', 'Question navigator')}>
        {rounds.map((_, i) => {
          const current = i === pos
          const done = solved.has(i)
          const skip = !done && skipped.has(i)
          return (
            <button
              key={i}
              type="button"
              onClick={() => jumpTo(i)}
              aria-current={current ? 'step' : undefined}
              aria-label={L(`প্রশ্ন ${N(i + 1)}`, `Question ${i + 1}`)}
              className={`flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-sm font-extrabold transition-transform ${
                current
                  ? 'scale-105 bg-tiger text-white ring-2 ring-tiger/40'
                  : done
                    ? missed.has(i)
                      ? 'bg-sun text-ink'
                      : 'bg-leaf text-white'
                    : skip
                      ? 'border-2 border-amber-400 bg-amber-50 text-amber-900'
                      : 'border border-ink/15 bg-white text-ink/75 hover:border-ink/35'
              }`}
            >
              {N(i + 1)}
            </button>
          )
        })}
      </div>
      <Mascot size={80} say={isSolved ? t('wellDone') : wrong.size > 0 ? t('tryAgain') : hint} mood={isSolved ? 'wow' : 'happy'} />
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
          const isRight = isSolved && opt.correct
          return (
            <motion.button
              key={`${pos}-${opt.key}`}
              onClick={() => choose(opt)}
              aria-label={opt.label}
              animate={isWrong ? { x: [0, -10, 10, -6, 6, 0] } : isRight ? { scale: [1, 1.2, 1.1] } : {}}
              transition={{ duration: 0.45 }}
              whileTap={{ scale: 0.92 }}
              whileHover={isSolved ? undefined : { y: -5, scale: 1.03 }}
              className={`flex min-h-32 items-center justify-center rounded-3xl p-3 font-extrabold shadow-[0_6px_0_rgba(0,0,0,0.12)] ${optionClass} ${
                isRight ? 'bg-leaf text-white' : isWrong ? 'bg-ink/10 opacity-50' : 'bg-white'
              }`}
            >
              {opt.content}
            </motion.button>
          )
        })}
      </div>
      <div className="flex w-full items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pos === 0}
            onClick={() => jumpTo(pos - 1)}
            className="lift flex items-center gap-2 rounded-full bg-white px-4 py-3 text-lg font-bold shadow disabled:opacity-40 sm:px-5 sm:text-xl"
          >
            <ArrowLeft size={20} strokeWidth={2.5} /> {L('আগের প্রশ্ন', 'Previous')}
          </button>
          <button
            type="button"
            onClick={leave}
            aria-label={L('খেলা থেকে বের হই', 'Exit the game')}
            className="lift flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-3 text-lg font-bold shadow sm:px-4"
          >
            <LogOut size={20} strokeWidth={2.4} className="sm:hidden" />
            <span className="hidden sm:inline">{L('বের হই', 'Exit')}</span>
          </button>
        </div>
        {isSolved ? (
          <button type="button" onClick={() => goOn(solved)} className="lift flex items-center gap-2 rounded-full bg-tiger px-6 py-3 text-lg font-bold text-white shadow sm:px-8 sm:text-xl">
            {open.length === 0 ? L('শেষ করি', 'Finish') : t('next')} <ArrowRight size={22} strokeWidth={2.6} />
          </button>
        ) : last ? (
          <button
            type="button"
            onClick={() => {
              window.clearTimeout(advance.current)
              stopSpeaking()
              setFinished(true)
            }}
            className="lift flex items-center gap-2 rounded-full bg-leaf px-5 py-3 text-lg font-bold text-white shadow sm:px-6 sm:text-xl"
          >
            <Check size={20} strokeWidth={2.5} /> {L('শেষ করি', 'Finish')}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setSkipped((s) => new Set(s).add(pos))
              goOn(solved)
            }}
            className="lift flex items-center gap-2 rounded-full bg-white px-4 py-3 text-lg font-bold shadow sm:px-5 sm:text-xl"
          >
            {L('এড়িয়ে যাই', 'Skip')} <SkipForward size={20} strokeWidth={2.4} />
          </button>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value, icon }: { label: string; value: string; icon?: ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-3 shadow">
      <div className="flex items-center justify-center gap-1 text-3xl font-extrabold">
        {icon}
        {value}
      </div>
      <div className="text-sm text-ink/60">{label}</div>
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
