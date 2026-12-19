/**
 * /play/practice/:id: solo practice of one of the grown-up's quizzes on this device (for example a parent
 * handing the phone to a child). Nothing is saved; each answer is marked at once, with the right answer and
 * the explanation, and a summary at the end.
 */
import { Check, CheckCircle2, CircleHelp, Clock, FastForward, Minus, NotebookPen, RotateCcw, Trophy, X, XCircle } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { Page } from '../../components/Page'
import { authMessage } from '../../components/cloud/authMessage'
import { useT } from '../../i18n/useT'
import { playCorrect, playPop, playTryAgain } from '../../lib/sfx'
import { speak } from '../../lib/speech'
import { AnswerPad } from '../components/AnswerPad'
import { HostGate } from '../components/HostGate'
import { QuestionView } from '../components/QuestionView'
import { btnMain, btnSoft, card, Center, ShowBox, TimerRing, useTick } from '../components/ui'
import { practiceReveal, practiceRound, type Round } from '../engine/practice'
import { evaluate, isValidAnswer, OPEN_MARKS } from '../engine/questions'
import { buildReport, pointsFor, responseMs } from '../engine/score'
import type { Answer, AnswerValue, QuizDoc } from '../engine/types'
import { getQuiz } from '../firebase/api'
import { MathText } from '../components/MathText'
import { SlideView } from '../components/Audience'
import { questionCount, questionNo } from '../engine/audience'

export function Practice() {
  const { L } = useT()
  return (
    <HostGate title={L('একা অনুশীলন', 'Solo practice')}>
      <PracticeLoader />
    </HostGate>
  )
}

function PracticeLoader() {
  const { id = '' } = useParams()
  const { L } = useT()
  const [quiz, setQuiz] = useState<QuizDoc | null | undefined>(undefined)
  const [error, setError] = useState('')
  useEffect(() => {
    getQuiz(id).then(setQuiz, (e) => setError(authMessage(e, L)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  if (error || quiz === null)
    return (
      <Page title={L('একা অনুশীলন', 'Solo practice')} backTo="/play/library">
        <p className="py-6 text-xl text-berry-deep">{error || L('কুইজটি পাওয়া যায়নি।', 'Quiz not found.')}</p>
      </Page>
    )
  if (!quiz)
    return (
      <Page title={L('একা অনুশীলন', 'Solo practice')} backTo="/play/library">
        <p className="py-6 text-xl">{L('লোড হচ্ছে...', 'Loading...')}</p>
      </Page>
    )
  return <PracticeRun quiz={quiz} />
}

function PracticeRun({ quiz }: { quiz: QuizDoc }) {
  const { L, N, lang } = useT()
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 2 ** 31))
  const round: Round = useMemo(() => practiceRound(quiz, seed), [quiz, seed])
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [shown, setShown] = useState<{ value: AnswerValue | undefined; at: number } | null>(null)
  // Long answers: the learner compares with the guide and marks their own answer.
  const [selfMarks, setSelfMarks] = useState<Record<number, number>>({})
  useTick(250)
  const total = round.questions.length
  const q = round.questions[i]
  const keys = useMemo(() => round.keys.map((k, j) => (selfMarks[j] === undefined ? k : { ...k, marks: { me: selfMarks[j] } })), [round, selfMarks])
  const key = keys[i]

  // Read the question aloud when it has a voice.
  useEffect(() => {
    if (q?.say) void speak(q.say.text, q.say.lang, q.say.clip ? { clipId: q.say.clip } : {})
  }, [q, i])

  const finish = (value: AnswerValue | undefined) => {
    if (shown || !q) return
    const at = Date.now()
    if (value !== undefined) {
      playPop()
      setAnswers((a) => [...a, { uid: 'me', q: i, value, at, anchor: startedAt, usedMs: 0 }])
      if (q.type === 'open') playPop()
      else if (evaluate(q, key, value, quiz.settings.partial).correct) playCorrect()
      else playTryAgain()
    }
    setShown({ value, at })
  }
  const limit = q?.time ? q.time * 1000 : null
  const left = limit === null || shown ? null : Math.max(0, startedAt + limit - Date.now())
  useEffect(() => {
    if (left === 0 && !shown) finish(undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left === 0])

  const next = () => {
    setShown(null)
    setI((x) => x + 1)
    setStartedAt(Date.now())
  }
  const again = () => {
    setSeed((s) => s + 1)
    setI(0)
    setAnswers([])
    setSelfMarks({})
    setShown(null)
    setStartedAt(Date.now())
  }

  let body: ReactNode
  if (!total)
    body = (
      <Center>
        <p className="text-2xl">{L('এই কুইজে খেলার মতো প্রশ্ন নেই।', 'This quiz has no finished questions yet.')}</p>
      </Center>
    )
  else if (i >= total) {
    const report = buildReport({
      questions: round.questions,
      keys,
      settings: quiz.settings,
      players: [{ uid: 'me', nickname: '', studentId: '', custom: '', joinedAt: 0, approved: true, removed: false }],
      answers,
      played: total,
    })
    const me = report.players[0]
    body = (
      <div className="mx-auto flex max-w-2xl flex-col gap-4 py-6" data-practice-done data-score={me.score}>
        <section className={`${card} flex flex-col items-center gap-2 text-center`}>
          <Trophy size={56} className="text-tiger-deep" />
          <h1 className="text-3xl font-extrabold">{L('অনুশীলন শেষ!', 'Practice done!')}</h1>
          <p className="text-2xl">
            {L('স্কোর', 'Score')}: <b>{N(me.score)}</b> / {N(me.max)} ({N(Math.round(me.percent))}%)
          </p>
          <p className="text-xl">{L(`${N(me.correct)}টি সঠিক, ${N(me.wrong)}টি ভুল, ${N(me.unanswered)}টি বাকি`, `${me.correct} right, ${me.wrong} wrong, ${me.unanswered} missed`)}</p>
          {me.pending > 0 && <p className="text-lg text-ink/70">{L(`${N(me.pending)}টি বড় উত্তরে নম্বর দেওয়া হয়নি`, `${me.pending} long ${me.pending === 1 ? 'answer' : 'answers'} not marked`)}</p>}
        </section>
        <ol className="flex flex-col gap-2">
          {report.questions
            .filter((r) => r.question.type !== 'slide')
            .map((r) => {
              const a = report.answers.find((x) => x.q === r.q)
              return (
                <li key={r.q} className="flex items-start gap-3 rounded-2xl bg-white p-3 shadow-sm">
                  {a?.pending ? (
                    <NotebookPen className="shrink-0 text-sky-deep" />
                  ) : a?.correct ? (
                    <CheckCircle2 className="shrink-0 text-leaf-deep" />
                  ) : a?.answered && a.points > 0 ? (
                    <CheckCircle2 className="shrink-0 text-sun" />
                  ) : (
                    <XCircle className="shrink-0 text-berry-deep" />
                  )}
                  <span className="min-w-0 flex-1">
                    <b className="block break-words">
                      {N(questionNo(round.questions, r.q))}. {r.question.prompt || r.question.segments?.join('___')}
                    </b>
                    {a?.answered && (
                      <span className="block break-words text-ink/70">
                        {L('তোমার উত্তর', 'Your answer')}: {a.text}
                      </span>
                    )}
                    {r.correctText && (
                      <span className="block break-words text-leaf-deep">
                        {r.question.type === 'open' ? L('ভালো উত্তরে থাকে', 'A good answer says') : L('সঠিক উত্তর', 'Right answer')}: {r.correctText}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 font-bold">{N(a?.points ?? 0)}</span>
                </li>
              )
            })}
        </ol>
        <button className={`${btnMain} self-center`} onClick={again}>
          <RotateCcw /> {L('আবার অনুশীলন', 'Practise again')}
        </button>
      </div>
    )
  } else if (q.type === 'slide')
    body = (
      <div className="flex flex-col items-center gap-4 py-4" data-practice-slide>
        <SlideView q={q} all />
        <button data-next className={`${btnMain} text-2xl`} onClick={next}>
          <FastForward /> {i + 1 >= total ? L('ফলাফল', 'Results') : L('এগিয়ে চলো', 'Continue')}
        </button>
      </div>
    )
  else if (shown) {
    const open = q.type === 'open'
    const self = selfMarks[i]
    const waiting = open && shown.value !== undefined && self === undefined
    const mark = shown.value === undefined || waiting ? null : evaluate(q, key, shown.value, quiz.settings.partial, 'me')
    const points = mark ? pointsFor(q, mark.fraction, mark.correct, true, responseMs({ at: shown.at, anchor: startedAt, usedMs: 0 }), quiz.settings) : 0
    const giveSelf = (m: number) => {
      setSelfMarks((s) => ({ ...s, [i]: m }))
      if (m === 1) playCorrect()
      else if (m === 0) playTryAgain()
      else playPop()
    }
    const SELF: Record<number, { on: string; icon: typeof Check; label: string }> = {
      1: { on: 'bg-leaf-deep text-white', icon: Check, label: L('ঠিক হয়েছে', 'I got it') },
      0.5: { on: 'bg-sun text-ink', icon: Minus, label: L('কিছুটা', 'Partly') },
      0: { on: 'bg-berry-deep text-white', icon: X, label: L('হয়নি', 'Not yet') },
    }
    body = (
      <div className="flex flex-col gap-4 py-4" data-feedback={waiting ? 'self' : mark?.correct ? 'right' : 'wrong'}>
        <div className="flex flex-col items-center gap-1 text-center">
          {waiting ? (
            <>
              <NotebookPen size={56} className="text-sky-deep" />
              <p className="text-3xl font-extrabold">{L('নিজের উত্তর মিলিয়ে দেখো', 'Check your own answer')}</p>
            </>
          ) : shown.value === undefined ? (
            <>
              <Clock size={56} className="text-berry-deep" />
              <p className="text-3xl font-extrabold">{L('সময় শেষ!', 'Time is up!')}</p>
            </>
          ) : mark?.correct ? (
            <>
              <CheckCircle2 size={56} className="text-leaf-deep" />
              <p className="text-3xl font-extrabold text-leaf-deep">{L('সঠিক!', 'Correct!')}</p>
            </>
          ) : (
            <>
              <XCircle size={56} className="text-berry-deep" />
              <p className="text-3xl font-extrabold">{mark && mark.fraction > 0 ? L('কিছুটা ঠিক!', 'Partly right!') : L('এবার হয়নি', 'Not this time')}</p>
            </>
          )}
          {points !== 0 && <p className="text-2xl">{points > 0 ? `+${N(points)}` : N(points)}</p>}
        </div>
        {open ? (
          <section className={`${card} mx-auto flex w-full max-w-2xl flex-col gap-3`} data-self-mark>
            <h2 className="text-2xl font-extrabold">
              <MathText text={q.prompt} />
            </h2>
            {typeof shown.value === 'string' && (
              <p className="rounded-2xl bg-cream/80 p-3 text-lg break-words whitespace-pre-wrap">
                <b className="block text-base text-ink/70">{L('তোমার উত্তর', 'Your answer')}</b>
                {shown.value}
              </p>
            )}
            {key.guide && (
              <p className="rounded-2xl bg-leaf/10 p-3 text-lg">
                <b className="flex items-center gap-1 text-base text-leaf-deep">
                  <CircleHelp size={16} /> {L('ভালো উত্তরে থাকে', 'A good answer says')}
                </b>
                {key.guide}
              </p>
            )}
            {shown.value !== undefined && (
              <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={L('নিজের উত্তরে নম্বর', 'Mark your answer')}>
                {OPEN_MARKS.map((v) => {
                  const s = SELF[v]
                  const Icon = s.icon
                  return (
                    <button
                      key={v}
                      data-self={v}
                      aria-pressed={self === v}
                      onClick={() => giveSelf(v)}
                      className={`flex h-11 items-center gap-1.5 rounded-full px-4 text-lg font-bold shadow-sm transition-colors ${self === v ? s.on : 'bg-cream text-ink/70 hover:bg-cream/60'}`}
                    >
                      <Icon size={20} /> {s.label}
                    </button>
                  )
                })}
              </div>
            )}
            {key.explanation && (
              <p className="rounded-2xl bg-sun/40 p-3 text-lg">
                <MathText text={key.explanation} />
              </p>
            )}
          </section>
        ) : (
          <QuestionView q={q} reveal={practiceReveal(q, key, i, shown.value)} />
        )}
        <button data-next className={`${btnMain} self-center text-2xl`} onClick={next}>
          <FastForward /> {i + 1 >= total ? L('ফলাফল', 'Results') : L('পরের প্রশ্ন', 'Next question')}
        </button>
      </div>
    )
  } else
    body = (
      <div className="flex flex-col gap-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-white px-4 py-1 text-lg font-bold shadow">
            {N(questionNo(round.questions, i))} / {N(questionCount(round.questions))}
          </span>
          <TimerRing left={left} total={limit} size={72} />
        </div>
        <h1 className="text-center text-3xl font-extrabold">{q.prompt || (q.type === 'blanks' ? L('শূন্যস্থান পূরণ করো', 'Fill in the blanks') : '')}</h1>
        {q.hint && (
          <p className="text-center text-lg text-ink/70">
            {L('ইঙ্গিত', 'Hint')}: {q.hint}
          </p>
        )}
        <ShowBox q={q} />
        <AnswerPad key={`${seed}-${i}`} q={q} onAnswer={(v) => isValidAnswer(q, v) && finish(v)} busy={false} solo />
      </div>
    )

  return (
    <Page title={quiz.title} backTo="/play/library">
      <div data-practice data-q={i} lang={lang}>
        {i < total && (
          <p className="mt-2 text-center text-ink/70">
            {L('একা অনুশীলন: কিছুই জমা হয় না।', 'Solo practice: nothing is saved.')}{' '}
            <button className={`${btnSoft} ml-2 px-3 py-1 text-base`} onClick={again}>
              <RotateCcw size={16} /> {L('আবার শুরু', 'Start over')}
            </button>
          </p>
        )}
        {body}
      </div>
    </Page>
  )
}
