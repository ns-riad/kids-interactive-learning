import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { Award } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { achievements, tierOf, TIERS } from '../content/achievements'
import { stickerPath, stickersUnlocked } from '../content/stickers'
import { Emoji } from './Emoji'
import { MedalArt } from './MedalArt'
import { useT } from '../i18n/useT'
import type { Bi } from '../lib/types'
import { useStore } from '../lib/progress/ProgressContext'
import { activeKid, activeProfile, totalStars, type ProgressData } from '../lib/progress/ProgressStore'
import { playCorrect } from '../lib/sfx'

/** `star: false` plays the happy sound and confetti without giving a star (a repeat, or a practice round). */
type CelebrateFn = (activityId: string, opts?: { star?: boolean }) => void
const Ctx = createContext<CelebrateFn>(() => {})

/** Gives a star, plays a happy sound and confetti, and shows a sticker when one unlocks. */
export function CelebrationProvider({ children }: { children: ReactNode }) {
  const store = useStore()
  const { t, pick, L } = useT()
  const [sticker, setSticker] = useState<string | null>(null)
  const [medal, setMedal] = useState<{ title: Bi; tier: number } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const medalTimer = useRef<number | undefined>(undefined)

  // A new medal (a tier of an achievement) shows a short card. Drawings are left out here:
  // counting them needs the drawing store, and the Medals page shows them anyway.
  const tiers = useRef<{ kid: string | null; byId: Map<string, number> }>({ kid: null, byId: new Map() })
  useEffect(() => {
    const read = (d: ProgressData) => new Map(achievements(activeKid(d), activeProfile(d)?.classNo ?? 1, 0).map((a) => [a.id, tierOf(a)]))
    const first = store.get()
    tiers.current = { kid: first.activeId, byId: read(first) }
    return store.subscribe(() => {
      const d = store.get()
      const now = read(d)
      if (d.activeId === tiers.current.kid) {
        for (const a of achievements(activeKid(d), activeProfile(d)?.classNo ?? 1, 0)) {
          const was = tiers.current.byId.get(a.id) ?? 0
          const tier = now.get(a.id) ?? 0
          if (tier > was) {
            window.clearTimeout(medalTimer.current)
            // Wait for a sticker card that may be showing first.
            medalTimer.current = window.setTimeout(() => {
              setMedal({ title: a.title, tier })
              medalTimer.current = window.setTimeout(() => setMedal(null), 3200)
            }, 900)
          }
        }
      }
      tiers.current = { kid: d.activeId, byId: now }
    })
  }, [store])
  useEffect(() => () => window.clearTimeout(medalTimer.current), [])

  const celebrate = useCallback<CelebrateFn>(
    (activityId, opts) => {
      const star = opts?.star ?? true
      const before = totalStars(activeKid(store.get()))
      if (star) store.addStar(activityId)
      const after = before + (star ? 1 : 0)
      playCorrect()
      void confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.7 },
        colors: ['#ffcf4a', '#ff8a3d', '#3bb273', '#4aa8ff', '#e0526b', '#8e6cf0'],
        disableForReducedMotion: true,
      })
      if (stickersUnlocked(after) > stickersUnlocked(before)) {
        setSticker(stickerPath[stickersUnlocked(after) - 1].sticker)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setSticker(null), 2800)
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
            <Emoji char={sticker} className="size-28" />
            <span className="text-2xl font-extrabold text-tiger">{t('newSticker')}</span>
          </motion.button>
        )}
        {medal && !sticker && (
          <motion.button
            onClick={() => setMedal(null)}
            initial={{ scale: 0, rotate: 20 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed inset-x-0 top-1/3 z-50 mx-auto flex w-72 flex-col items-center gap-2 rounded-[2rem] bg-white p-6 text-center shadow-2xl"
          >
            <MedalArt tier={medal.tier - 1} emblem={Award} size={110} shine />
            <span className="text-xl font-extrabold" style={{ color: TIERS[medal.tier - 1].color }}>
              {L('নতুন পদক!', 'New medal!')} {pick(TIERS[medal.tier - 1].name)}
            </span>
            <span className="text-lg font-bold">{pick(medal.title)}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  )
}

export const useCelebrate = () => useContext(Ctx)
