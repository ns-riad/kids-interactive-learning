import { ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useCelebrate } from '../../components/Celebrate'
import { letterSentence } from '../../components/letterSpeech'
import { Mascot } from '../../components/Mascot'
import { TraceCanvas } from '../../components/TraceCanvas'
import type { LetterItem } from '../../content/bangla-alphabet'
import { useT } from '../../i18n/useT'
import { useKid, useStore } from '../../lib/progress/ProgressContext'
import { sayPhrase, speak } from '../../lib/speech'
import type { Lang } from '../../lib/types'

/** Pick a letter from the strip, then trace it. */
export function LetterTrace({ items, lang, activityId }: { items: LetterItem[]; lang: Lang; activityId: string }) {
  const { t } = useT()
  const celebrate = useCelebrate()
  const store = useStore()
  const { completed } = useKid()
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
            className={`h-16 min-w-16 shrink-0 rounded-2xl px-2 text-3xl leading-normal font-extrabold shadow transition hover:-translate-y-0.5 ${i === index ? 'bg-tiger text-white' : 'bg-white hover:bg-sun/40'}`}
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
          // A star the first time each letter is traced; tracing it again is cheered without one.
          celebrate(activityId, { star: !completed[`${activityId}:${item.letter}`] })
          store.markCompleted(`${activityId}:${item.letter}`)
          void sayPhrase('great', lang).then(() => speak(item.say ?? item.letter, lang, { clipId: `name-${item.letter}` }))
        }}
      />
      {solved && index < traceable.length - 1 && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => choose(index + 1)}
          className="lift flex items-center gap-2 rounded-full bg-tiger px-8 py-3 text-2xl font-bold text-white shadow"
        >
          {t('next')} <ArrowRight size={24} strokeWidth={2.6} />
        </motion.button>
      )}
    </div>
  )
}
