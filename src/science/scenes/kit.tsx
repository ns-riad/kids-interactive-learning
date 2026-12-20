import type { ReactNode } from 'react'
import { BENCH, C, W, tr } from './draw'
import type { SceneState } from '../../content/science/types'

/**
 * Small drawing kit for the Science corner's step animations. Every scene is an SVG in a 320 by 200 box; it
 * draws one step's SceneState, and CSS transitions move it smoothly from the last step to this one.
 */

export type SceneProps = { s: SceneState; L: (bn: string, en: string) => string; N: (x: number) => string }

/** Fades its children in and out. */
export function Fade({ show, children }: { show: boolean | number; children: ReactNode }) {
  return <g style={{ ...tr, opacity: typeof show === 'number' ? show : show ? 1 : 0 }}>{children}</g>
}

/** Moves (and turns, around `ox`, `oy` in the scene's coordinates) its children. */
export function Shift({ x = 0, y = 0, rot = 0, scale = 1, ox = 0, oy = 0, children }: { x?: number; y?: number; rot?: number; scale?: number; ox?: number; oy?: number; children: ReactNode }) {
  return <g style={{ ...tr, transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`, transformBox: 'view-box', transformOrigin: `${ox}px ${oy}px` }}>{children}</g>
}

/** A rectangle that fills from the bottom: `level` 0 (empty) to 1 (full). */
export function Level({ x, y, w, h, level, fill, rx = 2 }: { x: number; y: number; w: number; h: number; level: number; fill: string; rx?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={rx} style={{ ...tr, fill, transform: `scaleY(${Math.max(0.0001, level)})`, transformBox: 'fill-box', transformOrigin: '50% 100%' }} />
}

/** The work bench every experiment stands on. */
export function Bench() {
  return (
    <g>
      <rect x={0} y={BENCH} width={W} height={10} rx={3} fill={C.wood} />
      <rect x={0} y={BENCH + 10} width={W} height={18} fill="#f3dcc0" />
    </g>
  )
}

/** A clear drinking glass with water `level` (0 to 1 of the glass). */
export function Glass({ x, y, w, h, level = 0, fill = C.water }: { x: number; y: number; w: number; h: number; level?: number; fill?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={5} fill="#eaf6ff" fillOpacity={0.45} />
      <Level x={x + 3} y={y + 6} w={w - 6} h={h - 9} level={level} fill={fill} />
      <path
        d={`M${x} ${y} L${x} ${y + h - 5} Q${x} ${y + h} ${x + 5} ${y + h} L${x + w - 5} ${y + h} Q${x + w} ${y + h} ${x + w} ${y + h - 5} L${x + w} ${y}`}
        fill="none"
        stroke={C.glass}
        strokeWidth={2.5}
      />
      <line x1={x + 6} y1={y + 8} x2={x + 6} y2={y + h - 10} stroke="#fff" strokeWidth={2} strokeOpacity={0.7} strokeLinecap="round" />
    </g>
  )
}

/** A short label with a white halo, readable over any drawing. */
export function Label({
  x,
  y,
  children,
  anchor = 'middle',
  size = 11,
  color = C.ink,
  halo = true,
}: {
  x: number
  y: number
  children: ReactNode
  anchor?: 'start' | 'middle' | 'end'
  size?: number
  color?: string
  /** A white outline so the text reads over drawings; off for white text on a dark shape. */
  halo?: boolean
}) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={700} textAnchor={anchor} fill={color} stroke={halo ? '#fff' : 'none'} strokeWidth={3.5} strokeLinejoin="round" paintOrder="stroke">
      {children}
    </text>
  )
}

/** A straight arrow. */
export function Arrow({ x1, y1, x2, y2, color = C.berry, width = 3 }: { x1: number; y1: number; x2: number; y2: number; color?: string; width?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const h = 7 + width
  const p = (d: number) => `${x2 - h * Math.cos(a + d)},${y2 - h * Math.sin(a + d)}`
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - (h / 2) * Math.cos(a)} y2={y2 - (h / 2) * Math.sin(a)} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${p(0.45)} ${p(-0.45)}`} fill={color} />
    </g>
  )
}

/** A sun with short rays, centred at 0,0 (place it with Shift). */
export function Sun({ r = 16 }: { r?: number }) {
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4
        return <line key={i} x1={Math.cos(a) * (r + 4)} y1={Math.sin(a) * (r + 4)} x2={Math.cos(a) * (r + 10)} y2={Math.sin(a) * (r + 10)} stroke="#f5a623" strokeWidth={3} strokeLinecap="round" />
      })}
      <circle r={r} fill={C.sun} stroke="#f5a623" strokeWidth={2} />
    </g>
  )
}

/** Steam or smoke curls rising from x, y (CSS animated). */
export function Wisps({ x, y, color = '#cfd8e3', n: count = 3, spread = 14 }: { x: number; y: number; color?: string; n?: number; spread?: number }) {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <path
          key={i}
          className="sci-rise"
          style={{ animationDelay: `${i * 0.6}s` }}
          d={`M${x + (i - (count - 1) / 2) * spread} ${y} q-6 -8 0 -16 q6 -8 0 -16`}
          fill="none"
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
        />
      ))}
    </g>
  )
}

/** Small numbered tag ("Day 3", "6 hours later") in the top-right corner. */
export function Tag({ text, x = W - 8, y = 18 }: { text: string; x?: number; y?: number }) {
  const w = Math.max(54, text.length * 7 + 16)
  return (
    <g>
      <rect x={x - w} y={y - 13} width={w} height={20} rx={10} fill="#fff" stroke={C.grape} strokeWidth={1.5} />
      <text x={x - w / 2} y={y + 1} fontSize={11} fontWeight={800} textAnchor="middle" fill={C.grape}>
        {text}
      </text>
    </g>
  )
}
