import { Pause, Play, Volume2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { banglaConsonants, banglaVowels, type LetterItem } from '../../content/bangla-alphabet'
import { englishLetters } from '../../content/english-alphabet'
import type { BookId, Step } from '../../content/curriculum/types'
import { bnWord, bnWords, categories } from '../../content/wordbank/bn'
import { classOfId, useAutoVoice } from '../../lib/autoVoice'
import { useT } from '../../i18n/useT'
import { useStore } from '../../lib/progress/ProgressContext'
import { speak, stopSpeaking } from '../../lib/speech'
import type { Lang } from '../../lib/types'
import { LetterTrace } from '../../modules/letters/LetterTrace'
import { BookPageView } from '../BookPageView'
import { PicView } from '../PicView'
import { bookById } from '../../content/curriculum'
import { MathStepView } from './math/MathStepView'

const tileColors = ['bg-tiger', 'bg-sky', 'bg-leaf', 'bg-berry', 'bg-grape']

/** One interactive step of a lesson. */
export function StepView({ step, lessonId, book, lang, page, onPage, onJumpPage }: { step: Step; lessonId: string; book: BookId; lang: Lang; page?: number; onPage?: (i: number) => void; onJumpPage?: (printedPage: number) => void }) {
  switch (step.kind) {
    case 'letters':
      return <LettersStep step={step} lessonId={lessonId} book={book} lang={lang} />
    case 'words':
      return <WordsStep step={step} lessonId={lessonId} book={book} />
    case 'read':
      return <ReadStep step={step} lang={step.lang ?? lang} book={book} />
    case 'trace':
      return <TraceStep step={step} lessonId={lessonId} lang={lang} />
    case 'draw':
      return <BookPageView book={bookById(book)!} pages={step.pages} startDrawing index={page} onIndex={onPage} onJumpPage={onJumpPage} />
    default:
      return <MathStepView step={step} lessonId={lessonId} />
  }
}

function LettersStep({ step, lessonId, book, lang }: { step: Extract<Step, { kind: 'letters' }>; lessonId: string; book: BookId; lang: Lang }) {
  const store = useStore()
  const [active, setActive] = useState<string | null>(null)

  const play = (l: (typeof step.letters)[number]) => {
    setActive(l.letter)
    store.markCompleted(`${lessonId}:letter-${l.letter}`)
    // English cards say the sentence ("A is for ant."): a lone "a" is read as the article.
    if (lang === 'en') void speak(l.sentence ?? l.word, 'en')
    else void speak(`${l.letter}। ${l.sentence ?? l.word}`, 'bn')
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {step.letters.map((l, i) => {
        // The book's picture for this word, if the word bank has it.
        const pic = l.pic ?? bnWords.find((w) => w.bn === l.word)?.pic
        return (
          <motion.button
            key={l.letter}
            onClick={() => play(l)}
            whileTap={{ scale: 0.97 }}
            className={`lift flex items-center gap-4 rounded-3xl bg-white p-3 text-left shadow ${active === l.letter ? 'ring-4 ring-sun' : ''}`}
          >
            <span className={`${tileColors[i % tileColors.length]} flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-5xl font-extrabold text-white`}>{l.letter}</span>
            {pic && <PicView pic={pic} book={book} className="h-20 w-24" emojiClass="text-5xl" />}
            <span className="flex min-w-0 flex-col">
              <span className="text-3xl font-extrabold">{l.word}</span>
              {l.sentence && <span className="text-lg text-ink/70">{l.sentence}</span>}
            </span>
            <Volume2 className="ml-auto shrink-0 text-ink/40" size={24} />
          </motion.button>
        )
      })}
    </div>
  )
}

function WordsStep({ step, lessonId, book }: { step: Extract<Step, { kind: 'words' }>; lessonId: string; book: BookId }) {
  const { pick } = useT()
  const store = useStore()
  const [active, setActive] = useState<string | null>(null)
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {step.words.map((id) => {
        const w = bnWord(id)
        return (
          <motion.button
            key={id}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setActive(id)
              store.markCompleted(`${lessonId}:word-${id}`)
              void speak(w.bn, 'bn', { clipId: `word-${w.bn}` })
            }}
            className={`lift relative flex flex-col items-center gap-1 rounded-3xl bg-white p-3 shadow ${active === id ? 'ring-4 ring-sun' : ''}`}
          >
            <span className="absolute top-2 left-2 rounded-full bg-cream px-2 text-sm font-bold text-ink/70">{pick(categories[w.cat])}</span>
            <PicView pic={w.pic} book={book} className="mt-5 h-24 w-32" emojiClass="text-6xl" />
            <span className="text-3xl font-extrabold">
              <span className="text-berry">{w.bn.startsWith(w.letter) ? w.letter : ''}</span>
              {w.bn.startsWith(w.letter) ? w.bn.slice(w.letter.length) : w.bn}
            </span>
            <span className="text-sm text-ink/50">{w.en}</span>
          </motion.button>
        )
      })}
    </div>
  )
}

function ReadStep({ step, lang, book }: { step: Extract<Step, { kind: 'read' }>; lang: Lang; book: BookId }) {
  const { L } = useT()
  const [line, setLine] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const stop = useRef(false)

  useEffect(
    () => () => {
      stop.current = true
      stopSpeaking()
    },
    [],
  )

  const playAll = async () => {
    if (playing) {
      stop.current = true
      stopSpeaking()
      setPlaying(false)
      return
    }
    stop.current = false
    setPlaying(true)
    for (let i = 0; i < step.lines.length && !stop.current; i++) {
      setLine(i)
      await speak(step.lines[i], lang)
      await new Promise((r) => setTimeout(r, 350))
    }
    setPlaying(false)
    setLine(null)
  }

  // The listening part starts on its own when it opens (always for Class 1, for Class 2 to 5 when the parental
  // corner's switch is on); the button stops or restarts it.
  const autoPlay = useAutoVoice('listen', classOfId(book))
  const startedRef = useRef(false)
  useEffect(() => {
    if (!autoPlay) return
    const t = window.setTimeout(() => {
      if (startedRef.current) return
      startedRef.current = true
      void playAll()
    }, 500)
    return () => window.clearTimeout(t)
  })

  return (
    <div className="flex flex-col items-center gap-3">
      <button onClick={() => void playAll()} className="lift flex items-center gap-2 rounded-full bg-sun px-6 py-2 text-xl font-bold shadow">
        {playing ? <Pause size={22} /> : <Play size={22} />} {playing ? L('থামাও', 'Stop') : L('সব শুনি', 'Hear all')}
      </button>
      <div className="flex w-full flex-col gap-2 rounded-[2rem] bg-white p-4 shadow">
        {step.lines.map((text, i) => (
          <button
            key={i}
            onClick={() => {
              setLine(i)
              void speak(text, lang)
            }}
            className={`rounded-2xl px-3 py-1 text-left text-2xl font-bold transition-colors sm:text-3xl ${line === i ? 'bg-sun/60' : 'hover:bg-cream'}`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}

const knownLetters = new Map<string, LetterItem>([...banglaVowels, ...banglaConsonants, ...englishLetters].map((l) => [l.letter, l]))

function TraceStep({ step, lessonId, lang }: { step: Extract<Step, { kind: 'trace' }>; lessonId: string; lang: Lang }) {
  const items = step.glyphs.map((g) => knownLetters.get(g) ?? { letter: g, word: '', wordEn: '', pic: '' })
  return <LetterTrace items={items} lang={lang} activityId={lessonId} />
}
