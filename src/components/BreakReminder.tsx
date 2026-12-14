import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useT } from '../i18n/useT'
import { useProgress } from '../lib/progress/ProgressContext'
import { sayPhrase } from '../lib/speech'
import { Mascot } from './Mascot'

/** After the parent-chosen number of minutes, gently suggests a break. */
export function BreakReminder() {
  const { settings } = useProgress()
  const { t, lang } = useT()
  const [show, setShow] = useState(false)
  const [startedAt, setStartedAt] = useState(() => Date.now())

  useEffect(() => {
    if (!settings.breakMinutes) return
    const ms = settings.breakMinutes * 60_000 - (Date.now() - startedAt)
    const id = window.setTimeout(() => {
      setShow(true)
      void sayPhrase('breakTime', lang)
    }, Math.max(0, ms))
    return () => window.clearTimeout(id)
  }, [settings.breakMinutes, startedAt, t, lang])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-sky p-6 text-center text-white"
        >
          <Mascot size={160} />
          <h2 className="text-4xl font-extrabold">{t('breakTitle')}</h2>
          <p className="text-2xl">{t('breakBody')}</p>
          <button
            onClick={() => {
              setShow(false)
              setStartedAt(Date.now())
            }}
            className="mt-4 rounded-full bg-white px-8 py-3 text-2xl font-bold text-sky shadow"
          >
            {t('breakDone')}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
