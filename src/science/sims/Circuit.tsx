/**
 * "Light the bulb": a simple circuit with cells, a switch, bulbs and a gap to test things in (Class 5, electricity).
 * The physics is in circuitModel.ts. Challenge: test every thing and sort it into conductors and insulators.
 */
import { CircleCheck, CircleX, Power } from 'lucide-react'
import { useState } from 'react'
import { simKey } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { useStore } from '../../lib/progress/ProgressContext'
import { ITEMS, brightness, conducts, current, glowLevel, type TestItem } from './circuitModel'
import { Choice, Note, Panel, Pill, SimLayout } from './ui'

const TOP = 84
const BOT = 196
const LEFT = 30
const RIGHT = 330

/** The thing in the gap, drawn centred on 0, 0. */
function ItemShape({ it }: { it: TestItem }) {
  switch (it.id) {
    case 'wire':
      return <path d="M-40 0 H40" stroke={it.color} strokeWidth={4} />
    case 'spoon':
      return <path d="M-38 0 h48 a12 8 0 1 0 0 .1" fill={it.color} stroke="#7f8d9b" strokeWidth={1.5} />
    case 'foil':
      return <path d="M-38 -5 l10 3 l12 -4 l12 5 l14 -4 l14 4 l14 -3 v10 l-14 3 l-14 -4 l-14 4 l-12 -5 l-12 4 l-10 -3 Z" fill={it.color} stroke="#9aa4ad" />
    case 'lead':
      return <rect x={-38} y={-2.5} width={76} height={5} rx={2} fill={it.color} />
    case 'eraser':
      return <rect x={-20} y={-10} width={40} height={20} rx={4} fill={it.color} stroke="#c45a7a" strokeWidth={1.5} />
    case 'ruler':
      return (
        <g>
          <rect x={-40} y={-7} width={80} height={14} rx={2} fill={it.color} stroke="#3b9fb3" strokeWidth={1.5} />
          <path d="M-32 -7 v5 M-22 -7 v4 M-12 -7 v5 M-2 -7 v4 M8 -7 v5 M18 -7 v4 M28 -7 v5" stroke="#2c7a8a" strokeWidth={1} />
        </g>
      )
    case 'wood':
      return <rect x={-38} y={-4} width={76} height={8} rx={4} fill={it.color} stroke="#8a5a2b" strokeWidth={1.2} />
    default:
      return <circle r={11} fill={it.color} stroke="#4fb39b" strokeWidth={1.5} opacity={0.9} />
  }
}

function Bulb({ x, glow }: { x: number; glow: number }) {
  return (
    <g>
      <circle cx={x} cy={TOP - 26} r={34} fill="#ffcf4a" style={{ opacity: Math.min(1, glow) * 0.45, transition: 'opacity 0.4s' }} />
      <circle cx={x} cy={TOP - 26} r={17} fill={glow > 0.01 ? '#fff3b0' : '#f4f8fb'} stroke="#8fb9d9" strokeWidth={2.5} style={{ transition: 'fill 0.4s' }} />
      <path d={`M${x - 6} ${TOP - 22} l3 -8 l3 6 l3 -6 l3 8`} fill="none" stroke={glow > 0.01 ? '#ff8a3d' : '#9aa4ad'} strokeWidth={1.5} />
      <rect x={x - 9} y={TOP - 10} width={18} height={12} fill="#b9c4ce" stroke="#7f8d9b" />
    </g>
  )
}

export function Circuit() {
  const { L, N, pick } = useT()
  const store = useStore()
  const [cells, setCells] = useState(1)
  const [bulbs, setBulbs] = useState(1)
  const [closed, setClosed] = useState(true)
  const [item, setItem] = useState<TestItem>(ITEMS[0])
  const [tested, setTested] = useState<string[]>([])
  const [won, setWon] = useState(false)

  const amps = current(cells, bulbs, item, closed)
  const glow = brightness(amps)
  const level = glowLevel(glow)

  const choose = (it: TestItem) => {
    setItem(it)
    const next = tested.includes(it.id) ? tested : [...tested, it.id]
    setTested(next)
    if (!won && ITEMS.every((i) => next.includes(i.id))) {
      setWon(true)
      store.markCompleted(simKey('circuit'))
    }
  }

  const bulbXs = bulbs === 1 ? [258] : [226, 292]
  const cellXs = cells === 1 ? [120] : [92, 152]
  const flowSeconds = amps > 0 ? Math.max(0.25, 0.8 / (amps / 0.5)) : 0

  return (
    <SimLayout
      stage={
        <>
          <svg viewBox="0 0 360 240" className="w-full" role="img" aria-label={L('বিদ্যুৎ বর্তনী', 'An electric circuit')}>
            <rect x={0} y={226} width={360} height={14} rx={4} fill="#e9d8bf" />
            <rect x={LEFT} y={TOP} width={RIGHT - LEFT} height={BOT - TOP} rx={14} fill="none" stroke="#2b1a10" strokeWidth={4} />
            {amps > 0 && (
              <rect
                x={LEFT}
                y={TOP}
                width={RIGHT - LEFT}
                height={BOT - TOP}
                rx={14}
                fill="none"
                stroke="#fff"
                strokeWidth={2}
                strokeDasharray="4 8"
                className="sci-flow"
                style={{ animationDuration: `${flowSeconds}s`, animationDirection: 'reverse' }}
              />
            )}
            {/* the gap with its two clips */}
            <rect x={66} y={TOP - 6} width={92} height={12} fill="#fff" />
            <circle cx={66} cy={TOP} r={5} fill="#5c6670" />
            <circle cx={158} cy={TOP} r={5} fill="#5c6670" />
            <g transform={`translate(112 ${TOP})`}>
              <ItemShape it={item} />
            </g>
            <text x={112} y={TOP + 26} textAnchor="middle" fontSize={12} fontWeight={700} fill="#2b1a10">
              {pick(item.name)}
            </text>
            {bulbXs.map((x) => (
              <g key={x}>
                <rect x={x - 10} y={TOP - 5} width={20} height={10} fill="#fff" />
                <Bulb x={x} glow={glow} />
              </g>
            ))}
            {/* cells */}
            {cellXs.map((x) => (
              <g key={x}>
                <rect x={x - 30} y={BOT - 14} width={52} height={28} rx={5} fill="#3bb273" />
                <rect x={x + 22} y={BOT - 14} width={8} height={28} rx={2} fill="#c98a2e" />
                <rect x={x + 30} y={BOT - 5} width={4} height={10} fill="#9aa4ad" />
                <text x={x - 4} y={BOT + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">
                  {L('১.৫ ভোল্ট', '1.5 V')}
                </text>
              </g>
            ))}
            {/* switch: tap it */}
            <g role="button" tabIndex={0} className="cursor-pointer" onClick={() => setClosed(!closed)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setClosed(!closed)}>
              <rect x={232} y={BOT - 22} width={68} height={40} fill="#fff" opacity={0.01} />
              <rect x={238} y={BOT - 3} width={56} height={6} fill="#fff" />
              <circle cx={242} cy={BOT} r={5} fill="#5c6670" />
              <circle cx={290} cy={BOT} r={5} fill="#5c6670" />
              <path d={closed ? `M242 ${BOT} L290 ${BOT}` : `M242 ${BOT} L284 ${BOT - 22}`} stroke="#c2410c" strokeWidth={4} strokeLinecap="round" style={{ transition: 'd 0.3s' }} />
              <text x={266} y={BOT + 22} textAnchor="middle" fontSize={11} fontWeight={700} fill="#2b1a10">
                {closed ? L('সুইচ চালু', 'Switch on') : L('সুইচ বন্ধ', 'Switch off')}
              </text>
              <title>{L('সুইচ চাপো', 'Tap the switch')}</title>
            </g>
            <text x={258} y={TOP + 28} textAnchor="middle" fontSize={12} fontWeight={700} fill={level === 'off' ? '#c0223e' : '#27754b'}>
              {{ off: L('বাতি নেভা', 'Bulb off'), dim: L('কম আলো', 'Dim'), bright: L('জ্বলছে', 'Bright'), very: L('খুব উজ্জ্বল', 'Very bright') }[level]}
            </text>
          </svg>
          {closed && (
            <Note tone={conducts(item) ? 'good' : 'bad'} icon={conducts(item) ? <CircleCheck size={20} className="shrink-0" /> : <CircleX size={20} className="shrink-0" />}>
              {conducts(item)
                ? L(`${pick(item.name)} বিদ্যুৎ যেতে দেয়: এটি পরিবাহী।`, `The ${pick(item.name).toLowerCase()} lets electricity through: a conductor.`)
                : L(`${pick(item.name)} বিদ্যুৎ যেতে দেয় না: এটি অপরিবাহী।`, `The ${pick(item.name).toLowerCase()} stops electricity: an insulator.`)}
            </Note>
          )}
          {!closed && (
            <Note tone="info" icon={<Power size={20} className="shrink-0" />}>
              {L('সুইচ বন্ধ: পথ ভাঙা, তাই বিদ্যুৎ চলে না।', 'The switch is off: the path is broken, so no electricity flows.')}
            </Note>
          )}
          {won && (
            <Note tone="win">{L('সব জিনিস পরীক্ষা হলো! ধাতু বিদ্যুৎ পরিবাহী; প্লাস্টিক, রাবার, কাঠ ও কাচ অপরিবাহী।', 'You tested everything! Metals conduct; plastic, rubber, wood and glass do not.')}</Note>
          )}
        </>
      }
      controls={
        <>
          <Panel title={L('ফাঁকে কী রাখবে?', 'What goes in the gap?')}>
            <div className="grid grid-cols-2 gap-2">
              {ITEMS.map((it) => (
                <button
                  key={it.id}
                  onClick={() => choose(it)}
                  aria-pressed={item.id === it.id}
                  className={`lift flex items-center gap-2 rounded-2xl px-2 py-1.5 text-left text-sm leading-tight font-bold ${item.id === it.id ? 'bg-ink text-white' : 'bg-cream/70'}`}
                >
                  <svg viewBox="-44 -14 88 28" className="h-6 w-12 shrink-0" aria-hidden>
                    <ItemShape it={it} />
                  </svg>
                  {pick(it.name)}
                </button>
              ))}
            </div>
          </Panel>
          <Panel title={L('বর্তনী', 'The circuit')}>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="w-24 font-bold">{L('ব্যাটারি', 'Cells')}</span>
                <Choice value={cells} onChange={setCells} options={[1, 2].map((v) => ({ value: v, label: N(v) }))} />
              </div>
              <div className="flex items-center gap-3">
                <span className="w-24 font-bold">{L('বাতি', 'Bulbs')}</span>
                <Choice value={bulbs} onChange={setBulbs} options={[1, 2].map((v) => ({ value: v, label: N(v) }))} />
              </div>
              <div>
                <Pill on={closed} onClick={() => setClosed(!closed)}>
                  <Power size={16} /> {closed ? L('সুইচ চালু', 'Switch on') : L('সুইচ বন্ধ', 'Switch off')}
                </Pill>
              </div>
            </div>
          </Panel>
          {tested.length > 0 && (
            <Panel title={L('যা পেলাম', 'What we found')}>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[true, false].map((yes) => (
                  <div key={String(yes)}>
                    <p className={`font-extrabold ${yes ? 'text-leaf-deep' : 'text-berry-deep'}`}>{yes ? L('পরিবাহী', 'Conductors') : L('অপরিবাহী', 'Insulators')}</p>
                    <ul className="mt-1 grid gap-0.5">
                      {ITEMS.filter((i) => tested.includes(i.id) && conducts(i) === yes).map((i) => (
                        <li key={i.id}>{pick(i.name)}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-sm text-ink/60">{L(`${N(tested.length)} / ${N(ITEMS.length)} পরীক্ষা হলো`, `${tested.length} of ${ITEMS.length} tested`)}</p>
            </Panel>
          )}
        </>
      }
    />
  )
}
