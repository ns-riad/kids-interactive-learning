/**
 * /play/practice/:id: solo practice of one of the grown-up's quizzes on this device (for example a parent
 * handing the phone to a child). Nothing is saved; each answer is marked at once, with the right answer and
 * the explanation, and a summary at the end.
 */
import { CheckCircle2, Clock, FastForward, RotateCcw, Trophy, XCircle } from 'lucide-react'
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
import { evaluate, isValidAnswer } from '../engine/questions'
import { buildReport, pointsFor, responseMs } from '../engine/score'
import type { Answer, AnswerValue, QuizDoc } from '../engine/types'
import { getQuiz } from '../firebase/api'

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
        <p className="py-6 text-xl text-berry">{error || L('কুইজটি পাওয়া যায়নি।', 'Quiz not found.')}</p>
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
  useTick(250)
  const total = round.questions.length
  const q = round.questions[i]
  const key = round.keys[i]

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
      if (evaluate(q, key, value, quiz.settings.partial).correct) playCorrect()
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
      keys: round.keys,
      settings: quiz.settings,
      players: [{ uid: 'me', nickname: '', studentId: '', custom: '', joinedAt: 0, approved: true, removed: false }],
      answers,
      played: total,
    })
    const me = report.players[0]
    body = (
      <div className="mx-auto flex max-w-2xl flex-col gap-4 py-6" data-practice-done data-score={me.score}>
        <section className={`${card} flex flex-col items-center gap-2 text-center`}>
          <Trophy size={56} className="text-tiger" />
          <h1 className="text-3xl font-extrabold">{L('অনুশীলন শেষ!', 'Practice done!')}</h1>
          <p className="text-2xl">
            {L('স্কোর', 'Score')}: <b>{N(me.score)}</b> / {N(me.max)} ({N(Math.round(me.percent))}%)
          </p>
          <p className="text-xl">{L(`${N(me.correct)}টি সঠিক, ${N(me.wrong)}টি ভুল, ${N(me.unanswered)}টি বাকি`, `${me.correct} right, ${me.wrong} wrong, ${me.unanswered} missed`)}</p>
        </section>
        <ol className="flex flex-col gap-2">
          {report.questions.map((r) => {
            const a = report.answers.find((x) => x.q === r.q)
            return (
              <li key={r.q} className="flex items-start gap-3 rounded-2xl bg-white p-3 shadow-sm">
                {a?.correct ? <CheckCircle2 className="shrink-0 text-leaf" /> : <XCircle className="shrink-0 text-berry" />}
                <span className="min-w-0 flex-1">
                  <b className="block break-words">
                    {N(r.q + 1)}. {r.question.prompt || r.question.segments?.join('___')}
                  </b>
                  {a?.answered && (
                    <span className="block break-words text-ink/70">
                      {L('তোমার উত্তর', 'Your answer')}: {a.text}
                    </span>
                  )}
                  {r.correctText && (
                    <span className="block break-words text-leaf">
                      {L('সঠিক উত্তর', 'Right answer')}: {r.correctText}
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
  } else if (shown) {
    const mark = shown.value === undefined ? null : evaluate(q, key, shown.value, quiz.settings.partial)
    const points = mark ? pointsFor(q, mark.fraction, mark.correct, true, responseMs({ at: shown.at, anchor: startedAt, usedMs: 0 }), quiz.settings) : 0
    body = (
      <div className="flex flex-col gap-4 py-4" data-feedback={mark?.correct ? 'right' : 'wrong'}>
        <div className="flex flex-col items-center gap-1 text-center">
          {shown.value === undefined ? (
            <>
              <Clock size={56} className="text-berry" />
              <p className="text-3xl font-extrabold">{L('সময় শেষ!', 'Time is up!')}</p>
            </>
          ) : mark?.correct ? (
            <>
              <CheckCircle2 size={56} className="text-leaf" />
              <p className="text-3xl font-extrabold text-leaf">{L('সঠিক!', 'Correct!')}</p>
            </>
          ) : (
            <>
              <XCircle size={56} className="text-berry" />
              <p className="text-3xl font-extrabold">{mark && mark.fraction > 0 ? L('কিছুটা ঠিক!', 'Partly right!') : L('এবার হয়নি', 'Not this time')}</p>
            </>
          )}
          {points !== 0 && <p className="text-2xl">{points > 0 ? `+${N(points)}` : N(points)}</p>}
        </div>
        <QuestionView q={q} reveal={practiceReveal(q, key, i, shown.value)} />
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
            {N(i + 1)} / {N(total)}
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
        <AnswerPad key={`${seed}-${i}`} q={q} onAnswer={(v) => isValidAnswer(q, v) && finish(v)} busy={false} />
      </div>
    )

  return (
    <Page title={quiz.title} backTo="/play/library">
      <div data-practice data-q={i} lang={lang}>
        {i < total && (
          <p className="mt-2 text-center text-ink/60">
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
