/**
 * "Float or sink?": the first simulator of our own, in the spirit of PhET's design (direct manipulation, an instant
 * response, numbers only when asked, open "try this" challenges). The physics is in floatModel.ts.
 */
import { CircleCheck, CircleX, Eye, EyeOff, Minus, PartyPopper, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { simKey } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { useStore } from '../../lib/progress/ProgressContext'
import { MAX_SALT, THINGS, liquidDensity, settle, type Thing } from './floatModel'

const W = 360
const SURFACE = 104
const BOTTOM = 214
const TANK = { x: 60, w: 240 }
const SLOTS = [110, 180, 250]
const HEIGHT: Record<Thing['shape'], number> = { block: 34, ball: 36, apple: 38, egg: 40, stone: 28, nail: 10, coin: 10 }

type InTank = { key: number; id: string; slot: number }

/** A density with two decimals, in Bangla digits on the Bangla page. */
const twoPlaces = (x: number, lang: 'bn' | 'en') => (lang === 'bn' ? x.toFixed(2).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]) : x.toFixed(2))
type Guess = 'float' | 'sink'

/** One thing, drawn with its top at y = 0 and centred on x = 0. */
function ThingShape({ t }: { t: Thing }) {
  const stroke = 'rgba(43,26,16,0.35)'
  switch (t.shape) {
    case 'block':
      return (
        <g>
          <rect x={-22} y={0} width={44} height={34} rx={5} fill={t.color} stroke={stroke} strokeWidth={1.5} />
          {t.id === 'wood' && <path d="M-16 9 h26 M-12 18 h30 M-18 26 h22" stroke="rgba(110,60,20,0.45)" strokeWidth={2} strokeLinecap="round" />}
          {t.id === 'cork' && (
            <g fill="rgba(110,70,30,0.35)">
              {[
                [-12, 8],
                [6, 12],
                [-4, 22],
                [12, 26],
                [-15, 27],
              ].map(([x, y]) => (
                <circle key={`${x}${y}`} cx={x} cy={y} r={2} />
              ))}
            </g>
          )}
          {t.id === 'ice' && <path d="M-14 7 l8 6 M8 20 l8 -5" stroke="#fff" strokeWidth={3} strokeLinecap="round" />}
        </g>
      )
    case 'apple':
      return (
        <g>
          <path d="M0 8 C-22 -2 -26 30 -8 37 C-4 39 4 39 8 37 C26 30 22 -2 0 8 Z" fill={t.color} stroke={stroke} strokeWidth={1.5} />
          <path d="M0 9 C1 4 3 1 6 -1" stroke="#6b3e1e" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <path d="M3 3 C10 -3 16 0 18 2 C12 6 7 6 3 3 Z" fill="#3bb273" />
          <ellipse cx={-8} cy={16} rx={4} ry={6} fill="#fff" opacity={0.35} />
        </g>
      )
    case 'egg':
      return (
        <g>
          <path d="M0 0 C14 0 18 22 16 29 C14 36 8 40 0 40 C-8 40 -14 36 -16 29 C-18 22 -14 0 0 0 Z" fill={t.color} stroke={stroke} strokeWidth={1.5} />
          <ellipse cx={-6} cy={14} rx={3.5} ry={6} fill="#fff" opacity={0.6} />
        </g>
      )
    case 'stone':
      return <path d="M-20 18 C-22 6 -10 0 2 1 C14 2 22 8 21 18 C20 26 10 28 0 28 C-12 28 -19 25 -20 18 Z" fill={t.color} stroke={stroke} strokeWidth={1.5} />
    case 'nail':
      return (
        <g>
          <rect x={-22} y={3} width={40} height={5} rx={1.5} fill={t.color} />
          <path d="M18 3 L27 5.5 L18 8 Z" fill={t.color} />
          <rect x={-26} y={0} width={5} height={10} rx={1.5} fill="#4b5563" />
        </g>
      )
    case 'coin':
      return (
        <g>
          <ellipse cx={0} cy={6} rx={15} ry={4.5} fill="#b07d1c" />
          <ellipse cx={0} cy={4} rx={15} ry={4.5} fill={t.color} stroke="#b07d1c" strokeWidth={1} />
        </g>
      )
    default:
      return <circle cx={0} cy={18} r={18} fill={t.color} />
  }
}

/** A thing in the tank: it starts above the water and moves to where it settles, and again when the salt changes. */
function Dropped({ t, x, y, numbers, onTake }: { t: Thing; x: number; y: number; numbers: boolean; onTake: () => void }) {
  const { L, lang } = useT()
  const [landed, setLanded] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setLanded(true)))
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={L(`${t.name.bn} তুলে নাও`, `Take out the ${t.name.en.toLowerCase()}`)}
      onClick={onTake}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onTake()}
      className="cursor-pointer"
      style={{ transform: `translate(${x}px, ${landed ? y : 8}px)`, transition: 'transform 1.1s cubic-bezier(0.3, 1.25, 0.5, 1)' }}
    >
      <ThingShape t={t} />
      {numbers && (
        <text x={0} y={-6} textAnchor="middle" fontSize={11} fontWeight={700} fill="#2b1a10" stroke="#fff" strokeWidth={3} paintOrder="stroke">
          {twoPlaces(t.density, lang)}
        </text>
      )}
      <title>{L('তুলে নিতে চাপো', 'Tap to take out')}</title>
    </g>
  )
}

export function FloatSink() {
  const { L, N, pick, lang } = useT()
  const store = useStore()
  const [tank, setTank] = useState<InTank[]>([])
  const [salt, setSalt] = useState(0)
  const [numbers, setNumbers] = useState(false)
  const [guessFirst, setGuessFirst] = useState(true)
  const [asking, setAsking] = useState<Thing | null>(null)
  const [verdict, setVerdict] = useState<{ thing: Thing; guess: Guess; right: boolean } | null>(null)
  const [found, setFound] = useState<{ id: string; spoons: number; floats: boolean }[]>([])
  const [won, setWon] = useState(false)
  const nextKey = useRef(1)
  const liquid = liquidDensity(salt)
  const thing = (id: string) => THINGS.find((t) => t.id === id)!

  // "What we found": what each thing does, and every change the salt makes to it. Called after each drop and salt change.
  const observe = (next: InTank[], spoons: number) => {
    const l = liquidDensity(spoons)
    // A new line only when a thing first goes in, or when it changes between floating and sinking.
    setFound((f) => {
      const add = next
        .map(({ id }) => ({ id, spoons, floats: settle(thing(id).density, l).floats }))
        .filter((r) => {
          const last = f.find((o) => o.id === r.id)
          return !last || last.floats !== r.floats
        })
      return add.length ? [...add, ...f].slice(0, 12) : f
    })
    // The challenge: an egg that floats.
    if (!won && next.some((t) => t.id === 'egg') && settle(thing('egg').density, l).floats) {
      setWon(true)
      store.markCompleted(simKey('float-sink'))
    }
  }
  const changeSalt = (spoons: number) => {
    setSalt(spoons)
    observe(tank, spoons)
  }

  const drop = (t: Thing, guess?: Guess) => {
    const used = tank.map((x) => x.slot)
    const slot = [0, 1, 2].find((s) => !used.includes(s))
    if (slot === undefined) return
    const next = [...tank, { key: nextKey.current++, id: t.id, slot }]
    setTank(next)
    observe(next, salt)
    setAsking(null)
    if (guess) {
      const floats = settle(t.density, liquid).floats
      setVerdict({ thing: t, guess, right: (guess === 'float') === floats })
    } else setVerdict(null)
  }
  const pickThing = (t: Thing) => (guessFirst ? (setAsking(t), setVerdict(null)) : drop(t))
  const full = tank.length >= 3
  const water = `rgba(74, 168, 255, ${0.32 + salt * 0.04})`

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="rounded-[2rem] bg-white p-3 shadow">
        <svg viewBox={`0 0 ${W} 240`} className="w-full" role="img" aria-label={L('পানির ট্যাংক', 'The water tank')}>
          <rect x={0} y={226} width={W} height={14} rx={4} fill="#e9d8bf" />
          {/* the things, then the water over them, so the part under the surface looks under water */}
          {tank.map(({ key, id, slot }) => {
            const t = thing(id)
            const h = HEIGHT[t.shape]
            const s = settle(t.density, liquid)
            const y = s.floats ? SURFACE - (1 - s.under) * h : BOTTOM - h
            return <Dropped key={key} t={t} x={SLOTS[slot]} y={y} numbers={numbers} onTake={() => setTank(tank.filter((x) => x.key !== key))} />
          })}
          <rect x={TANK.x} y={SURFACE} width={TANK.w} height={BOTTOM - SURFACE} fill={water} style={{ transition: 'fill 0.6s' }} pointerEvents="none" />
          <path d={`M${TANK.x} ${SURFACE} h${TANK.w}`} stroke="#2f8fe0" strokeWidth={2.5} opacity={0.6} pointerEvents="none" />
          <path
            d={`M${TANK.x} 48 V${BOTTOM + 4} Q${TANK.x} ${BOTTOM + 12} ${TANK.x + 8} ${BOTTOM + 12} H${TANK.x + TANK.w - 8} Q${TANK.x + TANK.w} ${BOTTOM + 12} ${TANK.x + TANK.w} ${BOTTOM + 4} V48`}
            fill="none"
            stroke="#8fb9d9"
            strokeWidth={5}
            strokeLinejoin="round"
            pointerEvents="none"
          />
          <path d={`M${TANK.x + 10} 60 V${BOTTOM - 6}`} stroke="#fff" strokeWidth={4} opacity={0.6} strokeLinecap="round" pointerEvents="none" />
          {numbers && (
            <text x={TANK.x + TANK.w} y={34} textAnchor="end" fontSize={13} fontWeight={700} fill="#0b4f8a">
              {L('পানি', 'Water')} {twoPlaces(liquid, lang)}
            </text>
          )}
          {salt > 0 && (
            <text x={TANK.x} y={34} fontSize={13} fontWeight={700} fill="#0b4f8a">
              {L(`লবণ ${N(salt)} চামচ`, `${salt} spoon${salt > 1 ? 's' : ''} of salt`)}
            </text>
          )}
        </svg>
        {verdict && (
          <p role="status" className={`mt-2 flex items-center gap-2 rounded-2xl px-3 py-2 text-base font-bold ${verdict.right ? 'bg-leaf/15 text-leaf-deep' : 'bg-berry/10 text-berry-deep'}`}>
            {verdict.right ? <CircleCheck size={20} className="shrink-0" /> : <CircleX size={20} className="shrink-0" />}
            {verdict.right ? L('ঠিক অনুমান!', 'Good guess!') : L('আরেকবার ভাবো!', 'Think again!')}{' '}
            {settle(verdict.thing.density, liquid).floats
              ? L(`${verdict.thing.name.bn} ভাসে।`, `The ${verdict.thing.name.en.toLowerCase()} floats.`)
              : L(`${verdict.thing.name.bn} ডোবে।`, `The ${verdict.thing.name.en.toLowerCase()} sinks.`)}
          </p>
        )}
        {won && (
          <p role="status" className="mt-2 flex items-center gap-2 rounded-2xl bg-sun/30 px-3 py-2 text-base font-bold">
            <PartyPopper size={20} className="shrink-0 text-tiger" />{' '}
            {L('ডিম ভেসেছে! লবণ পানিকে ঘন করে, তাই পানি ডিমটিকে বেশি ঠেলে তোলে।', 'The egg floats! Salt makes the water denser, so it pushes the egg up harder.')}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <section className="rounded-[2rem] bg-white p-4 shadow" aria-label={L('জিনিস', 'Things')}>
          <h3 className="text-lg font-extrabold">
            {asking ? L(`${asking.name.bn} ভাসবে না ডুববে?`, `Will the ${asking.name.en.toLowerCase()} float or sink?`) : L('একটি জিনিস বেছে নাও', 'Pick something to drop in')}
          </h3>
          {asking ? (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button onClick={() => drop(asking, 'float')} className="lift min-h-12 rounded-2xl bg-sky/15 text-lg font-bold text-sky-deep">
                {L('ভাসবে', 'Float')}
              </button>
              <button onClick={() => drop(asking, 'sink')} className="lift min-h-12 rounded-2xl bg-grape/15 text-lg font-bold text-grape-deep">
                {L('ডুববে', 'Sink')}
              </button>
              <button onClick={() => setAsking(null)} className="col-span-2 text-sm font-bold text-ink/55 underline">
                {L('অন্য কিছু বাছি', 'Pick something else')}
              </button>
            </div>
          ) : (
            <div className="mt-2 grid grid-cols-4 gap-2">
              {THINGS.map((t) => (
                <button
                  key={t.id}
                  disabled={full || tank.some((x) => x.id === t.id)}
                  onClick={() => pickThing(t)}
                  className="lift flex flex-col items-center gap-0.5 rounded-2xl bg-cream/70 px-1 py-2 text-sm leading-tight font-bold disabled:opacity-40"
                >
                  <svg viewBox="-30 -6 60 52" className="h-9 w-12" aria-hidden>
                    <ThingShape t={t} />
                  </svg>
                  {pick(t.name)}
                </button>
              ))}
            </div>
          )}
          {full && !asking && <p className="mt-2 text-sm text-ink/60">{L('ট্যাংক ভরা: একটি জিনিস চাপলে তুলে নেওয়া যায়।', 'The tank is full: tap a thing in the water to take it out.')}</p>}
        </section>

        <section className="rounded-[2rem] bg-white p-4 shadow" aria-label={L('লবণ', 'Salt')}>
          <div className="flex items-center gap-3">
            <span className="flex-1 text-lg font-extrabold">{L('লবণ', 'Salt')}</span>
            <button
              onClick={() => changeSalt(Math.max(0, salt - 1))}
              disabled={salt === 0}
              aria-label={L('এক চামচ কম', 'One spoon less')}
              className="lift flex size-11 items-center justify-center rounded-full bg-cream disabled:opacity-40"
            >
              <Minus size={20} />
            </button>
            <span className="w-24 text-center text-base font-bold" aria-live="polite">
              {L(`${N(salt)} চামচ`, `${salt} spoon${salt === 1 ? '' : 's'}`)}
            </span>
            <button
              onClick={() => changeSalt(Math.min(MAX_SALT, salt + 1))}
              disabled={salt === MAX_SALT}
              aria-label={L('এক চামচ বেশি', 'One spoon more')}
              className="lift flex size-11 items-center justify-center rounded-full bg-cream disabled:opacity-40"
            >
              <Plus size={20} />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => setNumbers(!numbers)}
              aria-pressed={numbers}
              className={`lift flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold ${numbers ? 'bg-ink text-white' : 'bg-cream'}`}
            >
              {numbers ? <EyeOff size={16} /> : <Eye size={16} />} {L('ঘনত্ব দেখাও', 'Show density')}
            </button>
            <button
              onClick={() => setGuessFirst(!guessFirst)}
              aria-pressed={guessFirst}
              className={`lift flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold ${guessFirst ? 'bg-ink text-white' : 'bg-cream'}`}
            >
              {L('আগে অনুমান', 'Guess first')}
            </button>
            <button
              onClick={() => {
                setTank([])
                setSalt(0)
                setVerdict(null)
                setAsking(null)
              }}
              className="lift flex min-h-10 items-center gap-1.5 rounded-full bg-cream px-3 text-sm font-bold"
            >
              <Trash2 size={16} /> {L('ট্যাংক খালি করি', 'Empty the tank')}
            </button>
          </div>
        </section>

        {found.length > 0 && (
          <section className="rounded-[2rem] bg-white p-4 shadow" aria-label={L('যা পেলাম', 'What we found')}>
            <div className="flex items-center">
              <h3 className="flex-1 text-lg font-extrabold">{L('যা পেলাম', 'What we found')}</h3>
              <button onClick={() => setFound([])} aria-label={L('তালিকা মুছি', 'Clear the list')} className="lift flex size-9 items-center justify-center rounded-full bg-cream">
                <RotateCcw size={16} />
              </button>
            </div>
            <ul className="mt-2 grid gap-1 text-base">
              {found.map((r) => (
                <li key={`${r.id}-${r.spoons}`} className="flex items-center gap-2 border-b border-ink/5 py-1">
                  <span className="flex-1 font-bold">{pick(thing(r.id).name)}</span>
                  <span className="text-sm text-ink/60">{r.spoons ? L(`লবণ ${N(r.spoons)} চামচ`, `salt ${r.spoons}`) : L('সাধারণ পানি', 'plain water')}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${r.floats ? 'bg-sky/15 text-sky-deep' : 'bg-grape/15 text-grape-deep'}`}>
                    {r.floats ? L('ভাসে', 'floats') : L('ডোবে', 'sinks')}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
