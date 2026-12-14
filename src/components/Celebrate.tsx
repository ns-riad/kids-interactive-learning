import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { STARS_PER_STICKER, stickers } from '../content/stickers'
import { useT } from '../i18n/useT'
import { useStore } from '../lib/progress/ProgressContext'
import { activeKid, totalStars } from '../lib/progress/ProgressStore'
import { playCorrect } from '../lib/sfx'

type CelebrateFn = (activityId: string) => void
const Ctx = createContext<CelebrateFn>(() => {})

/** Gives a star, plays a happy sound and confetti, and shows a sticker when one unlocks. */
export function CelebrationProvider({ children }: { children: ReactNode }) {
  const store = useStore()
  const { t } = useT()
  const [sticker, setSticker] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const celebrate = useCallback<CelebrateFn>(
    (activityId) => {
      const before = totalStars(activeKid(store.get()))
      store.addStar(activityId)
      const after = before + 1
      playCorrect()
      void confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.7 },
        colors: ['#ffcf4a', '#ff8a3d', '#3bb273', '#4aa8ff', '#e0526b', '#8e6cf0'],
        disableForReducedMotion: true,
      })
      if (Math.floor(after / STARS_PER_STICKER) > Math.floor(before / STARS_PER_STICKER)) {
        const idx = Math.floor(after / STARS_PER_STICKER) - 1
        if (idx < stickers.length) {
          setSticker(stickers[idx])
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => setSticker(null), 2800)
        }
      }
    },
    [store],
  )

  return (
    <Ctx.Provider value={celebrate}>
      {children}
      <AnimatePresence>
        {sticker && (
          <motion.button
            onClick={() => setSticker(null)}
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed inset-x-0 top-1/3 z-50 mx-auto flex w-72 flex-col items-center gap-2 rounded-[2rem] bg-white p-6 shadow-2xl"
          >
            <span className="emoji text-8xl">{sticker}</span>
            <span className="text-2xl font-extrabold text-tiger">{t('newSticker')}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  )
}

export const useCelebrate = () => useContext(Ctx)
