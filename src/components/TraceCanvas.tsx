import { Eraser } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'

/** Same font as the rest of the site (set in src/fonts.css). */
const siteFont = () => getComputedStyle(document.body).fontFamily || 'sans-serif'
const INK = ['#ff8a3d', '#4aa8ff', '#3bb273', '#e0526b', '#8e6cf0']

/**
 * Finger/mouse tracing. A faint letter is drawn as a guide; the child paints over it.
 * When enough of the letter is covered (and the ink mostly stays on the letter),
 * onDone() is called once.
 */
export function TraceCanvas({ letter, onDone, clearLabel }: { letter: string; onDone: () => void; clearLabel: string }) {
  const guideRef = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef<HTMLCanvasElement>(null)
  const maskRef = useRef<{ onLetter: number[]; nearLetter: Uint8Array; w: number } | null>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const done = useRef(false)
  const [size, setSize] = useState(320)
  const [color, setColor] = useState(INK[0])
  const [progress, setProgress] = useState(0)

  // Square canvas that fits the screen.
  useEffect(() => {
    const fit = () => setSize(Math.min(440, window.innerWidth - 40, window.innerHeight - 260))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  // Draw the guide letter and compute the "letter mask" once the font is ready.
  useEffect(() => {
    let cancelled = false
    done.current = false
    setProgress(0)
    const dpr = window.devicePixelRatio || 1
    const px = Math.round(size * dpr)
    const fontPx = Math.round(px * 0.72)
    const font = `800 ${fontPx}px ${siteFont()}`

    // A font file that fails to load (e.g. not downloaded yet) must not stop drawing.
    void document.fonts
      .load(font, letter)
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return
        for (const c of [guideRef.current, drawRef.current]) {
          if (!c) return
          c.width = px
          c.height = px
        }
        const g = guideRef.current!.getContext('2d')!
        g.clearRect(0, 0, px, px)
        g.font = font
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        // Centre the glyph by its real ink box (Bangla letters sit high on the line).
        const m = g.measureText(letter)
        const y = px / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
        g.fillStyle = '#f1e4d0'
        g.fillText(letter, px / 2, y)
        g.setLineDash([fontPx * 0.04, fontPx * 0.04])
        g.lineWidth = Math.max(2, fontPx * 0.012)
        g.strokeStyle = '#c9a77c'
        g.strokeText(letter, px / 2, y)

        // Mask: which grid cells are on the letter, and which are near it (generous border).
        const off = document.createElement('canvas')
        off.width = px
        off.height = px
        const o = off.getContext('2d')!
        o.font = font
        o.textAlign = 'center'
        o.textBaseline = 'middle'
        o.fillText(letter, px / 2, y)
        const solid = o.getImageData(0, 0, px, px).data
        o.lineWidth = fontPx * 0.14
        o.lineJoin = 'round'
        o.strokeText(letter, px / 2, y)
        const fat = o.getImageData(0, 0, px, px).data

        const step = Math.max(4, Math.round(px / 80))
        const onLetter: number[] = []
        const near = new Uint8Array(px * px)
        for (let yy = 0; yy < px; yy += step) {
          for (let xx = 0; xx < px; xx += step) {
            const i = yy * px + xx
            if (solid[i * 4 + 3] > 128) onLetter.push(i)
            if (fat[i * 4 + 3] > 0) near[i] = 1
          }
        }
        maskRef.current = { onLetter, nearLetter: near, w: px }
        drawRef.current!.getContext('2d')!.clearRect(0, 0, px, px)
      })
    return () => {
      cancelled = true
    }
  }, [letter, size])

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = drawRef.current!
    const r = c.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height }
  }

  const stroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const c = drawRef.current!
    const ctx = c.getContext('2d')!
    ctx.strokeStyle = color
    ctx.lineWidth = c.width * 0.065
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()
  }

  const evaluate = () => {
    const mask = maskRef.current
    const c = drawRef.current
    if (!mask || !c || mask.onLetter.length === 0) return
    const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
    let covered = 0
    for (const i of mask.onLetter) if (data[i * 4 + 3] > 0) covered++
    // Ink far away from the letter (scribbling everywhere should not count).
    let ink = 0
    let stray = 0
    const step = Math.max(4, Math.round(c.width / 80))
    for (let y = 0; y < c.height; y += step) {
      for (let x = 0; x < c.width; x += step) {
        const i = y * c.width + x
        if (data[i * 4 + 3] > 0) {
          ink++
          if (!mask.nearLetter[i]) stray++
        }
      }
    }
    const coverage = covered / mask.onLetter.length
    setProgress(Math.min(1, coverage / 0.7))
    // Allow some wobble outside the lines, but not more than a fraction of the letter's own size.
    const tidy = stray / Math.max(1, ink) < 0.3 && stray < mask.onLetter.length * 0.35
    if (!done.current && coverage >= 0.7 && tidy) {
      done.current = true
      onDone()
    }
  }

  const clear = () => {
    const c = drawRef.current
    if (!c) return
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height)
    done.current = false
    setProgress(0)
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative rounded-[2rem] bg-white shadow-md" style={{ width: size, height: size }}>
        <canvas ref={guideRef} className="absolute inset-0 h-full w-full" />
        <canvas
          ref={drawRef}
          className="absolute inset-0 h-full w-full touch-none"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            drawing.current = true
            last.current = point(e)
            stroke(last.current, last.current)
          }}
          onPointerMove={(e) => {
            if (!drawing.current || !last.current) return
            const p = point(e)
            stroke(last.current, p)
            last.current = p
          }}
          onPointerUp={() => {
            drawing.current = false
            last.current = null
            evaluate()
          }}
          onPointerCancel={() => {
            drawing.current = false
            last.current = null
          }}
        />
      </div>
      <div className="h-4 w-full max-w-sm overflow-hidden rounded-full bg-white shadow-inner" aria-hidden>
        <div className="h-full rounded-full bg-leaf transition-all" style={{ width: `${progress * 100}%` }} />
      </div>
      <div className="flex items-center gap-3">
        {INK.map((c) => (
          <button
            key={c}
            onClick={() => setColor(c)}
            className={`h-11 w-11 rounded-full shadow transition-transform hover:scale-110 ${color === c ? 'ring-4 ring-ink/40' : ''}`}
            style={{ background: c }}
            aria-label={c}
          />
        ))}
        <button onClick={clear} className="lift ml-2 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-lg font-bold shadow">
          <Eraser size={20} /> {clearLabel}
        </button>
      </div>
    </div>
  )
}
