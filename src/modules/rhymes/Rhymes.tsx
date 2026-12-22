import { motion } from 'framer-motion'
import { CircleHelp, Music, Play, Square, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCelebrate } from '../../components/Celebrate'
import { Mascot } from '../../components/Mascot'
import { Page } from '../../components/Page'
import { VoiceNotice } from '../../components/VoiceNotice'
import { rhymes } from '../../content/rhymes'
import { activeKid } from '../../lib/progress/ProgressStore'
import { useT } from '../../i18n/useT'
import { useKid, useStore } from '../../lib/progress/ProgressContext'
import { speak, stopSpeaking } from '../../lib/speech'

const cardColors = ['bg-tiger', 'bg-sky', 'bg-leaf', 'bg-grape', 'bg-berry']
const MotionLink = motion.create(Link)

export function RhymeList() {
  const { pick } = useT()
  const { completed } = useKid()
  return (
    <Page title={pick({ bn: 'ছড়া ও কবিতা', en: 'Rhymes' })} backTo="/preschool">
      {(['bn', 'en'] as const).map((lang) => (
        <section key={lang} className="py-4 text-center">
          <h2 className="mb-4 text-3xl font-extrabold">{lang === 'bn' ? 'বাংলা ছড়া' : 'English rhymes'}</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {rhymes
              .filter((r) => r.lang === lang)
              .map((r, i) => (
                <MotionLink
                  key={r.id}
                  to={`/preschool/rhymes/${r.id}`}
                  whileHover={{ y: -6, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  className="group relative flex w-[calc(50%-0.5rem)] flex-col items-center gap-3 overflow-hidden rounded-3xl bg-white px-4 pt-6 pb-5 shadow-[0_6px_0_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[0_14px_26px_-8px_rgba(0,0,0,0.25)] sm:w-56"
                >
                  <span
                    className={`${cardColors[i % cardColors.length]} flex h-14 w-14 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:rotate-12`}
                  >
                    <Music size={28} strokeWidth={2.4} />
                  </span>
                  <span className="text-xl leading-snug font-bold">{r.title}</span>
                  <span className="block w-full truncate text-base leading-relaxed text-ink/55">{r.lines[0]}</span>
                  {completed[`rhyme:${r.id}`] && (
                    <Star size={20} fill="#ffcf4a" stroke="#e8a400" className="absolute top-3 right-3" aria-label="done" />
                  )}
                </MotionLink>
              ))}
          </div>
        </section>
      ))}
      <div className="flex justify-center pb-6">
        <Link to="/preschool/quiz/q-rhymes" className="lift flex items-center gap-2 rounded-full bg-grape px-6 py-3 text-xl font-bold text-white shadow">
          <CircleHelp size={24} /> {pick({ bn: 'ছড়ার কুইজ', en: 'Rhymes quiz' })}
        </Link>
      </div>
    </Page>
  )
}

export function RhymePlayer() {
  const { id } = useParams()
  const rhyme = rhymes.find((r) => r.id === id)
  const { t } = useT()
  const store = useStore()
  const celebrate = useCelebrate()
  const [line, setLine] = useState<number | null>(null)
  const run = useRef(0)

  useEffect(
    () => () => {
      run.current++
      stopSpeaking()
    },
    [],
  )

  if (!rhyme) return <Page backTo="/preschool/rhymes">{null}</Page>

  const say = (i: number) => speak(rhyme.say?.[i] ?? rhyme.lines[i], rhyme.lang, { clipId: `rhyme-${rhyme.id}-${i + 1}`, rate: 0.8 })

  const playAll = async () => {
    const token = ++run.current
    for (let i = 0; i < rhyme.lines.length; i++) {
      if (run.current !== token) return
      setLine(i)
      await say(i)
    }
    if (run.current !== token) return
    setLine(null)
    const key = `rhyme:${rhyme.id}`
    if (!activeKid(store.get()).completed[key]) {
      store.markCompleted(key)
      celebrate('rhymes')
    }
  }

  const stop = () => {
    run.current++
    stopSpeaking()
    setLine(null)
  }

  return (
    <Page title={rhyme.title} backTo="/preschool/rhymes">
      <VoiceNotice lang={rhyme.lang} />
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <motion.div
          animate={line !== null ? { y: [0, -12, 0], rotate: [0, 4, -4, 0] } : { y: 0, rotate: 0 }}
          transition={{ duration: 0.9, repeat: line !== null ? Infinity : 0 }}
        >
          <Mascot size={120} interactive />
        </motion.div>
        <h2 className="px-2 py-1 text-3xl leading-snug font-extrabold">{rhyme.title}</h2>
        <div className="flex gap-3">
          <button onClick={playAll} className="lift flex items-center gap-2 rounded-full bg-leaf px-7 py-3 text-2xl font-bold text-white shadow">
            <Play size={24} fill="currentColor" /> {t('play')}
          </button>
          <button onClick={stop} className="lift flex items-center gap-2 rounded-full bg-white px-6 py-3 text-2xl font-bold shadow">
            <Square size={20} fill="currentColor" /> {t('stop')}
          </button>
        </div>
        <div className="flex w-full max-w-2xl flex-col items-center gap-1 rounded-[2rem] bg-white px-4 py-6 shadow-md sm:px-8">
          {rhyme.lines.map((l, i) => (
            <motion.button
              key={i}
              onClick={() => {
                run.current++
                setLine(i)
                void say(i).then(() => setLine((cur) => (cur === i ? null : cur)))
              }}
              animate={{ scale: line === i ? 1.04 : 1 }}
              className={`w-full rounded-2xl px-4 py-3 text-center text-2xl leading-relaxed transition-colors sm:text-3xl sm:leading-relaxed ${
                line === i ? 'bg-sun font-bold' : 'hover:bg-cream'
              }`}
            >
              {l}
            </motion.button>
          ))}
        </div>
        <p className="text-base text-ink/50">{rhyme.credit}</p>
      </div>
    </Page>
  )
}
