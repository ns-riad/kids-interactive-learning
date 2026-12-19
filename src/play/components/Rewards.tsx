/**
 * Rewards in live games: participant avatars (with frames unlocked by the collection), the avatar picker, and
 * badges drawn as the site's medals with their names and how they are earned.
 */
import { CheckCheck, Lock } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { MedalArt } from '../../components/MedalArt'
import { useT } from '../../i18n/useT'
import { AVATAR_COLORS, AVATAR_ICONS, FRAME_COLORS, formatAvatar, parseAvatar, type Avatar } from '../engine/avatar'
import type { Badge, BadgeId } from '../engine/badges'
import type { MissionState } from '../engine/collection'
import { AVATAR_ART, AVATAR_NAMES, BADGE_ART, badgeKind, badgeName, MISSION_ART, missionName } from './rewardText'

/** A participant's picture: an icon on a colour, in a metal frame when they have earned one. */
export function PlayerAvatar({ avatar, uid, size = 36, className = '' }: { avatar?: string; uid: string; size?: number; className?: string }) {
  const a = parseAvatar(avatar, uid)
  return <AvatarArt a={a} size={size} className={className} />
}

export function AvatarArt({ a, size = 36, className = '' }: { a: Avatar; size?: number; className?: string }) {
  const Icon = AVATAR_ART[a.icon]
  const ring = FRAME_COLORS[a.frame]
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full text-white ${className}`}
      style={{ width: size, height: size, background: AVATAR_COLORS[a.color], boxShadow: ring ? `0 0 0 ${Math.max(2, size / 12)}px ${ring}, 0 1px 3px rgba(0,0,0,.25)` : '0 1px 2px rgba(0,0,0,.2)' }}
      aria-hidden
      data-avatar={formatAvatar(a)}
    >
      <Icon size={Math.round(size * 0.58)} strokeWidth={2.2} />
    </span>
  )
}

/** Picks an icon, a colour and a frame; frames above `framesOpen` are locked. */
export function AvatarPicker({ value, onChange, framesOpen }: { value: Avatar; onChange: (a: Avatar) => void; framesOpen: number }) {
  const { L, N } = useT()
  const FRAME_NAMES = [L('ফ্রেম নেই', 'No frame'), L('ব্রোঞ্জ', 'Bronze'), L('রুপা', 'Silver'), L('সোনা', 'Gold'), L('প্লাটিনাম', 'Platinum'), L('হীরা', 'Diamond')]
  const NEED = [0, 1, 10, 25, 50, 100]
  return (
    <div className="flex flex-col gap-3" data-avatar-picker>
      <div className="flex items-center gap-3">
        <AvatarArt a={value} size={64} />
        <span className="text-sm text-ink/70">{L('একটি ছবি, রং আর ফ্রেম বেছে নাও', 'Pick a picture, a colour and a frame')}</span>
      </div>
      <div className="grid max-w-md grid-cols-8 gap-1.5" role="radiogroup" aria-label={L('ছবি', 'Picture')}>
        {AVATAR_ICONS.map((icon) => {
          const Icon = AVATAR_ART[icon]
          const on = value.icon === icon
          return (
            <button
              key={icon}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={L(...AVATAR_NAMES[icon])}
              className={`lift grid aspect-square place-items-center rounded-xl ${on ? 'bg-ink text-white' : 'bg-cream text-ink'}`}
              onClick={() => onChange({ ...value, icon })}
              data-avatar-icon={icon}
            >
              <Icon size={20} />
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={L('রং', 'Colour')}>
        {AVATAR_COLORS.map((c, i) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={value.color === i}
            aria-label={L(`রং ${N(i + 1)}`, `Colour ${i + 1}`)}
            className={`lift size-8 rounded-full ${value.color === i ? 'ring-4 ring-ink/70 ring-offset-2' : ''}`}
            style={{ background: c }}
            onClick={() => onChange({ ...value, color: i })}
            data-avatar-color={i}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={L('ফ্রেম', 'Frame')}>
        {FRAME_COLORS.map((ring, f) => {
          const open = f < framesOpen
          return (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={value.frame === f}
              disabled={!open}
              title={open ? FRAME_NAMES[f] : L(`${N(NEED[f])}টি ব্যাজ জমালে খুলবে`, `Opens after collecting ${NEED[f]} badges`)}
              className={`lift flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold disabled:opacity-60 ${value.frame === f ? 'bg-ink text-white' : 'bg-cream'}`}
              onClick={() => onChange({ ...value, frame: f })}
              data-avatar-frame={f}
            >
              {ring ? <span className="size-3 rounded-full" style={{ background: ring }} aria-hidden /> : null}
              {FRAME_NAMES[f]}
              {!open && <Lock size={14} aria-hidden />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** One badge as a medal with its name. */
export function BadgeMedal({ badge, size = 64, shine }: { badge: Badge; size?: number; shine?: boolean }) {
  const { L, N } = useT()
  return (
    <figure className="flex w-24 flex-col items-center gap-1 text-center" data-badge={badge.id} data-badge-tier={badge.tier}>
      <MedalArt tier={badge.tier} emblem={BADGE_ART[badge.id]} size={size} shine={shine} />
      <figcaption className="text-sm leading-tight font-bold">{badgeName(L, N, badge)}</figcaption>
    </figure>
  )
}

/** The badges of one game, as a row of medals. */
export function BadgeShelf({ badges, title }: { badges: Badge[]; title?: string }) {
  const { L } = useT()
  if (!badges.length) return null
  return (
    <section className="flex flex-col items-center gap-2 rounded-3xl bg-white p-4 shadow" data-badge-shelf>
      <h2 className="flex items-center gap-2 text-2xl font-extrabold">
        <CheckCheck className="text-leaf-deep" /> {title ?? L('তোমার ব্যাজ', 'Your badges')}
      </h2>
      <div className="flex flex-wrap justify-center gap-3">
        {badges.map((b) => (
          <BadgeMedal key={b.id} badge={b} shine />
        ))}
      </div>
    </section>
  )
}

/** A short note at the bottom of the screen when a badge is earned during the game. */
export function NewBadgeNote({ badges }: { badges: Badge[] }) {
  const { L, N } = useT()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence>
        {badges.map((b) => (
          <motion.div
            key={`${b.id}-${b.tier}`}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="flex items-center gap-3 rounded-full bg-white py-1.5 pr-5 pl-1.5 shadow-lg"
            data-new-badge={b.id}
          >
            <MedalArt tier={b.tier} emblem={BADGE_ART[b.id]} size={44} />
            <span className="text-lg font-bold">
              {L('নতুন ব্যাজ', 'New badge')}: {badgeName(L, N, b)}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/** After a game: missions that reached a new tier. */
export function MissionNews({ items }: { items: MissionState[] }) {
  const { L } = useT()
  const TIER = [L('ব্রোঞ্জ', 'bronze'), L('রুপা', 'silver'), L('সোনা', 'gold'), L('প্লাটিনাম', 'platinum'), L('হীরা', 'diamond')]
  return (
    <section className="flex flex-col items-center gap-2 rounded-3xl bg-white p-4 shadow" data-mission-news>
      <h2 className="text-xl font-extrabold">{L('মিশনে নতুন ধাপ', 'Mission progress')}</h2>
      <ul className="flex flex-wrap justify-center gap-3">
        {items.map((m) => (
          <li key={m.id} className="flex items-center gap-2 rounded-full bg-cream py-1 pr-4 pl-1">
            <MedalArt tier={m.tier} emblem={MISSION_ART[m.id]} size={40} />
            <span className="font-bold">
              {missionName(L, m.id)}: {TIER[m.tier]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Badges worth a mention in front of the class (places, teams and the class goal are shown elsewhere). */
const HIGHLIGHTS: BadgeId[] = ['perfect', 'streak', 'quickest', 'climber', 'finish']

/** At the end, on the host and big screens: who earned which badge, best first (three names per badge). */
export function BadgeHighlights({ entries, big }: { entries: { uid: string; nickname: string; avatar?: string; badges?: Badge[] }[]; big?: boolean }) {
  const { L, N } = useT()
  const rows = HIGHLIGHTS.map((id) => {
    const holders = entries
      .map((e) => ({ e, b: e.badges?.find((x) => x.id === id) }))
      .filter((x): x is { e: (typeof entries)[number]; b: Badge } => !!x.b)
      .sort((x, y) => y.b.tier - x.b.tier || y.b.n - x.b.n)
    return { id, holders }
  }).filter((r) => r.holders.length > 0)
  if (!rows.length) return null
  return (
    <section className={`mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-3xl bg-white text-left shadow ${big ? 'p-6' : 'p-4'}`} data-badge-highlights>
      <h2 className={`font-extrabold ${big ? 'text-4xl' : 'text-2xl'}`}>{L('এই খেলার ব্যাজ', 'Badges this game')}</h2>
      <ul className="flex flex-col gap-2">
        {rows.map(({ id, holders }) => (
          <li key={id} className="flex flex-wrap items-center gap-3" data-highlight={id}>
            <MedalArt tier={holders[0].b.tier} emblem={BADGE_ART[id]} size={big ? 64 : 44} />
            <b className={`w-40 ${big ? 'text-2xl' : 'text-lg'}`}>{badgeKind(L, id)}</b>
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              {holders.slice(0, 3).map(({ e, b }) => (
                <span key={e.uid} className={`flex items-center gap-1.5 rounded-full bg-cream py-0.5 pr-3 pl-0.5 font-bold ${big ? 'text-xl' : ''}`}>
                  <PlayerAvatar avatar={e.avatar} uid={e.uid} size={big ? 36 : 26} />
                  {e.nickname}
                  {id !== 'perfect' && id !== 'finish' && <span className="font-normal text-ink/70">{N(b.n)}</span>}
                </span>
              ))}
              {holders.length > 3 && <span className="text-ink/70">{L(`আরও ${N(holders.length - 3)} জন`, `and ${holders.length - 3} more`)}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
