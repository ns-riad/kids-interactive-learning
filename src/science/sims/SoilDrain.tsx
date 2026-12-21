/**
 * "Which soil holds water?": pour water on sand, garden soil and clay in three funnels and watch what drips through
 * (Class 3, soil). The model is in soilModel.ts. Challenge: run a fair test, then say which soil kept the most.
 */
import { Droplets, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { simKey } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { useStore } from '../../lib/progress/ProgressContext'
import { SETTLE, SOILS, drained, fair, held, type Soil } from './soilModel'
import { Choice, Note, Panel, Pill, SimLayout } from './ui'

const LOOK: Record<Soil, { fill: string; dot: string }> = {
  sand: { fill: '#f1d58a', dot: '#d9b65c' },
  loam: { fill: '#8a5a33', dot: '#6b4426' },
  clay: { fill: '#c0673e', dot: '#a24f2c' },
}
const AMOUNTS = [50, 100, 150]

export function SoilDrain() {
  const { L, N } = useT()
  const store = useStore()
  const [amounts, setAmounts] = useState<number[]>([100, 100, 100])
  const [t, setT] = useState(0)
  const [running, setRunning] = useState(false)
  const [guess, setGuess] = useState<Soil | null>(null)
  const name = (s: Soil) => ({ sand: L('বালু', 'Sand'), loam: L('দোআঁশ মাটি', 'Garden soil'), clay: L('এঁটেল মাটি', 'Clay') })[s]
  const done = t >= SETTLE

  // the clock stops by itself once the slowest soil has finished dripping
  const ticking = running && !done
  useEffect(() => {
    if (!ticking) return
    const id = setInterval(() => setT((x) => Math.min(SETTLE, x + 0.25)), 60)
    return () => clearInterval(id)
  }, [ticking])

  const reset = () => {
    setT(0)
    setRunning(false)
    setGuess(null)
  }
  const pick = (s: Soil) => {
    setGuess(s)
    if (s === 'clay' && fair(amounts)) store.markCompleted(simKey('soil-drain'))
  }
  const won = guess === 'clay' && fair(amounts)

  return (
    <SimLayout
      stage={
        <>
          <svg viewBox="0 0 360 240" className="w-full rounded-2xl" role="img" aria-label={L('তিনটি ফানেলে তিন রকম মাটি', 'Three funnels with three kinds of soil')}>
            <rect width={360} height={240} fill="#f4f8fb" />
            <rect x={0} y={224} width={360} height={16} fill="#e3b98a" />
            {SOILS.map((s, i) => {
              const x = 60 + i * 120
              const poured = amounts[i]
              const out = t > 0 ? drained(s, poured, t) : 0
              const kept = t > 0 ? held(s, poured, t) : 0
              const glassFill = (out / 150) * 60
              const dripping = ticking && out < drained(s, poured, SETTLE * 3) - 1
              return (
                <g key={s}>
                  {/* stand */}
                  <path d={`M${x - 40} 104 H${x + 40}`} stroke="#9aa4ad" strokeWidth={4} />
                  {/* funnel with soil */}
                  <path d={`M${x - 34} 40 L${x + 34} 40 L${x + 6} 100 V116 H${x - 6} V100 Z`} fill="#eaf6ff" stroke="#7aa7c7" strokeWidth={2.5} />
                  <path d={`M${x - 26} 56 L${x + 26} 56 L${x + 5} 98 H${x - 5} Z`} fill={LOOK[s].fill} />
                  {[0, 1, 2, 3, 4, 5].map((k) => (
                    <circle key={k} cx={x - 14 + ((k * 11) % 28)} cy={64 + ((k * 7) % 22)} r={2} fill={LOOK[s].dot} />
                  ))}
                  {/* water sitting on top, then soaking in */}
                  {t > 0 && kept > 0 && <rect x={x - 26} y={48} width={52} height={Math.min(8, (poured - out) / 18)} fill="#8fd0ff" opacity={0.7 * Math.max(0, 1 - t / 4)} />}
                  {dripping && <circle className="sci-drip" cx={x} cy={124} r={3} fill="#4aa8ff" />}
                  {/* glass */}
                  <path d={`M${x - 24} 150 V218 H${x + 24} V150`} fill="#fff" stroke="#7aa7c7" strokeWidth={2.5} />
                  <rect x={x - 22} y={216 - glassFill} width={44} height={glassFill} fill="#8fd0ff" style={{ transition: 'all 0.2s' }} />
                  <text x={x} y={20} textAnchor="middle" fontSize={13} fontWeight={800} fill="#2b1a10">
                    {name(s)}
                  </text>
                  <text x={x} y={34} textAnchor="middle" fontSize={11} fontWeight={700} fill="#4b5563">
                    {L(`ঢালা: ${N(poured)} মিলি`, `Poured: ${poured} ml`)}
                  </text>
                  <text x={x} y={144} textAnchor="middle" fontSize={11} fontWeight={700} fill="#1d6fb8">
                    {L(`নিচে: ${N(out)} মিলি`, `Through: ${out} ml`)}
                  </text>
                </g>
              )
            })}
          </svg>
          {done && !fair(amounts) && <Note tone="bad">{L('ন্যায্য পরীক্ষা হয়নি: তিনটিতে একই পরিমাণ পানি ঢালো।', 'Not a fair test: pour the same amount on all three.')}</Note>}
          {done && fair(amounts) && !guess && <Note tone="info">{L('কোন মাটি সবচেয়ে বেশি পানি ধরে রেখেছে? নিচে বেছে নাও।', 'Which soil kept the most water? Choose below.')}</Note>}
          {guess && !won && (
            <Note tone="bad">{L('আবার দেখো: যার নিচের গ্লাসে সবচেয়ে কম পানি, সেই মাটি বেশি ধরে রেখেছে।', 'Look again: the soil with the least water in its glass kept the most.')}</Note>
          )}
          {won && (
            <Note tone="win">
              {L(
                'ঠিক! এঁটেল মাটির কণা খুব ছোটো আর ঘন, তাই পানি ধীরে চলে আর বেশি আটকে থাকে। বালু পানি সবচেয়ে কম ধরে।',
                'Right! Clay’s tiny, packed particles slow the water and keep the most. Sand keeps the least.',
              )}
            </Note>
          )}
        </>
      }
      controls={
        <>
          <Panel title={L('কত পানি ঢালবে?', 'How much water to pour?')}>
            <div className="flex flex-col gap-2">
              {SOILS.map((s, i) => (
                <div key={s} className="flex flex-wrap items-center gap-2">
                  <span className="w-28 font-bold">{name(s)}</span>
                  <Choice
                    value={amounts[i]}
                    onChange={(v) => {
                      setAmounts(amounts.map((a, j) => (j === i ? v : a)))
                      reset()
                    }}
                    options={AMOUNTS.map((a) => ({ value: a, label: L(`${N(a)} মিলি`, `${a} ml`) }))}
                  />
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill on={ticking} onClick={() => (t > 0 ? reset() : setRunning(true))}>
                {t > 0 ? <RotateCcw size={16} /> : <Droplets size={16} />} {t > 0 ? L('আবার শুরু', 'Start again') : L('পানি ঢালো', 'Pour the water')}
              </Pill>
            </div>
          </Panel>
          <Panel title={L('কোন মাটি বেশি পানি ধরে?', 'Which soil holds the most?')}>
            {done ? (
              <Choice value={guess ?? ('' as Soil)} onChange={pick} options={SOILS.map((s) => ({ value: s, label: name(s) }))} />
            ) : (
              <p className="text-sm text-ink/60">{L('আগে পানি ঢেলে পুরোটা ঝরে যেতে দাও।', 'Pour first and let it finish dripping.')}</p>
            )}
          </Panel>
        </>
      }
    />
  )
}
