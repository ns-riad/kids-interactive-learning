import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { useCelebrate } from '../../components/Celebrate'
import { countables, numbers, type NumberItem } from '../../content/numbers'
import { useProgress, useStore } from '../../lib/progress/ProgressContext'
import { speak } from '../../lib/speech'

const colors = ['bg-tiger', 'bg-sky', 'bg-leaf', 'bg-berry', 'bg-grape']

/** Bangla numerals ০–২০ with words and that many objects to count. */
export function BanglaNumbers() {
  const [open, setOpen] = useState<NumberItem | null>(null)
  const store = useStore()
  const { completed } = useProgress()
  const celebrate = useCelebrate()

  const show = (n: NumberItem) => {
    setOpen(n)
    void speak(n.bnWord, 'bn', { clipId: `num-${n.value}` })
    const id = `bn-numbers:${n.value}`
    if (!completed[id]) {
      store.markCompleted(id)
      celebrate('bn-numbers')
    }
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-3 py-4 sm:grid-cols-5 md:grid-cols-7">
        {numbers.map((n, i) => (
          <motion.button
            key={n.value}
            whileTap={{ scale: 0.9 }}
            onClick={() => show(n)}
            className={`${colors[i % colors.length]} relative flex aspect-square flex-col items-center justify-center rounded-3xl text-white shadow-[0_6px_0_rgba(0,0,0,0.15)]`}
          >
            <span className="text-5xl leading-none font-extrabold">{n.bnDigit}</span>
            <span className="text-lg">{n.bnWord}</span>
            {completed[`bn-numbers:${n.value}`] && <span className="emoji absolute top-1 right-2 text-lg">⭐</span>}
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center bg-ink/50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.div
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="flex w-full max-w-md flex-col items-center gap-2 rounded-[2.5rem] bg-white p-6 shadow-2xl"
            >
              <button onClick={() => speak(open.bnWord, 'bn', { clipId: `num-${open.value}` })} className="text-[8rem] leading-none font-extrabold text-tiger">
                {open.bnDigit}
              </button>
              <span className="text-4xl font-extrabold">{open.bnWord}</span>
              <span className="text-xl text-ink/60">
                {open.value} · {open.enWord}
              </span>
              <div className="flex flex-wrap justify-center gap-1">
                {Array.from({ length: open.value }, (_, i) => (
                  <motion.span
                    key={i}
                    className="emoji text-4xl"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.08 }}
                  >
                    {countables[open.value % countables.length]}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
