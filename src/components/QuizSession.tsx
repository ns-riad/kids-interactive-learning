import { ArrowRight, RotateCcw, Star, Volume2, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { RatingChip } from './rating/RatingChip'
import type { BookId, Choice, QuizItem } from '../content/curriculum/types'
import { bookById } from '../content/curriculum'
import { useT } from '../i18n/useT'
import { attemptsFor } from '../lib/grades'
import { useKid, useProfile, useStore } from '../lib/progress/ProgressContext'
import { playTryAgain } from '../lib/sfx'
import { speak, stopSpeaking } from '../lib/speech'
import { gradeFor, requeueIndex, starsFor, XP_AFTER_RETRY, XP_FIRST_TRY } from '../lib/srs'
import { useCelebrate } from './Celebrate'
import { GradeBadge } from './GradeBadge'
import { Mascot } from './Mascot'
import { PicView } from './PicView'
import { shuffle } from './Quiz'
import { QuizHistory } from './QuizHistory'
import { activity } from '../lib/analytics/activity'

/** Answer columns on a wider screen: one row for up to 4 answers, then rows of 3 or 4. */
const choiceColumns = (n: number) => (n <= 4 ? Math.max(n, 2) : n % 3 === 0 || n === 5 ? 3 : 4)

const bookOf = (item: QuizItem) => item.id.split(':')[0] as BookId

function ChoiceView({ choice, book, big }: { choice: Choice; book: BookId; big: boolean }) {
  return (
    <span className="flex flex-col items-center gap-1">
      {choice.pic && <PicView pic={choice.pic} book={book} className={big ? 'h-24 w-32 sm:h-28 sm:w-36' : 'h-16 w-20'} emojiClass={big ? 'text-6xl' : 'text-5xl'} />}
      {choice.text && <span className={choice.pic ? 'text-2xl sm:text-3xl' : choice.text.length <= 2 ? 'text-6xl' : 'text-3xl sm:text-4xl'}>{choice.text}</span>}
    </span>
  )
}

/**
 * One quiz: questions in a queue. A wrong answer wobbles, the child tries again, and the
 * question comes back 2 or 3 questions later. Only the first answer to each question
 * counts for spaced repetition and the score.
 */
export function QuizSession({
  items,
  lessonId,
  onDone,
  onRestart,
}: {
  items: QuizItem[]
  /** null for the daily review. */
  lessonId: string | null
  onDone: () => void
  onRestart?: () => void
}) {
  const { t, L, N } = useT()
  const store = useStore()
  const kid = useKid()
  const profile = useProfile()
  const celebrate = useCelebrate()
  const [queue, setQueue] = useState<QuizItem[]>(items)
  const [pos, setPos] = useState(0)
  const [wrong, setWrong] = useState<Set<number>>(new Set())
  const [solved, setSolved] = useState(false)
  /** First answer to each question: right (true) or wrong (false). */
  const [answers, setAnswers] = useState<Record<string, boolean>>({})
  const [xp, setXp] = useState(0)
  const recorded = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const finished = pos >= queue.length
  const item = queue[pos] as QuizItem | undefined

  // Choices in a new order every time a question appears (the same question can come twice).
  const order = useMemo(() => (item ? shuffle(item.choices.map((_, i) => i)) : []), [item])

  const sayPrompt = useCallback(() => {
    if (item?.say) void speak(item.say.text, item.say.lang, { clipId: item.say.clip })
  }, [item])

  const itemClass = item ? (bookById(bookOf(item))?.classNo ?? (item.id.startsWith('pre:') ? 0 : (profile?.classNo ?? 0))) : 0
  const autoSpeak = itemClass <= 1

  useEffect(() => {
    if (!finished && autoSpeak) sayPrompt()
  }, [pos, finished, autoSpeak, sayPrompt])

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
      stopSpeaking()
    },
    [],
  )

  const next = () => {
    window.clearTimeout(timer.current)
    stopSpeaking()
    setWrong(new Set())
    setSolved(false)
    setPos((p) => p + 1)
  }

  // Record the result once, when the last question is done.
  useEffect(() => {
    if (!finished || recorded.current) return
    recorded.current = true
    const all = Object.values(answers)
    store.finishQuiz(lessonId, { asked: all.length, firstTry: all.filter(Boolean).length, xp })
  }, [finished, lessonId, store, answers, xp])

  const choose = (choiceIndex: number) => {
    if (!item || solved) return
    const first = !(item.id in answers)
    if (choiceIndex === item.answer) {
      if (first) setAnswers((a) => ({ ...a, [item.id]: true }))
      setXp((x) => x + (first ? XP_FIRST_TRY : XP_AFTER_RETRY))
      store.answer(item.id, true, first)
      setSolved(true)
      celebrate(lessonId ?? 'review')
      timer.current = window.setTimeout(next, 1800)
    } else {
      playTryAgain()
      setWrong((w) => new Set(w).add(choiceIndex))
      if (first) {
        setAnswers((a) => ({ ...a, [item.id]: false }))
        store.answer(item.id, false, true)
        activity.wrongChoice(item.id, choiceIndex)
        // Ask it again a little later.
        setQueue((q) => {
          const copy = [...q]
          copy.splice(requeueIndex(pos + 1, q.length), 0, item)
          return copy
        })
      }
    }
  }

  if (finished) {
    const all = Object.values(answers)
    const right = all.filter(Boolean).length
    const accuracy = all.length ? right / all.length : 0
    const stars = starsFor(accuracy)
    const missed = all.length - right
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <Mascot size={110} say={accuracy >= 0.6 ? L('দারুণ খেলেছো!', 'Great playing!') : L('ভালো চেষ্টা! আবার খেলি?', 'Good try! Shall we play again?')} mood="wow" />
        <div className="flex gap-2" aria-label={`${stars} stars`}>
          {[1, 2, 3].map((s) => (
            <motion.span key={s} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: s * 0.2 }}>
              <Star size={64} className={s <= stars ? 'text-sun' : 'text-ink/15'} fill="currentColor" strokeWidth={1.2} />
            </motion.span>
          ))}
        </div>
        <RatingChip />
        <div className="grid w-full max-w-md grid-cols-3 gap-3">
          <Stat label={L('প্রথমবারেই ঠিক', 'Right first time')} value={`${N(right)}/${N(all.length)}`} />
          <Stat label={L('পয়েন্ট', 'Points')} value={`+${N(xp)}`} icon={<Zap size={18} className="text-tiger" />} />
          <Stat label={L('গ্রেড', 'Grade')} value={gradeFor(accuracy)} />
        </div>
        {missed > 0 && (
          <p className="max-w-md text-lg text-ink/70">
            {L(`${N(missed)}টি প্রশ্ন কাল আবার আসবে, যেন ভালো করে মনে থাকে।`, `${missed} question${missed > 1 ? 's' : ''} will come back tomorrow, to help you remember.`)}
          </p>
        )}
        <div className="w-full max-w-2xl">
          <QuizHistory kid={kid} lessonId={lessonId} />
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {onRestart && (
            <button onClick={onRestart} className="lift flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xl font-bold shadow">
              <RotateCcw size={22} /> {L('আবার খেলি', 'Play again')}
            </button>
          )}
          <button onClick={onDone} className="lift flex items-center gap-2 rounded-full bg-tiger px-8 py-3 text-xl font-bold text-white shadow">
            {L('এগিয়ে যাই', 'Continue')} <ArrowRight size={22} />
          </button>
        </div>
      </div>
    )
  }

  if (!item) return null
  const book = bookOf(item)
  const hasPics = item.choices.some((c) => c.pic)

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      {Object.keys(answers).length === 0 && <LastTime kid={kid} lessonId={lessonId} />}
      <div className="h-4 w-full overflow-hidden rounded-full bg-white shadow-inner" role="progressbar" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={pos}>
        <motion.div className="h-full rounded-full bg-leaf" animate={{ width: `${(pos / queue.length) * 100}%` }} />
      </div>
      <div className="flex w-full flex-col items-center gap-3 rounded-[2rem] bg-white p-4 shadow-md sm:p-5">
        <p className="text-center text-2xl font-bold">{L(item.prompt.bn, item.prompt.en)}</p>
        {item.show && (
          <div className="flex flex-col items-center">
            {item.show.pic && <PicView pic={item.show.pic} book={book} className="h-36 w-52 sm:h-44 sm:w-64" emojiClass="text-8xl" />}
            {item.show.text && <p className="text-center text-3xl font-bold sm:text-4xl">{item.show.text}</p>}
          </div>
        )}
        {item.say && (
          <button onClick={sayPrompt} className="lift flex items-center gap-2 rounded-full bg-sun px-5 py-2 text-xl font-bold shadow">
            <Volume2 size={22} /> {t('listen')}
          </button>
        )}
      </div>
      {/* As many columns as answers (up to 4, then rows of 3 or 4) across the full width; a row that is not full is centred. */}
      <div className="quiz-choices w-full" style={{ '--n': choiceColumns(item.choices.length) } as CSSProperties}>
        {order.map((ci) => {
          const isWrong = wrong.has(ci)
          const isRight = solved && ci === item.answer
          return (
            <motion.button
              key={`${pos}-${ci}`}
              data-choice={ci}
              onClick={() => choose(ci)}
              animate={isWrong ? { x: [0, -10, 10, -6, 6, 0] } : isRight ? { scale: [1, 1.15, 1.06] } : {}}
              transition={{ duration: 0.45 }}
              whileTap={{ scale: 0.93 }}
              whileHover={solved ? undefined : { y: -4 }}
              className={`flex items-center justify-center rounded-3xl p-3 font-extrabold shadow-[0_6px_0_rgba(0,0,0,0.12)] ${hasPics ? 'min-h-36' : 'min-h-28'} ${
                isRight ? 'bg-leaf text-white' : isWrong ? 'bg-ink/10 opacity-50' : 'bg-white'
              }`}
            >
              <ChoiceView choice={item.choices[ci]} book={book} big={hasPics} />
            </motion.button>
          )
        })}
      </div>
      {solved && (
        <button onClick={next} className="lift flex items-center gap-2 rounded-full bg-tiger px-8 py-3 text-2xl font-bold text-white shadow">
          {t('next')} <ArrowRight size={24} strokeWidth={2.6} />
        </button>
      )}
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

/** Before the first answer: how the last try went, so the child can try to beat it. */
function LastTime({ kid, lessonId }: { kid: ReturnType<typeof useKid>; lessonId: string | null }) {
  const { L, N } = useT()
  const tries = attemptsFor(kid, lessonId)
  if (tries.length === 0) return null
  const last = tries[0]
  const best = tries.reduce((b, t) => (t.accuracy > b.accuracy ? t : b), last)
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-full bg-white/70 px-4 py-1 text-lg shadow-sm">
      <span className="flex items-center gap-1">
        {L('গতবার', 'Last time')}: {N(last.firstTry)}/{N(last.asked)} <GradeBadge grade={last.grade} size={24} />
      </span>
      <span className="flex items-center gap-1">
        {L('সেরা', 'Best')}: <GradeBadge grade={best.grade} size={24} />
      </span>
      <span className="text-ink/60">{L(`${N(tries.length)} বার খেলা হয়েছে`, `${tries.length} tries`)}</span>
    </div>
  )
}
