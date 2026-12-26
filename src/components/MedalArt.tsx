import { motion, useReducedMotion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { useId, type CSSProperties } from 'react'

/** Metal and ribbon colours per tier: bronze, silver, gold, platinum, diamond; index -1 is "not won yet". */
const METALS = [
  { hi: '#ffd9b0', mid: '#c98447', lo: '#7a431b', ink: '#5b2f10', ribbon: ['#d6453d', '#f4f1ea'] },
  { hi: '#ffffff', mid: '#b9c4cf', lo: '#6f7c89', ink: '#4c5864', ribbon: ['#2f6fd6', '#f4f1ea'] },
  { hi: '#fff6c2', mid: '#f2c21b', lo: '#a87400', ink: '#7a5300', ribbon: ['#d6453d', '#ffd84a'] },
  { hi: '#ecfffc', mid: '#8fdcd4', lo: '#2f8f89', ink: '#1f6662', ribbon: ['#0f8a83', '#e7fbf8'] },
  { hi: '#f6f0ff', mid: '#b49cff', lo: '#5d3fd0', ink: '#3f2899', ribbon: ['#6b47e0', '#f3c6ff'] },
]
const LOCKED = { hi: '#f6f2ee', mid: '#dcd3ca', lo: '#a99d91', ink: '#9a8d81', ribbon: ['#cfc6bd', '#efe9e3'] }

/** Points of a ridged rim, like the milled edge of a real medal. */
function rim(cx: number, cy: number, r: number, teeth = 36, depth = 3) {
  const pts: string[] = []
  for (let i = 0; i < teeth * 2; i++) {
    const a = (Math.PI * i) / teeth
    const rr = i % 2 ? r - depth : r
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}

/** Laurel leaves along one side of the medal face. */
function laurel(side: 1 | -1, color: string) {
  return Array.from({ length: 7 }, (_, i) => {
    const a = ((200 + i * 19) * Math.PI) / 180
    const x = 100 + side * 50 * Math.cos(a) * -1
    const y = 168 + 50 * Math.sin(a) * -1
    const rot = side * (i * 19 - 30)
    return <ellipse key={i} cx={x} cy={y} rx="4.2" ry="9" transform={`rotate(${rot} ${x} ${y})`} fill={color} opacity="0.55" />
  })
}

/**
 * A medal on a ribbon, drawn as vector art so it is sharp at any size. `tier` is 0 to 4 (bronze to diamond)
 * or -1 for a medal not won yet. The emblem is an icon, a short text (a number, a letter) or nothing.
 */
export function MedalArt({ tier, emblem, size = 80, shine = false, className = '' }: { tier: number; emblem?: LucideIcon | string; size?: number; shine?: boolean; className?: string }) {
  const id = useId().replace(/:/g, '')
  const reduce = useReducedMotion()
  const m = tier >= 0 ? METALS[Math.min(tier, METALS.length - 1)] : LOCKED
  const Icon = typeof emblem === 'string' ? null : emblem
  const text = typeof emblem === 'string' ? emblem : null
  return (
    <svg viewBox="0 0 200 250" width={size} height={(size * 250) / 200} className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={m.hi} />
          <stop offset="0.45" stopColor={m.mid} />
          <stop offset="0.7" stopColor={m.lo} />
          <stop offset="1" stopColor={m.mid} />
        </linearGradient>
        <radialGradient id={`${id}face`} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor={m.hi} />
          <stop offset="0.55" stopColor={m.mid} />
          <stop offset="1" stopColor={m.lo} />
        </radialGradient>
        <linearGradient id={`${id}shine`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}clip`}>
          <circle cx="100" cy="168" r="62" />
        </clipPath>
        <filter id={`${id}drop`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#2b1a10" floodOpacity="0.3" />
        </filter>
      </defs>

      {/* Ribbon: two striped straps meeting behind the medal */}
      <g>
        <path d="M38 0 H86 L118 108 H82 Z" fill={m.ribbon[0]} />
        <path d="M54 0 H70 L98 108 H90 Z" fill={m.ribbon[1]} opacity="0.9" />
        <path d="M114 0 H162 L118 108 H82 Z" fill={m.ribbon[0]} />
        <path d="M114 0 H162 L118 108 H82 Z" fill="#000" opacity="0.12" />
        <path d="M130 0 H146 L110 108 H102 Z" fill={m.ribbon[1]} opacity="0.8" />
        <path d="M38 0 H162 V6 H38 Z" fill="#000" opacity="0.12" />
      </g>
      {/* Clasp */}
      <rect x="78" y="94" width="44" height="18" rx="6" fill={`url(#${id}rim)`} stroke={m.lo} strokeWidth="2" />
      <rect x="84" y="99" width="32" height="5" rx="2.5" fill={m.hi} opacity="0.7" />

      <g filter={`url(#${id}drop)`}>
        {/* Milled rim, bevel and face */}
        <polygon points={rim(100, 168, 78)} fill={`url(#${id}rim)`} />
        <circle cx="100" cy="168" r="70" fill={m.lo} />
        <circle cx="100" cy="168" r="67" fill={`url(#${id}rim)`} />
        <circle cx="100" cy="168" r="62" fill={`url(#${id}face)`} />
        <circle cx="100" cy="168" r="56" fill="none" stroke={m.hi} strokeWidth="1.5" opacity="0.7" />
        <circle cx="100" cy="168" r="54" fill="none" stroke={m.lo} strokeWidth="1.2" opacity="0.5" />
      </g>
      {laurel(1, m.ink)}
      {laurel(-1, m.ink)}

      {/* Emblem, embossed: a light edge below, the dark shape on top */}
      {Icon && (
        <>
          <Icon x={70} y={140} width={60} height={60} color={m.hi} strokeWidth={2.6} opacity={0.9} />
          <Icon x={70} y={137} width={60} height={60} color={m.ink} strokeWidth={2.6} />
        </>
      )}
      {text && (
        <>
          <text x="100" y={184} textAnchor="middle" fontSize={text.length > 2 ? 34 : 48} fontWeight="900" fill={m.hi} style={{ fontFamily: 'var(--font-kid)' }}>
            {text}
          </text>
          <text x="100" y={181} textAnchor="middle" fontSize={text.length > 2 ? 34 : 48} fontWeight="900" fill={m.ink} style={{ fontFamily: 'var(--font-kid)' }}>
            {text}
          </text>
        </>
      )}

      {/* Highlight on the upper left, and a moving gleam when shown big */}
      <ellipse cx="78" cy="140" rx="26" ry="14" fill="#fff" opacity={tier >= 0 ? 0.35 : 0.15} transform="rotate(-35 78 140)" />
      {shine && tier >= 0 && !reduce && (
        <g clipPath={`url(#${id}clip)`}>
          <motion.rect
            y="100"
            width="40"
            height="140"
            fill={`url(#${id}shine)`}
            transform="rotate(20 100 168)"
            initial={{ x: -40 }}
            animate={{ x: [-40, 220] }}
            transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }}
          />
        </g>
      )}
    </svg>
  )
}

/**
 * A small place medal for the top 3 of a leaderboard: gold, silver or bronze, with the place number on its face.
 * `label` is the number to show (already in the reader's digits); `place` picks the metal.
 */
export function RankMedal({ place, label, size = 30, className = '', style }: { place: 1 | 2 | 3; label: string; size?: number; className?: string; style?: CSSProperties }) {
  const id = useId().replace(/:/g, '')
  const m = METALS[3 - place]
  return (
    <svg viewBox="0 0 40 46" width={size} height={(size * 46) / 40} className={className} style={style} role="img" aria-label={label}>
      <defs>
        <radialGradient id={`${id}f`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={m.hi} />
          <stop offset="0.55" stopColor={m.mid} />
          <stop offset="1" stopColor={m.lo} />
        </radialGradient>
      </defs>
      <path d="M9 0 H18 L23 14 H16 Z" fill={m.ribbon[0]} />
      <path d="M22 0 H31 L24 14 H17 Z" fill={m.ribbon[0]} />
      <path d="M22 0 H31 L24 14 H17 Z" fill="#000" opacity="0.15" />
      <path d="M12.5 0 H15 L19 11 H17.5 Z" fill={m.ribbon[1]} opacity="0.85" />
      <circle cx="20" cy="28.5" r="17.5" fill={m.lo} />
      <circle cx="20" cy="28.5" r="16" fill={`url(#${id}f)`} />
      <circle cx="20" cy="28.5" r="13" fill="none" stroke={m.hi} strokeWidth="1" opacity="0.8" />
      <text x="20" y="36" textAnchor="middle" fontSize="21" fontWeight="900" fill={m.hi} opacity="0.9" style={{ fontFamily: 'var(--font-kid)' }}>
        {label}
      </text>
      <text x="20" y="35" textAnchor="middle" fontSize="21" fontWeight="900" fill={m.ink} style={{ fontFamily: 'var(--font-kid)' }}>
        {label}
      </text>
    </svg>
  )
}
