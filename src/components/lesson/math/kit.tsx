/** Shared pieces of the interactive math steps: rounds, answer buttons, feedback, blocks. */
import { motion, useAnimationControls } from 'framer-motion'
import { ArrowRight, PartyPopper, RotateCcw, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useT } from '../../../i18n/useT'
import { useStore } from '../../../lib/progress/ProgressContext'
import { playCorrect, playTryAgain } from '../../../lib/sfx'
import { places, useSay } from './helpers'
import { classOfId, useAutoVoice } from '../../../lib/autoVoice'
import { stopSpeaking } from '../../../lib/speech'
import type { Bi } from '../../../lib/types'

/** Shakes its child when `shake` changes to a new number (a wrong tap). */
export function Shake({ shake, children, className = '' }: { shake: number; children: ReactNode; className?: string }) {
  const controls = useAnimationControls()
  useEffect(() => {
    if (shake) void controls.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.4 } })
  }, [shake, controls])
  return (
    <motion.div animate={controls} className={className}>
      {children}
    </motion.div>
  )
}

/** Big answer buttons: a wrong one shakes and says try again, the right one turns green. */
export function Choices({ options, answer, onRight, className = 'text-4xl' }: { options: ReactNode[]; answer: number; onRight: () => void; className?: string }) {
  const [wrong, setWrong] = useState<Record<number, number>>({})
  const [done, setDone] = useState(false)
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {options.map((o, i) => (
        <Shake key={i} shake={wrong[i] ?? 0}>
          <button
            disabled={done}
            onClick={() => {
              if (i === answer) {
                setDone(true)
                playCorrect()
                onRight()
              } else {
                playTryAgain()
                setWrong((w) => ({ ...w, [i]: (w[i] ?? 0) + 1 }))
              }
            }}
            className={`lift flex min-h-16 min-w-20 items-center justify-center rounded-2xl px-4 py-1 font-extrabold shadow ${className} ${
              done && i === answer ? 'bg-leaf text-white' : wrong[i] ? 'bg-berry/15 text-ink/60' : 'bg-white'
            }`}
          >
            {o}
          </button>
        </Shake>
      ))}
    </div>
  )
}

/**
 * Runs a step's rounds one after another. `render(i, solved)` draws round i; it calls `solved()`
 * when the child has the right answer. `prompt(i)` is shown and spoken above the round.
 */
export function Rounds({ count, doneId, prompt, render }: { count: number; doneId: string; prompt: (i: number) => Bi; render: (i: number, solved: () => void) => ReactNode }) {
  const { L, N, pick } = useT()
  const say = useSay()
  const store = useStore()
  const [run, setRun] = useState(0)
  const [i, setI] = useState(0)
  const [ok, setOk] = useState(false)
  const finished = i >= count
  const text = finished ? null : prompt(i)
  const spokenKey = useRef('')
  // Read out on its own: always for Class 1, for Class 2 to 5 when the parental corner's switch is on.
  const autoSpeak = useAutoVoice('quiz', classOfId(doneId))

  useEffect(() => {
    const key = `${run}-${i}`
    if (autoSpeak && text && spokenKey.current !== key) {
      spokenKey.current = key
      say(text)
    }
  }, [run, i, text, say, autoSpeak])
  useEffect(() => () => stopSpeaking(), [])
  useEffect(() => {
    if (finished) store.markCompleted(doneId)
  }, [finished, store, doneId])

  if (finished) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-[2rem] bg-white p-6 text-center shadow">
        <motion.span animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
          <PartyPopper size={64} className="text-tiger" />
        </motion.span>
        <p className="text-3xl font-extrabold">{L('দারুণ! সব ঠিক হয়েছে।', 'Great! All done.')}</p>
        <p className="text-lg text-ink/70">{L('আবার খেলতে পারো, নয়তো "পরে" চাপো।', 'Play again, or press Next.')}</p>
        <button
          onClick={() => {
            setRun((r) => r + 1)
            setI(0)
            setOk(false)
          }}
          className="lift flex items-center gap-2 rounded-full bg-sun px-6 py-2 text-xl font-bold shadow"
        >
          <RotateCcw size={22} /> {L('আবার খেলি', 'Play again')}
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex w-full max-w-3xl items-start gap-2 rounded-3xl bg-white px-3 py-2 shadow">
        <span className="mt-1 shrink-0 rounded-full bg-cream px-3 text-lg font-bold text-ink/70">
          {N(i + 1)}/{N(count)}
        </span>
        <p className="min-w-0 flex-1 text-2xl font-bold">{pick(text!)}</p>
        <button onClick={() => say(text!)} aria-label={L('শুনি', 'Listen')} title={L('শুনি', 'Listen')} className="lift shrink-0 rounded-full bg-sky/15 p-2 text-sky">
          <Volume2 size={24} />
        </button>
      </div>
      <div key={`${run}-${i}`} className="flex w-full flex-col items-center gap-4">
        {render(i, () => setOk(true))}
      </div>
      {ok && (
        <motion.button
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={() => {
            stopSpeaking()
            setOk(false)
            setI((x) => x + 1)
          }}
          className="lift flex items-center gap-2 rounded-full bg-leaf px-6 py-3 text-xl font-bold text-white shadow"
        >
          {i + 1 < count ? L('পরের খেলা', 'Next one') : L('শেষ করি', 'Finish')} <ArrowRight size={22} />
        </motion.button>
      )}
    </div>
  )
}

/** A line of text that appears when a round is solved (an equation, a sentence). */
export const Solved = ({ children }: { children: ReactNode }) => (
  <motion.p initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-2xl bg-leaf/15 px-4 py-1 text-center text-3xl font-extrabold text-leaf">
    {children}
  </motion.p>
)

/** A rounded white board that holds a round's pictures. */
export const Board = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`w-full max-w-3xl rounded-[2rem] bg-white p-3 shadow sm:p-4 ${className}`}>{children}</div>
)

export const Emoji = ({ e, className = 'text-5xl' }: { e: string; className?: string }) => <span className={`emoji inline-block ${className}`}>{e}</span>

/** One block: a hundred square, a ten bar or a one cube. Tappable when onClick is given. */
export function Block({ place, onClick, faded }: { place: 0 | 1 | 2; onClick?: () => void; faded?: boolean }) {
  const look = ['h-12 w-12 grid grid-cols-10 grid-rows-10 bg-sky/80', 'h-14 w-3.5 grid grid-rows-10 bg-tiger/90', 'h-3.5 w-3.5 bg-leaf'][place]
  const cells = [100, 10, 0][place]
  const inner = (
    <span className={`${look} gap-px rounded-[3px] border border-ink/30 ${faded ? 'opacity-25' : ''}`}>
      {Array.from({ length: cells }, (_, k) => (
        <span key={k} className="bg-white/25" />
      ))}
    </span>
  )
  if (!onClick) return inner
  return (
    <button onClick={onClick} className="flex items-end justify-center rounded-lg p-1 hover:bg-sun/40" aria-label={['100', '10', '1'][place]}>
      {inner}
    </button>
  )
}

/** A number drawn as hundreds, tens and ones blocks. */
export function Blocks({ n, className = '' }: { n: number; className?: string }) {
  const [h, t, o] = places(n)
  return (
    <div className={`flex flex-wrap items-end justify-center gap-1.5 ${className}`}>
      {Array.from({ length: h }, (_, k) => (
        <Block key={`h${k}`} place={0} />
      ))}
      {Array.from({ length: t }, (_, k) => (
        <Block key={`t${k}`} place={1} />
      ))}
      <span className="flex max-w-16 flex-wrap items-end gap-0.5">
        {Array.from({ length: o }, (_, k) => (
          <Block key={`o${k}`} place={2} />
        ))}
      </span>
    </div>
  )
}

/** Objects in rows of five, so they stay easy to count. */
export function Objects({ e, n, className = 'text-4xl' }: { e: string; n: number; className?: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      {Array.from({ length: Math.ceil(n / 5) }, (_, r) => (
        <span key={r} className="flex gap-1">
          {Array.from({ length: Math.min(5, n - r * 5) }, (_, k) => (
            <Emoji key={k} e={e} className={className} />
          ))}
        </span>
      ))}
    </div>
  )
}
