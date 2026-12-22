import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  FlaskConical,
  House,
  Lightbulb,
  Package,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
  Star,
  Users,
  Volume2,
  Wrench,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Page } from '../../components/Page'
import { PageLoading } from '../../components/PageGuard'
import { shuffle } from '../../components/Quiz'
import { doneKey, infoById, lessonOf, loadClass } from '../../content/science'
import { buildKey, labFor } from '../../content/science/labs'
import { simById } from '../../content/science/sims'
import type { Experiment, SciQuestion } from '../../content/science/types'
import { useT } from '../../i18n/useT'
import { useKid, useStore } from '../../lib/progress/ProgressContext'
import { activity } from '../../lib/analytics/activity'
import { rating } from '../../lib/rating/live'
import { playCorrect, playTryAgain } from '../../lib/sfx'
import { speak, stopSpeaking } from '../../lib/speech'
import { useAutoVoice, useLearnerClass } from '../../lib/autoVoice'
import type { Bi } from '../../lib/types'
import { scenes } from '../scenes'

/** One experiment, as a 5E page: Engage, Predict, Watch (steps), Explain, then Build it, the simulator and Try at home. */
export function ExperimentPage({ id }: { id: string }) {
  const { pick } = useT()
  const info = infoById(id)
  const [list, setList] = useState<Experiment[] | null>(null)
  useEffect(() => {
    if (info) void loadClass(info.classNo).then(setList)
  }, [info])
  useEffect(() => () => stopSpeaking(), [])
  if (!info) return <Navigate to="/science" replace />
  const exp = list?.find((e) => e.id === id)
  const next = list && exp ? list[list.indexOf(exp) + 1] : undefined
  const extras = list && exp ? list.filter((e) => e.extraOf === exp.id) : []
  return (
    <Page title={pick(info.title)} backTo={`/science?class=${info.classNo}`}>
      {exp ? <Body exp={exp} next={next} extras={extras} /> : <PageLoading />}
    </Page>
  )
}

function Card({ n, title, icon, children, dim = false }: { n?: number; title: string; icon: ReactNode; children: ReactNode; dim?: boolean }) {
  const { N } = useT()
  return (
    <section className={`mt-4 rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.06)] sm:p-6 ${dim ? 'opacity-60' : ''}`}>
      <h2 className="flex items-center gap-2 text-xl font-extrabold sm:text-2xl">
        {n !== undefined && <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-leaf text-lg text-white">{N(n)}</span>}
        {icon}
        {title}
      </h2>
      {children}
    </section>
  )
}

/** Choices in a shuffled order that stays put while the page is open. Index 0 of `choices` is the right one. */
function useOrder(q: SciQuestion) {
  return useMemo(() => shuffle(q.choices.map((_, i) => i)), [q])
}

function Body({ exp, next, extras }: { exp: Experiment; next?: Experiment; extras: Experiment[] }) {
  const { L, N, pick, lang } = useT()
  const store = useStore()
  const kid = useKid()
  const reduce = useReducedMotion()
  const seenBefore = !!kid?.completed[doneKey.watched(exp.id)]
  const [guess, setGuess] = useState<number | null>(null)
  const [step, setStep] = useState(0)
  const [watched, setWatched] = useState(false)
  const order = useOrder(exp.predict)
  const where = exp.source ?? exp.near!
  const lesson = lessonOf(where)
  const parent = exp.extraOf ? infoById(exp.extraOf) : undefined
  const sim = exp.sim ? simById(exp.sim) : undefined
  const last = exp.steps.length - 1
  const Scene = scenes[exp.scene]
  const canWatch = guess !== null || seenBefore
  const say = (b: Bi) => void speak(b[lang], lang)

  // The guess question is read out when the page opens, and each Watch step as it appears (parental switch).
  const autoSpeak = useAutoVoice('science', useLearnerClass())
  useEffect(() => {
    if (autoSpeak && guess === null && !seenBefore) void speak(exp.predict.prompt[lang], lang)
  }, [exp, lang, guess, seenBefore, autoSpeak])
  useEffect(() => {
    if (autoSpeak && canWatch) void speak(exp.steps[step].say[lang], lang)
  }, [exp, lang, step, canWatch, autoSpeak])
  useEffect(() => () => stopSpeaking(), [])

  const choose = (i: number) => {
    // A prediction counts for the rating only once the child has seen the result before, so a first guess is never punished.
    if (seenBefore && guess === null) rating.science(`sci-${exp.id}:0`, i === 0)
    setGuess(i)
    store.markCompleted(doneKey.predicted(exp.id))
  }
  const go = (to: number) => {
    const t = Math.max(0, Math.min(last, to))
    setStep(t)
    if (t === last && !watched) {
      setWatched(true)
      store.markCompleted(doneKey.watched(exp.id))
    }
  }

  return (
    <div className="pb-8">
      {/* Engage */}
      <section className="mt-3 rounded-[2rem] bg-gradient-to-br from-leaf to-sky p-5 text-white shadow-[0_8px_0_rgba(0,0,0,0.1)] sm:p-6">
        <p className="flex items-start gap-3 text-xl leading-snug font-extrabold sm:text-2xl">
          <Lightbulb size={30} className="mt-0.5 shrink-0" />
          {pick(exp.question)}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to={`/science?class=${exp.classNo}`} className="lift inline-flex min-h-11 items-center gap-2 rounded-full bg-white/20 px-4 text-base font-bold">
            <FlaskConical size={18} />
            {L('বিজ্ঞান ল্যাব', 'Science Lab')}
          </Link>
          <Link to={`/book/${where.bookId}/page/${where.page}`} className="lift inline-flex min-h-11 items-center gap-2 rounded-full bg-white/20 px-4 text-base font-bold">
            <BookOpen size={18} />
            {lesson ? L(`বই: অধ্যায় ${N(lesson.no)}, পৃষ্ঠা ${N(where.page)}`, `Book: chapter ${lesson.no}, page ${where.page}`) : L(`বইয়ের পৃষ্ঠা ${N(where.page)}`, `Book page ${where.page}`)}
          </Link>
        </div>
        {!exp.source && (
          <p className="mt-3 flex flex-wrap items-center gap-2 text-base font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 text-ink">
              <Sprout size={16} /> {L('বাড়তি পরীক্ষা', 'Extra experiment')}
            </span>
            {parent ? (
              <Link to={`/science/${parent.id}`} className="underline decoration-white/50 underline-offset-4 hover:decoration-white">
                {L(`বইয়ের পরীক্ষা থেকে: ${parent.title.bn}`, `Grows from the book experiment: ${parent.title.en}`)}
              </Link>
            ) : (
              <span>{L('বইয়ে নেই, কিন্তু বইয়ের এই পাঠের সাথে মেলে।', 'Not in the book, but it goes with this lesson.')}</span>
            )}
          </p>
        )}
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.06)] sm:p-5">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Package size={20} className="text-tiger" /> {L('যা লাগবে', 'You need')}
          </h2>
          <ul className="mt-2 flex flex-col gap-1.5 text-base">
            {exp.materials.map((m) => (
              <li key={m.en} className="flex gap-2">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-tiger" />
                {pick(m)}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.06)] sm:p-5">
          <h2 className="flex flex-wrap items-center gap-2 text-lg font-extrabold">
            <ShieldCheck size={20} className="text-berry" /> {L('নিরাপত্তা', 'Safety')}
            <span className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm ${exp.safety.grownUp ? 'bg-berry/15 text-berry-deep' : 'bg-leaf/15 text-leaf-deep'}`}>
              <Users size={14} /> {exp.safety.grownUp ? L('বড়দের সাথে', 'With a grown-up') : L('নিজে করা যায়', 'On your own')}
            </span>
          </h2>
          <ul className="mt-2 flex flex-col gap-1.5 text-base">
            {exp.safety.notes.map((m) => (
              <li key={m.en} className="flex gap-2">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-berry" />
                {pick(m)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Predict */}
      <Card n={1} title={L('আগে অনুমান করি', 'Guess first')} icon={null}>
        <div className="mt-2 flex items-start gap-2">
          <p className="text-lg font-bold">{pick(exp.predict.prompt)}</p>
          <button onClick={() => say(exp.predict.prompt)} aria-label={L('শুনি', 'Listen')} className="lift flex size-10 shrink-0 items-center justify-center rounded-full bg-cream text-sky-deep">
            <Volume2 size={20} />
          </button>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {order.map((i) => (
            <button
              key={i}
              onClick={() => choose(i)}
              aria-pressed={guess === i}
              className={`lift min-h-12 rounded-2xl border-2 px-3 py-2 text-left text-base font-bold transition-colors ${guess === i ? 'border-grape bg-grape/10 text-grape-deep' : 'border-ink/10 bg-cream/60'}`}
            >
              {pick(exp.predict.choices[i])}
            </button>
          ))}
        </div>
        {guess !== null && <p className="mt-2 text-base text-ink/60">{L('দারুণ! এবার দেখি আসলে কী ঘটে।', 'Great! Now watch what really happens.')}</p>}
      </Card>

      {/* Watch */}
      <Card n={2} title={L('দেখি', 'Watch')} icon={null} dim={!canWatch}>
        {!canWatch ? (
          <p className="mt-2 text-base text-ink/60">{L('আগে একটি অনুমান বেছে নাও, তারপর দেখা শুরু হবে।', 'Pick a guess first, then the experiment starts.')}</p>
        ) : (
          <>
            <div className="mx-auto mt-3 max-w-xl overflow-hidden rounded-3xl border-2 border-ink/5 bg-[#fbfdff]">
              <svg viewBox="0 0 320 200" className="sci-stage block h-auto w-full" role="img" aria-label={pick(exp.steps[step].say)}>
                {Scene && <Scene s={exp.steps[step].scene} L={L} N={N} />}
              </svg>
            </div>
            <div className="mx-auto mt-3 max-w-xl">
              <div className="flex items-center justify-between gap-2 text-sm font-bold text-ink/50">
                <span>{L(`ধাপ ${N(step + 1)}/${N(exp.steps.length)}`, `Step ${step + 1} of ${exp.steps.length}`)}</span>
                <span className="flex gap-1" aria-hidden>
                  {exp.steps.map((_, i) => (
                    <span key={i} className={`h-2 rounded-full transition-all ${i === step ? 'w-6 bg-leaf' : i < step ? 'w-2 bg-leaf/50' : 'w-2 bg-ink/15'}`} />
                  ))}
                </span>
              </div>
              <motion.p key={step} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-2 min-h-[4.5rem] text-lg leading-relaxed sm:text-xl" aria-live="polite">
                {pick(exp.steps[step].say)}
              </motion.p>
              <div className="mt-3 grid grid-cols-[auto_auto_1fr] gap-2">
                <button
                  onClick={() => go(step - 1)}
                  disabled={step === 0}
                  aria-label={L('আগের ধাপ', 'Previous step')}
                  className="lift flex size-12 items-center justify-center rounded-full bg-cream disabled:opacity-40"
                >
                  <ChevronLeft size={24} />
                </button>
                <button onClick={() => say(exp.steps[step].say)} aria-label={L('শুনি', 'Listen')} className="lift flex size-12 items-center justify-center rounded-full bg-cream text-sky-deep">
                  <Volume2 size={22} />
                </button>
                <button
                  onClick={() => go(step + 1)}
                  disabled={step === last}
                  className="lift flex min-h-12 items-center justify-center gap-2 rounded-full bg-leaf px-5 text-lg font-extrabold text-white disabled:opacity-40"
                >
                  {step === last ? L('শেষ ধাপ', 'Last step') : L('পরের ধাপ', 'Next step')} <ChevronRight size={22} />
                </button>
              </div>
            </div>
            {(watched || (seenBefore && step === last)) && (
              <div className="mx-auto mt-4 max-w-xl rounded-3xl bg-sun/20 p-4">
                <h3 className="flex items-center gap-2 text-lg font-extrabold">
                  <Lightbulb size={20} className="text-tiger" /> {L('কেন এমন হলো?', 'Why did this happen?')}
                </h3>
                <p className="mt-1 text-base leading-relaxed sm:text-lg">{pick(exp.result)}</p>
                {guess !== null && (
                  <p className={`mt-2 text-base font-bold ${guess === 0 ? 'text-leaf-deep' : 'text-sky-deep'}`}>
                    {guess === 0
                      ? L('তোমার অনুমান ঠিক ছিল!', 'Your guess was right!')
                      : L(`তোমার অনুমান ছিল: ${exp.predict.choices[guess].bn}। এখন জানলে আসলে কী ঘটে।`, `You guessed: ${exp.predict.choices[guess].en}. Now you know what really happens.`)}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </Card>

      {/* Explain */}
      <Card n={3} title={L('ব্যাখ্যা করি', 'Explain')} icon={null} dim={!(watched || seenBefore)}>
        {watched || seenBefore ? (
          <Explain exp={exp} next={next} />
        ) : (
          <p className="mt-2 text-base text-ink/60">{L('পরীক্ষাটি শেষ পর্যন্ত দেখলে প্রশ্নগুলো খুলবে।', 'Watch the experiment to the end to open the questions.')}</p>
        )}
      </Card>

      {sim && labFor(sim.id) && (
        <Link to={`/science/sims/${sim.id}/build`} className="lift mt-4 flex items-center gap-3 rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.06)] sm:p-5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-grape/15 text-grape">
            {kid?.completed[buildKey(sim.id)] ? <CircleCheck size={26} className="text-leaf" /> : <Wrench size={26} />}
          </span>
          <span className="flex-1">
            <span className="block text-lg font-extrabold sm:text-xl">{L('নিজে সাজাও', 'Build it')}</span>
            <span className="block text-base text-ink/70">
              {L('টেবিলে ঠিক জিনিস ঠিক জায়গায় রাখো, তারপর সিমুলেটরে চালাও।', 'Put the right things in the right places on the bench, then run it in the simulator.')}
            </span>
          </span>
          <ArrowRight size={24} className="shrink-0 text-ink/50" />
        </Link>
      )}

      {sim && (
        <Link to={`/science/sims/${sim.id}`} className="lift mt-4 flex items-center gap-3 rounded-[2rem] bg-gradient-to-r from-grape to-sky p-4 text-white shadow-[0_6px_0_rgba(0,0,0,0.08)] sm:p-5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <SlidersHorizontal size={26} />
          </span>
          <span className="flex-1">
            <span className="block text-lg font-extrabold sm:text-xl">{L('সিমুলেটরে নিজে করে দেখো', 'Try it yourself in the simulator')}</span>
            <span className="block text-base opacity-90">
              {pick(sim.title)} · {pick(sim.blurb)}
            </span>
          </span>
          <ArrowRight size={24} className="shrink-0" />
        </Link>
      )}

      {extras.length > 0 && (
        <section className="mt-4 rounded-[2rem] bg-white p-4 shadow-[0_6px_0_rgba(0,0,0,0.06)] sm:p-5">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Sprout size={20} className="text-leaf" /> {L('আরও মজার পরীক্ষা', 'More fun from this experiment')}
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {extras.map((x) => (
              <Link key={x.id} to={`/science/${x.id}`} className="lift inline-flex min-h-11 items-center gap-2 rounded-full bg-sun/30 px-4 text-base font-bold">
                <Sprout size={16} className="text-tiger" /> {pick(x.title)}
              </Link>
            ))}
          </div>
        </section>
      )}

      <HomeCard exp={exp} />
    </div>
  )
}

/** Try at home: where the child stands, and the way in. */
function HomeCard({ exp }: { exp: Experiment }) {
  const { L, N } = useT()
  const kid = useKid()
  const rec = kid?.science?.[exp.id]
  if (!exp.home)
    return (
      <p className="mt-4 flex items-center justify-center gap-2 text-center text-base text-ink/55">
        <ShieldCheck size={18} className="shrink-0" /> {L('এই পরীক্ষাটি শুধু দেখার জন্য: এতে আগুন বা বিপজ্জনক জিনিস লাগে।', 'This one is for watching only: it needs fire or something unsafe at home.')}
      </p>
    )
  const status = rec?.doneAt
    ? L('করা হয়েছে, খাতায় লেখা আছে', 'Done and in your notebook')
    : rec?.homeAt
      ? L('শুরু করেছ: ফলাফল লেখা বাকি', 'Started: the result is still to record')
      : L('বাড়িতে সত্যি করে দেখো', 'Do it for real at home')
  return (
    <Link to={`/science/${exp.id}/home`} className="lift mt-4 flex items-center gap-3 rounded-[2rem] bg-gradient-to-r from-tiger to-sun p-4 text-white shadow-[0_6px_0_rgba(0,0,0,0.08)] sm:p-5">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/25">{rec?.doneAt ? <CircleCheck size={26} /> : <House size={26} />}</span>
      <span className="flex-1">
        <span className="block text-lg font-extrabold sm:text-xl">{L('বাড়িতে করি', 'Try at home')}</span>
        <span className="block text-base font-bold opacity-95">
          {status}
          {exp.home.days ? L(` · ${N(exp.home.days)} দিন লাগে`, ` · takes ${exp.home.days} days`) : ''}
          {exp.home.grownUp ? L(' · বড়দের সাথে', ' · with a grown-up') : ''}
        </span>
      </span>
      <ArrowRight size={24} className="shrink-0" />
    </Link>
  )
}

/** The Explain questions, one at a time: a wrong pick shakes and the child tries again. */
function Explain({ exp, next }: { exp: Experiment; next?: Experiment }) {
  const { L, N, pick } = useT()
  const store = useStore()
  const [at, setAt] = useState(0)
  const [firstTry, setFirstTry] = useState(0)
  const [wrong, setWrong] = useState<Set<number>>(new Set())
  const [solved, setSolved] = useState(false)
  const [round, setRound] = useState(0)
  const total = exp.explain.length
  const finished = at >= total

  useEffect(() => {
    if (!finished) return
    store.markCompleted(doneKey.explained(exp.id))
    store.science(exp.id, { best: firstTry, of: total })
    rating.scienceDone()
  }, [finished, store, exp.id, firstTry, total])

  if (finished) {
    return (
      <div className="mt-3 flex flex-col items-center gap-3 text-center">
        <span className="flex gap-1" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <Star key={i} size={34} className={i < firstTry ? 'fill-sun text-sun' : 'text-ink/20'} />
          ))}
        </span>
        <p className="text-lg font-extrabold">{L(`${N(total)}টি প্রশ্নের ${N(firstTry)}টি প্রথমবারেই ঠিক!`, `${firstTry} of ${total} right on the first try!`)}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              setAt(0)
              setFirstTry(0)
              setWrong(new Set())
              setSolved(false)
              setRound((r) => r + 1)
            }}
            className="lift flex min-h-12 items-center gap-2 rounded-full bg-cream px-5 text-base font-bold"
          >
            <RotateCcw size={20} /> {L('আবার করি', 'Try again')}
          </button>
          <Link to={`/science?class=${exp.classNo}`} className="lift flex min-h-12 items-center gap-2 rounded-full bg-cream px-5 text-base font-bold">
            <CircleCheck size={20} /> {L('বিজ্ঞান ল্যাবে ফিরি', 'Back to Science Lab')}
          </Link>
          {next && (
            <Link to={`/science/${next.id}`} className="lift flex min-h-12 items-center gap-2 rounded-full bg-leaf px-5 text-base font-extrabold text-white">
              {L('পরের পরীক্ষা', 'Next experiment')} <ArrowRight size={20} />
            </Link>
          )}
        </div>
      </div>
    )
  }

  const q = exp.explain[at]
  return (
    <Question
      key={`${round}-${at}`}
      q={q}
      label={L(`প্রশ্ন ${N(at + 1)}/${N(total)}`, `Question ${at + 1} of ${total}`)}
      wrong={wrong}
      solved={solved}
      onPick={(i) => {
        if (solved) return
        // Only the first pick of the first round counts for the rating (a retry of the same questions does not).
        if (wrong.size === 0 && round === 0) {
          const itemId = `sci-${exp.id}:${at + 1}`
          rating.science(itemId, i === 0)
          activity.science(itemId, i === 0)
          if (i !== 0) activity.wrongChoice(itemId, i)
        }
        if (i === 0) {
          playCorrect()
          setSolved(true)
          if (wrong.size === 0) setFirstTry((f) => f + 1)
        } else {
          playTryAgain()
          setWrong((w) => new Set(w).add(i))
        }
      }}
      onNext={() => {
        setAt((a) => a + 1)
        setWrong(new Set())
        setSolved(false)
      }}
      nextLabel={at + 1 < total ? L('পরের প্রশ্ন', 'Next question') : L('শেষ', 'Finish')}
      pick={pick}
    />
  )
}

function Question({
  q,
  label,
  wrong,
  solved,
  onPick,
  onNext,
  nextLabel,
  pick,
}: {
  q: SciQuestion
  label: string
  wrong: Set<number>
  solved: boolean
  onPick: (i: number) => void
  onNext: () => void
  nextLabel: string
  pick: (b: Bi) => string
}) {
  const order = useOrder(q)
  const reduce = useReducedMotion()
  const { L, lang } = useT()
  // Each Explain question is read out when it appears (parental switch).
  const autoSpeak = useAutoVoice('science', useLearnerClass())
  useEffect(() => {
    if (autoSpeak) void speak(q.prompt[lang], lang)
  }, [q, lang, autoSpeak])
  return (
    <div className="mt-2">
      <p className="text-sm font-bold text-ink/50">{label}</p>
      <div className="mt-1 flex items-start gap-2">
        <p className="text-lg font-bold">{pick(q.prompt)}</p>
        <button onClick={() => void speak(q.prompt[lang], lang)} aria-label={L('শুনি', 'Listen')} className="lift flex size-10 shrink-0 items-center justify-center rounded-full bg-cream text-sky-deep">
          <Volume2 size={20} />
        </button>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {order.map((i) => {
          const isWrong = wrong.has(i)
          const isRight = solved && i === 0
          return (
            <motion.button
              key={i}
              onClick={() => onPick(i)}
              disabled={isWrong || solved}
              animate={isWrong && !reduce ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
              transition={{ duration: 0.4 }}
              className={`min-h-12 rounded-2xl border-2 px-3 py-2 text-left text-base font-bold transition-colors ${
                isRight ? 'border-leaf bg-leaf/15 text-leaf-deep' : isWrong ? 'border-berry/40 bg-berry/10 text-berry-deep line-through' : 'lift border-ink/10 bg-cream/60'
              }`}
            >
              {pick(q.choices[i])}
            </motion.button>
          )
        })}
      </div>
      {solved && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-base font-extrabold text-leaf-deep">
            <CircleCheck size={20} /> {q.why ? pick(q.why) : pick({ bn: 'ঠিক!', en: 'Right!' })}
          </p>
          <button onClick={onNext} className="lift flex min-h-12 items-center gap-2 rounded-full bg-leaf px-5 text-base font-extrabold text-white">
            {nextLabel} <ArrowRight size={20} />
          </button>
        </div>
      )}
    </div>
  )
}
