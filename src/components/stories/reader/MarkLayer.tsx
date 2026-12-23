/**
 * The marks on one page of a story book, and the drawing tools at work on it: highlighter (words on a text page,
 * a see-through marker on a picture or scan), pen, shapes, text boxes, comment pins, stickers, the eraser and
 * select-and-move. Every position is a fraction of the page (src/lib/stories/notes.ts).
 *
 * The layer lies over the whole page. With a drawing tool it stops the touches that would turn the page
 * (page-flip listens for mousedown and touchstart on the book), so drawing never turns a page.
 */
import { MessageSquare, Trash2, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { Emoji } from '../../Emoji'
import { hitMark, markBox, moveMark, round, rubInk, shapePath, simplify, topMarkAt } from '../../../lib/stories/geometry'
import { newMarkId, type HighlightMark, type Mark, type NoteMark, type TextMark } from '../../../lib/stories/notes'
import { useT } from '../../../i18n/useT'
import { stopFlip, useReader } from './tools'

type Pt = { x: number; y: number }

type Draft =
  | { kind: 'ink'; pts: number[]; tool: 'pen' | 'marker' }
  | { kind: 'shape'; from: Pt; to: Pt }
  | { kind: 'hl'; from: number; to: number }
  | { kind: 'move'; id: string; from: Pt; dx: number; dy: number }
  | { kind: 'erase' }

const VB = 1000
/** Reach of a tap or the eraser, in page widths. */
const REACH = 0.018

/** The word under a screen point on a text page (words carry data-w, their number on the page). */
/** Small steps around the finger, nearest first, so a start between two lines or two words still finds a word. */
const PROBES = [
  [0, 0],
  [0, -6],
  [0, 6],
  [-6, 0],
  [6, 0],
  [0, -12],
  [0, 12],
]
function wordAt(clientX: number, clientY: number, page: number): number | null {
  for (const [dx, dy] of PROBES)
    for (const el of document.elementsFromPoint(clientX + dx, clientY + dy)) {
      const w = (el as HTMLElement).closest?.('[data-w]') as HTMLElement | null
      if (w && Number(w.dataset.page) === page) return Number(w.dataset.w)
    }
  return null
}
function wordsText(page: number, from: number, to: number): string {
  const out: string[] = []
  for (let i = Math.min(from, to); i <= Math.max(from, to); i++) {
    const el = document.querySelector(`[data-page="${page}"][data-w="${i}"]`)
    if (el?.textContent) out.push(el.textContent)
  }
  return out.join(' ')
}

export function MarkLayer({ page, aspect, textPage }: { page: number; aspect: number; textPage: boolean }) {
  const r = useReader()
  const { L } = useT()
  const marks = r.notes.pages[page] ?? []
  const root = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const working = useRef<Mark[] | null>(null)
  const H = VB / aspect
  const drawing = r.tool !== 'read'

  // Stop page-flip seeing the touches of a drawing tool. Native listeners: React's own run too late, at the root.
  useEffect(() => {
    const el = root.current
    if (!el || !drawing) return
    const stop = (e: Event) => e.stopPropagation()
    el.addEventListener('mousedown', stop)
    el.addEventListener('touchstart', stop, { passive: true })
    return () => {
      el.removeEventListener('mousedown', stop)
      el.removeEventListener('touchstart', stop)
    }
  }, [drawing])

  const pos = (e: { clientX: number; clientY: number }): Pt => {
    const b = root.current!.getBoundingClientRect()
    return { x: Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y: Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)) }
  }
  const commit = (list: Mark[]) => r.setMarks(page, list)
  const add = (m: Mark) => commit([...marks, m])
  const at = () => Date.now()

  const eraseAt = (p: Pt, e: { clientX: number; clientY: number }) => {
    const list = working.current ?? marks
    let next: Mark[] = []
    let changed = false
    const word = textPage ? wordAt(e.clientX, e.clientY, page) : null
    for (const m of list) {
      if (m.t === 'hl') {
        if (word !== null && word >= Math.min(m.from, m.to) && word <= Math.max(m.from, m.to)) changed = true
        else next.push(m)
      } else if (m.t === 'ink' && r.opts.eraseMode === 'rub') {
        const pieces = rubInk(m.pts, p, REACH, aspect)
        if (pieces.length === 1 && pieces[0].length === m.pts.length) next.push(m)
        else {
          changed = true
          next = next.concat(pieces.map((pts, i) => ({ ...m, id: i ? newMarkId() : m.id, pts })))
        }
      } else if (hitMark(m, p, REACH, aspect)) changed = true
      else next.push(m)
    }
    if (changed) working.current = next
  }

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (!drawing || e.button > 0) return
    const p = pos(e)
    const t = r.tool
    // No mouse focus change after this touch, so a new text box or comment keeps the typing.
    e.preventDefault()
    if (t === 'text') {
      const m: TextMark & { id: string; at: number } = {
        t: 'text',
        id: newMarkId(),
        at: at(),
        x: round(Math.min(p.x, 0.7)),
        y: round(Math.min(p.y, 0.92)),
        w: 0.28,
        text: '',
        color: r.opts.inkColor,
        size: 0.032,
      }
      add(m)
      r.setEditing({ page, id: m.id })
      return
    }
    if (t === 'note') {
      const m: NoteMark & { id: string; at: number } = { t: 'note', id: newMarkId(), at: at(), x: round(p.x), y: round(p.y), text: '', color: r.opts.hlColor }
      add(m)
      r.setEditing({ page, id: m.id })
      return
    }
    if (t === 'sticker') {
      add({ t: 'sticker', id: newMarkId(), at: at(), x: round(p.x), y: round(p.y), s: 0.09, emoji: r.opts.sticker })
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    if (t === 'select') {
      const hit = topMarkAt(marks, p, REACH, aspect)
      r.select(hit ? { page, id: hit.id } : null)
      if (hit) setDraft({ kind: 'move', id: hit.id, from: p, dx: 0, dy: 0 })
    } else if (t === 'eraser') {
      working.current = null
      eraseAt(p, e)
      setDraft({ kind: 'erase' })
    } else if (t === 'highlight' && textPage) {
      const w = wordAt(e.clientX, e.clientY, page)
      if (w !== null) setDraft({ kind: 'hl', from: w, to: w })
      else setDraft({ kind: 'ink', pts: [p.x, p.y], tool: 'marker' })
    } else if (t === 'highlight' || t === 'pen') {
      setDraft({ kind: 'ink', pts: [p.x, p.y], tool: t === 'pen' ? 'pen' : 'marker' })
    } else if (t === 'shape') {
      setDraft({ kind: 'shape', from: p, to: p })
    }
  }

  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!draft) return
    const p = pos(e)
    if (draft.kind === 'ink') {
      const n = draft.pts.length
      const dx = p.x - draft.pts[n - 2],
        dy = (p.y - draft.pts[n - 1]) / aspect
      if (Math.hypot(dx, dy) > 0.002) setDraft({ ...draft, pts: [...draft.pts, p.x, p.y] })
    } else if (draft.kind === 'shape') setDraft({ ...draft, to: p })
    else if (draft.kind === 'hl') {
      const w = wordAt(e.clientX, e.clientY, page)
      if (w !== null && w !== draft.to) setDraft({ ...draft, to: w })
    } else if (draft.kind === 'move') setDraft({ ...draft, dx: p.x - draft.from.x, dy: p.y - draft.from.y })
    else if (draft.kind === 'erase') {
      eraseAt(p, e)
      setDraft({ kind: 'erase' }) // redraw with what is left
    }
  }

  const onUp = () => {
    const d = draft
    setDraft(null)
    if (!d) return
    if (d.kind === 'ink') {
      const marker = d.tool === 'marker'
      const w = marker ? Math.max(0.03, r.opts.penSize * 3) : r.opts.penSize
      const pts = d.pts.length === 2 ? [d.pts[0], d.pts[1], d.pts[0] + 0.0005, d.pts[1]] : simplify(d.pts, 0.0012, aspect)
      add({ t: 'ink', id: newMarkId(), at: at(), tool: d.tool, color: marker ? r.opts.hlColor : r.opts.inkColor, w, pts })
    } else if (d.kind === 'shape') {
      if (Math.abs(d.to.x - d.from.x) < 0.01 && Math.abs(d.to.y - d.from.y) < 0.01) return
      add({
        t: 'shape',
        id: newMarkId(),
        at: at(),
        kind: r.opts.shape,
        x1: round(d.from.x),
        y1: round(d.from.y),
        x2: round(d.to.x),
        y2: round(d.to.y),
        stroke: r.opts.inkColor,
        ...(r.opts.shapeFill && !['line', 'arrow', 'tick', 'cross'].includes(r.opts.shape) ? { fill: r.opts.inkColor } : {}),
        w: r.opts.penSize,
      })
    } else if (d.kind === 'hl') {
      const from = Math.min(d.from, d.to),
        to = Math.max(d.from, d.to)
      const m: HighlightMark & { id: string; at: number } = { t: 'hl', id: newMarkId(), at: at(), color: r.opts.hlColor, from, to, text: wordsText(page, from, to) }
      // A new highlight over old ones replaces the part it covers.
      commit([...marks.filter((x) => !(x.t === 'hl' && x.from >= from && x.to <= to)), m])
    } else if (d.kind === 'move') {
      if (Math.abs(d.dx) + Math.abs(d.dy) < 0.002) return
      commit(marks.map((m) => (m.id === d.id ? moveMark(m, round(d.dx), round(d.dy)) : m)))
    } else if (d.kind === 'erase') {
      if (working.current) commit(working.current)
      working.current = null
    }
  }

  // What is shown: the saved marks, with a mark being moved or rubbed out shown as it will be.
  let shown = working.current && draft?.kind === 'erase' ? working.current : marks
  if (draft?.kind === 'move') shown = shown.map((m) => (m.id === draft.id ? moveMark(m, draft.dx, draft.dy) : m))
  const sel = r.selected?.page === page ? shown.find((m) => m.id === r.selected!.id) : undefined

  const cursor = { read: 'auto', select: 'default', highlight: 'text', pen: 'crosshair', shape: 'crosshair', text: 'text', note: 'copy', sticker: 'copy', eraser: 'cell' }[r.tool]

  return (
    <div
      ref={root}
      className="story-marks absolute inset-0 z-10"
      style={{ pointerEvents: drawing ? 'auto' : 'none', touchAction: drawing ? 'none' : 'auto', cursor }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <svg className="absolute inset-0 size-full" viewBox={`0 0 ${VB} ${H}`} preserveAspectRatio="none" aria-hidden>
        {shown.map((m) => {
          if (m.t === 'ink')
            return (
              <polyline
                key={m.id}
                points={pairs(m.pts, H)}
                fill="none"
                stroke={m.color}
                strokeWidth={m.w * VB}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={m.tool === 'marker' ? 0.42 : 1}
                style={m.tool === 'marker' ? { mixBlendMode: 'multiply' } : undefined}
              />
            )
          if (m.t === 'shape')
            return (
              <path
                key={m.id}
                d={shapePath(m.kind, m.x1 * VB, m.y1 * H, m.x2 * VB, m.y2 * H)}
                fill={m.fill ?? 'none'}
                fillOpacity={m.fill ? 0.35 : undefined}
                stroke={m.stroke}
                strokeWidth={m.w * VB}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )
          return null
        })}
        {draft?.kind === 'ink' && (
          <polyline
            points={pairs(draft.pts, H)}
            fill="none"
            stroke={draft.tool === 'marker' ? r.opts.hlColor : r.opts.inkColor}
            strokeWidth={(draft.tool === 'marker' ? Math.max(0.03, r.opts.penSize * 3) : r.opts.penSize) * VB}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={draft.tool === 'marker' ? 0.42 : 1}
          />
        )}
        {draft?.kind === 'shape' && (
          <path
            d={shapePath(r.opts.shape, draft.from.x * VB, draft.from.y * H, draft.to.x * VB, draft.to.y * H)}
            fill={r.opts.shapeFill ? r.opts.inkColor : 'none'}
            fillOpacity={0.35}
            stroke={r.opts.inkColor}
            strokeWidth={r.opts.penSize * VB}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {sel && sel.t !== 'hl' && <SelectionFrame m={sel} aspect={aspect} H={H} />}
      </svg>

      {shown.map((m) => {
        if (m.t === 'sticker')
          return (
            <span
              key={m.id}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 drop-shadow"
              style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.s * 100}%`, aspectRatio: '1' }}
            >
              <Emoji char={m.emoji} size="100%" />
            </span>
          )
        if (m.t === 'text') return <TextBox key={m.id} page={page} m={m} />
        if (m.t === 'note') return <NotePin key={m.id} page={page} m={m} />
        return null
      })}
      {draft?.kind === 'hl' && <HighlightPreview page={page} from={draft.from} to={draft.to} color={r.opts.hlColor} />}
      {sel && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            commit(marks.filter((x) => x.id !== sel.id))
            r.select(null)
          }}
          className="absolute z-20 flex size-8 items-center justify-center rounded-full bg-white text-berry shadow-md ring-1 ring-ink/10 hover:bg-berry hover:text-white"
          style={selButtonPos(sel, aspect)}
          aria-label={L('মুছে ফেলো', 'Delete')}
          title={L('মুছে ফেলো', 'Delete')}
        >
          <Trash2 size={15} className="pointer-events-none" />
        </button>
      )}
    </div>
  )
}

const pairs = (pts: number[], H: number) => {
  const out: string[] = []
  for (let i = 0; i + 1 < pts.length; i += 2) out.push(`${(pts[i] * VB).toFixed(1)},${(pts[i + 1] * H).toFixed(1)}`)
  return out.join(' ')
}

function SelectionFrame({ m, aspect, H }: { m: Mark; aspect: number; H: number }) {
  const b = markBox(m, aspect)
  const pad = 6
  return (
    <rect x={b.x1 * VB - pad} y={b.y1 * H - pad} width={(b.x2 - b.x1) * VB + pad * 2} height={(b.y2 - b.y1) * H + pad * 2} fill="none" stroke="#4aa8ff" strokeWidth={3} strokeDasharray="10 7" rx={8} />
  )
}

function selButtonPos(m: Mark, aspect: number) {
  const b = markBox(m, aspect)
  return { left: `calc(${Math.min(0.96, b.x2) * 100}% - 1rem)`, top: `calc(${Math.max(0.03, b.y1) * 100}% - 1rem)` }
}

/** Words being highlighted, shown while the finger moves. */
function HighlightPreview({ page, from, to, color }: { page: number; from: number; to: number; color: string }) {
  const [boxes, setBoxes] = useState<DOMRect[]>([])
  const [origin, setOrigin] = useState<DOMRect | null>(null)
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const host = ref.current?.parentElement
    if (!host) return
    setOrigin(host.getBoundingClientRect())
    const out: DOMRect[] = []
    for (let i = Math.min(from, to); i <= Math.max(from, to); i++) {
      const el = document.querySelector(`[data-page="${page}"][data-w="${i}"]`)
      if (el) out.push(el.getBoundingClientRect())
    }
    setBoxes(out)
  }, [page, from, to])
  return (
    <span ref={ref} className="pointer-events-none absolute inset-0">
      {origin &&
        boxes.map((b, i) => (
          <span
            key={i}
            className="absolute rounded-[3px]"
            style={{ left: b.left - origin.left - 2, top: b.top - origin.top, width: b.width + 4, height: b.height, background: color, opacity: 0.5, mixBlendMode: 'multiply' }}
          />
        ))}
    </span>
  )
}

/** A text box on the page: typed into when new or tapped with the text tool, moved with select. */
function TextBox({ page, m }: { page: number; m: TextMark & { id: string; at: number } }) {
  const r = useReader()
  const { L } = useT()
  const editing = r.editing?.page === page && r.editing.id === m.id
  const [value, setValue] = useState(m.text)
  const marks = r.notes.pages[page] ?? []
  const save = () => {
    r.setEditing(null)
    const text = value.trim()
    if (!text)
      r.setMarks(
        page,
        marks.filter((x) => x.id !== m.id),
      )
    else if (text !== m.text)
      r.setMarks(
        page,
        marks.map((x) => (x.id === m.id ? { ...m, text } : x)),
      )
  }
  const style = { left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, color: m.color, fontSize: `${m.size * 100}cqh` }
  if (editing)
    return (
      <textarea
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') save()
        }}
        placeholder={L('এখানে লেখো', 'Type here')}
        rows={2}
        ref={stopFlip}
        className="story-textbox absolute z-20 resize rounded-md border-2 border-dashed border-sky-400 bg-white/90 p-1 leading-snug font-bold outline-none"
        style={style}
      />
    )
  return (
    <div
      className="story-textbox pointer-events-auto absolute leading-snug font-bold break-words whitespace-pre-wrap"
      style={{ ...style, pointerEvents: r.tool === 'text' ? 'auto' : 'none' }}
      onPointerDown={(e) => {
        if (r.tool !== 'text') return
        e.stopPropagation()
        setValue(m.text)
        r.setEditing({ page, id: m.id })
      }}
    >
      {m.text}
    </div>
  )
}

/** A comment pin. Tapping it opens the note and its replies; a grown-up can answer. */
function NotePin({ page, m }: { page: number; m: NoteMark & { id: string; at: number } }) {
  const r = useReader()
  const { L } = useT()
  const editing = r.editing?.page === page && r.editing.id === m.id
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(m.text)
  const [reply, setReply] = useState('')
  const [grown, setGrown] = useState(false)
  const marks = r.notes.pages[page] ?? []
  const show = editing || open
  const update = (next: NoteMark & { id: string; at: number }) =>
    r.setMarks(
      page,
      marks.map((x) => (x.id === m.id ? next : x)),
    )
  const close = () => {
    if (editing) {
      r.setEditing(null)
      const t = text.trim()
      if (!t && !m.replies?.length) {
        r.setMarks(
          page,
          marks.filter((x) => x.id !== m.id),
        )
        return
      }
      if (t !== m.text) update({ ...m, text: t })
    }
    setOpen(false)
  }
  const sendReply = () => {
    const t = reply.trim()
    if (!t) return
    update({ ...m, replies: [...(m.replies ?? []), { text: t, at: Date.now(), by: grown ? 'grown' : 'kid' }] })
    setReply('')
  }
  const left = m.x > 0.55
  return (
    <>
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={() => (show ? close() : setOpen(true))}
        className="pointer-events-auto absolute z-20 flex size-7 -translate-x-1/2 -translate-y-full items-center justify-center rounded-full rounded-bl-none text-ink shadow-md ring-2 ring-white transition-transform hover:scale-110"
        style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, background: m.color }}
        aria-label={L('মন্তব্য', 'Comment')}
        title={m.text || L('মন্তব্য', 'Comment')}
      >
        <MessageSquare size={14} className="pointer-events-none" />
        {!!m.replies?.length && (
          <span className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-grape text-[0.6rem] font-extrabold text-white">{m.replies.length}</span>
        )}
      </button>
      {show && (
        <div
          ref={stopFlip}
          className="pointer-events-auto absolute z-30 w-[min(15rem,70%)] rounded-2xl bg-white p-2.5 text-left text-sm text-ink shadow-xl ring-1 ring-ink/10"
          style={{ top: `calc(${m.y * 100}% + 0.25rem)`, ...(left ? { right: `${(1 - m.x) * 100}%` } : { left: `${m.x * 100}%` }) }}
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
        >
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs font-extrabold text-ink/60">{L('মন্তব্য', 'Comment')}</span>
            <span className="flex gap-1">
              <button
                type="button"
                onClick={() =>
                  r.setMarks(
                    page,
                    marks.filter((x) => x.id !== m.id),
                  )
                }
                className="flex size-6 items-center justify-center rounded-full text-ink/50 hover:bg-berry/10 hover:text-berry"
                aria-label={L('মন্তব্য মুছে ফেলো', 'Delete comment')}
              >
                <Trash2 size={13} />
              </button>
              <button type="button" onClick={close} className="flex size-6 items-center justify-center rounded-full text-ink/50 hover:bg-ink/10" aria-label={L('বন্ধ করো', 'Close')}>
                <X size={14} />
              </button>
            </span>
          </div>
          {editing ? (
            <textarea
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              onBlur={() => {
                const t = text.trim()
                if (t && t !== m.text) update({ ...m, text: t })
              }}
              placeholder={L('কী মনে হলো লেখো…', 'What did you think…')}
              rows={3}
              className="w-full resize-none rounded-xl bg-cream/70 p-2 outline-none focus:ring-2 focus:ring-sky-300"
            />
          ) : (
            <p className="rounded-xl bg-cream/70 p-2 whitespace-pre-wrap">{m.text || L('(খালি)', '(empty)')}</p>
          )}
          {!!m.replies?.length && (
            <ul className="mt-1.5 flex max-h-32 flex-col gap-1 overflow-y-auto">
              {m.replies.map((rp, i) => (
                <li key={i} className={`rounded-xl px-2 py-1 ${rp.by === 'grown' ? 'bg-grape/10' : 'bg-sky-50'}`}>
                  <span className="text-[0.7rem] font-extrabold text-ink/55">{rp.by === 'grown' ? L('বড়দের উত্তর', 'Grown-up') : L('আমি', 'Me')}</span>
                  <p className="whitespace-pre-wrap">{rp.text}</p>
                </li>
              ))}
            </ul>
          )}
          {!editing && (
            <div className="mt-1.5 flex flex-col gap-1">
              <div className="flex gap-1">
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') sendReply()
                  }}
                  placeholder={L('উত্তর লেখো', 'Write a reply')}
                  className="min-w-0 flex-1 rounded-full bg-cream/70 px-3 py-1 outline-none focus:ring-2 focus:ring-sky-300"
                />
                <button type="button" onClick={sendReply} className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white hover:bg-grape">
                  {L('পাঠাও', 'Send')}
                </button>
              </div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-ink/60">
                <input type="checkbox" checked={grown} onChange={(e) => setGrown(e.target.checked)} />
                {L('বড়রা উত্তর দিচ্ছেন', 'A grown-up is replying')}
              </label>
            </div>
          )}
        </div>
      )}
    </>
  )
}
