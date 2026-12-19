/**
 * /play/host/:id: the host's controls. Lobby (PIN, QR, link, players), then question by question:
 * pause, add time, end early, skip, reveal, leaderboard, next, and finally the podium and report.
 * The host's browser runs the game's steps; the server's clock and the security rules keep it fair.
 */
import { BadgeHighlights, PlayerAvatar } from '../components/Rewards'
import {
  BarChart3,
  Check,
  Copy,
  FastForward,
  Flag,
  ListPlus,
  Lock,
  LockOpen,
  Monitor,
  NotebookText,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Square,
  Trophy,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Page } from '../../components/Page'
import { authMessage } from '../../components/cloud/authMessage'
import { useT } from '../../i18n/useT'
import { HostGate } from '../components/HostGate'
import { OpenMarking } from '../components/OpenMarking'
import { ClassGoal } from '../components/ClassGoal'
import { JourneyMap } from '../components/Journey'
import { playerRows, RaceTrack, teamRows } from '../components/Race'
import { maxScore } from '../engine/score'
import { TeamLobby, TeamStandings, TeamWinner } from '../components/Teams'
import { QuestionView } from '../components/QuestionView'
import { btnMain, btnSoft, card, Center, Leaderboard, Podium, QrCode, TimerRing, useTick } from '../components/ui'
import { useHostGame } from '../components/useHostGame'
import { joinUrl } from '../engine/names'
import type { Player } from '../engine/types'
import { BrandBar } from '../components/Audience'
import { PresenterPanel } from '../components/Presenter'
import { usePresenterKeys } from '../components/presenterKeys'
import { questionCount, questionNo, stepsLeft } from '../engine/audience'
import {
  addTime,
  closeHomework,
  createGame,
  endGame,
  getQuiz,
  lockQuestion,
  openQuestion,
  pauseQuestion,
  publishBoard,
  reportOf,
  resumeQuestion,
  revealQuestion,
  setPlayer,
  showStep,
  timeLeft,
  updateGame,
  type GameDoc,
} from '../firebase/api'

export function HostConsole() {
  const { L } = useT()
  const { id = '' } = useParams()
  return (
    <HostGate title={L('লাইভ খেলা', 'Host a game')}>
      <Console key={id} />
    </HostGate>
  )
}

const AUTO_MS = 5000

function Console() {
  const { id = '' } = useParams()
  const { L, N, lang } = useT()
  const nav = useNavigate()
  const h = useHostGame(id)
  const { game, players, active, answers, keys, board, serverNow, answeredNow } = h
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)
  // Each step runs once (a key per step and question); a failed step may be tried again.
  const steps = useRef(new Set<string>())
  // The newest answers and players, for steps that finish after a short wait.
  const latest = useRef({ players, answers })
  latest.current = { players, answers }
  useTick(250)

  const run = (key: string, f: () => Promise<unknown>) => {
    if (steps.current.has(key)) return
    steps.current.add(key)
    f().catch((e) => {
      steps.current.delete(key)
      setErr(e instanceof Error && !('code' in e) ? e.message : authMessage(e, L))
    })
  }

  const g = game
  const phase = g?.state.phase
  const q = g?.state.q ?? 0
  const left = g ? timeLeft(g.state, serverNow()) : null
  const slide = g?.questions[q]?.type === 'slide'
  // Presenter mode: speaker notes, what comes next and keyboard control on this screen (remembered here).
  const [presenter, setPresenter] = useState(() => localStorage.getItem('khelaghor.play.presenter') === '1')
  const togglePresenter = () => {
    localStorage.setItem('khelaghor.play.presenter', presenter ? '0' : '1')
    setPresenter(!presenter)
  }
  const primaryRef = useRef<(() => void) | null>(null)
  usePresenterKeys(presenter ? () => primaryRef.current?.() : null)

  // Countdown: open the question after 3 seconds.
  useEffect(() => {
    if (!g || phase !== 'countdown') return
    const t = setTimeout(() => run(`open-${q}`, () => openQuestion(g, q)), 3000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, q])

  // Close the question when time is up or everyone has answered, then reveal.
  const allIn = !!g && g.game.lockWhenAllAnswered && active.length > 0 && answeredNow >= active.length
  const timeUp = left !== null && left <= 0
  useEffect(() => {
    if (!g) return
    if (phase === 'question' && !slide && (timeUp || allIn)) run(`lock-${q}`, () => lockQuestion(g, serverNow()))
    if (phase === 'locked' && keys) {
      // A short wait lets the last answers the server accepted arrive here.
      run(`reveal-${q}`, () => new Promise((r) => setTimeout(r, 1200)).then(() => revealQuestion(g, keys, latest.current.players, latest.current.answers)))
    }
  })

  // Automatic progression.
  useEffect(() => {
    if (!g || !g.game.autoAdvance || (phase !== 'reveal' && phase !== 'leaderboard')) return
    // Long answers wait for the teacher's marks.
    if (phase === 'reveal' && g.questions[q]?.type === 'open') return
    const t = setTimeout(() => (phase === 'reveal' && g.game.leaderboard ? void updateGame(g.id, { 'state.phase': 'leaderboard' }) : next()), AUTO_MS)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, q, g?.game.autoAdvance])

  if (g === undefined)
    return (
      <Page title={L('লাইভ খেলা', 'Host a game')}>
        <Center>
          <p className="text-2xl">{L('লোড হচ্ছে...', 'Loading...')}</p>
        </Center>
      </Page>
    )
  if (g === null)
    return (
      <Page title={L('লাইভ খেলা', 'Host a game')} backTo="/play/library">
        <Center>
          <p className="text-2xl">{h.error || L('খেলাটি পাওয়া যায়নি।', 'Game not found.')}</p>
        </Center>
      </Page>
    )

  if (g.mode === 'homework') return <HomeworkConsole g={g} h={h} />

  const last = q >= g.questions.length - 1
  // A slide opens at once; a question gets the "get ready" countdown first.
  function go(i: number, extra: Record<string, unknown> = {}) {
    if (!g) return
    if (g.questions[i]?.type === 'slide')
      run(`open-${i}`, async () => {
        if (Object.keys(extra).length) await updateGame(g.id, extra)
        await openQuestion(g, i)
      })
    else run(`count-${i}`, () => updateGame(g.id, { 'state.phase': 'countdown', 'state.q': i, reveal: null, ...extra }))
  }
  function next() {
    if (!g) return
    if (last) run('end', () => endGame(g, keys ?? [], latest.current.players, latest.current.answers))
    else go(q + 1)
  }
  const step = g.state.step ?? 0
  const more = slide ? stepsLeft(g.questions[q]?.slide, step) : 0
  const nextStep = () => run(`step-${q}-${step + 1}`, () => showStep(g, step + 1))
  const start = () => go(0, { locked: !g.game.lateJoin })
  // What the presenter's Right arrow or Space does now.
  const primary: { label: string; act: () => void } | null =
    phase === 'lobby' && active.length
      ? { label: L('শুরু', 'start'), act: start }
      : phase === 'question' && slide
        ? more
          ? { label: L('পরের ধাপ', 'next step'), act: nextStep }
          : { label: last ? L('ফলাফল', 'final results') : L('এগোও', 'next'), act: next }
        : (phase === 'question' || phase === 'paused') && !slide
          ? { label: L('প্রশ্ন শেষ', 'end question'), act: () => run(`lock-${q}`, () => lockQuestion(g, serverNow())) }
          : phase === 'reveal' || phase === 'leaderboard'
            ? { label: last ? L('ফলাফল', 'final results') : L('এগোও', 'next'), act: next }
            : null
  primaryRef.current = primary?.act ?? null
  const link = joinUrl(g.pin)
  const question = g.questions[q]
  const waiting = players.filter((p) => !p.approved && !p.removed)

  const header = (
    <div className="flex flex-wrap items-center gap-3">
      <span className="rounded-2xl bg-white px-4 py-2 text-lg shadow">
        {L('পিন', 'PIN')} <b className="font-mono text-2xl tracking-widest">{g.pin}</b>
      </span>
      <span className="flex items-center gap-1 rounded-2xl bg-white px-4 py-2 text-lg shadow">
        <Users size={20} /> {N(active.length)}
      </span>
      <button className={btnSoft} onClick={() => window.open(`${import.meta.env.BASE_URL}#/play/screen/${g.id}`, 'khelaghor-screen', 'popup')}>
        <Monitor size={20} /> {L('বড় পর্দা খুলুন', 'Open big screen')}
      </button>
      {phase !== 'ended' && (
        <button className={`${btnSoft} ${presenter ? 'bg-grape-deep! text-white!' : ''}`} onClick={togglePresenter} aria-pressed={presenter} data-presenter-toggle>
          <NotebookText size={20} /> {L('উপস্থাপকের দৃশ্য', 'Presenter view')}
        </button>
      )}
      {phase !== 'ended' && phase !== 'lobby' && (
        <button
          className={`${btnSoft} text-berry-deep`}
          onClick={() => confirm(L('এখনই খেলা শেষ করবেন?', 'End the game now?')) && run('end', () => endGame(g, keys ?? [], latest.current.players, latest.current.answers))}
        >
          <Flag size={20} /> {L('খেলা শেষ', 'End game')}
        </button>
      )}
    </div>
  )

  // Cooperative mode: the class goal, after a question once the scores for it are in, and at the end.
  const goal = (ended: boolean) =>
    g.game.goal > 0 && board && (ended || board.q === q) ? (
      <div className="mx-auto w-full max-w-3xl">
        <ClassGoal board={board} questions={g.questions} streak={g.settings.streak} target={g.game.goal} ended={ended} />
      </div>
    ) : null

  const journey = (ended: boolean) =>
    g.game.journey && board?.path && (ended || board.q === q) ? (
      <div className="mx-auto w-full max-w-3xl">
        <JourneyMap path={board.path} total={questionCount(g.questions)} per={8} ended={ended} world={g.game.world} />
      </div>
    ) : null

  let body: ReactNode = null
  if (phase === 'lobby') {
    body = (
      <div className="grid gap-4 md:grid-cols-[auto_1fr]">
        <section className={`${card} flex flex-col items-center gap-3 text-center`}>
          <BrandBar brand={g.game.brand} />
          <p className="text-lg">{L('যোগ দিতে স্ক্যান করুন বা', 'Scan to join, or go to')}</p>
          <QrCode text={link} size={240} />
          <p className="max-w-60 text-sm break-all text-ink/70">{link.replace(/\/#\/play\/join\/\d+$/, '/#/play')}</p>
          <p className="text-lg">{L('আর পিন লিখুন', 'and type the PIN')}</p>
          <p className="font-mono text-5xl font-extrabold tracking-widest">{g.pin}</p>
          <button
            className={btnSoft}
            onClick={() => {
              void navigator.clipboard?.writeText(link)
              setCopied(true)
            }}
          >
            {copied ? <Check size={20} /> : <Copy size={20} />} {copied ? L('কপি হয়েছে', 'Copied') : L('আমন্ত্রণ লিংক কপি', 'Copy invite link')}
          </button>
        </section>
        <section className={`${card} flex flex-col gap-3`}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex-1 text-2xl font-extrabold" data-lobby-players={active.length}>
              {L(`খেলোয়াড় (${N(active.length)})`, `Players (${active.length})`)}
            </h2>
            <button className={btnSoft} onClick={() => run(`lobby-${g.locked}-${Date.now()}`, () => updateGame(g.id, { locked: !g.locked }))} aria-pressed={g.locked}>
              {g.locked ? <Lock size={20} /> : <LockOpen size={20} />} {g.locked ? L('বন্ধ', 'Locked') : L('খোলা', 'Open')}
            </button>
            <button className={`${btnMain} text-xl`} disabled={!active.length} onClick={start} data-start>
              <Play /> {L('শুরু করুন', 'Start')}
            </button>
          </div>
          {waiting.length > 0 && <PlayerList title={L('অনুমতির অপেক্ষায়', 'Waiting to be let in')} players={waiting} gameId={g.id} approve />}
          {g.game.teams >= 2 ? <TeamLobby players={active} gameId={g.id} count={g.game.teams} /> : <PlayerList players={active} gameId={g.id} />}
          {!players.length && <p className="text-lg text-ink/70">{L('খেলোয়াড়দের অপেক্ষা...', 'Waiting for players...')}</p>}
          <Toggles g={g} />
        </section>
      </div>
    )
  } else if (phase === 'countdown') {
    body = (
      <Center>
        <p className="text-5xl font-extrabold">{L(`প্রশ্ন ${N(questionNo(g.questions, q))}`, `Question ${questionNo(g.questions, q)}`)}</p>
        <p className="text-2xl">{L('তৈরি হোন...', 'Get ready...')}</p>
      </Center>
    )
  } else if (phase === 'question' && question && slide) {
    body = (
      <div className="flex flex-col gap-4">
        <QuestionView q={question} step={step} />
        <div className="flex flex-wrap justify-center gap-2">
          {more > 0 && (
            <button className={btnSoft} onClick={nextStep} data-next-step>
              <ListPlus size={20} /> {L('পরের ধাপ দেখান', 'Show the next step')}
            </button>
          )}
          <button className={btnMain} onClick={next} data-next>
            {last ? <Flag size={20} /> : <FastForward size={20} />} {last ? L('ফলাফল', 'Final results') : L('এগিয়ে যান', 'Next')}
          </button>
        </div>
      </div>
    )
  } else if ((phase === 'question' || phase === 'paused' || phase === 'locked') && question) {
    body = (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xl font-bold">
            {L(`প্রশ্ন ${N(questionNo(g.questions, q))} / ${N(questionCount(g.questions))}`, `Question ${questionNo(g.questions, q)} of ${questionCount(g.questions)}`)}
          </span>
          <span className="rounded-2xl bg-white px-4 py-2 text-xl font-bold shadow" aria-live="polite">
            {L(`${N(answeredNow)} / ${N(active.length)} উত্তর`, `${answeredNow} of ${active.length} answered`)}
          </span>
          <span className="ml-auto">
            <TimerRing left={left} total={question.time ? question.time * 1000 : null} />
          </span>
        </div>
        <QuestionView q={question} />
        <div className="flex flex-wrap justify-center gap-2">
          {phase === 'question' && (
            <button className={btnSoft} onClick={() => run(`pause-${q}-${g.state.anchor}`, () => pauseQuestion(g, serverNow()))}>
              <Pause size={20} /> {L('থামান', 'Pause')}
            </button>
          )}
          {phase === 'paused' && (
            <button className={btnMain} onClick={() => run(`resume-${q}-${g.state.leftMs}-${g.state.usedMs}`, () => resumeQuestion(g))}>
              <Play size={20} /> {L('চালু করুন', 'Resume')}
            </button>
          )}
          {question.time !== null && phase !== 'locked' && (
            <button className={btnSoft} onClick={() => run(`add-${q}-${g.state.anchor}-${g.state.leftMs}`, () => addTime(g, serverNow(), 10_000))}>
              <Plus size={20} /> {L('১০ সেকেন্ড', '10 seconds')}
            </button>
          )}
          {phase !== 'locked' && (
            <button className={btnSoft} onClick={() => run(`lock-${q}`, () => lockQuestion(g, serverNow()))}>
              <Square size={20} /> {L('এখনই শেষ', 'End question now')}
            </button>
          )}
          {phase !== 'locked' && (
            <button
              className={btnSoft}
              onClick={() => run(`skip-${q}`, () => lockQuestion(g, serverNow(), true).then(() => publishBoard(g, keys ?? [], latest.current.players, latest.current.answers)))}
            >
              <SkipForward size={20} /> {L('বাদ দিন', 'Skip')}
            </button>
          )}
        </div>
      </div>
    )
  } else if (phase === 'reveal' && question) {
    body = (
      <div className="flex flex-col gap-4">
        <QuestionView q={question} reveal={g.reveal} />
        {goal(false)}
        {journey(false)}
        {question.type === 'open' && keys && (
          <div className={`${card} mx-auto w-full max-w-3xl`}>
            <OpenMarking
              gameId={g.id}
              q={q}
              keyEntry={keys[q]}
              players={players}
              answers={answers}
              onMarked={(m) => {
                const next = keys.map((k, i) => (i === q ? { ...k, marks: m } : k))
                return void publishBoard(g, next, latest.current.players, latest.current.answers).catch((e) => setErr(authMessage(e, L)))
              }}
            />
          </div>
        )}
        <div className="flex justify-center gap-2">
          {g.game.leaderboard && (
            <button className={btnSoft} onClick={() => run(`board-${q}`, () => updateGame(g.id, { 'state.phase': 'leaderboard' }))}>
              <Trophy size={20} /> {L('স্কোর তালিকা', 'Leaderboard')}
            </button>
          )}
          <button className={btnMain} onClick={next}>
            {last ? <Flag size={20} /> : <FastForward size={20} />} {last ? L('ফলাফল', 'Final results') : L('পরের প্রশ্ন', 'Next question')}
          </button>
        </div>
      </div>
    )
  } else if (phase === 'leaderboard') {
    body = (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <h2 className="text-center text-3xl font-extrabold">{L('স্কোর তালিকা', 'Leaderboard')}</h2>
        {goal(false)}
        {board && g.game.race ? (
          <RaceTrack rows={board.teams ? teamRows(board.teams, lang) : playerRows(board.top.slice(0, 8))} max={maxScore(g.questions, g.settings.streak)} />
        ) : (
          board?.teams && <TeamStandings rows={board.teams} />
        )}
        {board && (!g.game.race || board.teams) && <Leaderboard rows={board.top} lang={lang} />}
        <button className={`${btnMain} self-center`} onClick={next}>
          {last ? <Flag size={20} /> : <FastForward size={20} />} {last ? L('ফলাফল', 'Final results') : L('পরের প্রশ্ন', 'Next question')}
        </button>
      </div>
    )
  } else if (phase === 'ended') {
    body = (
      <div className="mx-auto flex max-w-3xl flex-col gap-6 text-center">
        <h2 className="text-4xl font-extrabold">{L('খেলা শেষ!', 'Game over!')}</h2>
        {goal(true)}
        {journey(true)}
        {board?.teams && <TeamWinner rows={board.teams} />}
        {board?.teams && <TeamStandings rows={board.teams} />}
        {board && <Podium rows={board.top.slice(0, 3)} lang={lang} />}
        {board && <Leaderboard rows={board.top.slice(3)} lang={lang} />}
        {board?.final && <BadgeHighlights entries={Object.values(board.all)} />}
        <div className="flex flex-wrap justify-center gap-3">
          <Link to={`/play/reports/${g.id}`} className={btnMain}>
            <BarChart3 /> {L('পুরো ফলাফল ও ডাউনলোড', 'Full report and downloads')}
          </Link>
          <button
            className={btnSoft}
            onClick={() =>
              run(`replay-${Date.now()}`, async () => {
                const quiz = await getQuiz(g.quizId)
                if (!quiz) throw new Error(L('মূল কুইজটি আর নেই।', 'The original quiz no longer exists.'))
                const nid = await createGame(quiz, g.game, null, g.seriesId ? { id: g.seriesId } : null)
                nav(`/play/host/${nid}`)
              })
            }
          >
            <RotateCcw /> {L('আবার খেলুন (নতুন পিন)', 'Play again (new PIN)')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <Page title={g.title} backTo="/play/library">
      <div className="flex flex-col gap-4 py-4" data-phase={phase} data-q={q} data-answered={answeredNow} data-players={active.length}>
        {header}
        {(err || h.error) && (
          <p className="text-lg text-berry-deep" role="alert">
            {err || h.error}
          </p>
        )}
        {!keys && phase !== 'lobby' && <p className="text-berry-deep">{L('উত্তরপত্র লোড হচ্ছে...', 'Loading the answer key...')}</p>}
        {presenter && phase !== 'lobby' && phase !== 'ended' ? (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="min-w-0">{body}</div>
            <PresenterPanel
              notes={keys?.[q]?.notes}
              next={g.questions[q + 1]}
              all={g.questions}
              index={q}
              startedAt={g.logs.length ? Math.min(...g.logs.map((l) => l.startedAt)) : (g.qStartedAt ?? null)}
              now={serverNow()}
              action={primary?.label ?? null}
            />
          </div>
        ) : (
          body
        )}
      </div>
    </Page>
  )
}

function PlayerList({ players, gameId, approve, title }: { players: Player[]; gameId: string; approve?: boolean; title?: string }) {
  const { L } = useT()
  return (
    <div>
      {title && <h3 className="mb-1 text-lg font-bold text-grape-deep">{title}</h3>}
      <ul className="flex flex-wrap gap-2">
        {players.map((p) => (
          <li key={p.uid} className={`flex items-center gap-1.5 rounded-full py-1 pr-1 pl-1.5 text-lg font-bold shadow-sm ${approve ? 'bg-sun/50' : 'bg-cream'}`}>
            <PlayerAvatar avatar={p.avatar} uid={p.uid} size={30} />
            <span className="pr-2">{p.nickname}</span>
            {p.studentId && <span className="text-sm font-normal text-ink/70">({p.studentId})</span>}
            {approve && (
              <button
                className="rounded-full bg-leaf-deep p-1.5 text-white"
                onClick={() => void setPlayer(gameId, p.uid, { approved: true })}
                aria-label={L(`${p.nickname}-কে ঢুকতে দিন`, `Let ${p.nickname} in`)}
              >
                <UserCheck size={18} />
              </button>
            )}
            <button
              className="rounded-full bg-white p-1.5 text-berry-deep"
              onClick={() => confirm(L(`${p.nickname}-কে সরাবেন?`, `Remove ${p.nickname}?`)) && void setPlayer(gameId, p.uid, { removed: true })}
              aria-label={L(`${p.nickname}-কে সরান`, `Remove ${p.nickname}`)}
            >
              <UserX size={18} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Toggles({ g }: { g: GameDoc }) {
  const { L } = useT()
  const t = (k: 'lateJoin' | 'autoAdvance' | 'leaderboard' | 'approve' | 'race' | 'journey', label: string) => (
    <label className="flex items-center gap-2 rounded-full bg-cream/70 px-3 py-1.5">
      <input type="checkbox" className="size-5 accent-tiger" checked={g.game[k]} onChange={(e) => void updateGame(g.id, { [`game.${k}`]: e.target.checked })} />
      {label}
    </label>
  )
  return (
    <div className="mt-2 flex flex-wrap gap-2 text-lg">
      {t('lateJoin', L('দেরিতে যোগ দেওয়া যাবে', 'Late joining'))}
      {t('approve', L('অনুমতি লাগবে', 'Approve players'))}
      {t('leaderboard', L('স্কোর তালিকা', 'Leaderboard'))}
      {g.game.leaderboard && t('race', L('দৌড়ের ট্র্যাক', 'Race view'))}
      {t('journey', L('ক্লাসের অভিযান', 'Class journey'))}
      {t('autoAdvance', L('নিজে থেকে এগোবে', 'Move on automatically'))}
    </div>
  )
}

/** Homework: the invite, the closing time, everyone's progress so far, and closing it to share the scores. */
function HomeworkConsole({ g, h }: { g: GameDoc; h: ReturnType<typeof useHostGame> }) {
  const { L, N, lang } = useT()
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const link = joinUrl(g.pin)
  const ended = g.state.phase === 'ended'
  const open = !ended && (g.closesAt === null || h.serverNow() < g.closesAt)
  const report = h.keys ? reportOf(g, h.keys, h.players, h.answers) : null
  const total = g.questions.length
  const until = g.closesAt ? new Date(g.closesAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : ''
  const close = async () => {
    if (!h.keys || !confirm(L('এখনই বন্ধ করে সবাইকে স্কোর জানাবেন?', 'Close it now and share the scores with the players?'))) return
    setBusy(true)
    try {
      await closeHomework(g, h.keys, h.players, h.answers)
    } catch (e) {
      setErr(authMessage(e, L))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Page title={g.title} backTo="/play/library">
      <div className="flex flex-col gap-4 py-4" data-phase={g.state.phase} data-homework data-players={h.active.length}>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-2xl bg-white px-4 py-2 text-lg shadow">
            {L('পিন', 'PIN')} <b className="font-mono text-2xl tracking-widest">{g.pin}</b>
          </span>
          <span className="flex items-center gap-1 rounded-2xl bg-white px-4 py-2 text-lg shadow">
            <Users size={20} /> {N(h.active.length)}
          </span>
          <span className={`rounded-2xl px-4 py-2 text-lg shadow ${open ? 'bg-leaf/15' : 'bg-ink/10'}`} role="status">
            {open ? L(`বাড়ির কাজ খোলা: ${until} পর্যন্ত`, `Homework open until ${until}`) : L('বাড়ির কাজ বন্ধ', 'Homework closed')}
          </span>
        </div>
        {(err || h.error) && (
          <p className="text-lg text-berry-deep" role="alert">
            {err || h.error}
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-[auto_1fr]">
          <section className={`${card} flex flex-col items-center gap-3 text-center`}>
            <p className="text-lg">{L('এই লিংক বা পিন শিক্ষার্থীদের দিন', 'Give the players this link or PIN')}</p>
            <QrCode text={link} size={200} />
            <p className="max-w-60 text-sm break-all text-ink/70">{link}</p>
            <button
              className={btnSoft}
              onClick={() => {
                void navigator.clipboard?.writeText(link)
                setCopied(true)
              }}
            >
              {copied ? <Check size={20} /> : <Copy size={20} />} {copied ? L('কপি হয়েছে', 'Copied') : L('আমন্ত্রণ লিংক কপি', 'Copy invite link')}
            </button>
          </section>
          <section className={`${card} flex min-w-0 flex-col gap-3`}>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="flex-1 text-2xl font-extrabold">{L('কে কতদূর', 'Progress')}</h2>
              {!ended && (
                <button className={btnMain} disabled={busy || !h.keys} onClick={() => void close()}>
                  <Flag size={20} /> {L('বন্ধ করে স্কোর জানান', 'Close and share scores')}
                </button>
              )}
              <Link to={`/play/reports/${g.id}`} className={btnSoft}>
                <BarChart3 size={20} /> {L('পুরো ফলাফল', 'Full report')}
              </Link>
            </div>
            {report && report.questions.some((r) => r.pending > 0) && (
              <p className="rounded-2xl bg-sun/40 p-3 text-lg" data-homework-to-mark>
                {L(
                  `${N(report.questions.reduce((n, r) => n + r.pending, 0))}টি বড় উত্তরে নম্বর বাকি। পুরো ফলাফলের পাতায় নম্বর দিন; স্কোর সাথে সাথে বদলাবে।`,
                  `${report.questions.reduce((n, r) => n + r.pending, 0)} long answers to mark. Mark them on the full report page; scores update at once.`,
                )}
              </p>
            )}
            {!h.active.length && <p className="text-lg text-ink/70">{L('এখনো কেউ যোগ দেয়নি।', 'Nobody has joined yet.')}</p>}
            {report && h.active.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-lg">
                  <thead>
                    <tr className="border-b border-ink/10 text-ink/70">
                      <th className="p-2">{L('খেলোয়াড়', 'Player')}</th>
                      <th className="p-2">{L('উত্তর', 'Answered')}</th>
                      <th className="p-2">{L('স্কোর', 'Score')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.players
                      .filter((p) => !p.removed)
                      .map((p) => {
                        const done = report.answers.filter((a) => a.uid === p.uid && a.answered).length
                        return (
                          <tr key={p.uid} className="border-b border-ink/5" data-progress={done}>
                            <td className="p-2 font-bold">{p.nickname}</td>
                            <td className="p-2">
                              {N(done)} / {N(total)}
                            </td>
                            <td className="p-2">{N(p.score)}</td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
        {ended && h.board && <Podium rows={h.board.top.slice(0, 3)} lang={lang} />}
      </div>
    </Page>
  )
}
