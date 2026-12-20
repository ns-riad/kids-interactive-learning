import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { Brush, Eraser, PaintBucket, Printer, Redo2, Shapes, Sparkles, Spline, Trash2, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { pageUrl } from '../content/curriculum'
import type { Book } from '../content/curriculum/types'
import { useT } from '../i18n/useT'
import { deleteDrawing, drawingKey, loadDrawing, saveDrawing } from '../lib/drawings'
import { eraseObject, floodFill, hexToRgb } from '../lib/floodFill'
import { printPicture } from '../lib/printDrawing'
import { useKid, useProgress } from '../lib/progress/ProgressContext'
import { playCorrect } from '../lib/sfx'
import { traceDone, traceOffLine, traceProgress, traceScore, type TraceStroke } from '../lib/trace'
import { useCelebrate } from './Celebrate'

const COLORS = ['#e53935', '#ff8a3d', '#ffcf4a', '#3bb273', '#1b5e20', '#4aa8ff', '#1e3a8a', '#8e6cf0', '#f06292', '#8d5524', '#9e9e9e', '#212121']
const SIZES = [10, 22, 40]
/** Trace: a brush that also checks how well the strokes follow the page's dotted lines. */
type Tool = 'brush' | 'fill' | 'eraser' | 'trace'
/** Stroke: rub out where the finger goes. Object: touch or rub over a shape or line to remove all of it. */
type EraseMode = 'stroke' | 'object'
const UNDO_LIMIT = 15
const TAP_SLOP = 8 // CSS pixels
/** How much line (a share of the page height) to trace before "Well done!". */
const TRACE_LENGTH = 0.15

/**
 * Draw and colour on a book page. The paint layer lies on top of the page with "multiply"
 * blending, so the printed black outlines always stay visible over the colours.
 * The drawing is saved for each child and page.
 */
export function PageDrawing({ book, page, overlay }: { book: Book; page: number; overlay?: ReactNode }) {
  const { L, N, pick } = useT()
  const { activeId } = useProgress()
  const kid = useKid()
  const celebrate = useCelebrate()
  const key = drawingKey(activeId ?? 'guest', book.id, page)
  const paintRef = useRef<HTMLCanvasElement>(null)
  const pagePixels = useRef<{
    data: Uint8ClampedArray
    w: number
    h: number
  } | null>(null)
  const undo = useRef<ImageData[]>([])
  const redo = useRef<ImageData[]>([])
  const last = useRef<{ x: number; y: number } | null>(null)
  /** Fill acts on a tap, so a finger that scrolls the page paints nothing. */
  const tap = useRef<{ id: number; x: number; y: number } | null>(null)
  const saveTimer = useRef<number | undefined>(undefined)
  const [ready, setReady] = useState(false)
  const [tool, setTool] = useState<Tool>(() =>
    window.matchMedia('(width < 40rem), (pointer: coarse) and (height < 32rem) and (width < 64rem)').matches ? 'brush' : 'fill',
  )
  const [color, setColor] = useState(COLORS[0])
  const [size, setSize] = useState(SIZES[1])
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [eraseMode, setEraseMode] = useState<EraseMode>('stroke')
  /** Phones: the colours open from one swatch, to keep the toolbar to one row. */
  const [palette, setPalette] = useState(false)
  const tapTool = tool === 'fill'
  const objectErase = tool === 'eraser' && eraseMode === 'object'
  /** Whether this touch of the whole-shape eraser removed anything (else no undo step). */
  const erased = useRef(false)
  /** Strokes made with the trace tool since the last "Well done!". */
  const traced = useRef<TraceStroke[]>([])
  const [trace, setTrace] = useState<{ progress: number; offLine: boolean } | null>(null)
  const [wellDone, setWellDone] = useState(false)
  const wellDoneTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(wellDoneTimer.current), [])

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
        // A copy from the account may be smaller (shrunk to fit): stretch it to the page.
        c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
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

  const snapshot = () => {
    const c = paintRef.current!
    return ctx().getImageData(0, 0, c.width, c.height)
  }
  /** Before every change: remember the picture, and forget the redo steps. */
  const pushUndo = () => {
    undo.current.push(snapshot())
    if (undo.current.length > UNDO_LIMIT) undo.current.shift()
    redo.current = []
    setCanUndo(true)
    setCanRedo(false)
  }
  /** A tap that changed nothing should not leave an undo step behind. */
  const dropUndo = () => {
    undo.current.pop()
    setCanUndo(undo.current.length > 0)
  }

  const toCanvas = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = paintRef.current!
    const r = c.getBoundingClientRect()
    return {
      x: ((e.clientX - r.left) / r.width) * c.width,
      y: ((e.clientY - r.top) / r.height) * c.height,
    }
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
    if (!e.isPrimary) {
      tap.current = null
      return
    }
    if (!ready) return
    if (palette) {
      setPalette(false)
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    if (tapTool) {
      tap.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
      return
    }
    const p = toCanvas(e)
    pushUndo()
    last.current = p
    if (objectErase) {
      erased.current = eraseShapeAt(p)
      return
    }
    if (tool === 'trace') traced.current.push({ r: size / 2, pts: [p] })
    stroke(p, { x: p.x + 0.1, y: p.y + 0.1 })
  }

  /** Whole-shape eraser: removes the shape under (or near) this point. */
  const eraseShapeAt = (p: { x: number; y: number }) => {
    const c = paintRef.current!
    const img = ctx().getImageData(0, 0, c.width, c.height)
    const reach = Math.round((c.width / c.getBoundingClientRect().width) * 14)
    if (eraseObject(img.data, c.width, c.height, Math.round(p.x), Math.round(p.y), reach) === 0) return false
    ctx().putImageData(img, 0, 0)
    return true
  }

  /** A tap with the fill or whole-shape tool. */
  const tapAt = (e: PointerEvent<HTMLCanvasElement>) => {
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
      } else dropUndo()
    }
  }

  const withinTap = (e: PointerEvent<HTMLCanvasElement>) => {
    const t = tap.current
    return t && t.id === e.pointerId && Math.hypot(e.clientX - t.x, e.clientY - t.y) < TAP_SLOP
  }

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    // A drag that returns to its starting point must still count as a drag.
    if (tap.current && !withinTap(e)) tap.current = null
    if (!e.isPrimary || !last.current) return
    const p = toCanvas(e)
    // Rubbing with the whole-shape eraser removes every shape the finger passes over.
    if (objectErase) {
      if (eraseShapeAt(p)) erased.current = true
    } else {
      stroke(last.current, p)
      if (tool === 'trace') traced.current[traced.current.length - 1]?.pts.push(p)
    }
    last.current = p
  }

  const finish = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!e.isPrimary) return
    if (e.type === 'pointerup' && withinTap(e)) tapAt(e)
    tap.current = null
    if (last.current) {
      if (objectErase && !erased.current) dropUndo()
      else scheduleSave()
      if (tool === 'trace') checkTrace(true)
    }
    erased.current = false
    last.current = null
  }

  /** Scores the traced strokes; `cheer` lets a finished trace celebrate (only after a stroke). */
  const checkTrace = (cheer: boolean) => {
    const pg = pagePixels.current
    const c = paintRef.current
    if (!pg || !c || !traced.current.length) return
    const paint = ctx().getImageData(0, 0, c.width, c.height).data
    const score = traceScore(pg.data, paint, pg.w, pg.h, traced.current)
    const need = pg.h * TRACE_LENGTH
    if (cheer && traceDone(score, need)) {
      traced.current = []
      setTrace({ progress: 1, offLine: false })
      // One star the first time a page is traced; after that a cheer only.
      const id = `trace:${book.id}:${page}`
      if (!kid.stars[id]) celebrate(id)
      else {
        playCorrect()
        void confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 }, colors: ['#ffcf4a', '#ff8a3d', '#3bb273', '#4aa8ff', '#e0526b', '#8e6cf0'], disableForReducedMotion: true })
      }
      setWellDone(true)
      window.clearTimeout(wellDoneTimer.current)
      wellDoneTimer.current = window.setTimeout(() => {
        setWellDone(false)
        if (!traced.current.length) setTrace({ progress: 0, offLine: false })
      }, 2600)
      return
    }
    setTrace({ progress: traceProgress(score, need), offLine: traceOffLine(score) })
  }

  const doUndo = () => {
    const prev = undo.current.pop()
    if (prev) {
      redo.current.push(snapshot())
      ctx().putImageData(prev, 0, 0)
      scheduleSave()
      checkTrace(false)
    }
    setCanUndo(undo.current.length > 0)
    setCanRedo(redo.current.length > 0)
  }

  const doRedo = () => {
    const next = redo.current.pop()
    if (next) {
      undo.current.push(snapshot())
      ctx().putImageData(next, 0, 0)
      scheduleSave()
      checkTrace(false)
    }
    setCanUndo(undo.current.length > 0)
    setCanRedo(redo.current.length > 0)
  }

  const clear = () => {
    if (!confirm(L('পুরো ছবিটা মুছে ফেলবে?', 'Erase the whole drawing?'))) return
    pushUndo()
    const c = paintRef.current!
    ctx().clearRect(0, 0, c.width, c.height)
    void deleteDrawing(key)
    traced.current = []
    if (trace) setTrace({ progress: 0, offLine: false })
  }

  const print = () => {
    const c = paintRef.current
    if (c && ready) void printPicture(book, page, c, `${pick(book.title)} · ${L(`পৃষ্ঠা ${N(page)}`, `Page ${page}`)}`)
  }

  const round = 'lift flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow sm:h-11 sm:w-11'
  const toolBtn = (t: Tool, icon: ReactNode, label: string) => (
    <button
      onClick={() => {
        setPalette(false)
        setTool(t)
        if (t === 'trace' && tool !== 'trace') {
          traced.current = []
          setTrace({ progress: 0, offLine: false })
        }
      }}
      data-tool={t}
      aria-label={label}
      title={label}
      aria-pressed={tool === t}
      className={`${round} ${tool === t ? 'bg-ink text-white' : 'bg-white'}`}
    >
      {icon}
    </button>
  )
  const sized = tool === 'brush' || tool === 'trace' || (tool === 'eraser' && eraseMode === 'stroke')
  const colours = COLORS.map((c) => (
    <button
      key={c}
      role="radio"
      aria-checked={color === c}
      aria-label={c}
      onClick={() => {
        setColor(c)
        setPalette(false)
        if (tool === 'eraser') setTool('brush')
      }}
      className={`h-9 w-9 shrink-0 rounded-full shadow transition-transform ${color === c ? 'scale-110 ring-4 ring-white outline-2 outline-ink' : 'hover:scale-110'}`}
      style={{ background: c }}
    />
  ))

  return (
    <div className="book-drawing flex flex-col gap-2">
      <div className="drawing-panel contents">
        <div className="drawing-tools sticky top-[var(--topbar-h,4rem)] z-10 rounded-3xl bg-cream/90 p-1.5 shadow-sm backdrop-blur">
          <div className="drawing-row flex items-center justify-center gap-1 overflow-x-auto sm:gap-2">
            {toolBtn('brush', <Brush size={20} />, L('তুলি', 'Brush'))}
            {toolBtn('fill', <PaintBucket size={20} />, L('রং ঢালি', 'Fill'))}
            {toolBtn('eraser', <Eraser size={20} />, L('রাবার', 'Eraser'))}
            {toolBtn('trace', <Spline size={20} />, L('দাগ বুলাই', 'Trace'))}
            <span className="mx-0.5 h-6 w-px shrink-0 bg-ink/15" />
            {tool !== 'eraser' && (
              <button
                onClick={() => setPalette((o) => !o)}
                aria-label={L('রং বাছো', 'Choose a colour')}
                aria-expanded={palette}
                className={`drawing-swatch ${round} bg-white sm:hidden`}
              >
                <span className="h-6 w-6 rounded-full ring-2 ring-ink/20" style={{ background: color }} />
              </button>
            )}
            {tool === 'eraser' && (
              <span role="radiogroup" aria-label={L('কীভাবে মুছবে', 'How to erase')} className="drawing-erase flex shrink-0 items-center gap-0.5 rounded-full bg-white p-0.5 shadow">
                {(
                  [
                    ['stroke', <Eraser key="s" size={18} />, L('ঘষে মুছি', 'Rub out'), L('ঘষে', 'Rub')],
                    ['object', <Shapes key="o" size={18} />, L('পুরোটা মুছি', 'Whole shape'), L('পুরোটা', 'Whole')],
                  ] as const
                ).map(([m, icon, label, short]) => (
                  <button
                    key={m}
                    role="radio"
                    aria-checked={eraseMode === m}
                    aria-label={label}
                    title={label}
                    onClick={() => setEraseMode(m)}
                    className={`flex h-9 items-center justify-center gap-1 rounded-full px-2 text-sm font-bold ${eraseMode === m ? 'bg-grape text-white' : 'text-ink/70'}`}
                  >
                    {icon}
                    <span className="erase-label hidden whitespace-nowrap">{short}</span>
                  </button>
                ))}
              </span>
            )}
            {sized && (
              <button
                onClick={() => setSize((x) => SIZES[(SIZES.indexOf(x) + 1) % SIZES.length])}
                aria-label={L('তুলির মাপ', 'Brush size')}
                title={L('তুলির মাপ (বদলাতে ছোঁও)', 'Brush size (tap to change)')}
                className={`drawing-option ${round} bg-white`}
              >
                <span className="rounded-full bg-ink" style={{ width: size / 2.4 + 4, height: size / 2.4 + 4 }} />
              </button>
            )}
            <button onClick={doUndo} disabled={!canUndo} aria-label={L('আগের মতো', 'Undo')} title={L('আগের মতো', 'Undo')} className={`drawing-history ${round} bg-white disabled:opacity-30`}>
              <Undo2 size={20} />
            </button>
            <button onClick={doRedo} disabled={!canRedo} aria-label={L('আবার করি', 'Redo')} title={L('আবার করি', 'Redo')} className={`drawing-history ${round} bg-white disabled:opacity-30`}>
              <Redo2 size={20} />
            </button>
            <button onClick={clear} aria-label={L('সব মুছি', 'Clear')} title={L('সব মুছি', 'Clear')} className={`drawing-history ${round} bg-white text-berry`}>
              <Trash2 size={20} />
            </button>
            <button onClick={print} disabled={!ready} aria-label={L('প্রিন্ট করি', 'Print')} title={L('প্রিন্ট করি', 'Print')} className={`drawing-print ${round} bg-white disabled:opacity-30`}>
              <Printer size={20} />
              <span className="print-label hidden">{L('প্রিন্ট করি', 'Print')}</span>
            </button>
          </div>
          {/* Colours: always shown on wider screens, from the swatch on phones. */}
          <div
            role="radiogroup"
            aria-label={L('রং', 'Colour')}
            data-open={palette}
            className="drawing-palette mt-2 flex flex-wrap justify-center gap-2"
          >
            {colours}
          </div>
        </div>
        <p className="order-last hidden text-center text-base text-ink/60 sm:block">
          {tool === 'eraser' && eraseMode === 'object'
            ? L('যে রং বা দাগটা মুছতে চাও, তার উপর ছুঁয়ে দাও বা ঘষে দাও।', 'Touch or rub over a colour or line to remove all of it.')
            : tool === 'eraser'
              ? L('আঙুল দিয়ে ঘষে মুছে দাও।', 'Rub out with your finger.')
              : tool === 'trace'
                ? L('তুলি দিয়ে ফুটকি দেওয়া দাগের উপর আঁকো। ঠিকমতো বুলালে দাগটা ভরে উঠবে।', 'Draw over the dotted lines with the brush. The bar fills as you trace.')
                : tool === 'fill'
                  ? L('যে জায়গায় রং দিতে চাও সেখানে ছুঁয়ে দাও। ফুটকি দেওয়া দাগ থাকলে আগে তুলি দিয়ে দাগের উপর আঁকো।', 'Tap a space to colour it. If the outline is dotted, trace it with the brush first.')
                  : L('আঙুল দিয়ে আঁকো।', 'Draw with your finger.')}
        </p>
      </div>
      <div className="book-viewport">
        <div className="book-sheet relative mx-auto w-fit max-w-full">
          {overlay}
          <div className="book-paper relative overflow-hidden rounded-3xl bg-white shadow-md">
            <img src={pageUrl(book, page)} alt="" draggable={false} className="block max-h-[calc(100dvh-12rem)] w-auto max-w-full select-none sm:max-h-[calc(100dvh-14rem)]" />
            <canvas
              ref={paintRef}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={finish}
              onPointerCancel={finish}
              className={`absolute inset-0 h-full w-full ${tapTool || objectErase ? 'cursor-cell' : 'cursor-crosshair'}`}
              // Fill lets a finger scroll the page; the other tools keep the finger for drawing.
              style={{ mixBlendMode: 'multiply', touchAction: tapTool ? 'pan-y pinch-zoom' : 'none' }}
            />
            {tool === 'trace' && trace && ready && <TracePill progress={trace.progress} offLine={trace.offLine} wellDone={wellDone} />}
            {!ready && <div className="absolute inset-0 flex items-center justify-center bg-white/60 text-xl font-bold">{L('লোড হচ্ছে...', 'Loading...')}</div>}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Floats over the bottom of the page while tracing: how far along, a gentle hint, and "Well done!". */
function TracePill({ progress, offLine, wellDone }: { progress: number; offLine: boolean; wellDone: boolean }) {
  const { L } = useT()
  return (
    <div className="trace-pill pointer-events-none absolute inset-x-0 bottom-2 z-[1] flex justify-center px-2" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {wellDone ? (
          <motion.div
            key="done"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, y: [0, -4, 0] }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ y: { repeat: Infinity, duration: 1.6, ease: 'easeInOut' } }}
            className="flex items-center gap-2 rounded-full bg-leaf px-4 py-2 text-lg leading-snug font-extrabold text-white shadow-lg"
          >
            <Sparkles size={22} /> {L('দারুণ! খুব সুন্দর হয়েছে!', 'Well done! Lovely tracing!')}
          </motion.div>
        ) : (
          <motion.div
            key="bar"
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex w-full max-w-[17rem] items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 shadow backdrop-blur"
          >
            <Spline size={18} className="shrink-0 text-grape" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm leading-snug font-bold">
                {offLine ? L('ফুটকির উপর দিয়ে আঁকো', 'Stay on the dots') : progress > 0 ? L('বেশ হচ্ছে, চালিয়ে যাও!', 'Good, keep going!') : L('ফুটকির উপর দাগ বুলাও', 'Trace over the dots')}
              </span>
              <span className="mt-0.5 block h-2 overflow-hidden rounded-full bg-ink/10">
                <span className="block h-full rounded-full bg-leaf transition-all duration-300" style={{ width: `${progress * 100}%` }} />
              </span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
