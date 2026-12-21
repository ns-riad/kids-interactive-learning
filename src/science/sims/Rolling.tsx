/**
 * "Roll the ball": push a ball along ice, a floor, a carpet, grass or sand and see how far it rolls (Class 5,
 * friction). The model is in rollModel.ts. Challenge: stop the ball in the target zone on three different surfaces.
 */
import { Play, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { simKey } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { useStore } from '../../lib/progress/ProgressContext'
import { LANE, PUSH_MAX, PUSH_MIN, SURFACES, ZONE, distance, inZone, type Surface } from './rollModel'
import { Choice, Note, Panel, Pill, SimLayout, Slider } from './ui'

const X0 = 30
const X1 = 340
const PX = (X1 - X0) / LANE
const GROUND: Record<Surface, { fill: string; mark: string }> = {
  ice: { fill: '#dff3ff', mark: '#ffffff' },
  floor: { fill: '#e9d8bf', mark: '#c9b28c' },
  carpet: { fill: '#b45d6c', mark: '#9b4b59' },
  grass: { fill: '#9ccf6b', mark: '#5f9a3a' },
  sand: { fill: '#ecd08f', mark: '#cfae64' },
}
const GOAL = 3

export function Rolling() {
  const { L, N } = useT()
  const store = useStore()
  const [surface, setSurface] = useState<Surface>('floor')
  const [push, setPush] = useState(4)
  const [rolled, setRolled] = useState<number | null>(null)
  /** Where the ball is drawn; `moving` turns the slowing-down transition on only while it rolls. */
  const [pos, setPos] = useState(0)
  const [moving, setMoving] = useState(false)
  const [hits, setHits] = useState<Surface[]>([])
  const [log, setLog] = useState<{ surface: Surface; push: number; d: number }[]>([])
  const name = (s: Surface) => ({ ice: L('বরফ', 'Ice'), floor: L('মসৃণ মেঝে', 'Smooth floor'), carpet: L('কার্পেট', 'Carpet'), grass: L('ঘাস', 'Grass'), sand: L('বালু', 'Sand') })[s]
  const m = (d: number) => {
    const r = Math.round(d * 10) / 10
    return d > LANE ? L(`${N(LANE)} মিটারের বেশি`, `over ${LANE} m`) : L(`${N(r)} মিটার`, `${r} m`)
  }

  const roll = () => {
    const d = distance(surface, push)
    setMoving(false)
    setPos(0)
    setRolled(null)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setMoving(true)
        setPos(Math.min(LANE + 0.4, d))
        setRolled(d)
      }),
    )
    setLog([{ surface, push, d }, ...log].slice(0, 5))
    if (inZone(d) && !hits.includes(surface)) {
      const next = [...hits, surface]
      setHits(next)
      if (next.length === GOAL) store.markCompleted(simKey('rolling'))
    }
  }
  const back = () => {
    setMoving(false)
    setPos(0)
    setRolled(null)
  }

  return (
    <SimLayout
      stage={
        <>
          <svg viewBox="0 0 360 200" className="w-full rounded-2xl" role="img" aria-label={L('একটি বল গড়ানোর পথ', 'A lane for rolling a ball')}>
            <rect width={360} height={200} fill="#eef6fb" />
            <rect x={X0} y={96} width={X1 - X0} height={64} fill={GROUND[surface].fill} style={{ transition: 'fill 0.3s' }} />
            {Array.from({ length: 24 }, (_, i) => (
              <path key={i} d={`M${X0 + 6 + i * 13} 150 l4 -6`} stroke={GROUND[surface].mark} strokeWidth={2} />
            ))}
            <rect x={X0 + ZONE[0] * PX} y={96} width={(ZONE[1] - ZONE[0]) * PX} height={64} fill="#ffcf4a" opacity={0.35} />
            <path d={`M${X0 + ZONE[0] * PX} 92 V164 M${X0 + ZONE[1] * PX} 92 V164`} stroke="#d59a00" strokeWidth={2} strokeDasharray="4 3" />
            <text x={X0 + ((ZONE[0] + ZONE[1]) / 2) * PX} y={86} textAnchor="middle" fontSize={11} fontWeight={800} fill="#a16b00">
              {L('লক্ষ্য', 'Target')}
            </text>
            {Array.from({ length: LANE + 1 }, (_, i) => (
              <g key={i}>
                <path d={`M${X0 + i * PX} 160 v6`} stroke="#4b5563" />
                <text x={X0 + i * PX} y={178} textAnchor="middle" fontSize={9} fill="#4b5563">
                  {N(i)}
                </text>
              </g>
            ))}
            <text x={X1} y={192} textAnchor="end" fontSize={10} fill="#4b5563">
              {L('মিটার', 'metres')}
            </text>
            <g style={{ transform: `translateX(${pos * PX}px)`, transition: moving ? 'transform 1.8s cubic-bezier(0.15, 0.7, 0.3, 1)' : 'none' }}>
              <circle cx={X0} cy={128} r={12} fill="#e0526b" stroke="#fff" strokeWidth={2} />
            </g>
            <text x={180} y={30} textAnchor="middle" fontSize={13} fontWeight={800} fill="#2b1a10">
              {rolled === null ? L('ধাক্কার জোর বেছে বল গড়াও', 'Choose a push and roll the ball') : L(`বলটি ${m(rolled)} গিয়ে থামল`, `The ball stopped after ${m(rolled)}`)}
            </text>
          </svg>
          {rolled !== null && rolled > LANE && <Note tone="info">{L('পথের শেষ পেরিয়ে গেছে! ঘর্ষণ খুব কম।', 'It rolled off the end! There is very little friction.')}</Note>}
          {rolled !== null && surface === 'sand' && push === PUSH_MAX && !inZone(rolled) && (
            <Note tone="info">{L('সবচেয়ে জোরে ধাক্কাতেও বালুতে বেশি দূর যায় না: ঘর্ষণ খুব বেশি।', 'Even the hardest push does not go far on sand: there is a lot of friction.')}</Note>
          )}
          {hits.length >= GOAL ? (
            <Note tone="win">{L('দারুণ! ঘর্ষণ যত বেশি, লক্ষ্যে পৌঁছাতে তত জোরে ধাক্কা লাগে।', 'Great! The more friction, the harder the push needed to reach the target.')}</Note>
          ) : (
            <p className="mt-2 text-sm font-bold text-ink/70">
              {L(`চ্যালেঞ্জ: তিনটি আলাদা তলে বল লক্ষ্যে থামাও (${N(hits.length)}/${N(GOAL)})`, `Challenge: stop the ball in the target on three different surfaces (${hits.length}/${GOAL})`)}
            </p>
          )}
        </>
      }
      controls={
        <>
          <Panel title={L('কোন তলে গড়াবে?', 'Which surface?')}>
            <Choice
              value={surface}
              onChange={(s) => {
                setSurface(s)
                back()
              }}
              options={SURFACES.map((s) => ({ value: s, label: name(s) }))}
            />
          </Panel>
          <Panel title={L('ধাক্কা', 'The push')}>
            <Slider
              label={L('ধাক্কার জোর', 'How hard')}
              value={push}
              min={PUSH_MIN}
              max={PUSH_MAX}
              step={0.5}
              onChange={(v) => {
                setPush(v)
                back()
              }}
              show={N(push)}
            />
            <div className="mt-3 flex gap-2">
              <Pill on={false} onClick={roll}>
                <Play size={16} /> {L('গড়াও', 'Roll')}
              </Pill>
              <Pill on={false} onClick={back}>
                <RotateCcw size={16} /> {L('শুরুতে আনো', 'Back to start')}
              </Pill>
            </div>
          </Panel>
          {log.length > 0 && (
            <Panel title={L('আমার পরীক্ষা', 'My tries')}>
              <ul className="flex flex-col gap-1 text-sm font-bold">
                {log.map((r, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="flex-1">{name(r.surface)}</span>
                    <span className="text-ink/60">{L(`জোর ${N(r.push)}`, `push ${r.push}`)}</span>
                    <span className={inZone(r.d) ? 'text-leaf-deep' : ''}>{m(r.d)}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </>
      }
    />
  )
}
