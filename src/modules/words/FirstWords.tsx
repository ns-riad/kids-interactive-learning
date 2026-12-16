import { motion, useReducedMotion } from 'framer-motion'
import { BookOpen, Search, Star, Volume2 } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useCelebrate } from '../../components/Celebrate'
import { Quiz } from '../../components/Quiz'
import { findQuestion, findRound, firstWordGroups, firstWords, type FirstWord } from '../../content/first-words'
import { useT } from '../../i18n/useT'
import { useKid, useStore } from '../../lib/progress/ProgressContext'
import { speak } from '../../lib/speech'
import type { Lang } from '../../lib/types'

const groupColors: Record<string, string> = { family: 'bg-tiger', body: 'bg-sky', colour: 'bg-grape', thing: 'bg-leaf', animal: 'bg-berry' }

/** A word's picture: its emoji, or a round colour swatch for colour words. */
export function WordPicture({ w, size = 'big' }: { w: FirstWord; size?: 'big' | 'small' }) {
  if (w.swatch)
    return (
      <span
        className={`block rounded-full border-4 shadow-inner ${size === 'big' ? 'h-20 w-20 sm:h-24 sm:w-24' : 'h-14 w-14'}`}
        style={{ background: w.swatch, borderColor: w.swatch === '#ffffff' ? '#d9cfc2' : 'rgba(255,255,255,0.8)' }}
        aria-hidden
      />
    )
  return <span className={`emoji ${size === 'big' ? 'text-7xl sm:text-8xl' : 'text-5xl'}`}>{w.emoji}</span>
}

/** Says a word in the activity's language (a recorded clip is used when one exists). */
const sayWord = (w: FirstWord, lang: Lang) => speak(w[lang], lang, { clipId: `word-${w[lang]}` })

/**
 * Very first words (ages 1 to 3): a picture gallery (tap to hear, each new word gives a star and
 * counts as a card) and a "find the picture" game (graded rounds). `lang` is the language of the
 * words; the interface around them follows the chosen interface language.
 */
export function FirstWords({ lang, activityId }: { lang: Lang; activityId: string }) {
  const { L } = useT()
  const [tab, setTab] = useState<'look' | 'find'>('look')
  const tabs = [
    { id: 'look' as const, icon: BookOpen, label: L('দেখি ও শুনি', 'Look & listen') },
    { id: 'find' as const, icon: Search, label: L('ছবি খুঁজি', 'Find the picture') },
  ]
  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <div className="flex flex-wrap justify-center gap-3" role="tablist">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`lift flex items-center gap-2 rounded-full px-5 py-2.5 text-xl leading-snug font-bold shadow ${tab === id ? 'bg-tiger text-white' : 'bg-white'}`}
          >
            <Icon size={22} strokeWidth={2.4} /> {label}
          </button>
        ))}
      </div>
      <div className="w-full">{tab === 'look' ? <WordGallery lang={lang} activityId={activityId} /> : <FindPicture lang={lang} activityId={activityId} />}</div>
    </div>
  )
}

function WordGallery({ lang, activityId }: { lang: Lang; activityId: string }) {
  const { pick, lang: ui } = useT()
  const { completed } = useKid()
  const store = useStore()
  const celebrate = useCelebrate()
  const reduce = useReducedMotion()
  const [last, setLast] = useState<string | null>(null)

  const open = (w: FirstWord) => {
    setLast(w.id)
    void sayWord(w, lang)
    const key = `${activityId}:${w.id}`
    if (!completed[key]) {
      store.markCompleted(key)
      celebrate(activityId)
    }
  }

  return (
    <div className="flex flex-col gap-5 py-4">
      {firstWordGroups.map((g) => (
        <section key={g.id} className="flex flex-col gap-3">
          <h2 className="flex items-center gap-2 text-2xl leading-snug font-extrabold">
            <span className={`h-4 w-4 rounded-full ${groupColors[g.id]}`} aria-hidden />
            {pick(g.title)}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {firstWords
              .filter((w) => w.group === g.id)
              .map((w, i) => (
                <motion.button
                  key={w.id}
                  onClick={() => open(w)}
                  whileTap={{ scale: 0.92 }}
                  whileHover={{ y: -5, scale: 1.03 }}
                  animate={last === w.id && !reduce ? { rotate: [0, -6, 6, 0] } : {}}
                  transition={{ duration: 0.5 }}
                  aria-label={w[lang]}
                  className="relative flex min-h-40 flex-col items-center justify-center gap-2 rounded-3xl bg-white p-3 shadow-[0_6px_0_rgba(0,0,0,0.1)]"
                >
                  <motion.span
                    className="flex items-center justify-center"
                    animate={reduce ? {} : { y: [0, -4, 0] }}
                    transition={{ duration: 3 + (i % 3) * 0.4, repeat: Infinity, ease: 'easeInOut', delay: (i % 4) * 0.3 }}
                  >
                    <WordPicture w={w} />
                  </motion.span>
                  <span className="text-3xl leading-snug font-extrabold">{w[lang]}</span>
                  {/* The meaning in the interface language when it differs from the word's language. */}
                  {ui !== lang && <span className="text-base leading-snug text-ink/55">{w[ui]}</span>}
                  {completed[`${activityId}:${w.id}`] && <Star size={18} fill="#ffcf4a" stroke="#e8a400" className="absolute top-2 right-2" aria-hidden />}
                  <Volume2 size={18} className="absolute top-2 left-2 text-ink/25" aria-hidden />
                </motion.button>
              ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/** Hear a word, tap its picture. Rounds are counted and graded like the other games. */
function FindPicture({ lang, activityId }: { lang: Lang; activityId: string }) {
  const { L, lang: ui } = useT()
  const makeRound = useCallback(() => {
    const { answer, choices } = findRound(4)
    const q = findQuestion(answer)
    return {
      prompt: (
        <div className="flex flex-col items-center gap-1">
          <span className="text-5xl leading-snug font-extrabold text-tiger">{q[lang]}</span>
          {ui !== lang && <span className="text-xl leading-snug text-ink/60">{q[ui]}</span>}
        </div>
      ),
      speakPrompt: () => void speak(q[lang], lang),
      options: choices.map((w) => ({ key: w.id, label: w[lang], correct: w.id === answer.id, content: <WordPicture w={w} /> })),
    }
  }, [lang, ui])
  return <Quiz activityId={activityId} hint={L('শুনে ছবিটি ছোঁও', 'Listen and tap the picture')} makeRound={makeRound} />
}
