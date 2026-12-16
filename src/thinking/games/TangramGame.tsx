import { useState } from 'react'
import './TangramGame.css'
import { FlipHorizontal2, Lightbulb, RotateCw } from 'lucide-react'
import { useT } from '../../i18n/useT'
import { freshPuzzle } from '../fresh'
import { figureSize, fitOf, makeTangram, fitsSlot, shapeOf, tangramLevel, tangramSig, tangramStars } from './tangram'
import type { GameProps } from './types'

export function TangramGame({ level, kidId, onFinish }: GameProps) {
  const { L, N } = useT()
  const [p] = useState(() => freshPuzzle(kidId, `tangram-${level}`, r => makeTangram(tangramLevel(level), r), tangramSig))
  const [placed, setPlaced] = useState<Record<number, number>>({})
  const [used, setUsed] = useState<number[]>([])
  const [selected, select] = useState(0)
  const [turns, setTurns] = useState(() => p.slots.map(s => p.upright ? fitOf(s.kind, s.pts) : { rot: 0, flip: false }))
  const [hints, setHints] = useState(0)
  const [hintSlot, setHintSlot] = useState<number | null>(null)
  const [wrong, setWrong] = useState(false)
  const size = figureSize(p.slots)
  const points = (pts: number[][]) => pts.map(p => p.join(',')).join(' ')
  const colors = ['#f59e0b', '#38bdf8', '#a78bfa', '#34d399', '#fb7185', '#fb923c', '#2dd4bf']
  // Previews fill their tiles, but a small piece still looks smaller than a big one: each tile is
  // scaled between the piece's own size and the largest piece of this puzzle.
  const reachOf = (i: number) => Math.max(...shapeOf(p.slots[i].kind, 0, false).map(([x, y]) => Math.hypot(x, y)))
  const most = Math.max(...p.slots.map((_, i) => reachOf(i)))
  const preview = (i: number) => {
    const pts = shapeOf(p.slots[i].kind, turns[i].rot, turns[i].flip)
    const r = Math.sqrt(reachOf(i) * most) + 0.04
    return { pts, box: `${-r} ${-r} ${2 * r} ${2 * r}` }
  }
  const place = (slot: number) => {
    if (slot in placed || used.includes(selected)) return
    const s = p.slots[slot], piece = p.slots[selected], t = turns[selected]
    if (!fitsSlot(piece.kind, t.rot, t.flip, s)) { setWrong(true); return }
    const usedNext = [...used, selected]
    setUsed(usedNext)
    const next = { ...placed, [slot]: selected }
    setPlaced(next); setWrong(false); setHintSlot(null)
    if (Object.keys(next).length === p.slots.length) onFinish(tangramStars(hints), L('ছবিটি সম্পূর্ণ!', 'Picture complete!'))
    else select(p.slots.findIndex((_, i) => !usedNext.includes(i)))
  }
  return <div className="tangram-root mx-auto w-full max-w-5xl space-y-3 sm:space-y-4">
    <p className="flex items-center justify-center gap-2 text-center text-xs leading-snug text-ink/75 sm:text-lg">
      <span>{L('একই মাপের ত্রিভুজ বদলে বসানো যায়। ত্রিভুজ নিজে ঘুরে মিলে যাবে।', 'Same-size triangles are interchangeable and turn to fit automatically.')}</span>
      <span className="shrink-0 rounded-full bg-white px-3 py-0.5 font-bold text-ink shadow">{N(Object.keys(placed).length)}/{N(p.slots.length)}</span>
    </p>
    <div className="tangram-main grid grid-cols-1 items-start gap-3 sm:gap-5 md:grid-cols-[minmax(0,1fr)_28rem]">
      <div className="tangram-stage flex justify-center rounded-3xl border border-ink/10 bg-white p-2 shadow-lg sm:p-5 md:sticky md:top-[calc(var(--topbar-h,4rem)+1rem)]">
        <svg viewBox={`-0.3 -0.3 ${size.w + .6} ${size.h + .6}`} className="tangram-board block h-[52dvh] w-full" aria-label={L('ট্যানগ্রাম ছায়া', 'Tangram shadow')}>
          {p.slots.map((s,i) => <polygon
            key={i} data-slot={i} data-placed={i in placed} points={points(s.pts)}
            fill={i in placed ? colors[placed[i]] : '#e2e8f0'}
            stroke={hintSlot === i ? '#8e6cf0' : p.outlines || i in placed ? '#fff' : '#e2e8f0'} strokeWidth={hintSlot === i ? ".08" : ".035"} strokeLinejoin="round"
            role="button" tabIndex={i in placed ? -1 : 0}
            aria-label={L(`স্থান ${N(i+1)}`, `Place ${i+1}`)}
            onClick={() => place(i)} onKeyDown={e => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); place(i) } }}
          />)}
        </svg>
      </div>
      <aside className="rounded-3xl bg-white p-2.5 shadow-lg sm:p-4">
        <h2 className="mb-2 text-center font-bold sm:mb-3">{L('টুকরো', 'Pieces')}</h2>
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">{p.slots.map((_,i) => {
          const shape = preview(i)
          return <button key={i} disabled={used.includes(i)} aria-pressed={selected===i}
            aria-label={L(`টুকরো ${N(i+1)}`, `Piece ${i+1}`)} onClick={() => { select(i); setHintSlot(null); setWrong(false) }}
            className={`tangram-piece aspect-square w-[min(4.5rem,calc((100%-1.5rem)/4))] rounded-2xl bg-cream p-1 transition disabled:opacity-25 sm:w-[calc((100%-1.5rem)/3)] sm:p-1.5 ${selected===i ? 'ring-3 ring-grape' : 'hover:bg-sky/10'}`}>
            <svg viewBox={shape.box} className="block h-full w-full" aria-hidden="true"><polygon points={points(shape.pts)} fill={colors[i]} stroke="#fff" strokeWidth=".025"/></svg>
          </button>
        })}</div>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:mt-4">
          <button className="lift flex flex-col items-center justify-center gap-0.5 rounded-xl bg-cream px-1 py-2 text-sm font-bold" onClick={() => setTurns(ts => ts.map((t,i) => i===selected ? {...t,rot:t.rot+1} : t))}><RotateCw size={20}/>{L('ঘোরাও', 'Turn')}</button>
          <button className="lift flex flex-col items-center justify-center gap-0.5 rounded-xl bg-cream px-1 py-2 text-sm font-bold" onClick={() => setTurns(ts => ts.map((t,i) => i===selected ? {...t,flip:!t.flip} : t))}><FlipHorizontal2 size={20}/>{L('উল্টাও', 'Flip')}</button>
          <button className="lift flex flex-col items-center justify-center gap-0.5 rounded-xl bg-cream px-1 py-2 text-sm font-bold" onClick={() => { setHintSlot(p.slots.findIndex((s, j) => !(j in placed) && s.kind === p.slots[selected].kind)); setHints(h=>h+1); setTurns(ts => ts.map((t,i) => i===selected ? fitOf(p.slots[i].kind,p.slots.find((s, j) => !(j in placed) && s.kind === p.slots[i].kind)!.pts) : t)); setWrong(false) }}><Lightbulb size={20}/>{L('সাহায্য', 'Hint')}</button>
        </div>
      </aside>
    </div>
    {wrong && <p role="status" className="text-center text-berry">{L('একই আকার ও মাপের স্থান বাছো। অন্য আকার হলে ঘুরিয়ে দেখো।', 'Choose a matching shape and size. Turn or flip other shapes to fit.')}</p>}
  </div>
}
