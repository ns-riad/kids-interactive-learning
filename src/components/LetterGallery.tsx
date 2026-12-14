import { ChevronLeft, ChevronRight, Star, Volume2 } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import type { LetterItem } from '../content/bangla-alphabet'
import { useT } from '../i18n/useT'
import { useProgress, useStore } from '../lib/progress/ProgressContext'
import { speak } from '../lib/speech'
import type { Lang } from '../lib/types'
import { useCelebrate } from './Celebrate'
import { letterDisplay, letterSentence } from './letterSpeech'

const tileColors = ['bg-tiger', 'bg-sky', 'bg-leaf', 'bg-berry', 'bg-grape', 'bg-sun']

/** Grid of letter tiles; tapping one opens a big card with picture, word and voice. */
export function LetterGallery({ items, lang, activityId }: { items: LetterItem[]; lang: Lang; activityId: string }) {
  const [open, setOpen] = useState<number | null>(null)
  const store = useStore()
  const { completed } = useProgress()
  const celebrate = useCelebrate()
  const { t } = useT()

  const itemId = (i: LetterItem) => `${activityId}:${i.letter}`

  const show = (index: number) => {
    const item = items[index]
    setOpen(index)
    void speak(letterSentence(item, lang), lang, { clipId: item.letter })
    if (!completed[itemId(item)]) {
      store.markCompleted(itemId(item))
      celebrate(activityId)
    }
  }

  const item = open !== null ? items[open] : null

  // Keyboard: Esc closes the card, arrow keys move between letters.
  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      else if (e.key === 'ArrowRight' && open < items.length - 1) show(open + 1)
      else if (e.key === 'ArrowLeft' && open > 0) show(open - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <>
      <div className="grid grid-cols-3 gap-3 py-4 sm:grid-cols-5 md:grid-cols-6">
        {items.map((it, i) => (
          <motion.button
            key={it.letter}
            whileTap={{ scale: 0.9 }}
            whileHover={{ y: -4 }}
            onClick={() => show(i)}
            className={`${tileColors[i % tileColors.length]} relative flex aspect-square flex-col items-center justify-center rounded-3xl text-white shadow-[0_6px_0_rgba(0,0,0,0.15)]`}
            aria-label={`${it.letter}, ${it.word}`}
          >
            <span className="px-1 text-5xl leading-tight font-extrabold sm:text-6xl">{letterDisplay(it)}</span>
            <span className="emoji mt-1 text-2xl">{it.pic}</span>
            {completed[itemId(it)] && <Star size={18} fill="#fff" stroke="#fff" className="absolute top-2 right-2" aria-label="done" />}
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {item && open !== null && (
          <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center bg-ink/50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.div
              key={item.letter}
              initial={{ scale: 0.5, rotate: -8 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="flex w-full max-w-md flex-col items-center gap-2 rounded-[2.5rem] bg-white p-6 shadow-2xl"
            >
              <button
                className="px-4 text-[8rem] leading-[1.2] font-extrabold text-tiger"
                onClick={() => speak(letterSentence(item, lang), lang, { clipId: item.letter })}
                aria-label={t('listen')}
              >
                {letterDisplay(item)}
              </button>
              <motion.span
                className="emoji text-8xl"
                animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }}
                transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1 }}
              >
                {item.pic}
              </motion.span>
              <button
                className="text-5xl font-extrabold"
                onClick={() => speak(item.word, lang, { clipId: `word-${item.word}` })}
              >
                {item.word}
              </button>
              {lang === 'bn' && <span className="text-xl text-ink/60">{item.wordEn}</span>}
              <div className="mt-3 flex w-full justify-between gap-3">
                <NavBtn disabled={open === 0} onClick={() => show(open - 1)} label={<ChevronLeft size={32} strokeWidth={2.6} />} />
                <button
                  onClick={() => speak(letterSentence(item, lang), lang, { clipId: item.letter })}
                  className="lift flex flex-1 items-center justify-center gap-2 rounded-full bg-sun px-4 py-3 text-2xl font-bold shadow"
                >
                  <Volume2 size={26} /> {t('listen')}
                </button>
                <NavBtn disabled={open === items.length - 1} onClick={() => show(open + 1)} label={<ChevronRight size={32} strokeWidth={2.6} />} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function NavBtn({ disabled, onClick, label }: { disabled: boolean; onClick: () => void; label: ReactNode }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className="lift flex h-16 w-16 items-center justify-center rounded-full bg-cream shadow disabled:pointer-events-none disabled:opacity-30"
    >
      {label}
    </button>
  )
}
