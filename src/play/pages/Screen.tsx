/** /play/screen/:id: full-screen view for a projector or TV. It only shows; the host console controls. */
import { BadgeHighlights, PlayerAvatar } from '../components/Rewards'
import { canFullscreen, requestFullscreen } from '../../lib/fullscreen'
import { Maximize, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { speak } from '../../lib/speech'
import { useT } from '../../i18n/useT'
import { HostGate } from '../components/HostGate'
import { QuestionView } from '../components/QuestionView'
import { Center, Leaderboard, Podium, QrCode, TimerRing, useTick } from '../components/ui'
import { useHostGame } from '../components/useHostGame'
import { joinUrl } from '../engine/names'
import { timeLeft } from '../firebase/api'
import { ClassGoal } from '../components/ClassGoal'
import { JourneyMap } from '../components/Journey'
import { playerRows, RaceTrack, teamRows } from '../components/Race'
import { maxScore } from '../engine/score'
import { TeamDot, TeamStandings, TeamWinner } from '../components/Teams'
import { BrandBar } from '../components/Audience'
import { questionCount, questionNo } from '../engine/audience'

export function Screen() {
  const { L } = useT()
  return (
    <HostGate title={L('বড় পর্দা', 'Big screen')}>
      <BigScreen />
    </HostGate>
  )
}

function BigScreen() {
  const { id = '' } = useParams()
  const { L, N, lang } = useT()
  const { game: g, active, board, answeredNow, serverNow } = useHostGame(id)
  useTick(250)
  // A listening question is read aloud for the whole room when it opens.
  const opened = g?.state.phase === 'question' ? g.state.q : -1
  const say = g && opened >= 0 && g.questions[opened]?.type === 'audio' ? g.questions[opened].say : undefined
  useEffect(() => {
    if (say?.text) void speak(say.text, say.lang, say.clip ? { clipId: say.clip } : {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened])
  if (!g)
    return (
      <Center>
        <p className="text-3xl">{g === null ? L('খেলাটি পাওয়া যায়নি।', 'Game not found.') : L('লোড হচ্ছে...', 'Loading...')}</p>
      </Center>
    )

  const phase = g.state.phase
  const q = g.state.q
  // During the reveal both sit side by side at a smaller size, so the question stays in view on a projector.
  const journey = (ended: boolean, big = true) =>
    g.game.journey && board?.path && (ended || board.q === q) ? (
      <div className="mx-auto w-full max-w-4xl">
        <JourneyMap path={board.path} total={questionCount(g.questions)} per={10} ended={ended} big={big} world={g.game.world} />
      </div>
    ) : null
  const goal = (ended: boolean, big = true) =>
    g.game.goal > 0 && board && (ended || board.q === q) ? (
      <div className="mx-auto w-full max-w-3xl">
        <ClassGoal board={board} questions={g.questions} streak={g.settings.streak} target={g.game.goal} ended={ended} big={big} />
      </div>
    ) : null
  const question = g.questions[q]
  const slide = question?.type === 'slide'
  const no = questionNo(g.questions, q)
  const link = joinUrl(g.pin)
  let body
  if (phase === 'lobby')
    body = (
      <div className="flex flex-col items-center gap-6">
        <div className="flex flex-wrap items-center justify-center gap-10">
          <QrCode text={link} size={300} />
          <div className="text-center">
            <p className="text-3xl">{L('যোগ দিন', 'Join at')}</p>
            <p className="text-3xl font-bold break-all">{link.replace(/^https?:\/\//, '').replace(/\/#\/play\/join\/\d+$/, '/#/play')}</p>
            <p className="mt-4 text-3xl">{L('গেম পিন', 'Game PIN')}</p>
            <p className="font-mono text-8xl font-extrabold tracking-widest">{g.pin}</p>
          </div>
        </div>
        <p className="flex items-center gap-2 text-3xl font-bold">
          <Users size={36} /> {N(active.length)}
        </p>
        <ul className="flex max-w-5xl flex-wrap justify-center gap-3">
          {active.map((p) => (
            <motion.li key={p.uid} initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2 rounded-full bg-white px-5 py-2 text-2xl font-bold shadow">
              {p.team !== undefined && <TeamDot team={p.team} size={18} />}
              <PlayerAvatar avatar={p.avatar} uid={p.uid} size={40} />
              {p.nickname}
            </motion.li>
          ))}
        </ul>
      </div>
    )
  else if (phase === 'countdown')
    body = (
      <Center>
        <p className="text-7xl font-extrabold">{L(`প্রশ্ন ${N(no)}`, `Question ${no}`)}</p>
        <p className="text-4xl">{L('তৈরি হও!', 'Get ready!')}</p>
      </Center>
    )
  else if (slide && (phase === 'question' || phase === 'paused' || phase === 'locked' || phase === 'reveal')) body = <QuestionView q={question} step={g.state.step} big />
  else if ((phase === 'question' || phase === 'paused' || phase === 'locked') && question)
    body = (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <span className="text-3xl font-bold">
            {N(no)} / {N(questionCount(g.questions))}
          </span>
          <TimerRing left={timeLeft(g.state, serverNow())} total={question.time ? question.time * 1000 : null} size={120} />
          <span className="text-3xl font-bold">
            {N(answeredNow)} {L('উত্তর', 'answers')}
          </span>
        </div>
        <QuestionView q={question} big />
        {phase === 'paused' && <p className="text-center text-4xl font-extrabold text-grape-deep">{L('একটু বিরতি', 'Paused')}</p>}
      </div>
    )
  else if (phase === 'reveal' && question)
    body = (
      <div className="flex flex-col gap-6">
        <QuestionView q={question} reveal={g.reveal} big />
        <div className="mx-auto grid w-full max-w-6xl items-start gap-4 lg:grid-cols-[2fr_3fr]">
          {goal(false, false)}
          {journey(false, false)}
        </div>
      </div>
    )
  else if (phase === 'leaderboard')
    body = (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 text-2xl">
        <h2 className="text-center text-5xl font-extrabold">{L('স্কোর তালিকা', 'Leaderboard')}</h2>
        {goal(false)}
        {board && g.game.race ? (
          <RaceTrack rows={board.teams ? teamRows(board.teams, lang) : playerRows(board.top.slice(0, 6))} max={maxScore(g.questions, g.settings.streak)} big />
        ) : (
          board?.teams && <TeamStandings rows={board.teams} big />
        )}
        {board && (!g.game.race || board.teams) && <Leaderboard rows={board.top.slice(0, board.teams ? 5 : 8)} lang={lang} />}
      </div>
    )
  else if (phase === 'ended')
    body = (
      <div className="flex flex-col gap-8 text-center">
        <h2 className="text-6xl font-extrabold">{g.title}</h2>
        <div className="mx-auto w-full max-w-3xl">{goal(true)}</div>
        {journey(true)}
        {board?.teams && <TeamWinner rows={board.teams} />}
        {board && <Podium rows={board.top.slice(0, 3)} lang={lang} />}
        {board?.final && <BadgeHighlights entries={Object.values(board.all)} big />}
        {board?.teams && (
          <div className="mx-auto w-full max-w-3xl text-left">
            <TeamStandings rows={board.teams} big />
          </div>
        )}
      </div>
    )

  return (
    <div className="min-h-dvh bg-cream p-6 sm:p-10">
      {/* iPhone has no full screen for a page; the screen is meant for a TV or projector anyway. */}
      {canFullscreen() && (
        <button
          className="fixed top-3 right-3 rounded-full bg-white p-2 opacity-40 shadow hover:opacity-100"
          onClick={() => void requestFullscreen(document.documentElement)}
          aria-label={L('পুরো পর্দা', 'Full screen')}
        >
          <Maximize />
        </button>
      )}
      {g.game.brand ? (
        <div className="mx-auto mb-6 max-w-4xl">
          <BrandBar brand={g.game.brand} big />
        </div>
      ) : null}
      <h1 className="mb-6 text-center text-3xl font-extrabold text-ink/70">{g.title}</h1>
      {body}
    </div>
  )
}
