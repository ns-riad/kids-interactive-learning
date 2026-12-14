import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'

/**
 * Faint "watermark" of letters, numbers and little drawings behind the home page.
 * Each item sits in its own cell of an invisible grid (with a random offset inside
 * the cell), so items never pile on top of each other at any screen size.
 */

const glyphs = ['অ', 'আ', 'ক', 'খ', 'গ', 'ম', 'প', 'A', 'B', 'C', 'K', 'Z', '১', '৩', '৫', '৭', '2', '4', '8', '9']
const colors = ['#ff8a3d', '#4aa8ff', '#3bb273', '#e0526b', '#8e6cf0', '#e8a400']

// Simple line drawings, 48×48. currentColor = the item's colour.
const doodles: (() => ReactNode)[] = [
  // flower
  () => (
    <g fill="currentColor">
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="24" cy="12" rx="6" ry="9" transform={`rotate(${r} 24 24)`} />
      ))}
      <circle cx="24" cy="24" r="5" fill="#fff" stroke="currentColor" strokeWidth="2" />
    </g>
  ),
  // star
  () => <polygon points="24,3 30,18 46,18 33,28 38,44 24,34 10,44 15,28 2,18 18,18" fill="currentColor" />,
  // heart
  () => <path d="M24 42 C6 30 2 18 10 11 C16 6 22 9 24 14 C26 9 32 6 38 11 C46 18 42 30 24 42Z" fill="currentColor" />,
  // fish
  () => (
    <g fill="currentColor">
      <path d="M6 24 C14 12 30 12 38 24 C30 36 14 36 6 24Z" />
      <path d="M36 24 L46 15 L46 33Z" />
      <circle cx="15" cy="22" r="2.2" fill="#fff" />
    </g>
  ),
  // bird
  () => (
    <path d="M4 22 C12 14 18 16 24 24 C30 16 36 14 44 22 C36 20 30 22 24 30 C18 22 12 20 4 22Z" fill="currentColor" />
  ),
  // butterfly
  () => (
    <g fill="currentColor">
      <ellipse cx="15" cy="17" rx="10" ry="8" />
      <ellipse cx="33" cy="17" rx="10" ry="8" />
      <ellipse cx="16" cy="32" rx="7" ry="6" />
      <ellipse cx="32" cy="32" rx="7" ry="6" />
      <rect x="22.5" y="12" width="3" height="26" rx="1.5" />
    </g>
  ),
  // sun
  () => (
    <g fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <circle cx="24" cy="24" r="9" stroke="none" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
        <line key={r} x1="24" y1="5" x2="24" y2="10" transform={`rotate(${r} 24 24)`} />
      ))}
    </g>
  ),
  // cloud
  () => (
    <path d="M12 36 C4 36 4 26 12 25 C12 16 24 14 27 21 C31 15 41 18 39 26 C46 27 45 36 38 36Z" fill="currentColor" />
  ),
  // balloon
  () => (
    <g fill="currentColor">
      <ellipse cx="24" cy="18" rx="11" ry="13" />
      <path d="M22 31 L26 31 L24 34Z" />
      <path d="M24 34 C20 38 28 41 24 46" stroke="currentColor" strokeWidth="1.6" fill="none" />
    </g>
  ),
  // leaf
  () => (
    <g fill="currentColor">
      <path d="M8 40 C8 18 22 8 42 6 C40 26 30 40 8 40Z" />
      <path d="M10 38 L34 14" stroke="#fff" strokeWidth="2" />
    </g>
  ),
  // cat face
  () => (
    <g fill="currentColor">
      <path d="M8 14 L14 4 L20 12 L28 12 L34 4 L40 14 C44 22 42 38 24 40 C6 38 4 22 8 14Z" />
      <circle cx="18" cy="24" r="2.4" fill="#fff" />
      <circle cx="30" cy="24" r="2.4" fill="#fff" />
    </g>
  ),
  // moon
  () => <path d="M32 6 C20 8 14 20 18 31 C22 41 34 44 42 38 C30 38 22 28 26 18 C28 12 30 9 32 6Z" fill="currentColor" />,
]

/** Small seeded random generator so the layout is the same on every visit. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Item = { key: string; left: number; top: number; size: number; color: string; content: ReactNode; drift: number }

function layout(width: number, height: number): Item[] {
  const cell = width < 640 ? 96 : 130
  const cols = Math.max(3, Math.round(width / cell))
  const rows = Math.max(4, Math.round(height / cell))
  const cw = width / cols
  const ch = height / rows
  const rand = rng(7)
  const items: Item[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const size = Math.min(cw, ch) * (0.38 + rand() * 0.14)
      // random spot inside the cell, keeping the whole item (plus its drift) inside it
      const room = (Math.min(cw, ch) - size) / 2 - 6
      const left = c * cw + cw / 2 + (rand() * 2 - 1) * room
      const top = r * ch + ch / 2 + (rand() * 2 - 1) * room
      const color = colors[Math.floor(rand() * colors.length)]
      const useDoodle = rand() < 0.5
      const content = useDoodle ? (
        <svg viewBox="0 0 48 48" width={size} height={size} style={{ color }}>
          {doodles[Math.floor(rand() * doodles.length)]()}
        </svg>
      ) : (
        <span style={{ fontSize: size, lineHeight: 1, color }}>{glyphs[Math.floor(rand() * glyphs.length)]}</span>
      )
      items.push({ key: `${r}-${c}`, left, top, size, color, content, drift: rand() })
    }
  }
  return items
}

export function FloatingBackdrop() {
  const reduce = useReducedMotion()
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))

  useEffect(() => {
    let t: number | undefined
    const onResize = () => {
      window.clearTimeout(t)
      t = window.setTimeout(() => setSize({ w: window.innerWidth, h: window.innerHeight }), 150)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const items = layout(size.w, size.h)

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      {items.map((it) => (
        <motion.div
          key={it.key}
          className="absolute flex items-center justify-center font-extrabold opacity-[0.11] select-none"
          style={{ left: it.left, top: it.top, width: it.size, height: it.size, marginLeft: -it.size / 2, marginTop: -it.size / 2 }}
          animate={
            reduce
              ? undefined
              : { y: [0, -5, 0, 5, 0], rotate: [0, it.drift > 0.5 ? 8 : -8, 0] }
          }
          transition={{ duration: 7 + it.drift * 6, repeat: Infinity, ease: 'easeInOut', delay: it.drift * 3 }}
        >
          {it.content}
        </motion.div>
      ))}
    </div>
  )
}
