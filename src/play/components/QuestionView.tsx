/** A question as the host and the big screen show it (no answering). */
import { Volume2 } from 'lucide-react'
import { speak } from '../../lib/speech'
import { useT } from '../../i18n/useT'
import type { PublicQuestion, Reveal } from '../engine/types'
import { DistributionChart, OPTION_STYLES, OptionBadge, OptionContent, ShowBox, WordCloud } from './ui'

export function QuestionView({ q, reveal, big }: { q: PublicQuestion; reveal?: Reveal | null; big?: boolean }) {
  const { L, N } = useT()
  const opts = q.type === 'truefalse' ? [{ text: L('সত্য', 'True') }, { text: L('মিথ্যা', 'False') }] : q.options
  const showOptions = ['quiz', 'multi', 'truefalse', 'poll', 'order'].includes(q.type)
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-start gap-3">
        <h2 className={`text-center font-extrabold ${big ? 'text-5xl' : 'text-3xl'}`}>{q.prompt}</h2>
        {q.say && (
          <button className="lift shrink-0 rounded-full bg-white p-2 shadow" onClick={() => void speak(q.say!.text, q.say!.lang, q.say!.clip ? { clipId: q.say!.clip } : {})} aria-label={L('শোনো', 'Listen')}>
            <Volume2 />
          </button>
        )}
      </div>
      <ShowBox q={q} big={big} />
      {reveal && reveal.q !== undefined && (q.type === 'quiz' || q.type === 'multi' || q.type === 'truefalse' || q.type === 'poll') && (
        <DistributionChart q={q} counts={reveal.counts} correct={q.type === 'poll' ? undefined : reveal.correct} big={big} />
      )}
      {reveal && reveal.words && <WordCloud words={reveal.words} />}
      {reveal && q.type === 'slider' && reveal.sliderAnswer !== undefined && (
        <p className="text-4xl font-extrabold text-leaf">
          {L('সঠিক উত্তর', 'Answer')}: {N(reveal.sliderAnswer)}
        </p>
      )}
      {reveal && q.type === 'type' && reveal.accepted.length > 0 && (
        <p className="text-3xl font-extrabold text-leaf">
          {L('সঠিক উত্তর', 'Answer')}: {reveal.accepted.join(' / ')}
        </p>
      )}
      {showOptions && !(reveal && q.type !== 'order') && (
        <div className={`grid w-full gap-3 ${q.type === 'order' ? '' : 'sm:grid-cols-2'}`}>
          {(q.type === 'order' && reveal ? reveal.correct.map((i) => [opts[i], i] as const) : opts.map((o, i) => [o, i] as const)).map(([o, i], pos) => {
            const s = OPTION_STYLES[i % OPTION_STYLES.length]
            return (
              <div key={pos} className={`flex min-h-20 items-center gap-3 rounded-3xl ${s.bg} p-4 text-white shadow`}>
                {q.type === 'order' && reveal ? <span className="text-2xl font-extrabold">{N(pos + 1)}</span> : <OptionBadge i={i} />}
                <OptionContent o={o} q={q} big={big} />
              </div>
            )
          })}
        </div>
      )}
      {reveal?.explanation && <p className="max-w-2xl rounded-2xl bg-sun/40 p-4 text-center text-xl">{reveal.explanation}</p>}
    </div>
  )
}
