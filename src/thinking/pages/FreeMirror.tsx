/**
 * Free mirror drawing: whatever the child draws is copied across 1, 2 or 6 mirrors at once,
 * so a few lines become a butterfly, a snowflake or a kaleidoscope.
 */
import { motion } from 'framer-motion'
import { Download, Eraser, RotateCcw, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Page } from '../../components/Page'
import { useT } from '../../i18n/useT'
import { playPop } from '../../lib/sfx'
import '../fit.css'

type Mode = 2 | 4 | 12

const COLORS = ['#ff8a3d', '#e0526b', '#8e6cf0', '#4aa8ff', '#3bb273', '#ffcf4a', '#2b1a10']
const SIZES = [6, 12, 22]
const PX = 900

export function FreeMirror() {
  const { L, N } = useT()
  const canvas = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [mode, setMode] = useState<Mode>(2)
  const [color, setColor] = useState(COLORS[0])
  const [size, setSize] = useState(SIZES[1])
  const [erase, setErase] = useState(false)
  const [rainbow, setRainbow] = useState(false)
  const hue = useRef(0)

  const clear = () => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, PX, PX)
  }
  useEffect(clear, [])

  /** Every copy of a point: mirrored left-right, top-bottom, or around six spokes. */
  const copies = (x: number, y: number): [number, number][] => {
    const c = PX / 2
    const dx = x - c
    const dy = y - c
    if (mode === 2)
      return [
        [x, y],
        [PX - x, y],
      ]
    if (mode === 4)
      return [
        [x, y],
        [PX - x, y],
        [x, PX - y],
        [PX - x, PX - y],
      ]
    const out: [number, number][] = []
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3
      const cos = Math.cos(a)
      const sin = Math.sin(a)
      out.push([c + dx * cos - dy * sin, c + dx * sin + dy * cos])
      out.push([c + dx * cos + dy * sin, c + dx * sin - dy * cos])
    }
    return out
  }

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * PX, y: ((e.clientY - r.top) / r.height) * PX }
  }

  const stroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = erase ? size * 2 : size
    if (rainbow && !erase) hue.current = (hue.current + 4) % 360
    ctx.strokeStyle = erase ? '#ffffff' : rainbow ? `hsl(${hue.current} 85% 55%)` : color
    const a = copies(from.x, from.y)
    const b = copies(to.x, to.y)
    for (let i = 0; i < a.length; i++) {
      ctx.beginPath()
      ctx.moveTo(a[i][0], a[i][1])
      ctx.lineTo(b[i][0], b[i][1])
      ctx.stroke()
    }
  }

  const save = () => {
    const url = canvas.current?.toDataURL('image/png')
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = 'mirror-drawing.png'
    a.click()
  }

  const modes: { m: Mode; name: string; count: string }[] = [
    { m: 2, name: L('প্রজাপতি', 'Butterfly'), count: L('২টি ছবি', '2 copies') },
    { m: 4, name: L('চার কোনা', 'Four corners'), count: L('৪টি ছবি', '4 copies') },
    { m: 12, name: L('ক্যালিডোস্কোপ', 'Kaleidoscope'), count: L('১২টি ছবি', '12 copies') },
  ]
  const ring = 'ring-4 ring-ink ring-offset-2'
  const tool = (on: boolean) =>
    `lift flex h-12 flex-col items-center justify-center gap-0.5 rounded-2xl text-xs leading-none font-bold whitespace-nowrap shadow ${on ? 'bg-grape text-white' : 'bg-white'}`

  return (
    <Page title={L('আয়নায় আঁকি', 'Mirror drawing')} backTo="/explore/symmetry" className="lg:pb-10">
      <div className="mirror-fit">
        <p className="play-hint mt-1 text-center text-sm leading-snug text-ink/70 sm:mt-2 sm:text-lg">{L('একদিকে আঁকো, আয়না বাকিটা এঁকে দেবে।', 'Draw on one side and the mirrors draw the rest.')}</p>
        <div className="mx-auto mt-2 grid w-full max-w-xl grid-cols-3 gap-2 sm:mt-3" role="group" aria-label={L('আয়না', 'Mirrors')}>
          {modes.map(({ m, name, count }) => (
            <button
              key={m}
              className={`lift flex min-w-0 flex-col items-center justify-center rounded-2xl px-1 py-1.5 leading-tight shadow ${mode === m ? 'bg-grape text-white' : 'bg-white'}`}
              onClick={() => {
                setMode(m)
                playPop()
              }}
              aria-pressed={mode === m}
            >
              <span className="max-w-full truncate text-sm font-extrabold sm:text-lg">{name}</span>
              <span className={`text-xs font-semibold ${mode === m ? 'text-white/85' : 'text-ink/55'}`}>{count}</span>
            </button>
          ))}
        </div>

        <div className="mirror-body mt-3 flex flex-col items-center gap-3 lg:flex-row lg:items-start lg:justify-center">
          <div className="fit-stage flex w-full justify-center lg:w-auto">
            <div className="fit-square relative" style={{ ['--fit-max' as string]: '34rem' }}>
              <canvas
                ref={canvas}
                width={PX}
                height={PX}
                className="aspect-square w-full touch-none rounded-[2rem] bg-white shadow-xl"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  last.current = point(e)
                  stroke(last.current, last.current)
                }}
                onPointerMove={(e) => {
                  if (!last.current) return
                  const p = point(e)
                  stroke(last.current, p)
                  last.current = p
                }}
                onPointerUp={() => (last.current = null)}
                onPointerCancel={() => (last.current = null)}
                aria-label={L('আঁকার জায়গা', 'Drawing area')}
              />
              {/* Faint guide lines for the mirrors. */}
              <svg viewBox={`0 0 ${PX} ${PX}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                {(mode === 2 || mode === 4) && <line x1={PX / 2} y1={0} x2={PX / 2} y2={PX} stroke="#4aa8ff" strokeOpacity={0.35} strokeWidth={4} strokeDasharray="10 12" />}
                {mode === 4 && <line x1={0} y1={PX / 2} x2={PX} y2={PX / 2} stroke="#4aa8ff" strokeOpacity={0.35} strokeWidth={4} strokeDasharray="10 12" />}
                {mode === 12 &&
                  [0, 1, 2, 3, 4, 5].map((k) => {
                    const a = (k * Math.PI) / 6
                    return (
                      <line
                        key={k}
                        x1={PX / 2 - Math.cos(a) * PX}
                        y1={PX / 2 - Math.sin(a) * PX}
                        x2={PX / 2 + Math.cos(a) * PX}
                        y2={PX / 2 + Math.sin(a) * PX}
                        stroke="#4aa8ff"
                        strokeOpacity={0.25}
                        strokeWidth={3}
                        strokeDasharray="8 12"
                      />
                    )
                  })}
              </svg>
            </div>
          </div>

          <div className="flex w-full max-w-xl flex-col gap-2 lg:w-64 lg:gap-3">
            <div className="flex justify-center gap-2 px-1 lg:grid lg:grid-cols-4 lg:gap-3">
              {COLORS.map((c) => (
                <motion.button
                  key={c}
                  whileHover={{ y: -4, scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setColor(c)
                    setErase(false)
                    setRainbow(false)
                  }}
                  className={`aspect-square max-w-12 min-w-0 flex-1 rounded-full shadow-[0_4px_0_rgba(0,0,0,0.15)] lg:w-full ${color === c && !erase && !rainbow ? ring : ''}`}
                  style={{ background: c }}
                  aria-label={L('রং', 'Colour')}
                />
              ))}
              <motion.button
                whileHover={{ y: -4, rotate: 20 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  setRainbow(true)
                  setErase(false)
                }}
                className={`flex aspect-square max-w-12 min-w-0 flex-1 items-center justify-center rounded-full text-white shadow lg:w-full ${rainbow ? ring : ''}`}
                style={{ background: 'conic-gradient(#e0526b, #ffcf4a, #3bb273, #4aa8ff, #8e6cf0, #e0526b)' }}
                aria-label={L('রংধনু', 'Rainbow')}
              >
                <Sparkles size={20} />
              </motion.button>
            </div>
            <div className="grid grid-cols-6 gap-1.5 lg:grid-cols-3 lg:gap-2">
              {SIZES.map((sz, k) => (
                <button
                  key={sz}
                  onClick={() => setSize(sz)}
                  className={`${tool(false)} ${size === sz ? 'ring-3 ring-ink' : ''}`}
                  aria-label={L(`তুলির মাপ ${N(k + 1)}`, `Brush size ${k + 1}`)}
                  aria-pressed={size === sz}
                >
                  <span className="rounded-full bg-ink" style={{ width: sz / 1.5 + 4, height: sz / 1.5 + 4 }} />
                </button>
              ))}
              <button className={tool(erase)} onClick={() => setErase((x) => !x)} aria-pressed={erase}>
                <Eraser size={20} /> {L('রবার', 'Eraser')}
              </button>
              <button className={tool(false)} onClick={clear}>
                <RotateCcw size={20} /> {L('মুছি', 'Clear')}
              </button>
              <button className={tool(false)} onClick={save}>
                <Download size={20} /> {L('রাখি', 'Save')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Page>
  )
}
