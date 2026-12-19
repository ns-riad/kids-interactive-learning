/** /play/join/:pin: find the game, choose a name, join. Guests need no account. */
import { BookUser, Dices, LogIn, Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Page } from '../../components/Page'
import { useT } from '../../i18n/useT'
import { btnMain, btnSoft, card, Center, input } from '../components/ui'
import { cleanNickname, cleanPin, generatedName, isPin } from '../engine/names'
import { findGame, joinGame, myPlayer, playerWatchGame, type GameDoc } from '../firebase/api'
import { TeamPicker } from '../components/Teams'
import { reloadIfNewVersion } from '../../lib/newVersion'
import { AvatarArt, AvatarPicker } from '../components/Rewards'
import { AVATAR_COLORS, AVATAR_ICONS, formatAvatar, parseAvatar, saveAvatar, savedAvatar, type Avatar } from '../engine/avatar'
import { framesOpen, loadCollection } from '../engine/collection'
import { learnerCollection, linkGame, useLinkableLearner } from '../learner'
import { useProgress } from '../../lib/progress/ProgressContext'

export const offsetKey = (gameId: string) => `khelaghor-play-offset-${gameId}`

export function Join() {
  const { pin: pinParam = '' } = useParams()
  const { L } = useT()
  const nav = useNavigate()
  const [pin, setPin] = useState(cleanPin(pinParam))
  const [game, setGame] = useState<GameDoc | null>(null)
  const [error, setError] = useState('')
  const [looking, setLooking] = useState(false)
  // A version published after this page was opened: move to it before joining, so the join form is current.
  useEffect(() => reloadIfNewVersion(), [])

  const look = async (p: string) => {
    setLooking(true)
    setError('')
    try {
      const found = await findGame(p)
      if ('error' in found) {
        setError(found.error === 'ended' ? L('এই খেলাটি শেষ হয়ে গেছে।', 'This game has ended.') : L('এই পিনে কোনো খেলা পাওয়া যায়নি।', 'No game found with this PIN.'))
        return
      }
      // Joined before (e.g. the page was reloaded)? Go straight back in.
      if (await myPlayer(found.gameId)) {
        nav(`/play/game/${found.gameId}`, { replace: true })
        return
      }
      const off = playerWatchGame(found.gameId, (g) => {
        off()
        setGame(g)
      })
    } catch {
      setError(L('সংযোগ হচ্ছে না। ইন্টারনেট দেখে আবার চেষ্টা করো।', 'Cannot connect. Check the internet and try again.'))
    } finally {
      setLooking(false)
    }
  }

  useEffect(() => {
    if (isPin(cleanPin(pinParam))) void look(cleanPin(pinParam))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinParam])

  return (
    <Page title={L('খেলায় যোগ দাও', 'Join a game')} backTo="/play">
      {!game ? (
        <form
          className={`${card} mx-auto mt-6 flex max-w-md flex-col items-center gap-4 text-center`}
          onSubmit={(e) => {
            e.preventDefault()
            if (isPin(pin)) nav(`/play/join/${pin}`)
          }}
        >
          <h1 className="text-3xl font-extrabold">{L('গেম পিন', 'Game PIN')}</h1>
          <input
            className={`${input} text-center font-mono text-4xl tracking-[0.3em]`}
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(cleanPin(e.target.value))}
            aria-label={L('গেম পিন', 'Game PIN')}
          />
          {error && (
            <p className="text-lg text-berry-deep" role="alert">
              {error}
            </p>
          )}
          <button className={`${btnMain} text-2xl`} disabled={!isPin(pin) || looking}>
            <LogIn /> {looking ? L('খুঁজছি...', 'Looking...') : L('খুঁজুন', 'Find game')}
          </button>
        </form>
      ) : (
        <NameStep game={game} onJoined={() => nav(`/play/game/${game.id}`, { replace: true })} />
      )}
    </Page>
  )
}

function NameStep({ game, onJoined }: { game: GameDoc; onJoined: () => void }) {
  const { L } = useT()
  const generated = game.game.identity === 'generated'
  const [name, setName] = useState(() => (generated ? generatedName() : ''))
  const [studentId, setStudentId] = useState('')
  const [custom, setCustom] = useState('')
  const [team, setTeam] = useState<number | undefined>(undefined)
  // A learner on this device whose live games a grown-up allows to be saved: the player may count this game for them.
  const learner = useLinkableLearner()
  const progress = useProgress()
  const [saveTo, setSaveTo] = useState(true)
  // The picture last used on this device, else a random one; frames only as far as the collection has opened them.
  const [opened] = useState(() => Math.max(framesOpen(loadCollection()), learner ? framesOpen(learnerCollection(progress.kids[learner.id]?.live)) : 0))
  const [avatar, setAvatar] = useState<Avatar>(() => {
    const s = savedAvatar()
    const a = s ? parseAvatar(s, '') : { icon: AVATAR_ICONS[Math.floor(Math.random() * AVATAR_ICONS.length)], color: Math.floor(Math.random() * AVATAR_COLORS.length), frame: 0 }
    return { ...a, frame: Math.min(a.frame, opened - 1) }
  })
  const [picking, setPicking] = useState(false)
  const teams = game.game.teams >= 2 ? game.game.teams : 0
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (game.mode === 'homework' && game.closesAt !== null && Date.now() > game.closesAt)
    return (
      <Center>
        <p className="text-2xl">{L('এই বাড়ির কাজ বন্ধ হয়ে গেছে।', 'This homework has closed.')}</p>
      </Center>
    )
  if (game.state.phase === 'ended')
    return (
      <Center>
        <p className="text-2xl">{L('এই খেলাটি শেষ হয়ে গেছে।', 'This game has ended.')}</p>
      </Center>
    )

  const join = async () => {
    const nick = generated ? name : cleanNickname(name)
    if (!nick) {
      setError(L('অন্তত ২ অক্ষরের একটি ভদ্র নাম লেখো।', 'Please type a polite name of at least 2 letters.'))
      return
    }
    if (game.game.identity === 'studentId' && !studentId.trim()) {
      setError(L('তোমার আইডি লেখো।', 'Please type your ID.'))
      return
    }
    if (teams && team === undefined) {
      setError(L('একটি দল বেছে নাও।', 'Please pick a team.'))
      return
    }
    setBusy(true)
    setError('')
    try {
      saveAvatar(formatAvatar(avatar))
      const offset = await joinGame(game, { nickname: nick, studentId: studentId.trim().slice(0, 40), custom: custom.trim().slice(0, 40), team, avatar: formatAvatar(avatar) })
      sessionStorage.setItem(offsetKey(game.id), String(offset))
      linkGame(game.id, learner && saveTo ? learner.id : null)
      onJoined()
    } catch (e) {
      const code = (e as { code?: string }).code
      setError(
        code === 'permission-denied'
          ? L('এখন যোগ দেওয়া যাচ্ছে না: খেলাটি বন্ধ বা শুরু হয়ে গেছে।', 'You cannot join right now: the game is locked or has already started.')
          : L('যোগ দেওয়া গেল না। আবার চেষ্টা করো।', 'Could not join. Please try again.'),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      className={`${card} mx-auto mt-6 flex max-w-md flex-col gap-4`}
      onSubmit={(e) => {
        e.preventDefault()
        void join()
      }}
    >
      <h1 className="text-center text-3xl font-extrabold">{game.title}</h1>
      <label className="flex flex-col gap-1 text-lg font-bold">
        {L('তোমার নাম', 'Your name')}
        {generated ? (
          <span className="flex items-center gap-2">
            <span className="flex-1 rounded-2xl bg-cream px-3 py-2 text-2xl">{name}</span>
            <button type="button" className={btnSoft} onClick={() => setName(generatedName())} aria-label={L('অন্য নাম', 'Another name')}>
              <Dices />
            </button>
          </span>
        ) : (
          <input className={input} value={name} maxLength={20} onChange={(e) => setName(e.target.value)} autoFocus autoComplete="off" />
        )}
      </label>
      {generated && <p className="text-sm text-ink/70">{L('নিরাপদ থাকতে আসল নামের বদলে মজার নাম।', 'A fun name instead of your real one, to stay safe.')}</p>}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <AvatarArt a={avatar} size={48} />
          <span className="flex-1 text-lg font-bold">{L('তোমার ছবি', 'Your picture')}</span>
          <button type="button" className={btnSoft} onClick={() => setPicking((p) => !p)} aria-expanded={picking} data-avatar-change>
            <Pencil size={18} /> {picking ? L('ঠিক আছে', 'Done') : L('বদলাও', 'Change')}
          </button>
        </div>
        {picking && <AvatarPicker value={avatar} onChange={setAvatar} framesOpen={opened} />}
      </div>
      {game.game.identity === 'studentId' && (
        <label className="flex flex-col gap-1 text-lg font-bold">
          {L('শিক্ষার্থী আইডি / রোল', 'Student ID or roll number')}
          <input className={input} value={studentId} maxLength={40} onChange={(e) => setStudentId(e.target.value)} autoComplete="off" />
        </label>
      )}
      {game.game.customField && (
        <label className="flex flex-col gap-1 text-lg font-bold">
          {game.game.customField}
          <input className={input} value={custom} maxLength={40} onChange={(e) => setCustom(e.target.value)} autoComplete="off" />
        </label>
      )}
      {learner && (
        <label className="flex items-center gap-3 rounded-2xl bg-cream/70 px-3 py-2 text-lg" data-save-learner>
          <input type="checkbox" className="size-5 shrink-0 accent-leaf" checked={saveTo} onChange={(e) => setSaveTo(e.target.checked)} />
          <BookUser size={20} className="shrink-0 text-leaf-deep" />
          <span className="min-w-0 flex-1">
            {L(`ফলাফল ${learner.name || 'শিক্ষার্থী'}-এর অগ্রগতিতে রাখো`, `Save the result to ${learner.name || 'this learner'}'s progress`)}
            <span className="block text-sm text-ink/70">{L('খেলায় শুধু ডাকনাম দেখা যায়।', 'The game only sees the nickname.')}</span>
          </span>
        </label>
      )}
      {teams > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-lg font-bold">{L('তোমার দল', 'Your team')}</span>
          <TeamPicker count={teams} value={team} onPick={setTeam} />
        </div>
      )}
      {error && (
        <p className="text-lg text-berry-deep" role="alert">
          {error}
        </p>
      )}
      <button className={`${btnMain} self-center text-2xl`} disabled={busy}>
        <LogIn /> {busy ? L('যোগ দিচ্ছি...', 'Joining...') : L('যোগ দাও', 'Join')}
      </button>
    </form>
  )
}
