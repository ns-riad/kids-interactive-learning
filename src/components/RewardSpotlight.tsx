import confetti from 'canvas-confetti'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useT } from '../i18n/useT'
import { playCorrect } from '../lib/sfx'

const SPRINKLES = ['#ffcf4a', '#ff8a3d', '#3bb273', '#4aa8ff', '#e0526b', '#8e6cf0']

/** Coloured sprinkles from the middle of the screen, as when a reward is first won. */
function sprinkle(color?: string) {
  const colors = color ? [color, ...SPRINKLES] : SPRINKLES
  const base = { colors, disableForReducedMotion: true, zIndex: 70 }
  void confetti({ ...base, particleCount: 90, spread: 80, startVelocity: 38, origin: { x: 0.5, y: 0.45 } })
  window.setTimeout(() => {
    void confetti({ ...base, particleCount: 40, angle: 60, spread: 55, origin: { x: 0, y: 0.6 } })
    void confetti({ ...base, particleCount: 40, angle: 120, spread: 55, origin: { x: 1, y: 0.6 } })
  }, 180)
}

/**
 * A reward shown large in the middle of the screen: the item springs in over glowing rays,
 * with sprinkles when it has been won. Tap anywhere, the close button or Escape to close.
 */
export function RewardSpotlight({
  open,
  onClose,
  glow,
  won,
  visual,
  children,
}: {
  open: boolean
  onClose: () => void
  /** Colour of the glow and rays. */
  glow: string
  /** Won rewards get sprinkles, a sound and turning rays; others are shown quietly. */
  won: boolean
  visual: ReactNode
  children: ReactNode
}) {
  const { L } = useT()
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!open) return
    if (won) {
      sprinkle(glow)
      playCorrect()
    }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, won, glow, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="spotlight"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-ink/55 backdrop-blur-sm" />
          <motion.div
            className="relative flex w-full max-w-sm flex-col items-center text-center"
            initial={{ scale: 0.3, rotate: -18, y: 40 }}
            animate={{ scale: 1, rotate: 0, y: 0 }}
            exit={{ scale: 0.4, opacity: 0, y: 30 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          >
            <div className="relative flex size-64 items-center justify-center sm:size-72">
              {won && (
                <motion.div
                  aria-hidden
                  className="absolute inset-[-30%] rounded-full"
                  style={{
                    background: `repeating-conic-gradient(from 0deg, ${glow}55 0deg 10deg, transparent 10deg 24deg)`,
                    maskImage: 'radial-gradient(circle, black 30%, transparent 68%)',
                    WebkitMaskImage: 'radial-gradient(circle, black 30%, transparent 68%)',
                  }}
                  animate={reduce ? undefined : { rotate: 360 }}
                  transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                />
              )}
              <motion.div
                aria-hidden
                className="absolute inset-[8%] rounded-full"
                style={{ background: `radial-gradient(circle, ${won ? glow : '#ffffff'}${won ? 'aa' : '55'} 0%, transparent 70%)` }}
                animate={reduce || !won ? undefined : { scale: [1, 1.12, 1], opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                className="relative"
                animate={reduce || !won ? undefined : { y: [0, -8, 0], rotate: [0, -3, 3, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              >
                {visual}
              </motion.div>
            </div>
            <motion.div
              className="relative -mt-2 w-full rounded-[2rem] bg-white px-5 py-4 shadow-2xl"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              onClick={(e) => e.stopPropagation()}
            >
              {children}
            </motion.div>
            <button onClick={onClose} className="lift mt-4 flex size-12 items-center justify-center rounded-full bg-white text-ink shadow-lg" aria-label={L('বন্ধ করো', 'Close')}>
              <X size={24} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
