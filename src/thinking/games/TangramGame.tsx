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
  const preview = (i: number) => {
    const pts = shapeOf(p.slots[i].kind, turns[i].rot, turns[i].flip)
    return { pts, box: '-1.8 -1.8 3.6 3.6' }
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
  return <div className="mx-auto max-w-5xl space-y-4">
    <p className="text-center text-lg">{L('একই মাপের ত্রিভুজ বদলে বসানো যায়। ত্রিভুজ নিজে ঘুরে মিলে যাবে।', 'Same-size triangles are interchangeable and turn to fit automatically.')} {N(Object.keys(placed).length)}/{N(p.slots.length)}</p>
    <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
      <div className="sm:sticky sm:top-[calc(var(--topbar-h,4rem)+1rem)] rounded-3xl border border-ink/10 bg-white p-3 shadow-lg sm:p-6">
        <svg viewBox={`-0.3 -0.3 ${size.w + .6} ${size.h + .6}`} className="tangram-board block max-h-[65dvh] w-full" aria-label={L('ট্যানগ্রাম ছায়া', 'Tangram shadow')}>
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
      <aside className="rounded-3xl bg-white p-2 shadow-lg sm:p-3">
        <h2 className="mb-3 text-center font-bold">{L('টুকরো', 'Pieces')}</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-2">{p.slots.map((_,i) => {
          const shape = preview(i)
          return <button key={i} disabled={used.includes(i)} aria-pressed={selected===i}
            aria-label={L(`টুকরো ${N(i+1)}`, `Piece ${i+1}`)} onClick={() => { select(i); setHintSlot(null); setWrong(false) }}
            className={`aspect-square w-full rounded-2xl bg-cream p-2 transition disabled:opacity-25 sm:p-3 ${selected===i ? 'ring-2 ring-grape' : 'hover:bg-sky/10'}`}>
            <svg viewBox={shape.box} className="block h-full w-full" aria-hidden="true"><polygon points={points(shape.pts)} fill={colors[i]} stroke="#fff" strokeWidth=".025"/></svg>
          </button>
        })}</div>
        <div className="mt-4 flex flex-col gap-2">
          <button className="flex flex-wrap items-center justify-center gap-1 rounded-xl bg-cream p-2 text-sm font-bold" onClick={() => setTurns(ts => ts.map((t,i) => i===selected ? {...t,rot:t.rot+1} : t))}><RotateCw size={20}/>{L('ঘোরাও', 'Turn')}</button>
          <button className="flex flex-wrap items-center justify-center gap-1 rounded-xl bg-cream p-2 text-sm font-bold" onClick={() => setTurns(ts => ts.map((t,i) => i===selected ? {...t,flip:!t.flip} : t))}><FlipHorizontal2 size={20}/>{L('উল্টাও', 'Flip')}</button>
          <button className="flex flex-wrap items-center justify-center gap-1 rounded-xl bg-cream p-2 text-sm font-bold" onClick={() => { setHintSlot(p.slots.findIndex((s, j) => !(j in placed) && s.kind === p.slots[selected].kind)); setHints(h=>h+1); setTurns(ts => ts.map((t,i) => i===selected ? fitOf(p.slots[i].kind,p.slots.find((s, j) => !(j in placed) && s.kind === p.slots[i].kind)!.pts) : t)); setWrong(false) }}><Lightbulb size={20}/>{L('সাহায্য', 'Hint')}</button>
        </div>
      </aside>
    </div>
    {wrong && <p role="status" className="text-center text-berry">{L('একই আকার ও মাপের স্থান বাছো। অন্য আকার হলে ঘুরিয়ে দেখো।', 'Choose a matching shape and size. Turn or flip other shapes to fit.')}</p>}
  </div>
}
