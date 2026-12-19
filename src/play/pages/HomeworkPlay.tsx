/**
 * The player's screen for homework: open for a set time, played alone at one's own pace. Each question is
 * opened by the player (the server stamps the time), answered within its time limit, and then the next one.
 * The right answers stay with the host; scores appear once the host closes the homework and shares them.
 */
import { BookCheck, CalendarClock, CheckCircle2, Clock, FastForward, Play, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useT } from '../../i18n/useT'
import { playPop } from '../../lib/sfx'
import { speak } from '../../lib/speech'
import { activity } from '../../lib/analytics/activity'
import { AnswerPad } from '../components/AnswerPad'
import { btnMain, card, Center, ScoreCard, ShowBox, TimerRing, useTick } from '../components/ui'
import { isValidAnswer } from '../engine/questions'
import type { AnswerValue, Player } from '../engine/types'
import { myAnswer, myStart, startHomeworkQuestion, submitHomeworkAnswer, type Board, type GameDoc, type Start } from '../firebase/api'
import { TeamStandings } from '../components/Teams'
import { MathText } from '../components/MathText'
import { useSaveToLearner } from '../learner'
import { SlideView } from '../components/Audience'
import { questionCount, questionNo } from '../engine/audience'

type Step = { kind: 'loading' } | { kind: 'intro' } | { kind: 'question'; start: Start; sent: boolean; late: boolean } | { kind: 'done' }

export function HomeworkPlay({ game, me, board, uid }: { game: GameDoc; me: Player; board: Board | null; uid: string }) {
  const { L, N, lang } = useT()
  const nav = useNavigate()
  const [q, setQ] = useState(0)
  const [step, setStep] = useState<Step>({ kind: 'loading' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const offset = useRef(0)
  useTick(250)
  const total = game.questions.length
  const count = questionCount(game.questions)
  const now = () => Date.now() + offset.current
  const closed = game.state.phase === 'ended' || (game.closesAt !== null && now() >= game.closesAt)

  // Where was I? The last question opened: still on it if it has no answer (its timer tells whether time is
  // up), else the next one. A reload or a closed tab lands back here.
  useEffect(() => {
    let live = true
    void (async () => {
      const idx = Array.from({ length: total }, (_, i) => i)
      const [answered, starts] = await Promise.all([Promise.all(idx.map((i) => myAnswer(game.id, i))), Promise.all(idx.map((i) => myStart(game.id, i)))])
      if (!live) return
      const last = Math.max(...idx.filter((i) => answered[i] || starts[i]), -1)
      if (last < 0) return setStep({ kind: 'intro' })
      if (!answered[last] && starts[last]) {
        setQ(last)
        return setStep({ kind: 'question', start: starts[last]!, sent: false, late: false })
      }
      if (last + 1 >= total) return setStep({ kind: 'done' })
      setQ(last + 1)
      if (!(game.state.phase === 'ended' || (game.closesAt !== null && Date.now() >= game.closesAt))) setStep({ kind: 'question', ...(await open(last + 1)) })
      else setStep({ kind: 'intro' })
    })().catch(() => live && setError(L('সংযোগ হচ্ছে না। ইন্টারনেট দেখে আবার চেষ্টা করো।', 'Cannot connect. Check the internet and try again.')))
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.id])

  async function open(i: number): Promise<{ start: Start; sent: boolean; late: boolean }> {
    const { start, offset: o } = await startHomeworkQuestion(game.id, i)
    if (o !== null) offset.current = o
    const say = game.questions[i].say
    if (say) void speak(say.text, say.lang, say.clip ? { clipId: say.clip } : {})
    return { start, sent: false, late: false }
  }

  const go = async (i: number) => {
    setError('')
    if (i >= total) return setStep({ kind: 'done' })
    setBusy(true)
    try {
      setQ(i)
      setStep({ kind: 'question', ...(await open(i)) })
    } catch {
      setError(L('প্রশ্নটি খোলা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করো।', 'Could not open the question. Check the internet and try again.'))
    } finally {
      setBusy(false)
    }
  }

  const answer = async (v: AnswerValue) => {
    if (step.kind !== 'question' || !isValidAnswer(game.questions[q], v)) return
    setBusy(true)
    playPop()
    try {
      await submitHomeworkAnswer(game, step.start, v)
      setStep({ ...step, sent: true })
    } catch (e) {
      if ((e as { code?: string }).code === 'permission-denied') setStep({ ...step, late: true })
      else setError(L('উত্তর পাঠানো গেল না। আবার চেষ্টা করো।', 'Could not send the answer. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  const until = game.closesAt ? new Date(game.closesAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : ''
  const mine = board?.all?.[uid]
  const released = game.state.phase === 'ended' && !!mine
  // Counted for the learner chosen when joining, if any, once the scores are shared.
  useSaveToLearner(game, mine, board)
  // The released result, for the site statistics (recorded once per game).
  useEffect(() => {
    if (released && mine && board) activity.liveResult({ gameId: game.id, mode: 'homework', score: mine.score, rank: mine.rank, players: board.players })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [released, mine?.score])
  const results =
    game.state.phase === 'ended' && mine ? (
      <>
        <ScoreCard score={mine.score} rank={mine.rank} players={board!.players} lang={lang} />
        {board?.teams && <TeamStandings rows={board.teams} highlight={me.team} />}
      </>
    ) : null

  let body: ReactNode
  if (step.kind === 'loading')
    body = (
      <Center>
        <p className="text-2xl">{L('লোড হচ্ছে...', 'Loading...')}</p>
      </Center>
    )
  else if (step.kind === 'done')
    body = (
      <Center>
        <BookCheck size={72} className="text-leaf-deep" />
        <p className="text-3xl font-extrabold">{L('বাড়ির কাজ শেষ!', 'Homework done!')}</p>
        <p className="text-xl text-ink/70">
          {game.state.phase === 'ended'
            ? L('শিক্ষক ফলাফল জানিয়েছেন:', 'Your teacher has shared the results:')
            : L('শিক্ষক বন্ধ করলে এখানে তোমার স্কোর দেখা যাবে।', 'Your score will show here once your teacher closes the homework.')}
        </p>
        {results}
        <button className={btnMain} onClick={() => nav('/play')}>
          {L('ঠিক আছে', 'Done')}
        </button>
      </Center>
    )
  else if (closed)
    body = (
      <Center>
        <CalendarClock size={72} className="text-ink/70" />
        <p className="text-3xl font-extrabold">{L('এই বাড়ির কাজ বন্ধ হয়ে গেছে।', 'This homework has closed.')}</p>
        {results}
      </Center>
    )
  else if (step.kind === 'intro')
    body = (
      <section className={`${card} mx-auto mt-6 flex max-w-lg flex-col items-center gap-4 text-center`}>
        <CalendarClock size={56} className="text-sky-deep" />
        <h1 className="text-3xl font-extrabold">{L('বাড়ির কাজ', 'Homework')}</h1>
        <p className="text-2xl font-bold">{me.nickname}</p>
        <p className="text-xl">{L(`${N(count)}টি প্রশ্ন, নিজের মতো করে খেলো।`, `${count} questions, at your own pace.`)}</p>
        <p className="text-lg text-ink/70">{L(`খোলা থাকবে ${until} পর্যন্ত।`, `Open until ${until}.`)}</p>
        <p className="text-lg text-ink/70">{L('প্রতিটি প্রশ্নের নিজের সময় আছে। একবার খুললে ঘড়ি চলতে থাকে।', 'Each question has its own timer. Once opened, the clock keeps running.')}</p>
        <button data-start className={`${btnMain} text-2xl`} disabled={busy} onClick={() => void go(0)}>
          <Play /> {L('শুরু করো', 'Start')}
        </button>
      </section>
    )
  else {
    const question = game.questions[q]
    const limit = question.time ? question.time * 1000 : null
    const left = limit === null ? null : Math.max(0, step.start.ms + limit - now())
    const timeUp = step.late || (left !== null && left <= 0 && !step.sent)
    const nextButton = (
      <button data-next className={`${btnMain} text-2xl`} disabled={busy} onClick={() => void go(q + 1)}>
        <FastForward /> {q + 1 >= total ? L('শেষ করো', 'Finish') : L('পরের প্রশ্ন', 'Next question')}
      </button>
    )
    body =
      question.type === 'slide' ? (
        <div className="flex flex-col items-center gap-4 py-4" data-homework-slide>
          <SlideView q={question} all />
          <button data-next className={`${btnMain} text-2xl`} disabled={busy} onClick={() => void go(q + 1)}>
            <FastForward /> {q + 1 >= total ? L('শেষ করো', 'Finish') : L('এগিয়ে চলো', 'Continue')}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-white px-4 py-1 text-lg font-bold shadow">
              {N(questionNo(game.questions, q))} / {N(count)}
            </span>
            <TimerRing left={step.sent ? null : left} total={limit} size={72} />
          </div>
          <div className="flex items-start justify-center gap-2">
            <h1 className="text-center text-3xl font-extrabold">
              {question.prompt ? <MathText text={question.prompt} /> : question.type === 'blanks' ? L('শূন্যস্থান পূরণ করো', 'Fill in the blanks') : ''}
            </h1>
            {question.say && question.type !== 'audio' && (
              <button
                className="lift shrink-0 rounded-full bg-white p-2 shadow"
                onClick={() => void speak(question.say!.text, question.say!.lang, question.say!.clip ? { clipId: question.say!.clip } : {})}
                aria-label={L('শোনো', 'Listen')}
              >
                <Volume2 />
              </button>
            )}
          </div>
          <ShowBox q={question} />
          {question.hint && !step.sent && (
            <p className="text-center text-lg text-ink/70">
              {L('ইঙ্গিত', 'Hint')}: {question.hint}
            </p>
          )}
          {step.sent ? (
            <Center>
              <CheckCircle2 size={64} className="text-leaf-deep" />
              <p className="text-2xl font-bold">{L('উত্তর পাঠানো হয়েছে!', 'Answer sent!')}</p>
              {nextButton}
            </Center>
          ) : timeUp ? (
            <Center>
              <Clock size={64} className="text-berry-deep" />
              <p className="text-2xl">{L('সময় শেষ!', 'Time is up!')}</p>
              {nextButton}
            </Center>
          ) : (
            <AnswerPad key={q} q={question} onAnswer={(v) => void answer(v)} busy={busy} />
          )}
        </div>
      )
  }

  return (
    <div data-homework data-step={step.kind} data-q={q} data-sent={step.kind === 'question' && step.sent}>
      {error && (
        <p className="mt-2 rounded-2xl bg-berry/15 p-2 text-center text-lg text-berry-deep" role="alert">
          {error}
        </p>
      )}
      {body}
    </div>
  )
}
