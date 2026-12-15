import { Brush, Eraser, PaintBucket, Trash2, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { pageUrl } from '../content/curriculum'
import type { Book } from '../content/curriculum/types'
import { useT } from '../i18n/useT'
import { deleteDrawing, drawingKey, loadDrawing, saveDrawing } from '../lib/drawings'
import { floodFill, hexToRgb } from '../lib/floodFill'
import { useProgress } from '../lib/progress/ProgressContext'
import { playCorrect } from '../lib/sfx'

const COLORS = [
  '#e53935', '#ff8a3d', '#ffcf4a', '#3bb273', '#1b5e20', '#4aa8ff',
  '#1e3a8a', '#8e6cf0', '#f06292', '#8d5524', '#9e9e9e', '#212121',
]
const SIZES = [10, 22, 40]
type Tool = 'brush' | 'fill' | 'eraser'
const UNDO_LIMIT = 10

/**
 * Draw and colour on a book page. The paint layer lies on top of the page with "multiply"
 * blending, so the printed black outlines always stay visible over the colours.
 * The drawing is saved for each child and page.
 */
export function PageDrawing({ book, page }: { book: Book; page: number }) {
  const { L } = useT()
  const { activeId } = useProgress()
  const key = drawingKey(activeId ?? 'guest', book.id, page)
  const paintRef = useRef<HTMLCanvasElement>(null)
  const pagePixels = useRef<{ data: Uint8ClampedArray; w: number; h: number } | null>(null)
  const undo = useRef<ImageData[]>([])
  const last = useRef<{ x: number; y: number } | null>(null)
  const saveTimer = useRef<number | undefined>(undefined)
  const [ready, setReady] = useState(false)
  const [tool, setTool] = useState<Tool>('fill')
  const [color, setColor] = useState(COLORS[0])
  const [size, setSize] = useState(SIZES[1])
  const [canUndo, setCanUndo] = useState(false)

  // Load the page (for the outlines) and the saved drawing. The parent keys this component
  // by page, so state starts fresh for each page.
  useEffect(() => {
    let cancelled = false
    const img = new Image()
    img.src = pageUrl(book, page)
    img.onload = async () => {
      if (cancelled || !paintRef.current) return
      const w = img.naturalWidth
      const h = img.naturalHeight
      const off = document.createElement('canvas')
      off.width = w
      off.height = h
      const o = off.getContext('2d', { willReadFrequently: true })!
      o.drawImage(img, 0, 0)
      pagePixels.current = { data: o.getImageData(0, 0, w, h).data, w, h }
      const c = paintRef.current
      c.width = w
      c.height = h
      const saved = await loadDrawing(key)
      if (cancelled) return
      if (saved) {
        const bmp = await createImageBitmap(saved)
        c.getContext('2d')!.drawImage(bmp, 0, 0)
      }
      setReady(true)
    }
    return () => {
      cancelled = true
    }
  }, [book, page, key])

  const ctx = () => paintRef.current!.getContext('2d', { willReadFrequently: true })!

  const scheduleSave = useCallback(() => {
    window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      paintRef.current?.toBlob((b) => b && void saveDrawing(key, b), 'image/png')
    }, 500)
  }, [key])
  useEffect(() => () => window.clearTimeout(saveTimer.current), [])

  const pushUndo = () => {
    const c = paintRef.current!
    undo.current.push(ctx().getImageData(0, 0, c.width, c.height))
    if (undo.current.length > UNDO_LIMIT) undo.current.shift()
    setCanUndo(true)
  }

  const toCanvas = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = paintRef.current!
    const r = c.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height }
  }

  const stroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const g = ctx()
    g.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
    g.strokeStyle = color
    g.lineWidth = size
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(from.x, from.y)
    g.lineTo(to.x, to.y)
    g.stroke()
  }

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!ready) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = toCanvas(e)
    pushUndo()
    if (tool === 'fill') {
      const pg = pagePixels.current!
      const c = paintRef.current!
      const img = ctx().getImageData(0, 0, c.width, c.height)
      const n = floodFill(pg.data, img.data, pg.w, pg.h, Math.round(p.x), Math.round(p.y), hexToRgb(color))
      if (n > 0) {
        ctx().putImageData(img, 0, 0)
        playCorrect()
        scheduleSave()
      } else {
        undo.current.pop()
        setCanUndo(undo.current.length > 0)
      }
      return
    }
    last.current = p
    stroke(p, { x: p.x + 0.1, y: p.y + 0.1 })
  }

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return
    const p = toCanvas(e)
    stroke(last.current, p)
    last.current = p
  }

  const up = () => {
    if (last.current) scheduleSave()
    last.current = null
  }

  const doUndo = () => {
    const prev = undo.current.pop()
    if (prev) {
      ctx().putImageData(prev, 0, 0)
      scheduleSave()
    }
    setCanUndo(undo.current.length > 0)
  }

  const clear = () => {
    if (!confirm(L('পুরো ছবিটা মুছে ফেলবে?', 'Erase the whole drawing?'))) return
    pushUndo()
    const c = paintRef.current!
    ctx().clearRect(0, 0, c.width, c.height)
    void deleteDrawing(key)
  }

  const toolBtn = (t: Tool, icon: ReactNode, label: string) => (
    <button
      onClick={() => setTool(t)}
      aria-label={label}
      title={label}
      aria-pressed={tool === t}
      className={`lift flex h-12 items-center gap-1 rounded-full px-3 text-base font-bold shadow ${tool === t ? 'bg-ink text-white' : 'bg-white'}`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  )

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {toolBtn('fill', <PaintBucket size={22} />, L('রং ঢালি', 'Fill'))}
        {toolBtn('brush', <Brush size={22} />, L('তুলি', 'Brush'))}
        {toolBtn('eraser', <Eraser size={22} />, L('রাবার', 'Eraser'))}
        {tool !== 'fill' && (
          <span className="flex items-center gap-1 rounded-full bg-white px-2 py-1 shadow">
            {SIZES.map((s) => (
              <button
                key={s}
                onClick={() => setSize(s)}
                aria-label={`${s}`}
                className={`flex h-10 w-10 items-center justify-center rounded-full ${size === s ? 'bg-cream ring-2 ring-ink' : ''}`}
              >
                <span className="rounded-full bg-ink" style={{ width: s / 2.4 + 4, height: s / 2.4 + 4 }} />
              </button>
            ))}
          </span>
        )}
        <button onClick={doUndo} disabled={!canUndo} aria-label={L('আগের মতো', 'Undo')} title={L('আগের মতো', 'Undo')} className="lift flex h-12 w-12 items-center justify-center rounded-full bg-white shadow disabled:opacity-30">
          <Undo2 size={22} />
        </button>
        <button onClick={clear} aria-label={L('সব মুছি', 'Clear')} title={L('সব মুছি', 'Clear')} className="lift flex h-12 w-12 items-center justify-center rounded-full bg-white text-berry shadow">
          <Trash2 size={22} />
        </button>
      </div>
      <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label={L('রং', 'Colour')}>
        {COLORS.map((c) => (
          <button
            key={c}
            role="radio"
            aria-checked={color === c}
            aria-label={c}
            onClick={() => {
              setColor(c)
              if (tool === 'eraser') setTool('brush')
            }}
            className={`h-10 w-10 rounded-full shadow transition-transform ${color === c ? 'scale-125 ring-4 ring-white outline-2 outline-ink' : 'hover:scale-110'}`}
            style={{ background: c }}
          />
        ))}
      </div>
      <div className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-md">
        <img src={pageUrl(book, page)} alt="" draggable={false} className="block w-full select-none" />
        <canvas
          ref={paintRef}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className={`absolute inset-0 h-full w-full ${tool === 'fill' ? 'cursor-cell' : 'cursor-crosshair'}`}
          style={{ mixBlendMode: 'multiply', touchAction: 'none' }}
        />
        {!ready && <div className="absolute inset-0 flex items-center justify-center bg-white/60 text-xl font-bold">{L('লোড হচ্ছে...', 'Loading...')}</div>}
      </div>
      <p className="text-center text-base text-ink/60">
        {tool === 'fill'
          ? L('যে জায়গায় রং দিতে চাও সেখানে ছুঁয়ে দাও। ফুটকি দেওয়া দাগ থাকলে আগে তুলি দিয়ে দাগের উপর আঁকো।', 'Tap a space to colour it. If the outline is dotted, trace it with the brush first.')
          : L('আঙুল দিয়ে আঁকো।', 'Draw with your finger.')}
      </p>
    </div>
  )
}
