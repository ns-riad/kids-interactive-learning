import { motion } from 'framer-motion'
import { UserRound, Volume2 } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import type { CustomCard } from '../../lib/customCards'
import { useStore } from '../../lib/progress/ProgressContext'
import { speak } from '../../lib/speech'

const tileColors = ['bg-tiger/15', 'bg-sky/15', 'bg-leaf/15', 'bg-berry/15', 'bg-grape/15']

/** Lesson step "From your teacher": the word cards a teacher or parent added. Tap to hear. */
export function TeacherCardsStep({ cards, lessonId }: { cards: CustomCard[]; lessonId: string }) {
  const { L } = useT()
  const store = useStore()
  const [active, setActive] = useState<string | null>(null)
  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center justify-center gap-2 text-center text-lg text-ink/70">
        <UserRound size={22} className="text-grape" /> {L('তোমার শিক্ষকের দেওয়া শব্দ। ছুঁয়ে শোনো।', 'Words from your teacher. Tap to hear.')}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {cards.map((c, i) => (
          <motion.button
            key={c.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setActive(c.id)
              store.markCompleted(`${lessonId}:card-${c.id}`)
              void speak(c.word, c.lang)
            }}
            className={`lift relative flex flex-col items-center gap-1 rounded-3xl bg-white p-3 shadow ${active === c.id ? 'ring-4 ring-sun' : ''}`}
          >
            {c.emoji ? (
              <span className={`emoji flex h-24 w-32 items-center justify-center rounded-2xl text-6xl ${tileColors[i % tileColors.length]}`}>{c.emoji}</span>
            ) : (
              <span className={`flex h-24 w-32 items-center justify-center rounded-2xl ${tileColors[i % tileColors.length]}`}>
                <Volume2 size={40} className="text-ink/40" />
              </span>
            )}
            <span className="max-w-full break-words text-center text-3xl font-extrabold leading-normal">{c.word}</span>
            {c.meaning && <span className="text-center text-base text-ink/60">{c.meaning}</span>}
          </motion.button>
        ))}
      </div>
    </div>
  )
}
