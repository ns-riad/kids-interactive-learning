/**
 * Editor fields for the newer question types: fill in the blanks, number answer, matching pairs,
 * sorting into groups, pin on a picture, listen-and-answer, long answers, number lines, code, slides and rating
 * scales. The quiz editor shows the right one.
 */
import { ImagePlus, Plus, Trash2, Volume2, X } from 'lucide-react'
import { useState } from 'react'
import { speak } from '../../lib/speech'
import { useT } from '../../i18n/useT'
import { GUIDE_LEN, maxOptions, OPEN_LEN, parseCloze, readNumber } from '../engine/questions'
import { SLIDE_KINDS, type Question } from '../engine/types'
import { SCALE_MAX, SCALE_MIN, SCALE_WORD_LEN, SLIDE_BODY_LEN, SLIDE_STEP_LEN, SLIDE_STEPS } from '../engine/audience'
import { SLIDE_ART, slideKindName } from './audienceText'
import { PinBoard } from './NewTypes'
import { shrinkImage } from './shrinkImage'
import { lineProblems, lineText, readLineValue, type NumLine } from '../engine/numline'
import { CODE_ANSWER_LEN, CODE_LANG_NAMES, CODE_LANGS, CODE_LEN, codeLines, publicCode, sameLine, sameOutput, missingLine, type CodeLang, type CodeMode } from '../engine/code'
import { NumberLineBoard } from './NumberLine'
import { CodeBlock } from './Code'
import { btnSoft, input, OPTION_STYLES } from './ui'

type Props = { q: Question; onChange: (f: (q: Question) => Question) => void }

/** Pictures a pin question can use without uploading anything. */
const PIN_EMOJI = ['🐱', '🐘', '🦋', '🌳', '🏠', '🚗', '🍎', '🌍', '🐟', '🌻']

export function TypeFields({ q, onChange }: Props) {
  switch (q.type) {
    case 'blanks':
      return <BlanksFields q={q} onChange={onChange} />
    case 'number':
      return <NumberFields q={q} onChange={onChange} />
    case 'match':
      return <MatchFields q={q} onChange={onChange} />
    case 'classify':
      return <ClassifyFields q={q} onChange={onChange} />
    case 'pin':
      return <PinFields q={q} onChange={onChange} />
    case 'audio':
      return <AudioFields q={q} onChange={onChange} />
    case 'open':
      return <OpenFields q={q} onChange={onChange} />
    case 'numline':
      return <NumberLineFields q={q} onChange={onChange} />
    case 'code':
      return <CodeFields q={q} onChange={onChange} />
    case 'slide':
      return <SlideFields q={q} onChange={onChange} />
    case 'rating':
      return <ScaleFields q={q} onChange={onChange} />
    default:
      return null
  }
}

function BlanksFields({ q, onChange }: Props) {
  const { L, N } = useT()
  const c = parseCloze(q.cloze ?? '')
  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 font-bold">
        {L('বাক্য; বাদ দেওয়া শব্দ [বন্ধনীতে] লিখুন', 'Text; put each missing word in [square brackets]')}
        <textarea
          data-cloze
          className={`${input} min-h-24 text-xl`}
          value={q.cloze ?? ''}
          maxLength={400}
          onChange={(e) => onChange((x) => ({ ...x, cloze: e.target.value }))}
          placeholder={L('সূর্য [পূর্ব] দিকে ওঠে।', 'The sun rises in the [east].')}
        />
      </label>
      <p className="text-sm text-ink/70">
        {L('একাধিক সঠিক শব্দ | দিয়ে আলাদা করুন, যেমন [ঢাকা|Dhaka]। বড়-ছোট হাতের অক্ষর গোনা হয় না।', 'Separate several accepted words with |, e.g. [colour|color]. Capital letters do not matter.')}
      </p>
      {!c.error && c.blanks.length > 0 && (
        <ol className="flex flex-wrap gap-2">
          {c.blanks.map((b, i) => (
            <li key={i} className="rounded-full bg-cream px-3 py-1">
              <b>{N(i + 1)}.</b> {b.join(' / ') || L('(খালি)', '(empty)')}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

function NumberFields({ q, onChange }: Props) {
  const { L } = useT()
  const n = q.number ?? { answer: 0, tolerance: 0 }
  const [answer, setAnswer] = useState(String(n.answer))
  const [tol, setTol] = useState(String(n.tolerance))
  const set = (patch: Partial<NonNullable<Question['number']>>) => onChange((x) => ({ ...x, number: { ...(x.number ?? { answer: 0, tolerance: 0 }), ...patch } }))
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="flex flex-col gap-1 font-bold">
        {L('সঠিক সংখ্যা', 'Right number')}
        <input
          data-number-answer
          className={input}
          inputMode="decimal"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value)
            set({ answer: readNumber(e.target.value) ?? NaN })
          }}
        />
      </label>
      <label className="flex flex-col gap-1 font-bold">
        {L('কতটা কম-বেশি চলবে', 'Allowed difference')}
        <input
          className={input}
          inputMode="decimal"
          value={tol}
          onChange={(e) => {
            setTol(e.target.value)
            set({ tolerance: readNumber(e.target.value) ?? NaN })
          }}
        />
      </label>
      <label className="flex flex-col gap-1 font-bold">
        {L('একক (ঐচ্ছিক)', 'Unit (optional)')}
        <input className={input} value={n.unit ?? ''} maxLength={20} onChange={(e) => set({ unit: e.target.value || undefined })} placeholder={L('যেমন: টাকা', 'e.g. cm')} />
      </label>
      <p className="text-sm text-ink/70 sm:col-span-3">
        {L(
          'খেলোয়াড় সংখ্যাটি লিখবে (বাংলা অঙ্কেও চলবে)। আংশিক নম্বর চালু থাকলে দ্বিগুণ পার্থক্য পর্যন্ত অর্ধেক পয়েন্ট।',
          'Players type the number (Bangla digits work too). With partial credit on, up to twice the allowed difference earns half the points.',
        )}
      </p>
    </div>
  )
}

function MatchFields({ q, onChange }: Props) {
  const { L, N } = useT()
  const pairs = q.pairs ?? []
  const setSide = (side: 'options' | 'pairs', i: number, text: string) =>
    onChange((x) => {
      const list = [...(side === 'options' ? x.options : (x.pairs ?? []))]
      list[i] = { ...list[i], text }
      return { ...x, [side]: list }
    })
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-1 font-bold">{L('জোড়াগুলো লিখুন (খেলায় ডান দিক এলোমেলো দেখাবে)', 'Write the pairs (players see the right side mixed up)')}</legend>
      {q.options.map((o, i) => {
        const s = OPTION_STYLES[i % OPTION_STYLES.length]
        return (
          <div key={i} className={`grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 rounded-2xl ${s.bg} p-2`}>
            <input
              className="min-w-0 rounded-xl bg-white px-3 py-2 text-lg"
              value={o.text ?? ''}
              maxLength={80}
              onChange={(e) => setSide('options', i, e.target.value)}
              aria-label={L(`জোড়া ${N(i + 1)}: বাম`, `Pair ${i + 1}: left`)}
              placeholder={L('বাম', 'Left')}
            />
            <input
              className="min-w-0 rounded-xl bg-white px-3 py-2 text-lg"
              value={pairs[i]?.text ?? ''}
              maxLength={80}
              onChange={(e) => setSide('pairs', i, e.target.value)}
              aria-label={L(`জোড়া ${N(i + 1)}: ডান`, `Pair ${i + 1}: right`)}
              placeholder={L('ডান', 'Right')}
            />
            <button
              className="rounded-full bg-white/25 p-1.5 text-white disabled:opacity-30"
              disabled={q.options.length <= 2}
              onClick={() => onChange((x) => ({ ...x, options: x.options.filter((_, j) => j !== i), pairs: (x.pairs ?? []).filter((_, j) => j !== i) }))}
              aria-label={L('জোড়াটি মুছুন', 'Remove this pair')}
            >
              <X size={18} />
            </button>
          </div>
        )
      })}
      {q.options.length < maxOptions('match') && (
        <button className={`${btnSoft} self-start`} onClick={() => onChange((x) => ({ ...x, options: [...x.options, { text: '' }], pairs: [...(x.pairs ?? []), { text: '' }] }))}>
          <Plus size={18} /> {L('আরেকটি জোড়া', 'Add a pair')}
        </button>
      )}
    </fieldset>
  )
}

const GROUP_STYLES = ['bg-sky-deep', 'bg-leaf-deep', 'bg-grape-deep', 'bg-berry-deep']

function ClassifyFields({ q, onChange }: Props) {
  const { L, N } = useT()
  const groups = q.groups ?? []
  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-1 font-bold">{L('দলগুলোর নাম (২ থেকে ৪টি)', 'Group names (2 to 4)')}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {groups.map((g, k) => (
            <div key={k} className={`flex items-center gap-2 rounded-2xl ${GROUP_STYLES[k]} p-2`}>
              <input
                className="min-w-0 flex-1 rounded-xl bg-white px-3 py-2 text-lg"
                value={g}
                maxLength={30}
                onChange={(e) => onChange((x) => ({ ...x, groups: (x.groups ?? []).map((y, j) => (j === k ? e.target.value : y)) }))}
                aria-label={L(`দল ${N(k + 1)}`, `Group ${k + 1}`)}
                placeholder={L(`দল ${N(k + 1)}`, `Group ${k + 1}`)}
              />
              <button
                className="rounded-full bg-white/25 p-1.5 text-white disabled:opacity-30"
                disabled={groups.length <= 2}
                onClick={() =>
                  onChange((x) => ({
                    ...x,
                    groups: (x.groups ?? []).filter((_, j) => j !== k),
                    correct: x.correct.map((c) => (c === k ? 0 : c > k ? c - 1 : c)),
                  }))
                }
                aria-label={L('দলটি মুছুন', 'Remove this group')}
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
        {groups.length < 4 && (
          <button className={`${btnSoft} self-start`} onClick={() => onChange((x) => ({ ...x, groups: [...(x.groups ?? []), ''] }))}>
            <Plus size={18} /> {L('আরেকটি দল', 'Add a group')}
          </button>
        )}
      </fieldset>
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-1 font-bold">{L('যা ভাগ করতে হবে; প্রতিটির ঠিক দল বেছে দিন', 'Items to sort; choose the right group for each')}</legend>
        {q.options.map((o, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2 rounded-2xl bg-cream/70 p-2">
            <input
              className="min-w-0 flex-1 basis-40 rounded-xl bg-white px-3 py-2 text-lg"
              value={o.text ?? ''}
              maxLength={60}
              onChange={(e) => onChange((x) => ({ ...x, options: x.options.map((y, j) => (j === i ? { ...y, text: e.target.value } : y)) }))}
              aria-label={L(`জিনিস ${N(i + 1)}`, `Item ${i + 1}`)}
              placeholder={o.pic && 'emoji' in o.pic ? o.pic.emoji : L(`জিনিস ${N(i + 1)}`, `Item ${i + 1}`)}
            />
            <select
              className={`${input} w-auto min-w-0 max-w-full`}
              value={q.correct[i] ?? 0}
              onChange={(e) => onChange((x) => ({ ...x, correct: x.options.map((_, j) => (j === i ? Number(e.target.value) : (x.correct[j] ?? 0))) }))}
              aria-label={L('ঠিক দল', 'Right group')}
            >
              {groups.map((g, k) => (
                <option key={k} value={k}>
                  {g || L(`দল ${N(k + 1)}`, `Group ${k + 1}`)}
                </option>
              ))}
            </select>
            <button
              className="rounded-full bg-white p-1.5 text-berry-deep disabled:opacity-30"
              disabled={q.options.length <= 2}
              onClick={() => onChange((x) => ({ ...x, options: x.options.filter((_, j) => j !== i), correct: x.correct.filter((_, j) => j !== i) }))}
              aria-label={L('মুছুন', 'Remove')}
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {q.options.length < maxOptions('classify') && (
          <button className={`${btnSoft} self-start`} onClick={() => onChange((x) => ({ ...x, options: [...x.options, { text: '' }], correct: [...x.correct.slice(0, x.options.length), 0] }))}>
            <Plus size={18} /> {L('আরেকটি', 'Add another')}
          </button>
        )}
      </fieldset>
    </div>
  )
}

function PinFields({ q, onChange }: Props) {
  const { L, N } = useT()
  const [err, setErr] = useState('')
  const t = q.target ?? { x: 50, y: 50, r: 12 }
  const emoji = q.show?.pic && 'emoji' in q.show.pic ? q.show.pic.emoji : ''
  const setEmoji = (e: string) => onChange((x) => ({ ...x, image: undefined, show: e ? { ...x.show, pic: { emoji: e } } : x.show?.text ? { text: x.show.text } : undefined }))
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <span className="font-bold">{L('ছবি', 'Picture')}</span>
        <div className="flex flex-wrap items-center gap-2">
          {PIN_EMOJI.map((e) => (
            <button
              key={e}
              className={`emoji rounded-2xl p-1 text-3xl shadow-sm ${emoji === e && !q.image ? 'bg-sky-deep' : 'bg-cream'}`}
              onClick={() => setEmoji(e)}
              aria-pressed={emoji === e && !q.image}
              aria-label={e}
            >
              {e}
            </button>
          ))}
          <input
            className={`${input} w-24 text-center text-2xl`}
            value={q.image ? '' : emoji}
            maxLength={8}
            onChange={(e) => setEmoji(e.target.value.trim())}
            aria-label={L('নিজের ইমোজি', 'Your own emoji')}
            placeholder={L('ইমোজি', 'Emoji')}
          />
          <label className={`${btnSoft} cursor-pointer`}>
            <ImagePlus size={20} /> {L('ছবি আপলোড', 'Upload a picture')}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (!f) return
                setErr('')
                const data = await shrinkImage(f)
                if (!data) return setErr(L('ছবিটি ব্যবহার করা গেল না। আরেকটি ছোট ছবি চেষ্টা করুন।', 'That picture could not be used. Try another, smaller one.'))
                onChange((x) => ({ ...x, image: data }))
              }}
            />
          </label>
          {q.image && (
            <button className={`${btnSoft} text-berry-deep`} onClick={() => onChange((x) => ({ ...x, image: undefined }))}>
              <X size={18} /> {L('ছবি সরান', 'Remove picture')}
            </button>
          )}
        </div>
        {err && <p className="text-berry-deep">{err}</p>}
        <p className="text-sm text-ink/70">
          {L('আপলোড করা ছবি ছোট করে কুইজের ভেতরেই রাখা হয় (আলাদা স্টোরেজ লাগে না)।', 'Uploaded pictures are made small and kept inside the quiz (no extra storage needed).')}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="font-bold">{L('ঠিক জায়গাটিতে চাপ দিন (সবুজ বৃত্ত)', 'Tap the right place (the green circle)')}</span>
        <div className="w-full max-w-md">
          <PinBoard q={q} target={t} onTap={(x, y) => onChange((z) => ({ ...z, target: { ...t, x, y } }))} label={L('ঠিক জায়গা বেছে নিন', 'Choose the right place')} />
        </div>
        <label className="flex max-w-md flex-col gap-1 font-bold">
          {L(`বৃত্তের মাপ: ${N(t.r)}`, `Circle size: ${t.r}`)}
          <input type="range" min={2} max={50} value={t.r} className="accent-tiger" onChange={(e) => onChange((z) => ({ ...z, target: { ...t, r: Number(e.target.value) } }))} />
        </label>
      </div>
    </div>
  )
}

function AudioFields({ q, onChange }: Props) {
  const { L } = useT()
  const say = q.say ?? { text: '', lang: 'bn' as const }
  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
      <label className="flex flex-col gap-1 font-bold">
        {L('যা পড়ে শোনানো হবে', 'What is read aloud')}
        <input
          data-say
          className={input}
          value={say.text}
          maxLength={200}
          onChange={(e) => onChange((x) => ({ ...x, say: { text: e.target.value, lang: x.say?.lang ?? 'bn' } }))}
          placeholder={L('যেমন: আম', 'e.g. apple')}
        />
      </label>
      <label className="flex flex-col gap-1 font-bold">
        {L('ভাষা', 'Language')}
        <select className={input} value={say.lang} onChange={(e) => onChange((x) => ({ ...x, say: { text: x.say?.text ?? '', lang: e.target.value as 'bn' | 'en' } }))}>
          <option value="bn">বাংলা</option>
          <option value="en">English</option>
        </select>
      </label>
      <button className={btnSoft} disabled={!say.text.trim()} onClick={() => void speak(say.text, say.lang)}>
        <Volume2 size={20} /> {L('শুনুন', 'Listen')}
      </button>
      <p className="text-sm text-ink/70 sm:col-span-3">
        {L(
          'প্রশ্ন খুললেই প্রত্যেকের ফোনে আর বড় পর্দায় এটি পড়ে শোনানো হয়; আবার শোনার বোতামও থাকে।',
          'It is read aloud on every phone and on the big screen when the question opens, with a button to hear it again.',
        )}
      </p>
    </div>
  )
}

/** Long answer: what a good answer says, for marking. Players never see it. */
function OpenFields({ q, onChange }: Props) {
  const { L, N } = useT()
  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 font-bold">
        {L('ভালো উত্তরে কী থাকবে (লাইভ খেলায় শুধু আপনি দেখবেন)', 'What a good answer says (in a live game only you see this)')}
        <textarea
          data-guide
          className={`${input} min-h-24 text-lg`}
          value={q.guide ?? ''}
          maxLength={GUIDE_LEN}
          onChange={(e) => onChange((x) => ({ ...x, guide: e.target.value }))}
          placeholder={L('যেমন: নদীর নাম, কোথায় বয়ে গেছে, একটি কারণ', 'e.g. names the river, where it flows, gives one reason')}
        />
      </label>
      <p className="text-sm text-ink/70">
        {L(
          `খেলোয়াড়েরা নিজের ভাষায় ${N(OPEN_LEN)} অক্ষর পর্যন্ত লেখে। আপনি প্রতিটি উত্তর দেখে ঠিক, আংশিক বা হয়নি দেবেন: খেলার মধ্যেই বা পরে ফলাফলের পাতায়। নম্বর না দেওয়া পর্যন্ত এটি স্কোরে যোগ হয় না, আর এখানে দ্রুততার নম্বর নেই। একা অনুশীলনে উত্তর দেওয়ার পরে শিক্ষার্থী এটি দেখে নিজেই নম্বর দেয়।`,
          `Players write up to ${OPEN_LEN} letters in their own words. You mark each answer right, partly right or not right, during the game or later on the report page. It adds to the score only once marked, and speed does not count here. In solo practice the learner sees this after answering and marks their own answer.`,
        )}
      </p>
    </div>
  )
}

/** Number line: start, end, step (fractions such as 1/4 are fine), right value and margin; a preview with the answer. */
function NumberLineFields({ q, onChange }: Props) {
  const { L } = useT()
  const l: NumLine = q.line ?? { min: 0, max: 10, step: 1, answer: 5, margin: 0 }
  const fmt = (v: number) => (Number.isFinite(v) ? String(Math.round(v * 1e6) / 1e6) : '')
  const [text, setText] = useState<Record<string, string>>(() => ({
    min: fmt(l.min),
    max: fmt(l.max),
    step: l.frac && Math.abs(1 / l.step - Math.round(1 / l.step)) < 1e-6 ? `1/${Math.round(1 / l.step)}` : fmt(l.step),
    answer: l.frac && Number.isFinite(l.answer) ? lineText(l.answer, true, l.step) : fmt(l.answer),
    margin: fmt(l.margin),
  }))
  const set = (patch: Partial<NumLine>) => onChange((x) => ({ ...x, line: { ...(x.line ?? l), ...patch } }))
  const fields = [
    ['min', L('শুরু', 'Start')],
    ['max', L('শেষ', 'End')],
    ['step', L('দাগের দূরত্ব', 'Step between marks')],
    ['answer', L('সঠিক মান', 'Right value')],
    ['margin', L('কতটা কাছে চলবে', 'Allowed margin')],
  ] as const
  const flags = [
    ['free', L('দাগের বাইরেও যেকোনো জায়গায় বসানো যাবে (আন্দাজ)', 'Players may place anywhere, not only on a mark (estimating)')],
    ['ends', L('শুধু দুই প্রান্তে সংখ্যা লেখা থাকবে', 'Label only the two ends')],
    ['frac', L('সংখ্যাগুলো ভগ্নাংশে দেখাও (ধাপ যেমন 1/4)', 'Show labels as fractions (a step such as 1/4)')],
  ] as const
  const ok = lineProblems(l).length === 0
  return (
    <div className="flex flex-col gap-3" data-numline-editor>
      <div className="grid gap-3 sm:grid-cols-5">
        {fields.map(([k, label]) => (
          <label key={k} className="flex flex-col gap-1 font-bold">
            {label}
            <input
              className={input}
              inputMode="decimal"
              value={text[k]}
              data-numline-field={k}
              onChange={(e) => {
                setText((t) => ({ ...t, [k]: e.target.value }))
                set({ [k]: readLineValue(e.target.value) ?? NaN })
              }}
            />
          </label>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        {flags.map(([k, label]) => (
          <label key={k} className="flex items-center gap-2">
            <input type="checkbox" className="size-5 accent-tiger" checked={!!l[k]} onChange={(e) => set({ [k]: e.target.checked || undefined })} data-numline-flag={k} />
            {label}
          </label>
        ))}
      </div>
      <p className="text-sm text-ink/70">
        {L(
          'খেলোয়াড় রেখায় চাপ দিয়ে বা টেনে বিন্দু বসাবে; মানটি দেখানো হয় না। আংশিক নম্বর চালু থাকলে কাছাকাছি বসালে কিছু পয়েন্ট (রেখার এক-চতুর্থাংশ দূরে গেলে শূন্য)।',
          'Players tap or drag on the line to place a point; the value is not shown to them. With partial credit on, a near miss earns some points (none at a quarter of the line away).',
        )}
      </p>
      {ok && <NumberLineBoard line={l} answer={l.answer} margin={l.margin} label={L('নমুনা: সবুজ বিন্দু সঠিক মান', 'Preview: the green dot is the right value')} />}
    </div>
  )
}

/** Code: language, task, the program, and the output or the line to leave out; a box to try an answer. */
function CodeFields({ q, onChange }: Props) {
  const { L, N } = useT()
  const c = q.code ?? { lang: 'python' as CodeLang, src: '', mode: 'output' as CodeMode }
  const [trial, setTrial] = useState('')
  const set = (patch: Partial<NonNullable<Question['code']>>) => onChange((x) => ({ ...x, code: { ...c, ...x.code, ...patch } }))
  const lineMode = c.mode === 'line'
  const gone = missingLine(c.src, c.line)
  const accepted = lineMode ? [gone, ...q.accepted].filter((a) => a.trim()) : q.accepted.filter((a) => a.trim())
  const right = trial.trim() !== '' && accepted.some((a) => (lineMode ? sameLine(trial, a) : sameOutput(trial, a)))
  return (
    <div className="flex flex-col gap-3" data-code-editor>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 font-bold">
          {L('ভাষা', 'Language')}
          <select className={input} value={c.lang} onChange={(e) => set({ lang: e.target.value as CodeLang })} data-code-lang>
            {CODE_LANGS.map((l) => (
              <option key={l} value={l}>
                {l === 'text' ? L('সাধারণ লেখা', 'Plain text') : CODE_LANG_NAMES[l]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 font-bold">
          {L('খেলোয়াড় কী করবে', 'Players')}
          <select
            className={input}
            value={c.mode}
            onChange={(e) => {
              const mode = e.target.value as CodeMode
              onChange((x) => ({ ...x, accepted: [''], code: { ...c, ...x.code, mode, ...(mode === 'line' ? { line: x.code?.line ?? 0 } : {}) } }))
            }}
            data-code-mode
          >
            <option value="output">{L('প্রোগ্রাম কী ছাপবে তা লিখবে', 'type what the program prints')}</option>
            <option value="line">{L('হারানো লাইনটি লিখবে', 'write the missing line')}</option>
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1 font-bold">
        {L('প্রোগ্রাম', 'Program')}
        <textarea
          className={`${input} min-h-40 font-mono text-base leading-relaxed`}
          value={c.src}
          maxLength={CODE_LEN}
          onChange={(e) => set({ src: e.target.value })}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          dir="ltr"
          data-code-src
        />
        <span className="text-sm font-normal text-ink/70">{L(`${N(codeLines(c.src).length)} লাইন`, `${codeLines(c.src).length} lines`)}</span>
      </label>
      {c.src.trim() && (
        <div className="flex flex-col gap-1">
          {lineMode && <p className="font-bold">{L('যে লাইনটি খেলোয়াড় লিখবে তাতে চাপ দিন', 'Tap the line players must write')}</p>}
          <CodeBlock code={{ ...c, src: lineMode ? c.src : publicCode(c.src, 'output') }} pick={lineMode ? (i) => set({ line: i }) : undefined} answer={lineMode ? gone : undefined} />
        </div>
      )}
      {lineMode ? (
        <label className="flex flex-col gap-1 font-bold">
          {L('আরও যে লাইনগুলো সঠিক ধরা হবে (প্রতি লাইনে একটি, ঐচ্ছিক)', 'Other lines that also count (one per line, optional)')}
          <textarea
            className={`${input} min-h-16 font-mono`}
            value={q.accepted.join('\n')}
            onChange={(e) => onChange((x) => ({ ...x, accepted: e.target.value.split('\n') }))}
            spellCheck={false}
            dir="ltr"
            data-code-also
          />
          <span className="text-sm font-normal text-ink/70">{L('ফাঁকা জায়গার পার্থক্য গোনা হয় না: x=x+1 আর x = x + 1 একই।', 'Spacing does not matter: x=x+1 and x = x + 1 are the same.')}</span>
        </label>
      ) : (
        <label className="flex flex-col gap-1 font-bold">
          {L('প্রোগ্রামটি যা ছাপবে', 'What the program prints')}
          <textarea
            className={`${input} min-h-16 font-mono`}
            value={q.accepted[0] ?? ''}
            maxLength={CODE_ANSWER_LEN}
            onChange={(e) => onChange((x) => ({ ...x, accepted: [e.target.value] }))}
            spellCheck={false}
            dir="ltr"
            data-code-output-answer
          />
          <span className="text-sm font-normal text-ink/70">
            {L(
              `হুবহু মিলতে হবে (বড়-ছোট হাতের অক্ষরসহ); শুধু লাইনের শেষের ফাঁকা আর শুরু-শেষের খালি লাইন গোনা হয় না। সর্বোচ্চ ${N(CODE_ANSWER_LEN)} অক্ষর।`,
              `Must match exactly (capital letters too); only spaces at line ends and blank lines around it are ignored. At most ${CODE_ANSWER_LEN} characters.`,
            )}
          </span>
        </label>
      )}
      <label className="flex flex-col gap-1 font-bold">
        {L('একটি উত্তর যাচাই করে দেখুন', 'Try an answer')}
        {lineMode ? (
          <input className={`${input} font-mono`} value={trial} onChange={(e) => setTrial(e.target.value)} spellCheck={false} dir="ltr" data-code-trial />
        ) : (
          <textarea className={`${input} min-h-12 font-mono`} value={trial} onChange={(e) => setTrial(e.target.value)} spellCheck={false} dir="ltr" data-code-trial />
        )}
      </label>
      {trial.trim() && (
        <p className={`font-bold ${right ? 'text-leaf-deep' : 'text-berry-deep'}`} data-code-verdict={right ? 'right' : 'wrong'}>
          {right ? L('এটি সঠিক ধরা হবে।', 'This would be marked right.') : L('এটি ভুল ধরা হবে।', 'This would be marked wrong.')}
        </p>
      )}
    </div>
  )
}

/** A slide: what kind it is, its text, the steps of a worked example and an optional picture. */
function SlideFields({ q, onChange }: Props) {
  const { L, N } = useT()
  const [err, setErr] = useState('')
  const s = q.slide ?? { kind: 'info' as const }
  const steps = s.steps?.length ? s.steps : ['']
  const setSteps = (f: (x: string[]) => string[]) => onChange((x) => ({ ...x, slide: { ...s, ...x.slide, steps: f(x.slide?.steps?.length ? x.slide.steps : ['']) } }))
  return (
    <div className="flex flex-col gap-3" data-slide-editor>
      <div className="flex flex-col gap-2">
        <span className="font-bold">{L('স্লাইডের ধরন', 'Kind of slide')}</span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label={L('স্লাইডের ধরন', 'Kind of slide')}>
          {SLIDE_KINDS.map((k) => {
            const Icon = SLIDE_ART[k]
            return (
              <button
                key={k}
                role="radio"
                aria-checked={s.kind === k}
                onClick={() => onChange((x) => ({ ...x, slide: { ...s, ...x.slide, kind: k } }))}
                className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left font-bold transition-colors ${s.kind === k ? 'border-tiger bg-tiger/10' : 'border-ink/10 bg-cream/40 hover:border-sky'}`}
                data-slide-kind={k}
              >
                <Icon size={18} className="shrink-0 text-tiger-deep" /> <span className="leading-snug">{slideKindName(L, k)}</span>
              </button>
            )
          })}
        </div>
      </div>
      <label className="flex flex-col gap-1 font-bold">
        {s.kind === 'discussion' ? L('আলোচনার প্রশ্ন বা নির্দেশনা', 'Discussion prompt or instructions') : L('স্লাইডের লেখা', 'Slide text')}
        <textarea
          className={`${input} min-h-28 text-lg`}
          value={s.body ?? ''}
          maxLength={SLIDE_BODY_LEN}
          onChange={(e) => onChange((x) => ({ ...x, slide: { ...s, ...x.slide, body: e.target.value } }))}
          data-slide-body
        />
        <span className="text-sm font-normal text-ink/70">{L('গণিত চলে ($ চিহ্নের মাঝে)। নতুন লাইনে নতুন অনুচ্ছেদ।', 'Maths works (between $ signs). A new line starts a new paragraph.')}</span>
      </label>
      {s.kind === 'example' && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 font-bold">{L('ধাপগুলো (উপস্থাপক একটি একটি করে দেখাবেন)', 'Steps (the presenter shows them one at a time)')}</legend>
          {steps.map((t, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-8 text-center text-xl font-extrabold">{N(i + 1)}</span>
              <input
                className={`${input} min-w-0 flex-1`}
                value={t}
                maxLength={SLIDE_STEP_LEN}
                onChange={(e) => setSteps((x) => x.map((y, j) => (j === i ? e.target.value : y)))}
                aria-label={L(`ধাপ ${N(i + 1)}`, `Step ${i + 1}`)}
                data-slide-step
              />
              {steps.length > 1 && (
                <button className="shrink-0 rounded-full bg-cream p-1.5 text-berry-deep" onClick={() => setSteps((x) => x.filter((_, j) => j !== i))} aria-label={L('ধাপটি মুছুন', 'Remove this step')}>
                  <X size={18} />
                </button>
              )}
            </div>
          ))}
          {steps.length < SLIDE_STEPS && (
            <button className={`${btnSoft} self-start`} onClick={() => setSteps((x) => [...x, ''])} data-slide-step-add>
              <Plus size={18} /> {L('আরেকটি ধাপ', 'Add a step')}
            </button>
          )}
        </fieldset>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <label className={`${btnSoft} cursor-pointer`}>
          <ImagePlus size={20} /> {q.image ? L('ছবি বদলান', 'Change picture') : L('ছবি যোগ করুন (ঐচ্ছিক)', 'Add a picture (optional)')}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              setErr('')
              const data = await shrinkImage(f)
              if (!data) return setErr(L('ছবিটি ব্যবহার করা গেল না। আরেকটি ছোট ছবি চেষ্টা করুন।', 'That picture could not be used. Try another, smaller one.'))
              onChange((x) => ({ ...x, image: data }))
            }}
          />
        </label>
        {q.image && (
          <button className={`${btnSoft} text-berry-deep`} onClick={() => onChange((x) => ({ ...x, image: undefined }))}>
            <X size={18} /> {L('ছবি সরান', 'Remove picture')}
          </button>
        )}
      </div>
      {err && <p className="text-berry-deep">{err}</p>}
      <p className="text-sm text-ink/70">{L('স্লাইডে উত্তর বা নম্বর নেই; উপস্থাপক "পরের" চাপলে খেলা এগোয়।', 'A slide has no answers or points; the game moves on when the presenter presses Next.')}</p>
    </div>
  )
}

/** A rating question: how far the scale goes and the words at its two ends. */
function ScaleFields({ q, onChange }: Props) {
  const { L, N } = useT()
  const s = q.scale ?? { max: 5 }
  const set = (patch: Partial<typeof s>) => onChange((x) => ({ ...x, scale: { ...s, ...x.scale, ...patch } }))
  const sizes = Array.from({ length: SCALE_MAX - SCALE_MIN + 1 }, (_, i) => SCALE_MIN + i)
  return (
    <div className="grid gap-3 sm:grid-cols-3" data-scale-editor>
      <label className="flex flex-col gap-1 font-bold">
        {L('স্কেল ১ থেকে', 'Scale from 1 to')}
        <select className={input} value={s.max} onChange={(e) => set({ max: Number(e.target.value) })} data-scale-max>
          {sizes.map((n) => (
            <option key={n} value={n}>
              {N(n)}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 font-bold">
        {L('নিচের প্রান্তের শব্দ', 'Word at the low end')}
        <input className={input} value={s.low ?? ''} maxLength={SCALE_WORD_LEN} onChange={(e) => set({ low: e.target.value || undefined })} placeholder={L('যেমন: একদম না', 'e.g. Not at all')} />
      </label>
      <label className="flex flex-col gap-1 font-bold">
        {L('উপরের প্রান্তের শব্দ', 'Word at the high end')}
        <input className={input} value={s.high ?? ''} maxLength={SCALE_WORD_LEN} onChange={(e) => set({ high: e.target.value || undefined })} placeholder={L('যেমন: খুব বেশি', 'e.g. Very much')} />
      </label>
    </div>
  )
}
