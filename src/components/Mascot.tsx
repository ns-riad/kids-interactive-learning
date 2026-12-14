import { motion, useAnimationControls } from 'framer-motion'
import { playPop } from '../lib/sfx'

/** Baghu, the tiger cub guide. Pure SVG so it is tiny and crisp at any size. */
export function Mascot({
  size = 120,
  say,
  mood = 'happy',
  interactive = false,
  className = '',
  bubbleClassName = 'text-xl',
}: {
  size?: number
  say?: string
  mood?: 'happy' | 'wow'
  /** Tiger jumps when hovered or tapped. */
  interactive?: boolean
  /** Extra classes for the tiger (e.g. responsive sizes) and the speech bubble. */
  className?: string
  bubbleClassName?: string
}) {
  const jump = useAnimationControls()
  const onTap = () => {
    playPop()
    void jump.start({ y: [0, -40, 0, -14, 0], rotate: [0, -10, 10, 0], transition: { duration: 0.7 } })
  }
  return (
    <div className="flex items-center gap-3">
      <motion.div
        animate={jump}
        whileHover={interactive ? { scale: 1.1, rotate: -6 } : undefined}
        onTap={interactive ? onTap : undefined}
        className={interactive ? 'cursor-pointer' : ''}
      >
      <motion.svg
        viewBox="-200 -230 400 430"
        width={size}
        height={size}
        className={className}
        animate={{ y: [0, -8, 0], rotate: [0, -3, 3, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden
      >
        <circle cx="-120" cy="-120" r="52" fill="#ff8a3d" />
        <circle cx="120" cy="-120" r="52" fill="#ff8a3d" />
        <circle cx="-120" cy="-120" r="26" fill="#ffd9c0" />
        <circle cx="120" cy="-120" r="26" fill="#ffd9c0" />
        <circle r="170" fill="#ff8a3d" />
        <path d="M-30 -168 L0 -120 L30 -168 Z M-90 -150 L-60 -110 L-50 -158 Z M90 -150 L60 -110 L50 -158 Z" fill="#5a2d0c" />
        <path d="M-170 -10 L-120 0 L-168 20 Z M170 -10 L120 0 L168 20 Z" fill="#5a2d0c" />
        <ellipse cy="60" rx="110" ry="80" fill="#fff3e6" />
        <motion.g animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.95, 1] }}>
          <circle cx="-60" cy="-20" r={mood === 'wow' ? 26 : 22} fill="#2b1a10" />
          <circle cx="60" cy="-20" r={mood === 'wow' ? 26 : 22} fill="#2b1a10" />
          <circle cx="-52" cy="-28" r="7" fill="#fff" />
          <circle cx="68" cy="-28" r="7" fill="#fff" />
        </motion.g>
        <circle cx="-95" cy="30" r="18" fill="#ff6b8a" opacity="0.45" />
        <circle cx="95" cy="30" r="18" fill="#ff6b8a" opacity="0.45" />
        <path d="M-22 30 Q0 50 22 30 Q0 20 -22 30 Z" fill="#e0526b" />
        {mood === 'wow' ? (
          <ellipse cy="88" rx="22" ry="26" fill="#2b1a10" />
        ) : (
          <path d="M0 48 L0 70 M0 70 Q-24 92 -44 76 M0 70 Q24 92 44 76" stroke="#2b1a10" strokeWidth="8" fill="none" strokeLinecap="round" />
        )}
      </motion.svg>
      </motion.div>
      {say && (
        <motion.div
          key={say}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`relative max-w-xs rounded-3xl bg-white px-5 py-3 font-semibold shadow-md ${bubbleClassName}`}
        >
          <span className="absolute top-1/2 -left-2 h-4 w-4 -translate-y-1/2 rotate-45 bg-white" />
          {say}
        </motion.div>
      )}
    </div>
  )
}
