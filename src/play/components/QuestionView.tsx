/** A question as the host and the big screen show it (no answering). */
import { Volume2 } from 'lucide-react'
import { speak } from '../../lib/speech'
import { useT } from '../../i18n/useT'
import type { PublicQuestion, Reveal } from '../engine/types'
import { BlanksView, ClassifyView, ListenButton, MatchView, PinBoard } from './NewTypes'
import { DistributionChart, OPTION_STYLES, OptionBadge, OptionContent, ShowBox, WordCloud } from './ui'
import { MathText } from './MathText'
import { exprTex } from '../engine/expr'
import { TruthExpr, TruthGrid } from './Truth'
import { LineValue, NumberLineBoard } from './NumberLine'
import { CodeBlock, CodeOutput } from './Code'
import { IdeaWall, ScaleResult, SlideView } from './Audience'
import { LIKERT } from '../engine/audience'

export function QuestionView({ q, reveal, big, step }: { q: PublicQuestion; reveal?: Reveal | null; big?: boolean; step?: number }) {
  const { L, N } = useT()
  if (q.type === 'slide') return <SlideView q={q} step={step} big={big} />
  const opts = q.type === 'truefalse' ? [{ text: L('সত্য', 'True') }, { text: L('মিথ্যা', 'False') }] : q.options
  const showOptions = ['quiz', 'multi', 'truefalse', 'poll', 'order', 'audio'].includes(q.type)
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-start gap-3">
        <h2 className={`text-center font-extrabold ${big ? 'text-5xl' : 'text-3xl'}`}>
          {q.prompt ? <MathText text={q.prompt} /> : q.type === 'blanks' ? L('শূন্যস্থান পূরণ করো', 'Fill in the blanks') : ''}
        </h2>
        {q.say && q.type !== 'audio' && (
          <button
            className="lift shrink-0 rounded-full bg-white p-2 shadow"
            onClick={() => void speak(q.say!.text, q.say!.lang, q.say!.clip ? { clipId: q.say!.clip } : {})}
            aria-label={L('শোনো', 'Listen')}
          >
            <Volume2 />
          </button>
        )}
      </div>
      <ShowBox q={q} big={big} />
      {q.type === 'audio' && <ListenButton q={q} big={big} />}
      {q.type === 'blanks' && <BlanksView q={q} reveal={reveal} big={big} />}
      {q.type === 'match' && <MatchView q={q} reveal={reveal} big={big} />}
      {q.type === 'classify' && <ClassifyView q={q} reveal={reveal} big={big} />}
      {q.type === 'pin' && (
        <div className={`w-full ${big ? 'max-w-3xl' : 'max-w-xl'}`}>
          <PinBoard q={q} target={reveal?.target} pins={reveal?.pins} label={q.prompt} />
        </div>
      )}
      {reveal && q.type === 'number' && reveal.number && (
        <p className="text-4xl font-extrabold text-leaf-deep">
          {L('সঠিক উত্তর', 'Answer')}: {N(reveal.number.answer)}
          {reveal.number.tolerance ? ` ± ${N(reveal.number.tolerance)}` : ''}
          {q.unit ? ` ${q.unit}` : ''}
        </p>
      )}
      {reveal && q.type === 'number' && reveal.words && reveal.words.length > 0 && <WordCloud words={reveal.words} />}
      {!reveal && q.type === 'number' && q.unit && (
        <p className="text-2xl text-ink/70">
          {L('একক', 'Unit')}: {q.unit}
        </p>
      )}
      {reveal && (q.type === 'pin' || q.type === 'blanks' || q.type === 'match' || q.type === 'classify' || q.type === 'number' || q.type === 'truth' || q.type === 'numline' || q.type === 'code') && (
        <p className="text-2xl font-bold">{L(`${N(reveal.counts[0] ?? 0)} জন / ${N(reveal.answered)} জন পুরো ঠিক`, `${reveal.counts[0] ?? 0} of ${reveal.answered} fully right`)}</p>
      )}
      {reveal && reveal.q !== undefined && (q.type === 'quiz' || q.type === 'multi' || q.type === 'truefalse' || q.type === 'poll' || q.type === 'audio') && (
        <DistributionChart q={q} counts={reveal.counts} correct={q.type === 'poll' ? undefined : reveal.correct} big={big} />
      )}
      {reveal && reveal.words && <WordCloud words={reveal.words} />}
      {q.type === 'rating' && !reveal && (
        <p className="flex items-center gap-2 text-2xl text-ink/70" data-scale-hint>
          {L(`১ থেকে ${N(q.scale?.max ?? 5)}`, `From 1 to ${q.scale?.max ?? 5}`)}
          {q.scale?.low && q.scale.high ? ` (${q.scale.low} … ${q.scale.high})` : ''}
        </p>
      )}
      {q.type === 'likert' && !reveal && (
        <p className="text-center text-xl text-ink/70" data-scale-hint>
          {LIKERT.map(([bn, en]) => L(bn, en)).join(' · ')}
        </p>
      )}
      {q.type === 'brainstorm' && !reveal && <p className="text-2xl text-ink/70">{L('প্রত্যেকে তিনটি পর্যন্ত ভাবনা পাঠাও', 'Everyone sends up to three ideas')}</p>}
      {reveal && (q.type === 'rating' || q.type === 'likert') && <ScaleResult q={q} counts={reveal.counts} average={reveal.average} big={big} />}
      {reveal && q.type === 'brainstorm' && <IdeaWall ideas={reveal.ideas ?? []} big={big} />}
      {q.type === 'open' && (
        <p className="text-2xl font-bold" data-open-note>
          {reveal
            ? L(`${N(reveal.answered)}টি উত্তর এসেছে; শিক্ষক পড়ে নম্বর দেবেন`, `${reveal.answered} answers sent; the teacher reads and marks them`)
            : L('নিজের ভাষায় লিখে উত্তর দাও', 'Write the answer in your own words')}
        </p>
      )}
      {reveal && q.type === 'slider' && reveal.sliderAnswer !== undefined && (
        <p className="text-4xl font-extrabold text-leaf-deep">
          {L('সঠিক উত্তর', 'Answer')}: {N(reveal.sliderAnswer)}
        </p>
      )}
      {q.type === 'numline' && q.line && (
        <div className={`flex w-full flex-col items-center gap-3 ${big ? 'max-w-5xl' : 'max-w-3xl'}`} data-numline-view>
          <NumberLineBoard line={q.line} answer={reveal?.number?.answer} margin={reveal?.number?.tolerance} placed={reveal?.placed} big={big} />
          {reveal?.number && (
            <p className="flex flex-wrap items-center justify-center gap-2 text-4xl font-extrabold text-leaf-deep" data-numline-answer-shown>
              {L('সঠিক উত্তর', 'Answer')}: <LineValue v={reveal.number.answer} line={q.line} />
              {reveal.number.tolerance > 0 && (
                <span className="text-2xl">
                  ± <LineValue v={reveal.number.tolerance} line={{ ...q.line, frac: false }} />
                </span>
              )}
            </p>
          )}
        </div>
      )}
      {q.type === 'code' && q.code && (
        <div className={`flex w-full flex-col items-center gap-3 ${big ? 'max-w-5xl' : 'max-w-3xl'}`} data-code-view>
          <CodeBlock code={q.code} big={big} answer={reveal && q.code.mode === 'line' ? reveal.accepted[0] : undefined} />
          {reveal && q.code.mode === 'output' && reveal.accepted.length > 0 && <CodeOutput text={reveal.accepted[0]} big={big} />}
          {reveal && q.code.mode === 'line' && reveal.accepted.length > 1 && (
            <p className="text-xl">
              {L('এগুলোও সঠিক', 'Also right')}:{' '}
              <code className="rounded bg-white px-2 font-mono" dir="ltr">
                {reveal.accepted.slice(1).join('  |  ')}
              </code>
            </p>
          )}
        </div>
      )}
      {q.type === 'truth' && q.table && (
        <div className="flex flex-col items-center gap-3" data-truth-view={q.table.mode}>
          {q.table.expr && <TruthExpr expr={q.table.expr} vars={q.table.vars} big={big} />}
          <TruthGrid vars={q.table.vars} out={q.table.mode === 'write' ? (q.table.out ?? '') : (reveal?.table ?? '')} parts={reveal && q.table.mode === 'fill' ? reveal.parts : undefined} big={big} />
        </div>
      )}
      {reveal && (q.type === 'expr' || (q.type === 'truth' && q.table?.mode === 'write')) && reveal.accepted.length > 0 && (
        <p className="flex flex-wrap items-center justify-center gap-2 text-3xl font-extrabold text-leaf-deep" data-expr-answer-shown>
          {L('সঠিক উত্তর', 'Answer')}: <MathText text={`$${exprTex(reveal.accepted[0], q.exprMode ?? 'boolean') ?? reveal.accepted[0]}$`} />
        </p>
      )}
      {reveal && q.type === 'type' && reveal.accepted.length > 0 && (
        <p className="text-3xl font-extrabold text-leaf-deep">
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
      {reveal?.explanation && (
        <p className="max-w-2xl rounded-2xl bg-sun/40 p-4 text-center text-xl">
          <MathText text={reveal.explanation} />
        </p>
      )}
    </div>
  )
}
