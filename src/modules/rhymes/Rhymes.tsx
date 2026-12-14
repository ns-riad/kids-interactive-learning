import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCelebrate } from '../../components/Celebrate'
import { Page } from '../../components/Page'
import { VoiceNotice } from '../../components/VoiceNotice'
import { rhymes } from '../../content/rhymes'
import { useT } from '../../i18n/useT'
import { useProgress, useStore } from '../../lib/progress/ProgressContext'
import { speak, stopSpeaking } from '../../lib/speech'

export function RhymeList() {
  const { pick } = useT()
  const { completed } = useProgress()
  return (
    <Page title={pick({ bn: 'ছড়া ও কবিতা', en: 'Rhymes' })} backTo="/">
      {(['bn', 'en'] as const).map((lang) => (
        <section key={lang} className="py-3">
          <h2 className="mb-2 text-2xl font-extrabold">{lang === 'bn' ? 'বাংলা ছড়া' : 'English rhymes'}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {rhymes
              .filter((r) => r.lang === lang)
              .map((r) => (
                <Link
                  key={r.id}
                  to={`/rhymes/${r.id}`}
                  className="relative flex flex-col items-center gap-1 rounded-3xl bg-white p-4 text-center shadow-[0_6px_0_rgba(0,0,0,0.08)] active:scale-95"
                >
                  <span className="emoji text-6xl">{r.pic}</span>
                  <span className="text-xl font-bold">{r.title}</span>
                  {completed[`rhyme:${r.id}`] && <span className="emoji absolute top-2 right-3">⭐</span>}
                </Link>
              ))}
          </div>
        </section>
      ))}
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

  if (!rhyme) return <Page backTo="/rhymes">🤔</Page>

  const say = (i: number) => speak(rhyme.lines[i], rhyme.lang, { clipId: `rhyme-${rhyme.id}-${i + 1}`, rate: 0.8 })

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
    if (!store.get().completed[key]) {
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
    <Page title={rhyme.title} backTo="/rhymes">
      <VoiceNotice lang={rhyme.lang} />
      <div className="flex flex-col items-center gap-4 py-4">
        <motion.span
          className="emoji text-9xl"
          animate={line !== null ? { y: [0, -14, 0], rotate: [0, 6, -6, 0] } : { y: 0 }}
          transition={{ duration: 0.9, repeat: line !== null ? Infinity : 0 }}
        >
          {rhyme.pic}
        </motion.span>
        <h2 className="text-center text-3xl font-extrabold">{rhyme.title}</h2>
        <div className="flex gap-3">
          <button onClick={playAll} className="rounded-full bg-leaf px-8 py-3 text-2xl font-bold text-white shadow active:scale-95">
            ▶️ {t('play')}
          </button>
          <button onClick={stop} className="rounded-full bg-white px-6 py-3 text-2xl font-bold shadow active:scale-95">
            ⏹ {t('stop')}
          </button>
        </div>
        <div className="flex w-full max-w-2xl flex-col gap-2 rounded-[2rem] bg-white p-5 shadow-md">
          {rhyme.lines.map((l, i) => (
            <motion.button
              key={i}
              onClick={() => {
                run.current++
                setLine(i)
                void say(i).then(() => setLine((cur) => (cur === i ? null : cur)))
              }}
              animate={{ scale: line === i ? 1.04 : 1 }}
              className={`rounded-2xl px-3 py-2 text-left text-2xl leading-relaxed sm:text-3xl ${
                line === i ? 'bg-sun font-bold' : ''
              }`}
            >
              {l}
            </motion.button>
          ))}
        </div>
        <p className="text-base text-ink/50">— {rhyme.credit}</p>
      </div>
    </Page>
  )
}
