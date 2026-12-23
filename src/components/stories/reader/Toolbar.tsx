/**
 * The reader's tools: a floating vertical bar beside the book on a wide screen, a single row under it on a
 * phone. The chosen tool's colours, sizes and shapes open in a small panel next to it.
 */
import {
  ArrowUpRight,
  Check,
  Circle,
  Eraser,
  Hand,
  Highlighter,
  Minus,
  MessageSquarePlus,
  MousePointer2,
  PenLine,
  Redo2,
  Shapes,
  Square,
  Star,
  Sticker,
  Trash2,
  Type,
  Undo2,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import type { ShapeKind } from '../../../lib/stories/notes'
import { useT } from '../../../i18n/useT'
import { Emoji } from '../../Emoji'
import { HIGHLIGHTS, INKS, PEN_SIZES, SHAPES, STICKERS, type Tool, type ToolOptions } from './tools'

const SHAPE_ICON: Record<ShapeKind, LucideIcon> = { rect: Square, ellipse: Circle, line: Minus, arrow: ArrowUpRight, star: Star, tick: Check, cross: X }

type Props = {
  tool: Tool
  setTool: (t: Tool) => void
  opts: ToolOptions
  setOpts: (o: Partial<ToolOptions>) => void
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  onClearPage: () => void
  /** Text books: the highlighter snaps to words. */
  textBook: boolean
  vertical: boolean
}

export function Toolbar({ tool, setTool, opts, setOpts, canUndo, canRedo, onUndo, onRedo, onClearPage, textBook, vertical }: Props) {
  const { L } = useT()
  const [open, setOpen] = useState(true)
  // Choosing a tool opens its colours; tapping the chosen tool again folds them away.
  const choose = (id: Tool) => {
    if (id === tool) setOpen((o) => !o)
    else {
      setTool(id)
      setOpen(true)
    }
  }
  const tools: { id: Tool; icon: LucideIcon; label: string }[] = [
    { id: 'read', icon: Hand, label: L('পড়ো ও পাতা ওল্টাও', 'Read and turn pages') },
    { id: 'select', icon: MousePointer2, label: L('বেছে নাও ও সরাও', 'Select and move') },
    { id: 'highlight', icon: Highlighter, label: textBook ? L('শব্দ রাঙাও', 'Highlight words') : L('রং দিয়ে দাগাও', 'Highlighter') },
    { id: 'pen', icon: PenLine, label: L('কলম', 'Pen') },
    { id: 'shape', icon: Shapes, label: L('আকার', 'Shapes') },
    { id: 'text', icon: Type, label: L('লেখার বাক্স', 'Text box') },
    { id: 'note', icon: MessageSquarePlus, label: L('মন্তব্য', 'Comment') },
    { id: 'sticker', icon: Sticker, label: L('স্টিকার', 'Sticker') },
    { id: 'eraser', icon: Eraser, label: L('রাবার', 'Eraser') },
  ]
  const btn = (active: boolean) =>
    `flex size-10 shrink-0 items-center justify-center rounded-xl transition-all ${active ? 'bg-ink text-white shadow-md' : 'text-ink/75 hover:-translate-y-0.5 hover:bg-cream hover:text-ink'}`

  return (
    <div className={`story-toolbar relative flex ${vertical ? 'flex-col items-center' : 'max-w-full min-w-0 items-center'}`}>
      <div
        className={`drop-nav flex gap-1 rounded-2xl bg-white/90 p-1.5 shadow-lg ring-1 ring-ink/10 backdrop-blur ${vertical ? 'flex-col' : 'max-w-full overflow-x-auto'}`}
        role="toolbar"
        aria-orientation={vertical ? 'vertical' : 'horizontal'}
        aria-label={L('লেখার সরঞ্জাম', 'Marking tools')}
      >
        {tools.map(({ id, icon: Icon, label }) => (
          <button key={id} type="button" onClick={() => choose(id)} className={btn(tool === id)} aria-pressed={tool === id} title={label} aria-label={label}>
            <Icon size={19} />
          </button>
        ))}
        <span className={vertical ? 'my-0.5 h-px w-7 bg-ink/10' : 'mx-0.5 h-7 w-px shrink-0 bg-ink/10'} aria-hidden />
        <button type="button" onClick={onUndo} disabled={!canUndo} className={`${btn(false)} disabled:opacity-30`} title={L('আগের মতো', 'Undo')} aria-label={L('আগের মতো', 'Undo')}>
          <Undo2 size={19} />
        </button>
        <button type="button" onClick={onRedo} disabled={!canRedo} className={`${btn(false)} disabled:opacity-30`} title={L('আবার করো', 'Redo')} aria-label={L('আবার করো', 'Redo')}>
          <Redo2 size={19} />
        </button>
        <button type="button" onClick={onClearPage} className={btn(false)} title={L('এই পাতার সব দাগ মোছো', 'Clear this page')} aria-label={L('এই পাতার সব দাগ মোছো', 'Clear this page')}>
          <Trash2 size={19} />
        </button>
      </div>
      {open && <Options tool={tool} opts={opts} setOpts={setOpts} vertical={vertical} />}
    </div>
  )
}

/** The chosen tool's colours, sizes and kinds. */
function Options({ tool, opts, setOpts, vertical }: { tool: Tool; opts: ToolOptions; setOpts: (o: Partial<ToolOptions>) => void; vertical: boolean }) {
  const { L } = useT()
  if (tool === 'read' || tool === 'select') return null
  const swatch = (c: string, active: boolean, onClick: () => void, label: string) => (
    <button
      key={c}
      type="button"
      onClick={onClick}
      className={`size-7 shrink-0 rounded-full ring-2 transition-transform hover:scale-110 ${active ? 'ring-ink ring-offset-2' : 'ring-white'}`}
      style={{ background: c }}
      aria-label={label}
      aria-pressed={active}
    />
  )
  const chip = (active: boolean) => `flex h-8 min-w-8 shrink-0 items-center justify-center rounded-lg px-1.5 ${active ? 'bg-ink text-white' : 'bg-cream/70 text-ink/75 hover:bg-cream'}`
  const colors = tool === 'highlight' || tool === 'note' ? HIGHLIGHTS : INKS
  const colorKey = tool === 'highlight' || tool === 'note' ? 'hlColor' : 'inkColor'

  return (
    <div
      className={`absolute z-40 flex gap-2 rounded-2xl bg-white p-2.5 shadow-xl ring-1 ring-ink/10 ${vertical ? 'top-0 left-full ml-2 w-52 flex-col' : 'bottom-full left-1/2 mb-2 w-[min(22rem,92vw)] -translate-x-1/2 flex-col'}`}
    >
      {tool === 'sticker' ? (
        <div className="grid grid-cols-8 gap-1 sm:grid-cols-4">
          {STICKERS.map((s) => (
            <button key={s} type="button" onClick={() => setOpts({ sticker: s })} className={chip(opts.sticker === s)} aria-pressed={opts.sticker === s}>
              <Emoji char={s} size={22} />
            </button>
          ))}
        </div>
      ) : tool === 'eraser' ? (
        <div className="flex gap-1">
          <button type="button" onClick={() => setOpts({ eraseMode: 'whole' })} className={`${chip(opts.eraseMode === 'whole')} flex-1 text-xs font-bold`}>
            {L('পুরোটা মোছো', 'Whole mark')}
          </button>
          <button type="button" onClick={() => setOpts({ eraseMode: 'rub' })} className={`${chip(opts.eraseMode === 'rub')} flex-1 text-xs font-bold`}>
            {L('ঘষে মোছো', 'Rub out')}
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">{colors.map((c) => swatch(c, opts[colorKey] === c, () => setOpts({ [colorKey]: c }), c))}</div>
          {(tool === 'pen' || tool === 'shape' || tool === 'highlight') && (
            <div className="flex items-center gap-1">
              {PEN_SIZES.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setOpts({ penSize: s })}
                  className={chip(opts.penSize === s)}
                  aria-pressed={opts.penSize === s}
                  aria-label={L(['সরু', 'মাঝারি', 'মোটা'][i], ['Thin', 'Medium', 'Thick'][i])}
                >
                  <span className="rounded-full bg-current" style={{ width: 6 + i * 6, height: 6 + i * 6 }} />
                </button>
              ))}
            </div>
          )}
          {tool === 'shape' && (
            <>
              <div className="flex flex-wrap gap-1">
                {SHAPES.map((k) => {
                  const Icon = SHAPE_ICON[k]
                  return (
                    <button key={k} type="button" onClick={() => setOpts({ shape: k })} className={chip(opts.shape === k)} aria-pressed={opts.shape === k} aria-label={k}>
                      <Icon size={17} />
                    </button>
                  )
                })}
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-ink/70">
                <input type="checkbox" checked={opts.shapeFill} onChange={(e) => setOpts({ shapeFill: e.target.checked })} />
                {L('ভেতরে রং', 'Fill inside')}
              </label>
            </>
          )}
        </>
      )}
    </div>
  )
}
