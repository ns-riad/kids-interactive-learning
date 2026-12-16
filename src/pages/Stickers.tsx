import { motion } from 'framer-motion'
import { Award, Lock, Star } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Page } from '../components/Page'
import { RewardSpotlight } from '../components/RewardSpotlight'
import { achievements, tierOf, TIERS, type Achievement } from '../content/achievements'
import { albums, STICKER_COUNT, stickerPath, stickersUnlocked, starsToNext } from '../content/stickers'
import { useT } from '../i18n/useT'
import { listDrawings } from '../lib/drawings'
import { useKid, useProfile, useProgress } from '../lib/progress/ProgressContext'
import { totalStars } from '../lib/progress/ProgressStore'

type Tab = 'stickers' | 'medals'

export function Stickers() {
  const { L } = useT()
  const [params] = useSearchParams()
  const [tab, setTab] = useState<Tab>(params.get('tab') === 'medals' ? 'medals' : 'stickers')
  return (
    <Page title={L('পুরস্কার', 'Rewards')} backTo="/">
      <div className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-2 rounded-full bg-white/70 p-1.5 shadow" role="tablist">
        {(
          [
            ['stickers', Star, L('স্টিকার বই', 'Sticker book')],
            ['medals', Award, L('পদক', 'Medals')],
          ] as const
        ).map(([id, Icon, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-lg font-bold transition ${tab === id ? 'bg-tiger text-white shadow' : 'hover:bg-white'}`}
          >
            <Icon size={20} /> {label}
          </button>
        ))}
      </div>
      {tab === 'stickers' ? <StickerBook /> : <Medals />}
    </Page>
  )
}

function StickerBook() {
  const { L, N, pick, lang } = useT()
  const stars = totalStars(useKid())
  const unlocked = stickersUnlocked(stars)
  const toNext = starsToNext(stars)
  const [shown, setShown] = useState<number | null>(null)
  const [shake, setShake] = useState<{ i: number; n: number } | null>(null)
  const close = useCallback(() => setShown(null), [setShown])
  const pickd = shown === null ? null : stickerPath[shown]

  return (
    <div className="flex flex-col gap-5 py-5">
      <section className="mx-auto w-full max-w-xl rounded-3xl bg-white p-4 text-center shadow">
        <p className="text-2xl font-extrabold">{L(`${N(STICKER_COUNT)}টির মধ্যে ${N(unlocked)}টি স্টিকার`, `${unlocked} of ${STICKER_COUNT} stickers`)}</p>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full rounded-full bg-tiger transition-all" style={{ width: `${(unlocked / STICKER_COUNT) * 100}%` }} />
        </div>
        <p className="mt-2 text-lg text-ink/70">
          {toNext === null ? (
            L('সব স্টিকার পেয়ে গেছো! দারুণ!', 'You have every sticker! Amazing!')
          ) : lang === 'bn' ? (
            <>
              পরের স্টিকার পেতে আরও <b className="text-tiger">{N(toNext)}টি</b> তারা লাগবে
            </>
          ) : (
            <>
              Stars needed for the next sticker: <b className="text-tiger">{toNext}</b>
            </>
          )}
        </p>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {albums.map((a, ai) => {
          const items = stickerPath.filter((s) => s.album === ai)
          const got = items.filter((s) => s.at <= stars).length
          const opensAt = items[0].at
          const closed = got === 0
          return (
            <section key={a.id} className={`rounded-3xl bg-white p-4 shadow ${closed ? 'opacity-75' : ''}`}>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="min-w-0 flex-1 truncate text-xl font-extrabold">{pick(a.title)}</h2>
                <span className={`shrink-0 rounded-full px-3 py-0.5 text-sm font-bold ${got === items.length ? 'bg-leaf text-white' : 'bg-cream'}`}>
                  {N(got)}/{N(items.length)}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {items.map((s, i) => {
                  const have = s.at <= stars
                  const idx = stickerPath.indexOf(s)
                  const shaking = shake?.i === idx
                  return (
                    <motion.button
                      key={shaking ? `${s.sticker}-${shake.n}` : s.sticker}
                      type="button"
                      initial={shaking ? false : { scale: 0.6, opacity: 0 }}
                      animate={shaking ? { x: [0, -6, 6, -4, 4, 0] } : { scale: 1, opacity: 1 }}
                      transition={shaking ? { duration: 0.4 } : { delay: Math.min(i, 14) * 0.015 }}
                      whileHover={have ? { scale: 1.12, rotate: -6 } : undefined}
                      whileTap={have ? { scale: 0.92 } : undefined}
                      onClick={() => (have ? setShown(idx) : setShake({ i: idx, n: (shake?.n ?? 0) + 1 }))}
                      className={`flex aspect-square items-center justify-center rounded-2xl ${have ? 'bg-cream/60 text-4xl shadow-sm sm:text-5xl' : 'cursor-default bg-ink/5 text-ink/25'}`}
                      title={have ? undefined : L(`${N(s.at)} তারায় খুলবে`, `Opens at ${s.at} stars`)}
                      aria-label={have ? L(`স্টিকার ${N(idx + 1)}, বড় করে দেখো`, `Sticker ${idx + 1}, show it big`) : L(`${N(s.at)} তারায় খুলবে`, `Opens at ${s.at} stars`)}
                    >
                      {have ? <span className="emoji">{s.sticker}</span> : <span className="text-xl font-bold">?</span>}
                    </motion.button>
                  )
                })}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-sm text-ink/60">
                {closed && <Lock size={14} />}
                {closed ? L(`${N(opensAt)} তারায় খুলবে · `, `Opens at ${opensAt} stars · `) : ''}
                {L(`প্রতিটি স্টিকারে ${N(a.cost)}টি তারা`, `${a.cost} stars per sticker`)}
              </p>
            </section>
          )
        })}
      </div>

      <RewardSpotlight
        open={pickd !== null}
        onClose={close}
        glow="#ffcf4a"
        won
        visual={<span className="emoji block text-[9rem] leading-none drop-shadow-[0_8px_18px_rgba(0,0,0,0.25)] sm:text-[10rem]">{pickd?.sticker}</span>}
      >
        {pickd && (
          <>
            <p className="text-sm font-bold tracking-wide text-tiger uppercase">{pick(albums[pickd.album].title)}</p>
            <p className="mt-1 text-2xl font-extrabold">{L(`স্টিকার ${N((shown ?? 0) + 1)} / ${N(STICKER_COUNT)}`, `Sticker ${(shown ?? 0) + 1} of ${STICKER_COUNT}`)}</p>
            <p className="mt-1 text-ink/65">{L(`${N(pickd.at)}টি তারা পেয়ে খুলেছে`, `Won at ${pickd.at} stars`)}</p>
          </>
        )}
      </RewardSpotlight>
    </div>
  )
}

function Medals() {
  const { L, N } = useT()
  const kid = useKid()
  const profile = useProfile()
  const { activeId } = useProgress()
  const [drawings, setDrawings] = useState(0)
  useEffect(() => {
    void listDrawings(activeId ?? 'guest').then((d) => setDrawings(d.length))
  }, [activeId])

  const [shown, setShown] = useState<Achievement | null>(null)
  const close = useCallback(() => setShown(null), [setShown])
  const list = achievements(kid, profile?.classNo ?? 1, drawings)
  const earned = list.reduce((n, a) => n + tierOf(a), 0)
  const classList = list.filter((a) => a.group === 'class')
  const general = list.filter((a) => a.group === 'general')
  const classLabel = profile?.classNo === 0 ? L('প্রাক-প্রাথমিক', 'Pre-School') : L(`ক্লাস ${N(profile?.classNo ?? 1)}`, `Class ${profile?.classNo ?? 1}`)

  return (
    <div className="flex flex-col gap-6 py-5">
      <section className="mx-auto flex w-full max-w-xl items-center justify-center gap-4 rounded-3xl bg-white p-4 shadow">
        <div className="flex -space-x-2">
          {TIERS.map((t, i) => (
            <span key={i} className="size-6 rounded-full border-2 border-white" style={{ background: t.color }} />
          ))}
        </div>
        <p className="text-xl font-extrabold">{L(`${N(list.length * TIERS.length)}টির মধ্যে ${N(earned)}টি পদক`, `${earned} of ${list.length * TIERS.length} medals`)}</p>
      </section>

      <MedalGroup title={L(`${classLabel}: আমার বই`, `${classLabel}: my books`)} items={classList} onOpen={setShown} />
      <MedalGroup title={L('সব কিছুতে', 'Everything')} items={general} onOpen={setShown} />
      <MedalSpotlight a={shown} onClose={close} />
    </div>
  )
}

function MedalGroup({ title, items, onOpen }: { title: string; items: Achievement[]; onOpen: (a: Achievement) => void }) {
  return (
    <section>
      <h2 className="mb-3 text-2xl font-extrabold">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((a, i) => (
          <MedalCard key={a.id} a={a} i={i} onOpen={() => onOpen(a)} />
        ))}
      </div>
    </section>
  )
}

/** The round medal in the colour of the best tier won, grey before the first one. */
function MedalBadge({ a, big = false }: { a: Achievement; big?: boolean }) {
  const tier = tierOf(a)
  const cur = tier > 0 ? TIERS[tier - 1] : null
  const Icon = a.icon
  return (
    <motion.div
      className={`flex shrink-0 items-center justify-center rounded-full font-extrabold ${big ? 'size-44 border-[12px] text-7xl' : 'size-20 border-[6px] text-3xl'}`}
      style={
        cur
          ? {
              background: `radial-gradient(circle at 32% 28%, ${cur.ring}, ${cur.color} 62%)`,
              borderColor: cur.ring,
              color: 'white',
              boxShadow: big ? `0 0 0 6px ${cur.color}66, 0 0 48px ${cur.color}cc, 0 12px 30px rgba(0,0,0,.25)` : `0 4px 14px ${cur.color}55`,
            }
          : { background: '#f1ece6', borderColor: '#e6dfd7', color: 'rgba(43,26,16,.3)' }
      }
      animate={!big && tier === TIERS.length ? { rotate: [0, -6, 6, 0] } : undefined}
      transition={{ repeat: Infinity, duration: 3, repeatDelay: 2 }}
    >
      {typeof Icon === 'string' ? <span className="leading-none">{Icon}</span> : <Icon size={big ? 80 : 34} strokeWidth={2.4} />}
    </motion.div>
  )
}

function useMedalText(a: Achievement) {
  const { L, N, pick } = useT()
  const tier = tierOf(a)
  const next = tier < a.goals.length ? a.goals[tier] : null
  const fmt = (n: number) => `${N(n)}${a.percent ? '%' : ''}`
  return next === null
    ? L(`সব পদক! ${fmt(a.value)} ${a.percent ? '' : pick(a.unit)}`, `All medals! ${fmt(a.value)} ${a.percent ? '' : pick(a.unit)}`)
    : a.percent
      ? L(`${fmt(a.value)} শেষ · ${pick(TIERS[tier].name)} পদক ${fmt(next)}-এ`, `${fmt(a.value)} done · ${pick(TIERS[tier].name)} at ${fmt(next)}`)
      : `${fmt(a.value)} / ${fmt(next)} ${pick(a.unit)}`
}

function TierStrip({ tier }: { tier: number }) {
  const { L, N } = useT()
  return (
    <div className="mt-1.5 flex gap-1" aria-label={L(`${N(tier)}টি পদক`, `${tier} of 5 medals`)}>
      {TIERS.map((t, k) => (
        <span key={k} className="h-1.5 flex-1 rounded-full" style={{ background: k < tier ? t.color : 'rgba(43,26,16,.1)' }} />
      ))}
    </div>
  )
}

function MedalCard({ a, i, onOpen }: { a: Achievement; i: number; onOpen: () => void }) {
  const { L, pick } = useT()
  const tier = tierOf(a)
  const cur = tier > 0 ? TIERS[tier - 1] : null
  const next = tier < a.goals.length ? a.goals[tier] : null
  const from = tier > 0 ? a.goals[tier - 1] : 0
  const share = next === null ? 1 : Math.max(0, Math.min(1, (a.value - from) / (next - from)))
  const text = useMedalText(a)
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(i, 9) * 0.04 }}
      whileTap={{ scale: 0.97 }}
      className="lift flex items-center gap-4 rounded-3xl bg-white p-4 text-left shadow"
    >
      <MedalBadge a={a} />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-lg leading-snug font-extrabold">{pick(a.title)}</h3>
        <p className="text-sm font-bold" style={{ color: cur?.color ?? 'rgba(43,26,16,.5)' }}>
          {cur ? pick(cur.name) : L('এখনও পাওনি', 'Not yet')}
        </p>
        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full rounded-full transition-all" style={{ width: `${share * 100}%`, background: next === null ? TIERS[TIERS.length - 1].color : TIERS[tier].color }} />
        </div>
        <p className="mt-1 text-sm text-ink/65">{text}</p>
        <TierStrip tier={tier} />
      </div>
    </motion.button>
  )
}

function MedalSpotlight({ a, onClose }: { a: Achievement | null; onClose: () => void }) {
  const tier = a ? tierOf(a) : 0
  const cur = tier > 0 ? TIERS[tier - 1] : null
  return (
    <RewardSpotlight open={a !== null} onClose={onClose} glow={cur?.color ?? '#ffffff'} won={tier > 0} visual={a ? <MedalBadge a={a} big /> : null}>
      {a && <MedalSpotlightText a={a} />}
    </RewardSpotlight>
  )
}

function MedalSpotlightText({ a }: { a: Achievement }) {
  const { L, pick } = useT()
  const tier = tierOf(a)
  const cur = tier > 0 ? TIERS[tier - 1] : null
  const text = useMedalText(a)
  return (
    <>
      <p className="text-sm font-bold tracking-wide uppercase" style={{ color: cur?.color ?? 'rgba(43,26,16,.5)' }}>
        {cur ? L(`${pick(cur.name)} পদক`, `${pick(cur.name)} medal`) : L('এখনও পাওনি', 'Not yet')}
      </p>
      <p className="mt-1 text-2xl font-extrabold">{pick(a.title)}</p>
      <p className="mt-1 text-ink/65">{text}</p>
      <div className="mx-auto mt-2 max-w-56">
        <TierStrip tier={tier} />
      </div>
    </>
  )
}
