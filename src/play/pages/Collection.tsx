/**
 * /play/me: my collection. Badges from live games, long-term missions with bronze to diamond tiers, the latest
 * games and the picture for the next game. Kept on this device (no account needed); a learner whose live games are
 * saved to their progress (Phase 7) has their own collection, rebuilt from those games, which follows their account.
 */
import { Library, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { MedalArt } from '../../components/MedalArt'
import { Page } from '../../components/Page'
import { useT } from '../../i18n/useT'
import { AvatarPicker } from '../components/Rewards'
import { BADGE_ART, badgeHow, badgeKind, badgeName, MISSION_ART, missionName } from '../components/rewardText'
import { btnSoft, card } from '../components/ui'
import { formatAvatar, parseAvatar, saveAvatar, savedAvatar, type Avatar } from '../engine/avatar'
import { BADGE_IDS } from '../engine/badges'
import { badgeCount, emptyCollection, framesOpen, loadCollection, missions, saveCollection } from '../engine/collection'
import { learnerCollection, useLinkableLearner } from '../learner'
import { useProgress } from '../../lib/progress/ProgressContext'

export function Collection() {
  const { L, N } = useT()
  const [device, setDevice] = useState(loadCollection)
  const learner = useLinkableLearner()
  const live = useProgress().kids[learner?.id ?? '']?.live
  const [view, setView] = useState<'learner' | 'device'>(learner ? 'learner' : 'device')
  const mine = learner ? learnerCollection(live) : null
  const c = view === 'learner' && mine ? mine : device
  const opened = Math.max(framesOpen(device), mine ? framesOpen(mine) : 0)
  const [avatar, setAvatar] = useState<Avatar>(() => {
    const a = parseAvatar(savedAvatar(), 'me')
    return { ...a, frame: Math.min(a.frame, opened - 1) }
  })
  const TIER = [L('ব্রোঞ্জ', 'Bronze'), L('রুপা', 'Silver'), L('সোনা', 'Gold'), L('প্লাটিনাম', 'Platinum'), L('হীরা', 'Diamond')]
  const tiles = [
    [L('খেলা', 'Games'), c.totals.games],
    [L('ঠিক উত্তর', 'Right answers'), c.totals.right],
    [L('ব্যাজ', 'Badges'), badgeCount(c)],
    [L('প্রথম হওয়া', 'Wins'), c.totals.wins],
  ] as const
  return (
    <Page title={L('আমার সংগ্রহ', 'My collection')} backTo="/play">
      <div className="mx-auto flex max-w-4xl flex-col gap-5 py-6" data-collection={c.totals.games}>
        <section className={`${card} flex flex-col gap-3`}>
          <h1 className="flex items-center gap-2 text-3xl font-extrabold">
            <Library className="text-tiger-deep" /> {L('আমার সংগ্রহ', 'My collection')}
          </h1>
          {learner && (
            <div className="flex flex-wrap gap-2" role="tablist" data-collection-view={view}>
              {(['learner', 'device'] as const).map((v) => (
                <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`lift rounded-full px-4 py-1 font-bold ${view === v ? 'bg-ink text-white' : 'bg-cream'}`}>
                  {v === 'learner' ? learner.name || L('শিক্ষার্থী', 'Learner') : L('এই ডিভাইস', 'This device')}
                </button>
              ))}
            </div>
          )}
          <p className="text-ink/70">
            {view === 'learner' && learner
              ? L(
                  `${learner.name || 'শিক্ষার্থী'}-এর অগ্রগতিতে রাখা খেলার ব্যাজ আর মিশন। অ্যাকাউন্টের সাথে সব ডিভাইসে যায়।`,
                  `Badges and missions from games saved to ${learner.name || 'this learner'}'s progress. They follow the account to every device.`,
                )
              : L('লাইভ কুইজে পাওয়া ব্যাজ আর মিশন। শুধু এই ডিভাইসে রাখা থাকে।', 'Badges and missions from live quizzes. Kept on this device only.')}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {tiles.map(([label, n]) => (
              <div key={label} className="rounded-2xl bg-cream p-3 text-center">
                <b className="block text-3xl">{N(n)}</b>
                <span className="text-ink/70">{label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={`${card} flex flex-col gap-3`} data-missions>
          <h2 className="text-2xl font-extrabold">{L('মিশন', 'Missions')}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {missions(c).map((m) => {
              const from = m.tier >= 0 ? m.tiers[m.tier] : 0
              const pct = m.next === null ? 100 : Math.round(((m.value - from) / (m.next - from)) * 100)
              return (
                <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-cream/60 p-3" data-mission={m.id} data-mission-tier={m.tier}>
                  <MedalArt tier={m.tier} emblem={MISSION_ART[m.id]} size={56} />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <b>{missionName(L, m.id)}</b>
                    <div className="h-2.5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                      <div className="h-full rounded-full bg-leaf-deep" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-sm text-ink/70">
                      {m.next === null
                        ? L(`সব ধাপ শেষ: ${N(m.value)}`, `All tiers done: ${m.value}`)
                        : L(`${N(m.value)} / ${N(m.next)}: পরের ধাপ ${TIER[m.tier + 1]}`, `${m.value} / ${m.next}: next ${TIER[m.tier + 1].toLowerCase()}`)}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <section className={`${card} flex flex-col gap-3`} data-badge-book>
          <h2 className="text-2xl font-extrabold">{L('ব্যাজ', 'Badges')}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {BADGE_IDS.map((id) => {
              const got = c.badges[id]?.count ? c.badges[id] : undefined
              return (
                <li key={id} className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-center ${got ? 'bg-sun/20' : 'bg-cream/50'}`} data-badge-kind={id} data-badge-count={got?.count ?? 0}>
                  <MedalArt tier={got ? got.best : -1} emblem={BADGE_ART[id]} size={64} />
                  <b>{badgeKind(L, id)}</b>
                  <span className="text-sm text-ink/70">{got ? L(`${N(got.count)} বার`, `${got.count} ${got.count === 1 ? 'time' : 'times'}`) : badgeHow(L, id)}</span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className={`${card} flex flex-col gap-3`} data-next-avatar>
          <h2 className="text-2xl font-extrabold">{L('পরের খেলার ছবি', 'Your picture for the next game')}</h2>
          <AvatarPicker
            value={avatar}
            onChange={(a) => {
              setAvatar(a)
              saveAvatar(formatAvatar(a))
            }}
            framesOpen={opened}
          />
          <p className="text-sm text-ink/70">{L('ব্যাজ জমালে নতুন ফ্রেম খোলে: ১, ১০, ২৫, ৫০ আর ১০০টিতে।', 'Collecting badges opens new frames: at 1, 10, 25, 50 and 100.')}</p>
        </section>

        {c.recent.length > 0 && (
          <section className={`${card} flex flex-col gap-3`}>
            <h2 className="text-2xl font-extrabold">{L('সাম্প্রতিক খেলা', 'Recent games')}</h2>
            <ul className="flex flex-col gap-2">
              {c.recent.map((g) => (
                <li key={g.gameId} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-cream/60 px-3 py-2" data-recent-game>
                  <b className="min-w-0 basis-full truncate sm:basis-0 sm:flex-1">{g.title}</b>
                  <span className="text-ink/70">{new Date(g.at).toLocaleDateString(L('bn-BD', 'en-GB'))}</span>
                  <span>{L(`${N(g.players)} জনের মধ্যে ${N(g.rank)}`, `${g.rank} of ${g.players}`)}</span>
                  <span className="flex gap-1" aria-label={g.badges.map((b) => badgeName(L, N, b)).join(', ')}>
                    {g.badges.map((b) => (
                      <MedalArt key={b.id} tier={b.tier} emblem={BADGE_ART[b.id]} size={28} />
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {c === device && c.totals.games > 0 && (
          <button
            className={`${btnSoft} self-center text-berry-deep`}
            onClick={() => {
              if (!confirm(L('এই ডিভাইসের সংগ্রহ মুছে ফেলবেন?', 'Clear the collection on this device?'))) return
              saveCollection(emptyCollection())
              setDevice(emptyCollection())
            }}
          >
            <Trash2 size={18} /> {L('সংগ্রহ মুছে ফেলো', 'Clear collection')}
          </button>
        )}
      </div>
    </Page>
  )
}
