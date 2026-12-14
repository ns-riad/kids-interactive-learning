import { motion, useReducedMotion } from 'framer-motion'

// Faint letters and numbers drifting behind the home page.
const glyphs = ['অ', 'A', '১', 'ক', 'B', '৩', 'খ', '7', 'আ', 'C', '৫', 'গ']
const colors = ['#ff8a3d', '#4aa8ff', '#3bb273', '#e0526b', '#8e6cf0', '#ffb800']

export function FloatingBackdrop() {
  const reduce = useReducedMotion()
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      {glyphs.map((g, i) => (
        <motion.span
          key={i}
          className="absolute font-extrabold select-none"
          style={{
            left: `${(i * 37) % 92}%`,
            top: `${(i * 53) % 88}%`,
            color: colors[i % colors.length],
            opacity: 0.1,
            fontSize: `${3 + (i % 4)}rem`,
          }}
          animate={reduce ? undefined : { y: [0, -30, 0], x: [0, i % 2 ? 14 : -14, 0], rotate: [0, i % 2 ? 12 : -12, 0] }}
          transition={{ duration: 9 + (i % 5) * 2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
        >
          {g}
        </motion.span>
      ))}
    </div>
  )
}
