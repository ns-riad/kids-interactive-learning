import { useState } from 'react'
import { FlipHorizontal2, Lightbulb, RotateCw } from 'lucide-react'
import { useT } from '../../i18n/useT'
import { freshPuzzle } from '../fresh'
import { figureSize, fitOf, makeTangram, PIECE_COLORS, sameShape, shapeOf, slotCentre, tangramLevel, tangramSig, tangramStars } from './tangram'
import type { GameProps } from './types'

export function TangramGame({ level, kidId, onFinish }: GameProps) {
  const { L, N } = useT()
  const [p] = useState(() => freshPuzzle(kidId, `tangram-${level}`, r => makeTangram(tangramLevel(level), r), tangramSig))
  const [placed, setPlaced] = useState<number[]>([])
  const [used, setUsed] = useState<number[]>([])
  const [selected, select] = useState(0)
  const [turns, setTurns] = useState(() => p.slots.map(s => p.upright ? fitOf(s.kind, s.pts) : { rot: 0, flip: false }))
  const [hints, setHints] = useState(0)
  const [wrong, setWrong] = useState(false)
  const size = figureSize(p.slots)
  const points = (pts: number[][]) => pts.map(p => p.join(',')).join(' ')
  const place = (slot: number) => {
    if (placed.includes(slot)) return
    const s = p.slots[slot], piece = p.slots[selected], t = turns[selected]
    const [cx, cy] = slotCentre(s)
    if (s.kind !== piece.kind || !sameShape(shapeOf(piece.kind, t.rot, t.flip), s.pts.map(([x,y]) => [x-cx,y-cy]))) { setWrong(true); return }
    const usedNext = [...used, selected]
    setUsed(usedNext)
    const next = [...placed, slot]
    setPlaced(next); setWrong(false)
    if (next.length === p.slots.length) onFinish(tangramStars(hints), L('ছবিটি সম্পূর্ণ!', 'Picture complete!'))
    else select(p.slots.findIndex((_, i) => !usedNext.includes(i)))
  }
  return <div className="mx-auto max-w-xl space-y-3">
    <p className="text-center text-lg">{L('টুকরো বেছে ঘোরাও, তারপর ছায়ায় ছোঁও।', 'Choose a piece, turn it, then tap its place in the shadow.')} {N(placed.length)}/{N(p.slots.length)}</p>
    <svg viewBox={`-0.3 -0.3 ${size.w + .6} ${size.h + .6}`} className="mx-auto max-h-[45dvh] w-full rounded-3xl bg-white shadow" aria-label={L('ট্যানগ্রাম ছায়া', 'Tangram shadow')}>
      {p.slots.map((s,i) => <polygon key={i} points={points(s.pts)} fill={placed.includes(i) ? PIECE_COLORS[s.kind] : '#2b1a10'} stroke={p.outlines || placed.includes(i) ? 'white' : '#2b1a10'} strokeWidth=".025" role="button" tabIndex={placed.includes(i) ? -1 : 0} aria-label={L(`স্থান ${N(i+1)}`, `Place ${i+1}`)} onClick={() => place(i)} onKeyDown={e => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); place(i) } }} />)}
    </svg>
    <div className="flex flex-wrap justify-center gap-2">{p.slots.map((s,i) => <button key={i} disabled={used.includes(i)} aria-pressed={selected===i} aria-label={L(`টুকরো ${N(i+1)}`, `Piece ${i+1}`)} onClick={() => select(i)} className={`size-16 rounded-xl bg-white p-2 shadow disabled:opacity-20 ${selected===i ? 'ring-4 ring-grape' : ''}`}>
      <svg viewBox="-2 -2 4 4"><polygon points={points(shapeOf(s.kind, turns[i].rot, turns[i].flip))} fill={PIECE_COLORS[s.kind]} /></svg>
    </button>)}</div>
    <div className="flex flex-wrap justify-center gap-2">
      <button className="flex gap-2 rounded-full bg-white px-4 py-3 shadow" onClick={() => setTurns(ts => ts.map((t,i) => i===selected ? {...t,rot:t.rot+1} : t))}><RotateCw />{L('ঘোরাও', 'Turn')}</button>
      <button className="flex gap-2 rounded-full bg-white px-4 py-3 shadow" onClick={() => setTurns(ts => ts.map((t,i) => i===selected ? {...t,flip:!t.flip} : t))}><FlipHorizontal2 />{L('উল্টাও', 'Flip')}</button>
      <button className="flex gap-2 rounded-full bg-white px-4 py-3 shadow" onClick={() => { setHints(h=>h+1); setTurns(ts => ts.map((t,i) => i===selected ? fitOf(p.slots[i].kind,p.slots.find((s, j) => !placed.includes(j) && s.kind === p.slots[i].kind)!.pts) : t)); setWrong(false) }}><Lightbulb />{L('সাহায্য', 'Hint')}</button>
    </div>
    {wrong && <p role="status" className="text-center text-berry">{L('টুকরোটি ঘুরিয়ে বা অন্য স্থানে চেষ্টা করো।', 'Try turning the piece or choosing another place.')}</p>}
  </div>
}
