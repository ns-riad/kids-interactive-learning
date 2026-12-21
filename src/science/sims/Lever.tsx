/**
 * "Lift the stone": a plank on a pivot, a stone at one end and a child's push at the other (Class 5, simple
 * machines). The model is in leverModel.ts. Challenge: lift the heaviest stone with a child's push.
 */
import { ArrowDown } from 'lucide-react'
import { useState } from 'react'
import { simKey } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { useStore } from '../../lib/progress/ProgressContext'
import { LOADS, PIVOT_MAX, PIVOT_MIN, PLANK, STRENGTH, canLift, pushNeeded, shown } from './leverModel'
import { Choice, Note, Panel, Pill, SimLayout, Slider } from './ui'

const X0 = 40
const X1 = 320
const PX = (X1 - X0) / PLANK
const Y = 150
const GROUND = 190
/** How far an end can drop before it meets the ground. */
const DROP = GROUND - Y - 5

export function Lever() {
  const { L, N } = useT()
  const store = useStore()
  const [load, setLoad] = useState<number>(20)
  const [pivot, setPivot] = useState(5)
  const [pushed, setPushed] = useState(false)
  const [won, setWon] = useState(false)
  const need = pushNeeded(load, pivot)
  const lifts = canLift(load, pivot)
  const px = X0 + pivot * PX
  // the plank rests with the stone's end on the ground, and tips until the push end touches it when lifted
  const deg = (r: number) => (Math.asin(Math.min(1, r)) * 180) / Math.PI
  const angle = pushed && lifts ? deg(DROP / (X1 - px)) : -deg(DROP / (px - X0))
  const stoneR = 10 + load / 3

  const push = () => {
    setPushed(true)
    if (lifts && load === LOADS[LOADS.length - 1] && !won) {
      setWon(true)
      store.markCompleted(simKey('lever'))
    }
  }

  return (
    <SimLayout
      stage={
        <>
          <svg viewBox="0 0 360 220" className="w-full rounded-2xl" role="img" aria-label={L('একটি তক্তা, ঠেকনা আর পাথর', 'A plank, a pivot and a stone')}>
            <rect width={360} height={220} fill="#eef6fb" />
            <rect x={0} y={190} width={360} height={30} fill="#c9a77a" />
            {/* pivot */}
            <path d={`M${px} ${Y + 4} L${px - 18} 190 H${px + 18} Z`} fill="#6b7280" style={{ transition: 'all 0.3s' }} />
            {/* plank, stone and hand turn together round the pivot */}
            <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${px}px ${Y}px`, transition: 'transform 0.7s ease, transform-origin 0.3s' }}>
              <rect x={X0} y={Y - 5} width={X1 - X0} height={10} rx={3} fill="#a0703f" />
              <circle cx={X0 + 14} cy={Y - 5 - stoneR} r={stoneR} fill="#8a8f96" stroke="#5b6168" strokeWidth={2} />
              <text x={X0 + 14} y={Y - 1 - stoneR} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fff">
                {L(`${N(load)} কেজি`, `${load} kg`)}
              </text>
              <g transform={`translate(${X1 - 10} ${Y - 40})`}>
                <path d="M0 0 V28" stroke={lifts || !pushed ? '#4fa34a' : '#e0526b'} strokeWidth={4} />
                <path d="M-7 20 L0 32 L7 20" fill="none" stroke={lifts || !pushed ? '#4fa34a' : '#e0526b'} strokeWidth={4} strokeLinejoin="round" />
              </g>
            </g>
            {/* arms */}
            <path d={`M${X0 + 14} 206 H${px}`} stroke="#5b6168" strokeWidth={2} />
            <path d={`M${px} 206 H${X1 - 10}`} stroke="#1d6fb8" strokeWidth={2} />
            <text x={(X0 + 14 + px) / 2} y={216} textAnchor="middle" fontSize={10} fontWeight={700} fill="#2b1a10">
              {L(`ভার বাহু ${N(pivot)}`, `load arm ${pivot}`)}
            </text>
            <text x={(px + X1 - 10) / 2} y={216} textAnchor="middle" fontSize={10} fontWeight={700} fill="#1d6fb8">
              {L(`বল বাহু ${N(PLANK - pivot)}`, `push arm ${PLANK - pivot}`)}
            </text>
            <text x={180} y={26} textAnchor="middle" fontSize={13} fontWeight={800} fill="#2b1a10">
              {L(`তুলতে লাগবে ${N(shown(need))} কেজির ঠেলা`, `Push needed: ${shown(need)} kg`)}
            </text>
            <text x={180} y={44} textAnchor="middle" fontSize={11} fontWeight={700} fill="#4b5563">
              {L(`তুমি ঠেলতে পারো ${N(STRENGTH)} কেজি পর্যন্ত`, `You can push up to ${STRENGTH} kg`)}
            </text>
          </svg>
          {pushed && !lifts && <Note tone="bad">{L('পাথর উঠল না। ঠেকনাটি পাথরের দিকে সরিয়ে দেখো।', 'The stone did not move. Try moving the pivot towards the stone.')}</Note>}
          {pushed && lifts && !won && <Note tone="good">{L('পাথর উঠেছে! এবার আরও ভারী পাথর চেষ্টা করো।', 'The stone went up! Now try a heavier stone.')}</Note>}
          {won && (
            <Note tone="win">
              {L(
                'দারুণ! ঠেকনা ভারের কাছে থাকলে অল্প বলে ভারী জিনিস তোলা যায়। ঢেঁকি আর নলকূপের হাতল এভাবে কাজ করে।',
                'Great! With the pivot near the load, a small push lifts a heavy thing. A dheki and a tube-well handle work this way.',
              )}
            </Note>
          )}
        </>
      }
      controls={
        <>
          <Panel title={L('পাথর', 'The stone')}>
            <Choice
              value={load}
              onChange={(v) => {
                setLoad(v)
                setPushed(false)
              }}
              options={LOADS.map((l) => ({ value: l as number, label: L(`${N(l)} কেজি`, `${l} kg`) }))}
            />
          </Panel>
          <Panel title={L('ঠেকনা (আলম্ব)', 'The pivot')}>
            <Slider
              label={L('পাথর থেকে দূরত্ব', 'Distance from the stone')}
              value={pivot}
              min={PIVOT_MIN}
              max={PIVOT_MAX}
              step={0.5}
              onChange={(v) => {
                setPivot(v)
                setPushed(false)
              }}
              show={N(pivot)}
            />
            <div className="mt-3">
              <Pill on={pushed} onClick={push}>
                <ArrowDown size={16} /> {L('ঠেলো', 'Push down')}
              </Pill>
            </div>
          </Panel>
          <p className="px-2 text-sm font-bold text-ink/70">{L(`চ্যালেঞ্জ: ${N(LOADS[LOADS.length - 1])} কেজির পাথরটি তোলো।`, `Challenge: lift the ${LOADS[LOADS.length - 1]} kg stone.`)}</p>
        </>
      }
    />
  )
}
