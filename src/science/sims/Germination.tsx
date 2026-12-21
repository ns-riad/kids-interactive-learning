/**
 * "Seed time-lapse": four pots of seeds, each with water, air and warmth switched on or off, and a day slider that
 * plays a week in seconds (Class 4, what a seed needs to sprout). The model is in germModel.ts.
 * Challenge: set up fair tests that show all three things are needed.
 */
import { CircleCheck, Droplets, Pause, Play, Sun, Wind } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { simKey } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { useStore } from '../../lib/progress/ProgressContext'
import { DAYS, FACTORS, proven, stage, type Factor, type Pot } from './germModel'
import { Note, Panel, Pill, SimLayout, Slider } from './ui'

const POT_X = [45, 135, 225, 315]

/** A seed or plant at a growth stage, drawn with the soil line at y = 0. */
function Plant({ st }: { st: number }) {
  return (
    <g>
      {/* the seed */}
      <ellipse cx={0} cy={6} rx={st >= 1 ? 8 : 6} ry={st >= 1 ? 5.5 : 4} fill="#c08a52" stroke="#8a5a2b" strokeWidth={1.2} style={{ transition: 'rx 0.4s, ry 0.4s' }} />
      {st >= 2 && <path d="M0 10 q-3 10 2 18 M0 12 q6 6 8 12" fill="none" stroke="#e9dcc4" strokeWidth={2} strokeLinecap="round" />}
      {st >= 3 && <path d={`M0 4 q-2 ${-(st >= 5 ? 46 : st >= 4 ? 32 : 16)} 0 ${-(st >= 5 ? 50 : st >= 4 ? 34 : 18)}`} fill="none" stroke="#3bb273" strokeWidth={3} strokeLinecap="round" />}
      {st >= 4 && (
        <g fill="#3bb273">
          <path d={`M0 ${st >= 5 ? -46 : -30} q-14 -10 -20 -2 q8 8 20 2`} />
          <path d={`M0 ${st >= 5 ? -46 : -30} q14 -10 20 -2 q-8 8 -20 2`} />
        </g>
      )}
      {st >= 5 && (
        <g fill="#27754b">
          <path d="M0 -26 q-12 -6 -16 2 q8 4 16 -2" />
          <path d="M0 -20 q12 -6 16 2 q-8 4 -16 -2" />
        </g>
      )}
    </g>
  )
}

const start: Pot[] = [0, 1, 2, 3].map(() => ({ water: true, air: true, warm: true }))

export function Germination() {
  const { L, N } = useT()
  const store = useStore()
  const [pots, setPots] = useState<Pot[]>(start)
  const [day, setDay] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [won, setWon] = useState(false)

  const ICON: Record<Factor, ReactNode> = { water: <Droplets size={16} />, air: <Wind size={16} />, warm: <Sun size={16} /> }
  const NAME: Record<Factor, string> = { water: L('পানি', 'Water'), air: L('বাতাস', 'Air'), warm: L('উষ্ণতা', 'Warmth') }

  const check = (p: Pot[], d: number) => {
    if (!won && proven(p, d).length === FACTORS.length) {
      setWon(true)
      store.markCompleted(simKey('germination'))
    }
  }
  const goTo = (d: number) => {
    setDay(d)
    check(pots, d)
  }
  const toggle = (i: number, f: Factor) => {
    const next = pots.map((p, j) => (j === i ? { ...p, [f]: !p[f] } : p))
    setPots(next)
    check(next, day)
  }

  useEffect(() => {
    if (!playing) return
    const id = setTimeout(() => {
      if (day >= DAYS - 1) setPlaying(false)
      else goTo(day + 1)
    }, 800)
    return () => clearTimeout(id)
  })

  const shown = proven(pots, day)

  return (
    <SimLayout
      stage={
        <>
          <svg viewBox="0 0 360 220" className="w-full" role="img" aria-label={L('চারটি টবে বীজ', 'Seeds in four pots')}>
            <rect x={0} y={206} width={360} height={14} rx={4} fill="#e9d8bf" />
            <text x={180} y={20} textAnchor="middle" fontSize={15} fontWeight={800} fill="#2b1a10">
              {L(`দিন ${N(day)}`, `Day ${day}`)}
            </text>
            {pots.map((p, i) => {
              const x = POT_X[i]
              const soilY = 150
              return (
                <g key={i}>
                  {!p.warm && <rect x={x - 42} y={36} width={84} height={170} rx={10} fill="#dbeafe" opacity={0.7} />}
                  {!p.warm && (
                    <text x={x} y={52} textAnchor="middle" fontSize={10} fontWeight={700} fill="#0067c7">
                      {L('ফ্রিজে', 'In the fridge')}
                    </text>
                  )}
                  {/* the pot */}
                  <path d={`M${x - 30} ${soilY - 4} L${x - 24} 204 H${x + 24} L${x + 30} ${soilY - 4} Z`} fill="#c2410c" />
                  <rect x={x - 33} y={soilY - 10} width={66} height={10} rx={3} fill="#b13c0b" />
                  <rect x={x - 28} y={soilY - 4} width={56} height={10} fill={p.water ? '#6b4423' : '#b08a5e'} />
                  <g transform={`translate(${x} ${soilY + 6})`}>
                    <Plant st={stage(p, day)} />
                  </g>
                  {/* no air: the pot is sealed in a jar */}
                  {!p.air && <rect x={x - 38} y={62} width={76} height={146} rx={14} fill="#bfe3f5" fillOpacity={0.25} stroke="#7fb2d9" strokeWidth={2} />}
                  {!p.air && <rect x={x - 30} y={56} width={60} height={10} rx={3} fill="#7f8d9b" />}
                  {/* what the pot has */}
                  <g transform={`translate(${x - 24} 214)`}>
                    {FACTORS.map((f, k) => (
                      <circle key={f} cx={k * 24} cy={0} r={4} fill={p[f] ? '#3bb273' : '#e0526b'} />
                    ))}
                  </g>
                  <text x={x} y={190} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">
                    {L(`টব ${N(i + 1)}`, `Pot ${i + 1}`)}
                  </text>
                </g>
              )
            })}
          </svg>
          {shown.length > 0 && !won && (
            <Note tone="good" icon={<CircleCheck size={20} className="shrink-0" />}>
              {L(`ন্যায্য পরীক্ষায় প্রমাণ হলো, দরকার: ${shown.map((f) => NAME[f]).join(', ')}`, `A fair test shows a seed needs: ${shown.map((f) => NAME[f].toLowerCase()).join(', ')}`)}
            </Note>
          )}
          {won && <Note tone="win">{L('দারুণ বিজ্ঞানী! বীজ গজাতে পানি, বাতাস আর উষ্ণতা তিনটিই লাগে।', 'Great scientist! A seed needs water, air and warmth, all three, to sprout.')}</Note>}
        </>
      }
      controls={
        <>
          <Panel title={L('সময়', 'Time')}>
            <Slider label={L('দিন', 'Day')} value={day} min={0} max={DAYS - 1} onChange={goTo} show={N(day)} />
            <div className="mt-2">
              <Pill
                on={playing}
                onClick={() => {
                  if (!playing && day >= DAYS - 1) goTo(0)
                  setPlaying(!playing)
                }}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />} {playing ? L('থামাও', 'Pause') : L('সময় চালাও', 'Play the week')}
              </Pill>
            </div>
          </Panel>
          <Panel title={L('প্রতিটি টব কী পাবে?', 'What does each pot get?')}>
            <div className="grid gap-2">
              {pots.map((p, i) => (
                <div key={i} className="flex flex-wrap items-center gap-2">
                  <span className="w-14 text-sm font-extrabold">{L(`টব ${N(i + 1)}`, `Pot ${i + 1}`)}</span>
                  {FACTORS.map((f) => (
                    <Pill key={f} on={p[f]} onClick={() => toggle(i, f)}>
                      {ICON[f]} {NAME[f]}
                    </Pill>
                  ))}
                </div>
              ))}
            </div>
            <p className="mt-2 text-sm text-ink/60">{L('ন্যায্য পরীক্ষা: দুটি টবে শুধু একটি জিনিস আলাদা রাখো।', 'A fair test: make two pots differ in one thing only.')}</p>
          </Panel>
        </>
      }
    />
  )
}
