/**
 * The Build it bench (docs/plans/science-corner.md, section 6). The child drags each thing from the tray to its place
 * on the bench (mouse, finger or pen, with pointer events), or taps a thing and then a place, or uses Tab and Enter.
 * A thing dropped in the wrong place goes back to the tray with a friendly hint. Done when every place is filled.
 */
import { CircleAlert, RotateCcw } from 'lucide-react'
import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { shuffle } from '../../components/Quiz'
import type { LabSpec, LabZone } from '../../content/science/labs'
import { useT } from '../../i18n/useT'
import { playCorrect } from '../../lib/sfx'
import { ITEMS } from './items'

const W = 360
const H = 220
const HALF = 34
/** How far a press must move before it counts as a drag rather than a tap. */
const SLOP = 6

type Drag = { item: string; x: number; y: number; moved: boolean; sx: number; sy: number; over?: string }

export function BuildBench({ lab, onDone }: { lab: LabSpec; onDone: () => void }) {
  const { L, pick } = useT()
  const svg = useRef<SVGSVGElement>(null)
  const tray = useMemo(() => shuffle([...lab.zones.map((z) => z.needs), ...lab.distractors]), [lab])
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [picked, setPicked] = useState<string | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const [shake, setShake] = useState<string | null>(null)
  /** When the last drag ended: the click a browser may send right after a drag is not a tap. */
  const dragEnd = useRef(0)
  const used = new Set(Object.values(placed))
  const done = lab.zones.every((z) => placed[z.id] === z.needs)

  /** The bench place under a point on the screen, if any. */
  const zoneAt = (cx: number, cy: number): LabZone | undefined => {
    const m = svg.current?.getScreenCTM()
    if (!m) return undefined
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse())
    return lab.zones.find((z) => Math.abs(p.x - z.x) <= HALF + 6 && Math.abs(p.y - z.y) <= HALF + 6)
  }

  const place = (item: string, zone: LabZone) => {
    setPicked(null)
    if (placed[zone.id] === zone.needs) return
    if (item === zone.needs) {
      const next = { ...placed, [zone.id]: item }
      setPlaced(next)
      setHint(null)
      if (lab.zones.every((z) => next[z.id] === z.needs)) {
        playCorrect()
        onDone()
      }
      return
    }
    const needed = lab.zones.some((z) => z.needs === item)
    setShake(item)
    setTimeout(() => setShake(null), 450)
    setHint(
      needed
        ? L(`${ITEMS[item].name.bn} এখানে নয়: অন্য জায়গায় লাগবে।`, `${ITEMS[item].name.en} goes somewhere else.`)
        : L(`${ITEMS[item].name.bn} এই পরীক্ষায় লাগে না।`, `${ITEMS[item].name.en} is not needed for this test.`),
    )
  }

  const down = (item: string) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    dragEnd.current = 0
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ item, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false })
  }
  const move = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag) return
    const moved = drag.moved || Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > SLOP
    setDrag({ ...drag, x: e.clientX, y: e.clientY, moved, over: moved ? zoneAt(e.clientX, e.clientY)?.id : undefined })
  }
  const up = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag) return
    if (drag.moved) {
      dragEnd.current = e.timeStamp
      const z = zoneAt(e.clientX, e.clientY)
      if (z) place(drag.item, z)
    }
    setDrag(null)
  }
  const tap = (item: string, at: number) => {
    if (dragEnd.current && at - dragEnd.current < 350) return
    setPicked(picked === item ? null : item)
    setHint(null)
  }
  const tapZone = (z: LabZone) => {
    if (picked) place(picked, z)
    else if (!placed[z.id]) setHint(L('আগে নিচ থেকে একটি জিনিস বেছে নাও।', 'First choose a thing from the tray below.'))
  }
  const reset = () => {
    setPlaced({})
    setPicked(null)
    setHint(null)
  }
  const at = (id: string) => lab.zones.find((z) => z.id === id)!

  return (
    <div className="mx-auto max-w-2xl select-none">
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="w-full rounded-2xl" role="group" aria-label={L('পরীক্ষার টেবিল', 'The lab bench')}>
        <rect width={W} height={H} fill="#f4f8fb" />
        <rect x={0} y={H - 14} width={W} height={14} fill="#e3b98a" />
        {lab.links?.map(([a, c]) => {
          const on = placed[a] && placed[c]
          return <path key={a + c} d={`M${at(a).x} ${at(a).y} L${at(c).x} ${at(c).y}`} stroke={on ? '#4b5563' : '#cbd5e1'} strokeWidth={on ? 3 : 2} strokeDasharray={on ? undefined : '5 6'} />
        })}
        {lab.zones.map((z) => {
          const item = placed[z.id]
          const hot = drag?.over === z.id || (!!picked && !item)
          return (
            <g
              key={z.id}
              role="button"
              tabIndex={0}
              aria-label={item ? `${pick(z.label)}: ${pick(ITEMS[item].name)}` : L(`${z.label.bn}: খালি`, `${z.label.en}: empty`)}
              onClick={() => tapZone(z)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  tapZone(z)
                }
              }}
              className="cursor-pointer [&:focus-visible>rect]:stroke-grape"
              style={{ outline: 'none' }}
            >
              <rect
                x={z.x - HALF}
                y={z.y - HALF}
                width={HALF * 2}
                height={HALF * 2}
                rx={14}
                fill={hot && !item ? '#efe9ff' : '#ffffff'}
                stroke={item ? '#4fa34a' : hot ? '#8e6cf0' : '#9aa4ad'}
                strokeWidth={item || hot ? 3 : 2}
                strokeDasharray={item ? undefined : '6 5'}
                style={{ transition: 'fill 0.15s, stroke 0.15s' }}
              />
              {item ? <g transform={`translate(${z.x} ${z.y - 4}) scale(1.05)`}>{ITEMS[item].draw}</g> : null}
              <text x={z.x} y={z.y + HALF + 13} textAnchor="middle" fontSize={11} fontWeight={800} fill="#2b1a10" stroke="#f4f8fb" strokeWidth={3} paintOrder="stroke">
                {pick(z.label)}
              </text>
            </g>
          )
        })}
      </svg>

      <p className="mt-2 min-h-7 text-base font-bold" role="status" aria-live="polite">
        {hint ? (
          <span className="flex items-center gap-2 text-berry-deep">
            <CircleAlert size={18} className="shrink-0" /> {hint}
          </span>
        ) : done ? null : picked ? (
          L(`এবার ${ITEMS[picked].name.bn} কোথায় যাবে, ওপরে সেই জায়গায় চাপো।`, `Now tap the place on the bench where the ${ITEMS[picked].name.en.toLowerCase()} goes.`)
        ) : (
          <span className="text-ink/70">{L('জিনিস টেনে টেবিলে রাখো, অথবা জিনিসটি চেপে তারপর জায়গাটি চাপো।', 'Drag each thing onto the bench, or tap a thing and then its place.')}</span>
        )}
      </p>

      <div className={`mt-2 flex flex-wrap gap-2 ${done ? 'hidden' : ''}`} aria-label={L('জিনিসপত্র', 'Things to use')} role="group">
        {tray.map((item) =>
          used.has(item) ? null : (
            <button
              key={item}
              type="button"
              onPointerDown={down(item)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={() => setDrag(null)}
              onClick={(e) => tap(item, e.timeStamp)}
              aria-pressed={picked === item}
              className={`lift flex min-h-[5.5rem] w-24 touch-none flex-col items-center justify-center gap-1 rounded-2xl p-1 text-xs font-bold leading-tight shadow-sm ${picked === item ? 'bg-grape text-white' : 'bg-cream'} ${
                drag?.item === item && drag.moved ? 'opacity-40' : ''
              } ${shake === item ? 'sci-shake' : ''}`}
            >
              <svg viewBox="-26 -26 52 52" width={44} height={44} aria-hidden>
                {ITEMS[item].draw}
              </svg>
              <span>{pick(ITEMS[item].name)}</span>
            </button>
          ),
        )}
      </div>
      {Object.keys(placed).length > 0 && !done && (
        <button type="button" onClick={reset} className="lift mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-4 text-base font-bold">
          <RotateCcw size={16} /> {L('টেবিল খালি করো', 'Clear the bench')}
        </button>
      )}

      {drag?.moved && (
        <svg viewBox="-26 -26 52 52" width={64} height={64} aria-hidden className="pointer-events-none fixed z-50 drop-shadow-lg" style={{ left: drag.x - 32, top: drag.y - 32 }}>
          {ITEMS[drag.item].draw}
        </svg>
      )}
    </div>
  )
}
