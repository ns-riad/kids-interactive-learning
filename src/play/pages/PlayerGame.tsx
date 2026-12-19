/** /play/game/:id: the player's own screen during a live game. Survives reloads and lost connections. */
import { BadgeShelf, MissionNews, NewBadgeNote, PlayerAvatar } from '../components/Rewards'
import { newBadges, type Badge } from '../engine/badges'
import { addGame, loadCollection, newMissionTiers, saveCollection, type MissionState } from '../engine/collection'
import { CheckCircle2, Clock, Library, Hourglass, NotebookPen, PauseCircle, Volume2, WifiOff, XCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Page } from '../../components/Page'
import { useT } from '../../i18n/useT'
import { playCorrect, playPop, playTryAgain } from '../../lib/sfx'
import { speak } from '../../lib/speech'
import { activity } from '../../lib/analytics/activity'
import { AnswerPad } from '../components/AnswerPad'
import { Center, Leaderboard, Podium, ScoreCard, ShowBox, TimerRing, useTick } from '../components/ui'
import { isValidAnswer } from '../engine/questions'
import type { AnswerValue, Player } from '../engine/types'
import { changeMyTeam, myAnswer, playerWatchBoard, playerWatchGame, submitAnswer, timeLeft, watchMe, type Board, type GameDoc } from '../firebase/api'
import { guestUid } from '../firebase/playApp'
import { HomeworkPlay } from './HomeworkPlay'
import { offsetKey } from './Join'
import { ClassGoal } from '../components/ClassGoal'
import { JourneyMap } from '../components/Journey'
import { playerRows, RaceTrack, teamRows } from '../components/Race'
import { maxScore } from '../engine/score'
import { raceTop } from '../engine/race'
import { TeamDot, TeamPicker, TeamStandings, TeamWinner } from '../components/Teams'
import { teamName } from '../engine/teams'
import { MathText } from '../components/MathText'
import { linkedKid, useSaveToLearner } from '../learner'
import { BrandBar } from '../components/Audience'
import { QuestionView } from '../components/QuestionView'
import { questionCount, questionNo } from '../engine/audience'
import { SCORED } from '../engine/types'

export function PlayerGame() {
  const { id = '' } = useParams()
  const { L, N, lang } = useT()
  const nav = useNavigate()
  const [uid, setUid] = useState('')
  const [game, setGame] = useState<GameDoc | null | undefined>(undefined)
  const [me, setMe] = useState<Player | null | undefined>(undefined)
  const [board, setBoard] = useState<Board | null>(null)
  const [sent, setSent] = useState<Record<number, AnswerValue>>({})
  const [busy, setBusy] = useState(false)
  const [late, setLate] = useState<number | null>(null)
  const [online, setOnline] = useState(navigator.onLine)
  const offset = useRef<number | null>(null)
  const lastAnchor = useRef<number | null>(null)
  useTick(250)

  useEffect(() => {
    const saved = sessionStorage.getItem(offsetKey(id))
    if (saved !== null) offset.current = Number(saved)
    let offs: (() => void)[] = []
    void guestUid().then((u) => {
      setUid(u)
      offs = [playerWatchGame(id, setGame, () => setGame(null)), watchMe(id, u, setMe), playerWatchBoard(id, setBoard)]
    })
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    addEventListener('online', on)
    addEventListener('offline', off)
    return () => {
      offs.forEach((f) => f())
      removeEventListener('online', on)
      removeEventListener('offline', off)
    }
  }, [id])

  // Without a measured offset (after a reload), estimate it from each new question start.
  const anchor = game?.state.anchor ?? null
  useEffect(() => {
    if (anchor !== null && anchor !== lastAnchor.current) {
      lastAnchor.current = anchor
      if (offset.current === null) offset.current = anchor - Date.now()
    }
  }, [anchor])

  // After a reload: did I already answer this question?
  const q = game?.state.q ?? -1
  const phase = game?.state.phase
  useEffect(() => {
    if (!uid || q < 0 || sent[q] !== undefined) return
    if (phase === 'question' || phase === 'paused' || phase === 'locked' || phase === 'reveal') {
      void myAnswer(id, q).then((a) => a && setSent((s) => ({ ...s, [q]: a.value })))
    }
  }, [uid, id, q, phase, sent])

  // A new question: read it aloud if it has a voice.
  const question = game?.questions[q]
  useEffect(() => {
    if (phase === 'question' && question?.say) void speak(question.say.text, question.say.lang, question.say.clip ? { clipId: question.say.clip } : {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, q])

  // Sound when the result arrives.
  const mine = board?.all?.[uid]
  const revealedQ = phase === 'reveal' ? q : -1

  // What a screen reader hears: the new question, a sent answer, the result and the final place.
  const scored = !!question && SCORED[question.type]
  const announce = !game
    ? ''
    : phase === 'question' && question && question.type !== 'slide'
      ? sent[q] !== undefined
        ? L('উত্তর পাঠানো হয়েছে', 'Answer sent')
        : `${L('প্রশ্ন', 'Question')} ${N(questionNo(game.questions, q))} / ${N(questionCount(game.questions))}: ${question.prompt}`
      : phase === 'reveal' && scored && mine && board?.q === q
        ? mine.pending
          ? L('শিক্ষক উত্তর দেখছেন', 'Waiting for the teacher to mark it')
          : mine.correct
            ? `${L('ঠিক হয়েছে', 'Correct')}, +${N(mine.last)} ${L('পয়েন্ট', 'points')}`
            : L('এবার হয়নি', 'Not this time')
        : phase === 'ended' && mine
          ? `${L('খেলা শেষ', 'Game over')}. ${L('তোমার স্থান', 'Your place')} ${N(mine.rank)}${board?.players ? ` / ${N(board.players)}` : ''}, ${N(mine.score)} ${L('পয়েন্ট', 'points')}`
          : ''
  useEffect(() => {
    if (revealedQ < 0 || !mine || board?.q !== revealedQ || !question) return
    if (!SCORED[question.type]) return
    // A long answer waiting for the teacher: a soft sound now, the result sound once it is marked.
    if (mine.pending) return playPop()
    if (mine.correct) playCorrect()
    else playTryAgain()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealedQ, board?.q, !!mine?.pending])

  // The final result, for the site statistics (recorded once per game).
  useEffect(() => {
    if (phase === 'ended' && game && game.mode !== 'homework' && mine && board) activity.liveResult({ gameId: game.id, mode: 'live', score: mine.score, rank: mine.rank, players: board.players })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, mine?.score, board?.players])

  // Badges earned during the game: a short note for each new one. After a reload mid-game the badges already
  // there are not announced again.
  const [fresh, setFresh] = useState<Badge[]>([])
  const seenBadges = useRef<Badge[] | null>(null)
  const badgeKey = JSON.stringify(mine?.badges ?? [])
  useEffect(() => {
    if (!mine) return
    if (seenBadges.current === null) seenBadges.current = q <= 0 ? [] : (mine.badges ?? [])
    const add = phase === 'ended' ? [] : newBadges(seenBadges.current, mine.badges)
    seenBadges.current = mine.badges ?? []
    if (add.length) setFresh(add)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [badgeKey])
  useEffect(() => {
    if (!fresh.length) return
    const t = setTimeout(() => setFresh([]), 4500)
    return () => clearTimeout(t)
  }, [fresh])

  // At the end, once the final badges are in: keep the game in this device's collection (once per game).
  const [news, setNews] = useState<MissionState[] | null>(null)
  useEffect(() => {
    if (phase !== 'ended' || !board?.final || !mine || !game || game.mode === 'homework') return
    const before = loadCollection()
    const after = addGame(before, {
      gameId: game.id,
      at: Date.now(),
      title: game.title,
      score: mine.score,
      rank: mine.rank,
      players: board.players,
      right: mine.right ?? 0,
      answered: mine.done ?? 0,
      badges: mine.badges ?? [],
    })
    if (after === before) return
    saveCollection(after)
    // A game counted for a learner shows that learner's missions instead (below).
    if (!linkedKid(game.id)) setNews(newMissionTiers(before, after))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, board?.final, !!mine])
  useSaveToLearner(game?.mode === 'homework' ? null : game, mine, board, (before, after) => setNews(newMissionTiers(before, after)))

  if (game === undefined || me === undefined)
    return (
      <Page title={L('লাইভ কুইজ', 'Live quiz')}>
        <Center>
          <p className="text-2xl">{L('সংযোগ হচ্ছে...', 'Connecting...')}</p>
        </Center>
      </Page>
    )
  if (game === null)
    return (
      <Page title={L('লাইভ কুইজ', 'Live quiz')} backTo="/play">
        <Center>
          <p className="text-2xl">{L('খেলাটি পাওয়া যায়নি।', 'Game not found.')}</p>
        </Center>
      </Page>
    )
  if (me === null) return <Navigate to={`/play/join/${game.pin}`} replace />
  if (game.mode === 'homework' && me.approved && !me.removed)
    return (
      <Page title={game.title} backTo="/play">
        <HomeworkPlay game={game} me={me} board={board} uid={uid} />
      </Page>
    )

  const serverNow = Date.now() + (offset.current ?? 0)
  const left = timeLeft(game.state, serverNow)
  const total = question?.time ? question.time * 1000 : null

  const answer = async (v: AnswerValue) => {
    if (!question || !isValidAnswer(question, v)) return
    setBusy(true)
    playPop()
    try {
      await submitAnswer(game, v)
      setSent((s) => ({ ...s, [q]: v }))
    } catch (e) {
      if ((e as { code?: string }).code === 'permission-denied') setLate(q)
    } finally {
      setBusy(false)
    }
  }

  // Team mode: the player's team and its place.
  const teams = game.game.teams >= 2 ? game.game.teams : 0
  const myTeam = teams && me.team !== undefined ? board?.teams?.find((t) => t.team === me.team) : undefined
  const teamLine = myTeam && (
    <p className="flex items-center justify-center gap-2 text-xl" data-team-line>
      <TeamDot team={myTeam.team} size={16} />
      <b>{teamName(myTeam.team, lang)}</b>
      <span>{L(`${N(myTeam.rank)} নম্বরে, গড় ${N(myTeam.score)}`, `place ${myTeam.rank}, average ${myTeam.score}`)}</span>
    </p>
  )

  // Cooperative mode: the class goal, after a question once the scores for it are in, and at the end.
  const goal = (ended: boolean) =>
    game.game.goal > 0 && board && (ended || board.q === q) ? (
      <div className="w-full max-w-lg">
        <ClassGoal board={board} questions={game.questions} streak={game.settings.streak} target={game.game.goal} ended={ended} />
      </div>
    ) : null

  const journey = (ended: boolean) =>
    game.game.journey && board?.path && (ended || board.q === q) ? (
      <div className="w-full max-w-lg">
        <JourneyMap path={board.path} total={questionCount(game.questions)} per={5} ended={ended} world={game.game.world} />
      </div>
    ) : null

  const no = questionNo(game.questions, q)
  const count = questionCount(game.questions)
  let body: ReactNode
  if (me.removed)
    body = (
      <Center>
        <XCircle size={64} className="text-berry-deep" />
        <p className="text-2xl">{L('শিক্ষক তোমাকে এই খেলা থেকে সরিয়ে দিয়েছেন।', 'The host removed you from this game.')}</p>
      </Center>
    )
  else if (!me.approved)
    body = (
      <Center>
        <Hourglass size={64} className="text-sky-deep" />
        <p className="text-3xl font-extrabold">{me.nickname}</p>
        <p className="text-2xl">{L('শিক্ষক তোমাকে ঢুকতে দেওয়ার অপেক্ষা...', 'Waiting for the host to let you in...')}</p>
      </Center>
    )
  else if (phase === 'lobby')
    body = (
      <Center>
        <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
          <CheckCircle2 size={72} className="text-leaf-deep" />
        </motion.div>
        <p className="text-2xl">{L('তুমি খেলায় আছ!', 'You are in!')}</p>
        <p className="flex items-center gap-3 rounded-3xl bg-white px-6 py-3 text-4xl font-extrabold shadow">
          <PlayerAvatar avatar={me.avatar} uid={me.uid} size={56} />
          {me.nickname}
        </p>
        {teams > 0 && (
          <div className="flex w-full max-w-sm flex-col gap-2" data-my-team={me.team ?? ''}>
            <p className="text-lg font-bold">{L('তোমার দল (শুরুর আগে বদলানো যায়)', 'Your team (you can change it before the start)')}</p>
            <TeamPicker count={teams} value={me.team} onPick={(t) => void changeMyTeam(game.id, t).catch(() => {})} />
          </div>
        )}
        <p className="text-xl text-ink/70">{L('শিক্ষক শুরু করার অপেক্ষা...', 'Waiting for the host to start...')}</p>
      </Center>
    )
  else if (phase === 'countdown')
    body = (
      <Center>
        <p className="text-3xl font-extrabold">{L('তৈরি হও!', 'Get ready!')}</p>
        <p className="text-xl">{L(`প্রশ্ন ${N(no)} / ${N(count)}`, `Question ${no} of ${count}`)}</p>
      </Center>
    )
  else if (question?.type === 'slide' && (phase === 'question' || phase === 'paused' || phase === 'locked' || phase === 'reveal'))
    body = (
      <div className="flex flex-col gap-4 py-4" data-player-slide>
        <QuestionView q={question} step={game.state.step} />
        <p className="text-center text-lg text-ink/70">{L('শিক্ষক পরের অংশে নিয়ে যাবেন', 'Your teacher will move on when ready')}</p>
      </div>
    )
  else if ((phase === 'question' || phase === 'paused') && question) {
    const done = sent[q] !== undefined
    body = (
      <div className="flex flex-col gap-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-white px-4 py-1 text-lg font-bold shadow">
            {N(no)} / {N(count)}
          </span>
          {phase === 'paused' ? <PauseCircle size={56} className="text-grape-deep" aria-label={L('থামানো', 'Paused')} /> : <TimerRing left={left} total={total} size={72} />}
        </div>
        <div className="flex items-start justify-center gap-2">
          <h1 className="text-center text-3xl font-extrabold">
            {question.prompt ? <MathText text={question.prompt} /> : question.type === 'blanks' ? L('শূন্যস্থান পূরণ করো', 'Fill in the blanks') : ''}
          </h1>
          {question.say && (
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
        {question.hint && !done && (
          <p className="text-center text-lg text-ink/70">
            {L('ইঙ্গিত', 'Hint')}: {question.hint}
          </p>
        )}
        {phase === 'paused' ? (
          <Center>
            <p className="text-2xl">{L('শিক্ষক একটু থামিয়েছেন', 'The host paused the game')}</p>
          </Center>
        ) : done ? (
          <Center>
            <CheckCircle2 size={64} className="text-leaf-deep" />
            <p className="text-2xl font-bold">{L('উত্তর পাঠানো হয়েছে!', 'Answer sent!')}</p>
            <p className="text-lg text-ink/70">{L('সবার উত্তরের অপেক্ষা...', 'Waiting for the others...')}</p>
          </Center>
        ) : late === q || left === 0 ? (
          <Center>
            <Clock size={64} className="text-berry-deep" />
            <p className="text-2xl">{L('সময় শেষ!', 'Time is up!')}</p>
          </Center>
        ) : (
          <AnswerPad key={q} q={question} onAnswer={(v) => void answer(v)} busy={busy} />
        )}
      </div>
    )
  } else if (phase === 'locked')
    body = (
      <Center>
        <Clock size={64} className="text-sky-deep" />
        <p className="text-2xl">{L('সময় শেষ! ফলাফল আসছে...', 'Time is up! Results coming...')}</p>
      </Center>
    )
  else if (phase === 'reveal' && question) {
    const opinion = !SCORED[question.type]
    const fresh = board && board.q === q ? mine : undefined
    body = (
      <Center>
        {opinion ? (
          <p className="text-3xl font-extrabold">{L('ধন্যবাদ!', 'Thank you!')}</p>
        ) : sent[q] === undefined ? (
          <>
            <Clock size={72} className="text-ink/70" />
            <p className="text-3xl font-extrabold">{L('এবার উত্তর দেওয়া হয়নি', 'No answer this time')}</p>
          </>
        ) : question.type === 'open' && (!fresh || fresh.pending) ? (
          <>
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}>
              <NotebookPen size={88} className="text-sky-deep" />
            </motion.div>
            <p className="text-3xl font-extrabold" data-open-pending>
              {L('পাঠানো হয়েছে! শিক্ষক পড়ে নম্বর দেবেন', 'Sent! Your teacher will read and mark it')}
            </p>
          </>
        ) : question.type === 'open' && fresh && !fresh.correct && fresh.last > 0 ? (
          <>
            <CheckCircle2 size={96} className="text-sun" />
            <p className="text-3xl font-extrabold">{L('আংশিক ঠিক, ভালো চেষ্টা!', 'Partly right, good try!')}</p>
            <p className="text-2xl">+{N(fresh.last)}</p>
          </>
        ) : fresh?.correct ? (
          <>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
              <CheckCircle2 size={96} className="text-leaf-deep" />
            </motion.div>
            <p className="text-4xl font-extrabold text-leaf-deep">{L('সঠিক!', 'Correct!')}</p>
            <p className="text-3xl">+{N(fresh.last)}</p>
          </>
        ) : (
          <>
            <XCircle size={96} className="text-berry-deep" />
            <p className="text-3xl font-extrabold">{L('এবার হয়নি, পরেরটায় হবে!', 'Not this time, next one!')}</p>
            {fresh && fresh.last > 0 && (
              <p className="text-2xl">
                +{N(fresh.last)} {L('(আংশিক)', '(partial)')}
              </p>
            )}
          </>
        )}
        {fresh && (
          <p className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 text-xl">
            <span className="whitespace-nowrap">
              {L('মোট', 'Total')}: <b>{N(fresh.score)}</b>
            </span>
            <span className="whitespace-nowrap">
              {L('অবস্থান', 'Place')}: <b>{N(fresh.rank)}</b>
            </span>
          </p>
        )}
        {fresh && teamLine}
        {goal(false)}
        {journey(false)}
      </Center>
    )
  } else if (phase === 'leaderboard')
    body = (
      <div className="mx-auto flex max-w-lg flex-col gap-4 py-6">
        {mine && <ScoreCard score={mine.score} rank={mine.rank} players={board?.players} lang={lang} />}
        {goal(false)}
        {board && game.game.race && board.teams ? (
          <RaceTrack rows={teamRows(board.teams, lang)} max={maxScore(game.questions, game.settings.streak)} highlight={me.team !== undefined ? `team-${me.team}` : undefined} />
        ) : (
          board?.teams && <TeamStandings rows={board.teams} highlight={me.team} />
        )}
        {game.game.leaderboard && board && game.game.race && !board.teams && (
          <RaceTrack rows={playerRows(raceTop(board.top, board.all[uid], 5))} max={maxScore(game.questions, game.settings.streak)} highlight={uid} />
        )}
        {game.game.leaderboard && board && (!game.game.race || board.teams) && <Leaderboard rows={board.top.slice(0, 5)} highlight={uid} lang={lang} />}
      </div>
    )
  else if (phase === 'ended')
    body = (
      <div className="mx-auto flex max-w-xl flex-col gap-6 py-6 text-center">
        <h1 className="text-4xl font-extrabold">{L('খেলা শেষ!', 'Game over!')}</h1>
        {goal(true)}
        {journey(true)}
        {board?.teams && <TeamWinner rows={board.teams} />}
        {game.game.leaderboard && board && <Podium rows={board.top.slice(0, 3)} lang={lang} />}
        {mine && <ScoreCard score={mine.score} rank={mine.rank} players={board?.players} lang={lang} />}
        {board?.final && mine && <BadgeShelf badges={mine.badges ?? []} />}
        {news && news.length > 0 && <MissionNews items={news} />}
        {board?.teams && <TeamStandings rows={board.teams} highlight={me.team} />}
        <button className="lift flex items-center gap-2 self-center rounded-full bg-white px-6 py-3 text-xl font-bold shadow" onClick={() => nav('/play/me')} data-my-collection>
          <Library /> {L('আমার সংগ্রহ', 'My collection')}
        </button>
        <button className="lift self-center rounded-full bg-tiger-deep px-6 py-3 text-xl font-bold text-white shadow" onClick={() => nav('/play')}>
          {L('আরেকটি খেলায় যোগ দাও', 'Join another game')}
        </button>
      </div>
    )

  return (
    <Page title={game.title} backTo="/play">
      {!online && (
        <p className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-berry/15 p-2 text-lg text-berry-deep" role="status">
          <WifiOff /> {L('ইন্টারনেট নেই। সংযোগ ফিরলে খেলা চলবে।', 'No internet. The game will carry on when you reconnect.')}
        </p>
      )}
      {game.game.brand && (
        <div className="mt-2">
          <BrandBar brand={game.game.brand} />
        </div>
      )}
      <div data-phase={phase} data-q={q} data-sent={sent[q] !== undefined} data-approved={me.approved}>
        {body}
      </div>
      <p className="sr-only" aria-live="polite" data-announce>
        {announce}
      </p>
      <NewBadgeNote badges={fresh} />
    </Page>
  )
}
