import { motion } from 'framer-motion'
import { useState } from 'react'
import { useCelebrate } from '../../components/Celebrate'
import { letterSentence } from '../../components/letterSpeech'
import { Mascot } from '../../components/Mascot'
import { TraceCanvas } from '../../components/TraceCanvas'
import type { LetterItem } from '../../content/bangla-alphabet'
import { useT } from '../../i18n/useT'
import { useStore } from '../../lib/progress/ProgressContext'
import { speak } from '../../lib/speech'
import type { Lang } from '../../lib/types'

/** Pick a letter from the strip, then trace it. */
export function LetterTrace({ items, lang, activityId }: { items: LetterItem[]; lang: Lang; activityId: string }) {
  const { t } = useT()
  const celebrate = useCelebrate()
  const store = useStore()
  const [index, setIndex] = useState(0)
  const [solved, setSolved] = useState(false)
  // Signs like ং ঃ ঁ cannot be traced on their own, so skip them here.
  const traceable = items.filter((i) => !i.display)
  const item = traceable[index]

  const choose = (i: number) => {
    setIndex(i)
    setSolved(false)
    void speak(letterSentence(traceable[i], lang), lang, { clipId: traceable[i].letter })
  }

  return (
    <div className="flex flex-col items-center gap-3 py-3">
      <div className="flex w-full gap-2 overflow-x-auto pb-2">
        {traceable.map((it, i) => (
          <button
            key={it.letter}
            onClick={() => choose(i)}
            className={`h-14 min-w-14 rounded-2xl text-3xl font-extrabold shadow ${i === index ? 'bg-tiger text-white' : 'bg-white'}`}
          >
            {it.letter}
          </button>
        ))}
      </div>
      <Mascot size={80} say={solved ? t('wellDone') : t('traceHint')} mood={solved ? 'wow' : 'happy'} />
      <TraceCanvas
        key={item.letter}
        letter={item.letter}
        clearLabel={t('clear')}
        onDone={() => {
          setSolved(true)
          store.markCompleted(`${activityId}:${item.letter}`)
          celebrate(activityId)
          void speak(lang === 'bn' ? `দারুণ! ${item.letter}` : `Great! ${item.letter}`, lang)
        }}
      />
      {solved && index < traceable.length - 1 && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => choose(index + 1)}
          className="rounded-full bg-tiger px-8 py-3 text-2xl font-bold text-white shadow active:scale-95"
        >
          {t('next')} ➡️
        </motion.button>
      )}
    </div>
  )
}
