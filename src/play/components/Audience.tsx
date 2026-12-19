/**
 * Presentations and audience interactions (Phase 8): slides, rating, agree-or-disagree (Likert) and brainstorming,
 * as the host, the big screen and the players see them, and a game's brand bar.
 */
import { motion } from 'framer-motion'
import { Lightbulb, Plus, Send, Star, X } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { brandColor, cleanIdeas, IDEA_LEN, IDEAS, LIKERT, stepsShown } from '../engine/audience'
import type { AnswerValue, Brand, PublicQuestion } from '../engine/types'
import { SLIDE_ART, slideKindName } from './audienceText'
import { MathText } from './MathText'
import { btnMain, input, ShowBox } from './ui'

/** A slide: its kind, title, text, picture and (worked example) the steps uncovered so far. */
export function SlideView({ q, step, big, all }: { q: PublicQuestion; step?: number; big?: boolean; all?: boolean }) {
  const { L, N } = useT()
  const s = q.slide
  const kind = s?.kind ?? 'info'
  const Icon = SLIDE_ART[kind]
  const steps = all ? (s?.steps ?? []) : stepsShown(s, step)
  const total = s?.steps?.length ?? 0
  return (
    <article className={`mx-auto flex w-full flex-col gap-4 rounded-[2rem] bg-white p-5 shadow ${big ? 'max-w-5xl p-8' : 'max-w-3xl'}`} data-slide={kind}>
      <span className="flex items-center gap-2 self-start rounded-full bg-cream px-3 py-1 text-sm font-bold text-ink/70">
        <Icon size={16} className="text-tiger-deep" /> {slideKindName(L, kind)}
      </span>
      {q.prompt && <h2 className={`font-extrabold ${big ? 'text-5xl' : 'text-3xl'}`}>{<MathText text={q.prompt} />}</h2>}
      <div className={`flex flex-col gap-4 ${q.image || q.show ? 'md:flex-row md:items-start' : ''}`}>
        {s?.body && (
          <div className={`min-w-0 flex-1 whitespace-pre-line ${big ? 'text-3xl leading-relaxed' : 'text-xl leading-relaxed'}`}>
            <MathText text={s.body} />
          </div>
        )}
        {q.image ? <img src={q.image} alt="" className={`mx-auto rounded-2xl object-contain ${big ? 'max-h-96' : 'max-h-64'}`} /> : <ShowBox q={q} big={big} />}
      </div>
      {kind === 'example' && steps.length > 0 && (
        <ol className="flex flex-col gap-2" data-slide-steps={steps.length}>
          {steps.map((t, i) => (
            <motion.li key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex items-start gap-3 rounded-2xl bg-leaf/10 p-3 ${big ? 'text-3xl' : 'text-xl'}`}>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-leaf-deep text-base font-extrabold text-white">{N(i + 1)}</span>
              <span className="min-w-0 flex-1">
                <MathText text={t} />
              </span>
            </motion.li>
          ))}
          {!all && steps.length < total && (
            <li className="text-center text-ink/70">{L(`আরও ${N(total - steps.length)}টি ধাপ`, `${total - steps.length} more ${total - steps.length === 1 ? 'step' : 'steps'}`)}</li>
          )}
        </ol>
      )}
      {kind === 'discussion' && <p className="flex items-center gap-2 text-lg text-ink/70">{L('পাশের জনের সাথে আলোচনা করো, তারপর শেয়ার করো।', 'Talk it over with a neighbour, then share.')}</p>}
    </article>
  )
}

/** rating: tap a point of the scale (stars up to 5, numbers above). */
function RatingPad({ q, onAnswer, busy }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean }) {
  const { L, N } = useT()
  const max = q.scale?.max ?? 5
  const [hover, setHover] = useState(0)
  const stars = max <= 5
  return (
    <div className="flex flex-col items-center gap-3" data-rating-pad>
      <div className={stars ? 'flex justify-center gap-2' : 'grid grid-cols-5 gap-2'} role="group" aria-label={L('মান দাও', 'Rate')}>
        {Array.from({ length: max }, (_, i) => i + 1).map((v) => (
          <button
            key={v}
            disabled={busy}
            onClick={() => onAnswer(v)}
            onMouseEnter={() => setHover(v)}
            onMouseLeave={() => setHover(0)}
            aria-label={L(`${N(v)} / ${N(max)}`, `${v} of ${max}`)}
            className={`lift grid place-items-center rounded-2xl shadow ${stars ? 'size-14 bg-white sm:size-16' : 'size-14 bg-sky-deep text-xl font-extrabold text-white'}`}
            data-rate={v}
          >
            {stars ? <Star size={36} className={v <= hover ? 'fill-sun text-sun' : 'text-sun'} /> : N(v)}
          </button>
        ))}
      </div>
      {(q.scale?.low || q.scale?.high) && (
        <div className="flex w-full max-w-md justify-between text-sm text-ink/70">
          <span>{q.scale?.low}</span>
          <span>{q.scale?.high}</span>
        </div>
      )}
    </div>
  )
}

const LIKERT_BG = ['bg-berry-deep', 'bg-tiger-deep', 'bg-ink/40', 'bg-sky-deep', 'bg-leaf-deep']

/** likert: five answers from strongly disagree to strongly agree. */
function LikertPad({ onAnswer, busy }: { onAnswer: (v: AnswerValue) => void; busy: boolean }) {
  const { L } = useT()
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-2 sm:grid-cols-5" role="group" aria-label={L('তুমি কতটা একমত?', 'How much do you agree?')} data-likert-pad>
      {LIKERT.map(([bn, en], i) => (
        <button key={i} disabled={busy} onClick={() => onAnswer(i)} className={`lift min-h-16 rounded-2xl px-2 py-3 text-lg font-bold text-white shadow ${LIKERT_BG[i]}`} data-likert={i}>
          {L(bn, en)}
        </button>
      ))}
    </div>
  )
}

/** brainstorm: up to three short ideas, sent together. */
function BrainstormPad({ onAnswer, busy }: { onAnswer: (v: AnswerValue) => void; busy: boolean }) {
  const { L, N } = useT()
  const [ideas, setIdeas] = useState([''])
  const clean = cleanIdeas(ideas)
  return (
    <form
      className="mx-auto flex w-full max-w-xl flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (clean.length) onAnswer(clean)
      }}
      data-brainstorm-pad
    >
      {ideas.map((x, i) => (
        <div key={i} className="flex items-center gap-2">
          <Lightbulb className="shrink-0 text-sun" />
          <input
            className={`${input} text-xl`}
            value={x}
            maxLength={IDEA_LEN}
            autoFocus={i === ideas.length - 1}
            onChange={(e) => setIdeas((a) => a.map((y, j) => (j === i ? e.target.value : y)))}
            placeholder={L(`ভাবনা ${N(i + 1)}`, `Idea ${i + 1}`)}
            aria-label={L(`ভাবনা ${N(i + 1)}`, `Idea ${i + 1}`)}
            data-idea={i}
          />
          {ideas.length > 1 && (
            <button type="button" className="rounded-full bg-cream p-2" onClick={() => setIdeas((a) => a.filter((_, j) => j !== i))} aria-label={L('সরাও', 'Remove')}>
              <X size={18} />
            </button>
          )}
        </div>
      ))}
      <div className="flex flex-wrap justify-center gap-2">
        {ideas.length < IDEAS && (
          <button type="button" className="lift inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-bold shadow" onClick={() => setIdeas((a) => [...a, ''])} data-idea-add>
            <Plus size={18} /> {L('আরেকটি ভাবনা', 'Another idea')}
          </button>
        )}
        <button className={btnMain} disabled={busy || !clean.length} data-submit>
          <Send size={20} /> {L('পাঠাও', 'Send')}
        </button>
      </div>
    </form>
  )
}

export function AudiencePad({ q, onAnswer, busy }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean }) {
  if (q.type === 'rating') return <RatingPad q={q} onAnswer={onAnswer} busy={busy} />
  if (q.type === 'likert') return <LikertPad onAnswer={onAnswer} busy={busy} />
  if (q.type === 'brainstorm') return <BrainstormPad onAnswer={onAnswer} busy={busy} />
  return null
}

/** rating and likert results: answers per point and the average. */
export function ScaleResult({ q, counts, average, big }: { q: PublicQuestion; counts: number[]; average?: number; big?: boolean }) {
  const { L, N } = useT()
  const likert = q.type === 'likert'
  const total = counts.reduce((a, b) => a + b, 0)
  const max = Math.max(1, ...counts)
  const points = likert ? 5 : (q.scale?.max ?? 5)
  const fmt = (x: number) => N(Math.round(x * 10) / 10)
  return (
    <div className={`flex w-full flex-col items-center gap-3 ${big ? 'max-w-4xl' : 'max-w-2xl'}`} data-scale-result={total}>
      {average !== undefined && (
        <p className={`flex items-center gap-2 font-extrabold ${big ? 'text-5xl' : 'text-3xl'}`} data-scale-average={average}>
          {!likert && <Star className="fill-sun text-sun" size={big ? 48 : 32} />}
          {likert ? L(`গড়: ${fmt(average)} / ৫`, `Average: ${fmt(average)} of 5`) : L(`গড়: ${fmt(average)} / ${N(points)}`, `Average: ${fmt(average)} of ${points}`)}
        </p>
      )}
      {likert ? (
        <>
          <div className="flex h-12 w-full overflow-hidden rounded-2xl bg-cream" role="img" aria-label={LIKERT.map(([, en], i) => `${en}: ${counts[i] ?? 0}`).join(', ')}>
            {counts.map((c, i) =>
              c > 0 ? (
                <motion.div
                  key={i}
                  initial={{ width: 0 }}
                  animate={{ width: `${(c / Math.max(1, total)) * 100}%` }}
                  className={`grid place-items-center text-lg font-extrabold text-white ${LIKERT_BG[i]}`}
                >
                  {N(c)}
                </motion.div>
              ) : null,
            )}
          </div>
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
            {LIKERT.map(([bn, en], i) => (
              <li key={i} className="flex items-center gap-1">
                <span className={`size-3 rounded-full ${LIKERT_BG[i]}`} /> {L(bn, en)} ({N(counts[i] ?? 0)})
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="flex w-full items-end justify-center gap-2" style={{ height: big ? 220 : 150 }} role="img" aria-label={counts.map((c, i) => `${i + 1}: ${c}`).join(', ')}>
          {counts.map((c, i) => (
            <div key={i} className="flex h-full min-w-0 max-w-20 flex-1 flex-col items-center justify-end gap-1">
              <span className="text-xl font-extrabold">{N(c)}</span>
              <motion.div initial={{ height: 0 }} animate={{ height: `${(c / max) * 70}%` }} className="w-full rounded-t-xl bg-sun" style={{ minHeight: 6 }} />
              <span className="font-bold">{N(i + 1)}</span>
            </div>
          ))}
        </div>
      )}
      {!likert && (q.scale?.low || q.scale?.high) && (
        <div className="flex w-full justify-between text-sm text-ink/70">
          <span>1 = {q.scale?.low}</span>
          <span>
            {N(points)} = {q.scale?.high}
          </span>
        </div>
      )}
    </div>
  )
}

/** brainstorm results: every idea as a card, alike ones counted together. */
export function IdeaWall({ ideas, big }: { ideas: { text: string; n: number }[]; big?: boolean }) {
  const { L, N } = useT()
  if (!ideas.length) return <p className="text-xl text-ink/70">{L('কোনো ভাবনা আসেনি।', 'No ideas yet.')}</p>
  return (
    <ul className={`flex w-full flex-wrap justify-center gap-2 ${big ? 'max-w-6xl' : 'max-w-3xl'}`} data-idea-wall={ideas.length}>
      {ideas.map((x, i) => (
        <motion.li
          key={x.text}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: Math.min(i, 20) * 0.03 }}
          className={`flex items-center gap-2 rounded-2xl bg-sun/25 px-4 py-2 font-bold shadow-sm ${big ? 'text-2xl' : 'text-lg'}`}
        >
          <Lightbulb size={big ? 24 : 18} className="shrink-0 text-tiger-deep" />
          <span className="break-words">{x.text}</span>
          {x.n > 1 && <span className="rounded-full bg-white px-2 text-sm text-ink/70">× {N(x.n)}</span>}
        </motion.li>
      ))}
    </ul>
  )
}

/** The game's own name and logo, in its accent colour. Nothing when the game has no brand. */
export function BrandBar({ brand, big }: { brand?: Brand; big?: boolean }) {
  if (!brand) return null
  return (
    <div className={`flex items-center justify-center gap-3 rounded-2xl px-4 py-2 text-white shadow ${big ? 'text-3xl' : 'text-lg'}`} style={{ background: brandColor(brand) }} data-brand>
      {brand.logo && <img src={brand.logo} alt="" className={`shrink-0 rounded-lg bg-white object-contain p-0.5 ${big ? 'h-14 w-14' : 'h-8 w-8'}`} />}
      {brand.name && <b className="min-w-0 truncate">{brand.name}</b>}
    </div>
  )
}
