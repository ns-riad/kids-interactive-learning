import { motion, useReducedMotion } from 'framer-motion'
import { useId } from 'react'
import { shelfSubjects, type ShelfSubject } from '../content/curriculum/shelf'
import { useT } from '../i18n/useT'

/**
 * Baghu the tiger holding a wooden "Coming soon" board, for books whose lessons are not ready yet.
 * Pure SVG, so it stays sharp at any size.
 */
export function ComingSoonSign({ className = '' }: { className?: string }) {
  const { L } = useT()
  const reduce = useReducedMotion()
  const id = useId().replace(/:/g, '')
  return (
    <motion.svg
      viewBox="0 0 220 170"
      className={className}
      role="img"
      aria-label={L('শীঘ্রই আসছে', 'Coming soon')}
      animate={reduce ? undefined : { y: [0, -4, 0], rotate: [0, -1.5, 1.5, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2c98f" />
          <stop offset="1" stopColor="#d69a55" />
        </linearGradient>
        <filter id={`${id}s`} x="-10%" y="-10%" width="120%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#5a2d0c" floodOpacity="0.28" />
        </filter>
      </defs>
      {/* Tiger head, peeking over the board */}
      <g filter={`url(#${id}s)`}>
        <circle cx="72" cy="30" r="15" fill="#ff8a3d" />
        <circle cx="148" cy="30" r="15" fill="#ff8a3d" />
        <circle cx="72" cy="30" r="8" fill="#ffd9c0" />
        <circle cx="148" cy="30" r="8" fill="#ffd9c0" />
        <circle cx="110" cy="62" r="46" fill="#ff8a3d" />
        <path d="M101 17 L110 31 L119 17 Z M84 22 L92 34 L95 20 Z M136 22 L128 34 L125 20 Z" fill="#5a2d0c" />
        <path d="M64 56 L78 59 L65 65 Z M156 56 L142 59 L155 65 Z" fill="#5a2d0c" />
        <ellipse cx="110" cy="78" rx="28" ry="20" fill="#fff3e6" />
        <circle cx="94" cy="56" r="6.5" fill="#2b1a10" />
        <circle cx="126" cy="56" r="6.5" fill="#2b1a10" />
        <circle cx="96.5" cy="53.5" r="2.2" fill="#fff" />
        <circle cx="128.5" cy="53.5" r="2.2" fill="#fff" />
        <circle cx="82" cy="72" r="5" fill="#ff6b8a" opacity="0.45" />
        <circle cx="138" cy="72" r="5" fill="#ff6b8a" opacity="0.45" />
        <path d="M104 70 Q110 75 116 70 Q110 67 104 70 Z" fill="#e0526b" />
        <path d="M103 80 Q110 86 117 80" stroke="#5a2d0c" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </g>
      {/* The board */}
      <g filter={`url(#${id}s)`}>
        <rect x="14" y="92" width="192" height="68" rx="14" fill={`url(#${id}w)`} stroke="#8a5a2b" strokeWidth="4" />
        <path d="M26 112 Q70 106 110 112 T194 110 M28 142 Q80 136 120 142 T192 140" stroke="#b97a3b" strokeWidth="2" fill="none" opacity="0.45" />
        <circle cx="28" cy="104" r="3" fill="#8a5a2b" />
        <circle cx="192" cy="104" r="3" fill="#8a5a2b" />
        <circle cx="28" cy="148" r="3" fill="#8a5a2b" />
        <circle cx="192" cy="148" r="3" fill="#8a5a2b" />
        <text x="110" y="133" textAnchor="middle" fontSize="25" fontWeight="800" fill="#5a2d0c" style={{ fontFamily: 'var(--font-kid)' }}>
          {L('শীঘ্রই আসছে', 'Coming soon')}
        </text>
      </g>
      {/* Paws holding the top edge */}
      {[62, 158].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="94" rx="15" ry="11" fill="#ff8a3d" stroke="#d96a22" strokeWidth="2" />
          <path d={`M${x - 6} 88 L${x - 6} 97 M${x} 87 L${x} 98 M${x + 6} 88 L${x + 6} 97`} stroke="#5a2d0c" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
    </motion.svg>
  )
}

/** A default book cover in the subject's colours, for books whose printed cover is not added yet. */
export function PlaceholderCover({ subject }: { subject: ShelfSubject }) {
  const s = shelfSubjects[subject]
  const Icon = s.icon
  return (
    <span
      className="relative flex h-full w-full flex-col items-center justify-start gap-1 overflow-hidden pt-2.5 text-white"
      style={{ background: `linear-gradient(150deg, ${s.from}, ${s.to})` }}
      aria-hidden
    >
      {/* Spine and soft shapes, so it reads as a book; the top half stays clear above the sign. */}
      <span className="absolute inset-y-0 left-0 w-3 bg-black/15" />
      <span className="absolute -right-6 -top-6 size-24 rounded-full bg-white/15" />
      <span className="absolute -bottom-8 left-4 size-20 rounded-full bg-white/10" />
      <span className="relative flex size-10 items-center justify-center rounded-2xl bg-white/25 shadow-inner">
        <Icon size={24} />
      </span>
    </span>
  )
}
