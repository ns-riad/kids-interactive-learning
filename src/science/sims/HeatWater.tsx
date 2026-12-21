/**
 * "Heat and cool water": a pot of ice on a stove, a thermometer and a temperature graph (Class 3 states of matter,
 * Class 4 evaporation and condensation). The energy model is in heatModel.ts.
 * Challenge: take the ice all the way to boiling and spot the two flat parts of the graph.
 */
import { Flame, Pause, Play, RotateCcw, Snowflake, Droplet } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { simKey } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { useStore } from '../../lib/progress/ProgressContext'
import { E_WATER, ROOM, stateOf, tick, type Heat } from './heatModel'
import { Choice, Note, Panel, Pill, SimLayout } from './ui'

const SAMPLES = 160
const POT = { x: 70, y: 96, w: 150, h: 90 }

export function HeatWater() {
  const { L, N } = useT()
  const store = useStore()
  const [e, setE] = useState(0)
  const [heat, setHeat] = useState<Heat>('off')
  const [lid, setLid] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [hist, setHist] = useState<number[]>([stateOf(0).temp])
  const [won, setWon] = useState(false)
  const eRef = useRef(0)
  const heatRef = useRef<Heat>('off')
  const fromIce = useRef(true)
  const wonRef = useRef(false)
  const count = useRef(0)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      const next = tick(eRef.current, heatRef.current)
      eRef.current = next
      setE(next)
      if (++count.current % 4 === 0) setHist((h) => [...h, stateOf(next).temp].slice(-SAMPLES))
      if (!wonRef.current && fromIce.current && stateOf(next).phase === 'boiling') {
        wonRef.current = true
        setWon(true)
        store.markCompleted(simKey('heat-water'))
      }
    }, 100)
    return () => clearInterval(id)
  }, [playing, store])

  const changeHeat = (h: Heat) => {
    heatRef.current = h
    setHeat(h)
  }
  const restart = (energy: number) => {
    eRef.current = energy
    fromIce.current = energy === 0
    setE(energy)
    setHist([stateOf(energy).temp])
    changeHeat('off')
    setPlaying(true)
  }

  const s = stateOf(e)
  const tempShown = Math.round(s.temp)
  const waterTop = POT.y + POT.h - (POT.h - 12) * s.water * 0.85
  const steaming = s.temp > 60 && s.water > 0
  const bubbling = s.phase === 'boiling'
  // thermometer: -10 at the bottom, 110 at the top
  const thermoY = (t: number) => 196 - ((t + 10) / 120) * 160
  const graphY = (t: number) => 112 - ((t + 10) / 120) * 100

  return (
    <SimLayout
      stage={
        <>
          <svg viewBox="0 0 360 220" className="w-full" role="img" aria-label={L('চুলায় একটি পাতিল', 'A pot on a stove')}>
            <rect x={0} y={206} width={360} height={14} rx={4} fill="#e9d8bf" />
            {/* stove and flame */}
            <rect x={56} y={192} width={178} height={14} rx={3} fill="#4b5563" />
            {heat !== 'off' &&
              [100, 130, 160, 190].map((x) => (
                <path
                  key={x}
                  className="sci-flicker"
                  d={`M${x} 192 q-7 -${heat === 'high' ? 14 : 7} 0 -${heat === 'high' ? 22 : 12} q7 ${heat === 'high' ? 8 : 5} 0 ${heat === 'high' ? 22 : 12}`}
                  fill={heat === 'high' ? '#ff8a3d' : '#4aa8ff'}
                />
              ))}
            {/* steam */}
            {steaming && !lid && (
              <g fill="none" stroke="#c7d2db" strokeWidth={3} strokeLinecap="round" opacity={bubbling ? 0.9 : 0.5}>
                {[110, 145, 180].map((x, i) => (
                  <path key={x} className="sci-rise" style={{ animationDelay: `${i * 0.5}s` }} d={`M${x} ${POT.y - 8} q-8 -12 0 -24 q8 -12 0 -24`} />
                ))}
              </g>
            )}
            {/* water and ice inside the pot */}
            <clipPath id="pot-in">
              <rect x={POT.x + 3} y={POT.y} width={POT.w - 6} height={POT.h - 3} rx={8} />
            </clipPath>
            <g clipPath="url(#pot-in)">
              {s.water > 0.01 && (
                <rect x={POT.x} y={waterTop} width={POT.w} height={POT.y + POT.h - waterTop} fill={s.temp > 60 ? '#7fc0f5' : '#a8d8ff'} style={{ transition: 'y 0.3s, height 0.3s' }} />
              )}
              {s.ice > 0.01 && (
                <g>
                  {[0, 1, 2].map((i) => {
                    const size = 34 * Math.sqrt(s.ice)
                    return <rect key={i} x={POT.x + 22 + i * 38} y={POT.y + POT.h - 6 - size} width={size} height={size} rx={4} fill="#e8f6ff" stroke="#9fd0ef" strokeWidth={1.5} />
                  })}
                </g>
              )}
              {bubbling &&
                [92, 120, 150, 178, 200].map((x, i) => (
                  <circle key={x} className="sci-rise" style={{ animationDelay: `${i * 0.3}s` }} cx={x} cy={POT.y + POT.h - 12} r={4} fill="none" stroke="#fff" strokeWidth={1.5} />
                ))}
            </g>
            <path d={`M${POT.x} ${POT.y} V${POT.y + POT.h - 10} q0 10 10 10 H${POT.x + POT.w - 10} q10 0 10 -10 V${POT.y}`} fill="none" stroke="#7f8d9b" strokeWidth={5} />
            <path d={`M${POT.x - 18} ${POT.y + 12} h18 M${POT.x + POT.w} ${POT.y + 12} h18`} stroke="#4b5563" strokeWidth={6} strokeLinecap="round" />
            {lid && (
              <g>
                <path d={`M${POT.x - 6} ${POT.y - 2} Q${POT.x + POT.w / 2} ${POT.y - 22} ${POT.x + POT.w + 6} ${POT.y - 2} Z`} fill="#b9c4ce" stroke="#7f8d9b" strokeWidth={2} />
                <rect x={POT.x + POT.w / 2 - 10} y={POT.y - 24} width={20} height={8} rx={3} fill="#4b5563" />
                {steaming &&
                  [100, 125, 150, 175, 196].map((x, i) => (
                    <path key={x} className="sci-drip" style={{ animationDelay: `${i * 0.25}s` }} d={`M${x} ${POT.y + 1} q-3 6 0 8 q3 -2 0 -8`} fill="#4aa8ff" />
                  ))}
              </g>
            )}
            {/* thermometer */}
            <rect x={286} y={28} width={16} height={172} rx={8} fill="#fff" stroke="#9aa4ad" strokeWidth={2} />
            <circle cx={294} cy={200} r={12} fill="#e0526b" />
            <rect x={290} y={thermoY(s.temp)} width={8} height={200 - thermoY(s.temp)} fill="#e0526b" style={{ transition: 'y 0.1s, height 0.1s' }} />
            {[0, 25, 50, 100].map((t) => (
              <g key={t}>
                <path d={`M302 ${thermoY(t)} h6`} stroke="#6b7280" strokeWidth={1.5} />
                <text x={312} y={thermoY(t) + 4} fontSize={10} fill="#4b5563">
                  {N(t)}
                </text>
              </g>
            ))}
            <text x={294} y={18} textAnchor="middle" fontSize={14} fontWeight={800} fill="#c0223e">
              {L(`${N(tempShown)}° সে`, `${tempShown} °C`)}
            </text>
            <text x={POT.x + POT.w / 2} y={POT.y - 34} textAnchor="middle" fontSize={13} fontWeight={700} fill="#2b1a10">
              {
                {
                  ice: L('বরফ (কঠিন)', 'Ice (solid)'),
                  melting: L('বরফ গলছে', 'Ice is melting'),
                  water: L('পানি (তরল)', 'Water (liquid)'),
                  boiling: L('ফুটছে: পানি বাষ্প হচ্ছে', 'Boiling: water turns to steam'),
                  dry: L('সব পানি বাষ্প হয়ে গেছে', 'All the water has boiled away'),
                }[s.phase]
              }
            </text>
          </svg>
          <svg viewBox="0 0 360 130" className="mt-2 w-full rounded-2xl bg-cream/60" role="img" aria-label={L('তাপমাত্রার লেখচিত্র', 'Temperature graph')}>
            {[0, 100].map((t) => (
              <g key={t}>
                <path d={`M34 ${graphY(t)} H350`} stroke="#c9b28c" strokeDasharray="4 4" />
                <text x={28} y={graphY(t) + 4} textAnchor="end" fontSize={10} fill="#6b4f33">
                  {L(`${N(t)}°`, `${t}°`)}
                </text>
              </g>
            ))}
            <path d={`M34 ${graphY(ROOM)} H350`} stroke="#c9b28c" strokeOpacity={0.5} />
            <text x={350} y={graphY(ROOM) - 3} textAnchor="end" fontSize={9} fill="#6b4f33">
              {L('ঘরের তাপমাত্রা', 'room')}
            </text>
            <polyline points={hist.map((t, i) => `${34 + (i * 316) / (SAMPLES - 1)},${graphY(t)}`).join(' ')} fill="none" stroke="#e0526b" strokeWidth={2.5} strokeLinejoin="round" />
            <text x={192} y={126} textAnchor="middle" fontSize={10} fill="#6b4f33">
              {L('সময়', 'time')}
            </text>
          </svg>
          {lid && steaming && <Note tone="info">{L('বাষ্প ঠান্ডা ঢাকনায় লেগে আবার পানির ফোঁটা হয়: ঘনীভবন।', 'Steam touches the cool lid and turns back into drops: condensation.')}</Note>}
          {won && (
            <Note tone="win">
              {L(
                'বরফ থেকে ফুটন্ত পানি! লেখচিত্রের দুটি সমান জায়গা দেখো: গলার সময় আর ফোটার সময় তাপমাত্রা বাড়ে না।',
                'From ice to boiling! See the two flat parts of the graph: the temperature stays the same while melting and while boiling.',
              )}
            </Note>
          )}
        </>
      }
      controls={
        <>
          <Panel title={L('চুলা', 'Stove')}>
            <Choice
              value={heat}
              onChange={changeHeat}
              options={[
                { value: 'off', label: L('বন্ধ', 'Off') },
                { value: 'low', label: L('কম আঁচ', 'Low') },
                { value: 'high', label: L('বেশি আঁচ', 'High') },
              ]}
            />
            <p className="mt-2 flex items-center gap-1.5 text-sm text-ink/60">
              <Flame size={14} /> {L('চুলা বন্ধ করলে ঘরের বাতাস পাতিলকে ঠান্ডা করে।', 'With the stove off, the room slowly cools the pot.')}
            </p>
          </Panel>
          <Panel title={L('পাতিল', 'Pot')}>
            <div className="flex flex-wrap gap-2">
              <Pill on={lid} onClick={() => setLid(!lid)}>
                {L('ঢাকনা', 'Lid')}
              </Pill>
              <Pill on={!playing} onClick={() => setPlaying(!playing)}>
                {playing ? <Pause size={16} /> : <Play size={16} />} {playing ? L('থামাও', 'Pause') : L('চালাও', 'Play')}
              </Pill>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill on={false} onClick={() => restart(0)}>
                <Snowflake size={16} /> {L('বরফ দিয়ে শুরু', 'Start with ice')}
              </Pill>
              <Pill on={false} onClick={() => restart(E_WATER + 20)}>
                <Droplet size={16} /> {L('ঠান্ডা পানি দিয়ে শুরু', 'Start with cold water')}
              </Pill>
              <Pill on={false} onClick={() => setHist([stateOf(eRef.current).temp])}>
                <RotateCcw size={16} /> {L('লেখচিত্র মুছি', 'Clear the graph')}
              </Pill>
            </div>
          </Panel>
        </>
      }
    />
  )
}
