import { ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useCelebrate } from '../../components/Celebrate'
import { Mascot } from '../../components/Mascot'
import { TraceCanvas } from '../../components/TraceCanvas'
import { numbers, traceDigits } from '../../content/numbers'
import { useT } from '../../i18n/useT'
import { useKid, useStore } from '../../lib/progress/ProgressContext'
import { sayPhrase, speak } from '../../lib/speech'

const ACTIVITY = 'math-trace'

/** Says a digit: the Bangla number word for ০ to ৯ (its card clip), the English digit for 0 to 9. */
const sayDigit = (d: (typeof traceDigits)[number]) => (d.lang === 'bn' ? speak(numbers[d.value].bnWord, 'bn', { clipId: `num-${d.value}` }) : speak(String(d.value), 'en'))

/** Trace numbers, like Trace letters: pick a digit from the strip (Bangla ০ to ৯, then English 0 to 9), then trace it. */
export function NumberTrace() {
  const { t, L } = useT()
  const celebrate = useCelebrate()
  const store = useStore()
  const { completed } = useKid()
  const [index, setIndex] = useState(0)
  const [solved, setSolved] = useState(false)
  const item = traceDigits[index]
  const key = (d: (typeof traceDigits)[number]) => `${ACTIVITY}:${d.digit}`

  const choose = (i: number) => {
    setIndex(i)
    setSolved(false)
    void sayDigit(traceDigits[i])
  }

  return (
    <div className="flex flex-col items-center gap-3 py-3">
      <div className="flex w-full gap-2 overflow-x-auto pb-2" role="group" aria-label={L('সংখ্যা বাছাই করো', 'Pick a number')}>
        {traceDigits.map((d, i) => (
          <button
            key={d.digit}
            onClick={() => choose(i)}
            aria-pressed={i === index}
            className={`relative h-16 min-w-16 shrink-0 rounded-2xl px-2 text-3xl leading-normal font-extrabold shadow transition hover:-translate-y-0.5 ${i === index ? 'bg-leaf text-white' : 'bg-white hover:bg-sun/40'} ${i === 10 ? 'ml-3' : ''}`}
          >
            {d.digit}
            {completed[key(d)] && <span className="absolute top-1 right-1 size-2 rounded-full bg-sun" aria-label={L('লেখা হয়েছে', 'done')} />}
          </button>
        ))}
      </div>
      <Mascot size={80} say={solved ? t('wellDone') : t('traceNumberHint')} mood={solved ? 'wow' : 'happy'} />
      <TraceCanvas
        key={item.digit}
        letter={item.digit}
        clearLabel={t('clear')}
        onDone={() => {
          setSolved(true)
          // A star the first time each number is traced; tracing it again is cheered without one.
          celebrate(ACTIVITY, { star: !completed[key(item)] })
          store.markCompleted(key(item))
          void sayPhrase('great', item.lang).then(() => sayDigit(item))
        }}
      />
      {solved && index < traceDigits.length - 1 && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => choose(index + 1)}
          className="lift flex items-center gap-2 rounded-full bg-leaf px-8 py-3 text-2xl font-bold text-white shadow"
        >
          {t('next')} <ArrowRight size={24} strokeWidth={2.6} />
        </motion.button>
      )}
    </div>
  )
}
