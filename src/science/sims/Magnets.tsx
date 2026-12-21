/**
 * "Magnet lab": which things does a magnet pull, how far does the pull reach, and what do two magnets do
 * (Class 3 magnets, Class 5 separating mixtures). The model is in magnetModel.ts.
 * Challenge: sort every thing into magnetic and not magnetic.
 */
import { FlipHorizontal2, Hand, Magnet, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { simKey } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { useStore } from '../../lib/progress/ProgressContext'
import { MATERIALS, facing, moves, pull, type MagnetSize, type Material } from './magnetModel'
import { Choice, Note, Panel, Pill, SimLayout, Slider } from './ui'

const MAG_X = 96 // the magnet's right face
const CM = 22 // pixels per centimetre
const TABLE = 150

function Thing({ m }: { m: Material }) {
  switch (m.id) {
    case 'nail':
      return (
        <g>
          <rect x={-18} y={-3} width={32} height={6} rx={1.5} fill={m.color} />
          <path d="M14 -3 L22 0 L14 3 Z" fill={m.color} />
          <rect x={-22} y={-7} width={5} height={14} rx={1.5} fill="#4b5563" />
        </g>
      )
    case 'clip':
      return <path d="M-14 -5 H12 a5 5 0 0 1 0 10 H-10 a3 3 0 0 1 0 -6 H8" fill="none" stroke={m.color} strokeWidth={2.2} />
    case 'screw':
      return (
        <g>
          <rect x={-14} y={-3} width={26} height={6} fill={m.color} />
          <path d="M-10 -3 l3 6 M-4 -3 l3 6 M2 -3 l3 6 M8 -3 l3 6" stroke="#44403c" strokeWidth={1} />
          <rect x={-20} y={-8} width={6} height={16} rx={2} fill="#57534e" />
        </g>
      )
    case 'can':
      return (
        <g>
          <rect x={-11} y={-16} width={22} height={32} rx={3} fill={m.color} stroke="#94a3b8" strokeWidth={1.5} />
          <rect x={-11} y={-6} width={22} height={10} fill="#e11d48" opacity={0.7} />
        </g>
      )
    case 'button':
      return (
        <g>
          <circle r={10} fill={m.color} stroke="#be185d" strokeWidth={1.5} />
          <circle cx={-3} cy={-3} r={1.6} fill="#be185d" />
          <circle cx={3} cy={3} r={1.6} fill="#be185d" />
        </g>
      )
    case 'pencil':
      return (
        <g>
          <rect x={-20} y={-4} width={34} height={8} fill={m.color} />
          <path d="M14 -4 L24 0 L14 4 Z" fill="#f5d0a9" />
          <rect x={-24} y={-4} width={5} height={8} fill="#fb7185" />
        </g>
      )
    case 'eraser':
      return <rect x={-12} y={-7} width={24} height={14} rx={3} fill={m.color} stroke="#be123c" strokeWidth={1.2} />
    default:
      return <circle r={9} fill={m.color} stroke="#14b8a6" strokeWidth={1.5} opacity={0.85} />
  }
}

/** A bar magnet, its left pole first. */
function Bar({ x, y, left }: { x: number; y: number; left: 'N' | 'S' }) {
  const right = left === 'N' ? 'S' : 'N'
  const col = (p: 'N' | 'S') => (p === 'N' ? '#e0526b' : '#4aa8ff')
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={-14} width={40} height={28} rx={3} fill={col(left)} />
      <rect x={40} y={-14} width={40} height={28} rx={3} fill={col(right)} />
      <text x={20} y={6} textAnchor="middle" fontSize={16} fontWeight={800} fill="#fff">
        {left}
      </text>
      <text x={60} y={6} textAnchor="middle" fontSize={16} fontWeight={800} fill="#fff">
        {right}
      </text>
    </g>
  )
}

type Found = Record<string, boolean>

export function Magnets() {
  const { L, N, pick } = useT()
  const store = useStore()
  const [mode, setMode] = useState<'test' | 'two'>('test')
  const [size, setSize] = useState<MagnetSize>('small')
  const [cm, setCm] = useState(4)
  const [thing, setThing] = useState<Material>(MATERIALS[0])
  const [found, setFound] = useState<Found>({})
  const [won, setWon] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [free, setFree] = useState(false)

  const pulled = moves(thing, size, cm)
  const force = pull(thing, size, cm)

  // Record a result only when it is clear: pulled, or not pulled even when touching close (1 cm).
  const check = (m: Material, s: MagnetSize, d: number) => {
    const moved = moves(m, s, d)
    if (!moved && d > 1) return
    const next = { ...found, [m.id]: moved }
    setFound(next)
    if (!won && MATERIALS.every((x) => x.id in next)) {
      setWon(true)
      store.markCompleted(simKey('magnets'))
    }
  }
  const pickThing = (m: Material) => {
    setThing(m)
    check(m, size, cm)
  }
  const moveTo = (d: number) => {
    setCm(d)
    check(thing, size, d)
  }
  const resize = (s: MagnetSize) => {
    setSize(s)
    check(thing, s, cm)
  }

  const thingX = pulled ? MAG_X + 22 : MAG_X + cm * CM
  const result = facing(flipped)
  const rightX = free ? (result === 'attract' ? 160 : 262) : 210

  return (
    <SimLayout
      stage={
        <>
          {mode === 'test' ? (
            <svg viewBox="0 70 360 130" className="w-full" role="img" aria-label={L('চুম্বক আর জিনিস', 'A magnet and a thing')}>
              <rect x={0} y={TABLE + 16} width={360} height={34} rx={4} fill="#e9d8bf" />
              {/* a ruler along the table */}
              {Array.from({ length: 11 }, (_, i) => (
                <g key={i}>
                  <path d={`M${MAG_X + i * CM} ${TABLE + 16} v${i % 5 === 0 ? 10 : 6}`} stroke="#8b6b4a" strokeWidth={1.2} />
                  {i % 2 === 0 && (
                    <text x={MAG_X + i * CM} y={TABLE + 40} textAnchor="middle" fontSize={10} fill="#6b4f33">
                      {N(i)}
                    </text>
                  )}
                </g>
              ))}
              {/* horseshoe magnet, its poles facing right */}
              <g transform={`translate(${MAG_X} ${TABLE - 14}) scale(${size === 'big' ? 1.25 : 0.9})`}>
                <path d="M0 -34 H-40 A34 34 0 0 0 -40 34 H0 V18 H-40 A18 18 0 0 1 -40 -18 H0 Z" fill="#e0526b" />
                <rect x={-12} y={-34} width={12} height={16} fill="#d9dee3" />
                <rect x={-12} y={18} width={12} height={16} fill="#d9dee3" />
              </g>
              {/* field lines, stronger for the big magnet */}
              <g stroke="#e0526b" strokeWidth={1.2} fill="none" opacity={size === 'big' ? 0.5 : 0.3} strokeDasharray="3 4">
                <path d={`M${MAG_X + 2} ${TABLE - 40} q${size === 'big' ? 60 : 30} 26 0 52`} />
                <path d={`M${MAG_X + 2} ${TABLE - 52} q${size === 'big' ? 100 : 50} 38 0 76`} />
              </g>
              <g style={{ transform: `translate(${thingX}px, ${TABLE}px)`, transition: pulled ? 'transform 0.5s cubic-bezier(0.6, 0, 0.9, 0.4)' : 'transform 0.3s' }}>
                <Thing m={thing} />
              </g>
              {thing.magnetic && !pulled && force > 0.05 && <path d={`M${thingX - 14} ${TABLE - 24} h${-Math.min(60, force * 40)}`} stroke="#8e6cf0" strokeWidth={3} markerEnd="url(#mag-arrow)" />}
              <defs>
                <marker id="mag-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M0 0 L10 5 L0 10 Z" fill="#8e6cf0" />
                </marker>
              </defs>
              <text x={350} y={92} textAnchor="end" fontSize={13} fontWeight={700} fill={pulled ? '#27754b' : '#2b1a10'}>
                {pulled ? L('টেনে নিল!', 'Pulled in!') : thing.magnetic ? L('টান আছে, কিন্তু দূরে', 'A pull, but too far') : L('কোনো টান নেই', 'No pull')}
              </text>
            </svg>
          ) : (
            <svg viewBox="0 20 360 160" className="w-full" role="img" aria-label={L('দুটি চুম্বক', 'Two magnets')}>
              <rect x={0} y={150} width={360} height={50} rx={4} fill="#e9d8bf" />
              <Bar x={40} y={120} left="S" />
              <g style={{ transform: `translateX(${rightX - 210}px)`, transition: 'transform 0.6s cubic-bezier(0.5, 0, 0.6, 1)' }}>
                <Bar x={210} y={120} left={flipped ? 'S' : 'N'} />
              </g>
              <text x={180} y={40} textAnchor="middle" fontSize={14} fontWeight={700} fill="#2b1a10">
                {flipped ? L('মুখোমুখি: N আর S', 'Facing: N and S') : L('মুখোমুখি: N আর N', 'Facing: N and N')}
              </text>
              {free && (
                <text x={180} y={64} textAnchor="middle" fontSize={14} fontWeight={800} fill={result === 'attract' ? '#27754b' : '#c0223e'}>
                  {result === 'attract' ? L('আকর্ষণ: কাছে এল', 'Attract: they pull together') : L('বিকর্ষণ: দূরে সরে গেল', 'Repel: they push apart')}
                </text>
              )}
            </svg>
          )}
          {mode === 'test' && thing.magnetic && !pulled && cm > 1 && <Note tone="info">{L('কাছে আনো বা বড় চুম্বক নাও।', 'Move it closer or use the big magnet.')}</Note>}
          {won && (
            <Note tone="win">
              {L('সব জিনিস বাছাই হলো! চুম্বক কেবল লোহার মতো কিছু ধাতু টানে; অ্যালুমিনিয়ামও টানে না।', 'Everything sorted! A magnet pulls only some metals like iron; it does not even pull aluminium.')}
            </Note>
          )}
        </>
      }
      controls={
        <>
          <Panel title={L('কী দেখবে?', 'What to explore')}>
            <Choice
              value={mode}
              onChange={(m) => {
                setMode(m)
                setFree(false)
              }}
              options={[
                { value: 'test', label: L('জিনিস পরীক্ষা', 'Test things') },
                { value: 'two', label: L('দুটি চুম্বক', 'Two magnets') },
              ]}
            />
          </Panel>
          {mode === 'test' ? (
            <>
              <Panel title={L('একটি জিনিস বেছে নাও', 'Pick a thing')}>
                <div className="grid grid-cols-2 gap-2">
                  {MATERIALS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => pickThing(m)}
                      aria-pressed={thing.id === m.id}
                      className={`lift flex items-center gap-2 rounded-2xl px-2 py-1.5 text-left text-sm leading-tight font-bold ${thing.id === m.id ? 'bg-ink text-white' : 'bg-cream/70'}`}
                    >
                      <svg viewBox="-26 -18 52 36" className="h-7 w-10 shrink-0" aria-hidden>
                        <Thing m={m} />
                      </svg>
                      {pick(m.name)}
                    </button>
                  ))}
                </div>
              </Panel>
              <Panel title={L('চুম্বক', 'Magnet')}>
                <Choice
                  value={size}
                  onChange={resize}
                  options={[
                    { value: 'small', label: L('ছোটো চুম্বক', 'Small magnet') },
                    { value: 'big', label: L('বড় চুম্বক', 'Big magnet') },
                  ]}
                />
                <div className="mt-3">
                  <Slider label={L('দূরত্ব', 'Distance')} value={cm} min={1} max={10} onChange={moveTo} show={L(`${N(cm)} সেমি`, `${cm} cm`)} />
                </div>
              </Panel>
              {Object.keys(found).length > 0 && (
                <Panel
                  title={L('যা পেলাম', 'What we found')}
                  aside={
                    <button onClick={() => setFound({})} aria-label={L('তালিকা মুছি', 'Clear the list')} className="lift flex size-9 items-center justify-center rounded-full bg-cream">
                      <RotateCcw size={16} />
                    </button>
                  }
                >
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {[true, false].map((yes) => (
                      <div key={String(yes)}>
                        <p className={`flex items-center gap-1 font-extrabold ${yes ? 'text-berry-deep' : 'text-ink/60'}`}>
                          <Magnet size={14} /> {yes ? L('চুম্বক টানে', 'Magnetic') : L('টানে না', 'Not magnetic')}
                        </p>
                        <ul className="mt-1 grid gap-0.5">
                          {MATERIALS.filter((m) => found[m.id] === yes).map((m) => (
                            <li key={m.id}>{pick(m.name)}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-ink/60">{L(`${N(Object.keys(found).length)} / ${N(MATERIALS.length)} বাছাই হলো`, `${Object.keys(found).length} of ${MATERIALS.length} sorted`)}</p>
                </Panel>
              )}
            </>
          ) : (
            <Panel title={L('দুটি চুম্বক', 'Two magnets')}>
              <div className="flex flex-wrap gap-2">
                <Pill
                  on={flipped}
                  onClick={() => {
                    setFlipped(!flipped)
                    setFree(false)
                  }}
                >
                  <FlipHorizontal2 size={16} /> {L('ডান চুম্বক উল্টাও', 'Flip the right magnet')}
                </Pill>
                <Pill on={free} onClick={() => setFree(!free)}>
                  <Hand size={16} /> {free ? L('আবার ধরি', 'Hold again') : L('ছেড়ে দাও', 'Let go')}
                </Pill>
              </div>
              <p className="mt-2 text-sm text-ink/60">{L('আগে ভাবো: ছেড়ে দিলে কাছে আসবে না দূরে যাবে?', 'Guess first: will they come together or move apart?')}</p>
            </Panel>
          )}
        </>
      }
    />
  )
}
