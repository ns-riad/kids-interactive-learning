import { useRef, useState, type MouseEvent } from 'react'
import './TangramGame.css'
import { FlipHorizontal2, Lightbulb, RotateCw, Undo2 } from 'lucide-react'
import { useT } from '../../i18n/useT'
import { freshPuzzle } from '../fresh'
import { figureSize, fitOf, makeTangram, placeAt, placements, shapeOf, shared, slotCentre, tangramLevel, tangramSig, tangramStars, type Placed, type Pt } from './tangram'
import type { GameProps } from './types'

/**
 * Tangram: pick a piece, then tap the shadow where it should go. The piece snaps into the nearest place it fits,
 * in the turn and flip the child chose (no piece turns by itself), so any arrangement that fills the shadow is
 * right, not only the one the puzzle was built from. Tapping a placed
 * piece lifts it back to the tray, and Undo lifts the last one.
 */
export function TangramGame({ level, kidId, onFinish }: GameProps) {
  const { L, N } = useT()
  const [p] = useState(() => freshPuzzle(kidId, `tangram-${level}`, (r) => makeTangram(tangramLevel(level), r), tangramSig))
  const [placed, setPlaced] = useState<Placed[]>([])
  const [selected, select] = useState(0)
  const [turns, setTurns] = useState(() => p.slots.map((s) => (p.upright ? fitOf(s.kind, s.pts) : { rot: 0, flip: false })))
  const [hints, setHints] = useState(0)
  const [hint, setHint] = useState<Pt[] | null>(null)
  const [note, setNote] = useState<'wrong' | 'stuck' | null>(null)
  const board = useRef<SVGSVGElement>(null)
  const size = figureSize(p.slots)
  const points = (pts: number[][]) => pts.map((q) => q.join(',')).join(' ')
  const colors = ['#f59e0b', '#38bdf8', '#a78bfa', '#34d399', '#fb7185', '#fb923c', '#2dd4bf']
  const isUsed = (i: number) => placed.some((q) => q.piece === i)
  // Every tile uses the same scale, so a small triangle looks clearly smaller than a large one.
  const most = Math.max(...p.slots.map((s) => Math.max(...shapeOf(s.kind, 0, false).map(([x, y]) => Math.hypot(x, y))))) + 0.06
  const box = `${-most} ${-most} ${2 * most} ${2 * most}`
  const sizeName = { L: L('বড়', 'large'), M: L('মাঝারি', 'medium'), S: L('ছোট', 'small'), Q: L('বর্গ', 'square'), P: L('সামান্তরিক', 'parallelogram') }

  const clear = () => {
    setHint(null)
    setNote(null)
  }
  const nextFree = (taken: Placed[]) => p.slots.findIndex((_, i) => !taken.some((q) => q.piece === i))
  const put = (tap: Pt) => {
    if (selected < 0 || isUsed(selected)) return
    const kind = p.slots[selected].kind
    const t = turns[selected]
    const got = placeAt(kind, t.rot, t.flip, tap, p.slots, placed)
    if (!got) {
      setNote('wrong')
      return
    }
    const next = [...placed, { piece: selected, kind, ...got }]
    setPlaced(next)
    setTurns((ts) => ts.map((x, i) => (i === selected ? { rot: got.rot, flip: got.flip } : x)))
    clear()
    if (next.length === p.slots.length) onFinish(tangramStars(hints), L('ছবিটি সম্পূর্ণ!', 'Picture complete!'))
    else select(nextFree(next))
  }
  const lift = (piece: number) => {
    setPlaced((ps) => ps.filter((q) => q.piece !== piece))
    select(piece)
    clear()
  }
  const undo = () => {
    const last = placed[placed.length - 1]
    if (last) lift(last.piece)
  }
  const tapBoard = (e: MouseEvent<SVGSVGElement>) => {
    const svg = board.current
    const m = svg?.getScreenCTM()
    if (!svg || !m) return
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    put([pt.x, pt.y])
  }
  const showHint = () => {
    if (selected < 0 || isUsed(selected)) return
    const kind = p.slots[selected].kind
    setHints((h) => h + 1)
    setNote(null)
    // First a place from the puzzle's own solution that is still free, else any place the piece fits now.
    const free = p.slots.find((s) => s.kind === kind && placed.every((q) => shared(q.pts, s.pts) < 1e-4))
    if (free) {
      setHint(free.pts)
      setTurns((ts) => ts.map((x, i) => (i === selected ? fitOf(kind, free.pts) : x)))
      return
    }
    const t = turns[selected]
    const any = placements(kind, t.rot, t.flip, p.slots, placed, true)[0]
    if (any) {
      setHint(any.pts)
      setTurns((ts) => ts.map((x, i) => (i === selected ? { rot: any.rot, flip: any.flip } : x)))
    } else {
      setHint(null)
      setNote('stuck')
    }
  }

  const tool = 'lift flex flex-col items-center justify-center gap-0.5 rounded-xl bg-cream px-1 py-2 text-sm font-bold disabled:opacity-40'
  return (
    <div className="tangram-root mx-auto w-full max-w-5xl space-y-3 sm:space-y-4">
      <p className="flex items-center justify-center gap-2 text-center text-xs leading-snug text-ink/75 sm:text-lg">
        <span>
          {L(
            'টুকরো বেছে ঘুরিয়ে বা উল্টে ঠিক দিকে আনো, তারপর ছায়ার যেখানে বসবে সেখানে চাপো। ভুল হলে বসানো টুকরোয় চাপো বা ফেরাও চাপো।',
            'Pick a piece, turn or flip it the right way, then tap where it goes in the shadow. To change one, tap it or press Undo.',
          )}
        </span>
        <span className="shrink-0 rounded-full bg-white px-3 py-0.5 font-bold text-ink shadow">
          {N(placed.length)}/{N(p.slots.length)}
        </span>
      </p>
      <div className="tangram-main grid grid-cols-1 items-start gap-3 sm:gap-5 md:grid-cols-[minmax(0,1fr)_28rem]">
        <div className="tangram-stage flex justify-center rounded-3xl border border-ink/10 bg-white p-2 shadow-lg sm:p-5 md:sticky md:top-[calc(var(--topbar-h,4rem)+1rem)]">
          <svg ref={board} viewBox={`-0.3 -0.3 ${size.w + 0.6} ${size.h + 0.6}`} className="tangram-board block h-[52dvh] w-full" aria-label={L('ট্যানগ্রাম ছায়া', 'Tangram shadow')} onClick={tapBoard}>
            {p.slots.map((s, i) => (
              <polygon
                key={i}
                data-slot={i}
                points={points(s.pts)}
                fill="#e2e8f0"
                stroke={p.outlines ? '#fff' : '#e2e8f0'}
                strokeWidth=".035"
                strokeLinejoin="round"
                role="button"
                tabIndex={0}
                aria-label={L(`স্থান ${N(i + 1)}`, `Place ${i + 1}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    put(slotCentre(s))
                  }
                }}
              />
            ))}
            {placed.map((q) => (
              <polygon
                key={`p${q.piece}`}
                data-piece={q.piece}
                className="tangram-placed"
                points={points(q.pts)}
                fill={colors[q.piece]}
                stroke="#fff"
                strokeWidth=".035"
                strokeLinejoin="round"
                role="button"
                tabIndex={0}
                aria-label={L(`টুকরো ${N(q.piece + 1)} তুলে নাও`, `Lift piece ${q.piece + 1}`)}
                onClick={(e) => {
                  e.stopPropagation()
                  lift(q.piece)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    lift(q.piece)
                  }
                }}
              />
            ))}
            {hint && <polygon points={points(hint)} fill="none" stroke="#8e6cf0" strokeWidth=".08" strokeDasharray=".15 .1" strokeLinejoin="round" pointerEvents="none" />}
          </svg>
        </div>
        <aside className="rounded-3xl bg-white p-2.5 shadow-lg sm:p-4">
          <h2 className="mb-2 text-center font-bold sm:mb-3">{L('টুকরো', 'Pieces')}</h2>
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {p.slots.map((s, i) => (
              <button
                key={i}
                disabled={isUsed(i)}
                aria-pressed={selected === i}
                aria-label={L(`টুকরো ${N(i + 1)}: ${sizeName[s.kind]}`, `Piece ${i + 1}: ${sizeName[s.kind]}`)}
                onClick={() => {
                  select(i)
                  clear()
                }}
                className={`tangram-piece aspect-square w-[min(4.5rem,calc((100%-1.5rem)/4))] rounded-2xl bg-cream p-1 transition disabled:opacity-25 sm:w-[calc((100%-1.5rem)/3)] sm:p-1.5 ${selected === i ? 'ring-3 ring-grape' : 'hover:bg-sky/10'}`}
              >
                <svg viewBox={box} className="block h-full w-full" aria-hidden="true">
                  <polygon points={points(shapeOf(s.kind, turns[i].rot, turns[i].flip))} fill={colors[i]} stroke="#fff" strokeWidth=".025" />
                </svg>
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2 sm:mt-4">
            <button className={tool} onClick={() => setTurns((ts) => ts.map((t, i) => (i === selected ? { ...t, rot: t.rot + 1 } : t)))}>
              <RotateCw size={20} />
              {L('ঘোরাও', 'Turn')}
            </button>
            <button className={tool} onClick={() => setTurns((ts) => ts.map((t, i) => (i === selected ? { ...t, flip: !t.flip } : t)))}>
              <FlipHorizontal2 size={20} />
              {L('উল্টাও', 'Flip')}
            </button>
            <button className={tool} disabled={!placed.length} onClick={undo}>
              <Undo2 size={20} />
              {L('ফেরাও', 'Undo')}
            </button>
            <button className={tool} onClick={showHint}>
              <Lightbulb size={20} />
              {L('সাহায্য', 'Hint')}
            </button>
          </div>
        </aside>
      </div>
      {note && (
        <p role="status" className="text-center text-berry">
          {note === 'wrong'
            ? L('এখানে এই টুকরো বসে না। ঘুরিয়ে বা উল্টে দেখো, অথবা অন্য জায়গায় চাপো।', 'This piece does not fit there. Turn or flip it, or tap another spot.')
            : L('এই টুকরো এখন কোথাও বসে না। একটি টুকরো তুলে অন্যভাবে সাজাও।', 'This piece fits nowhere now. Lift a piece and try another way.')}
        </p>
      )}
    </div>
  )
}
