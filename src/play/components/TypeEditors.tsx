/**
 * Editor fields for the newer question types: fill in the blanks, number answer, matching pairs,
 * sorting into groups, pin on a picture, listen-and-answer and long answers. The quiz editor shows the right one.
 */
import { ImagePlus, Plus, Trash2, Volume2, X } from 'lucide-react'
import { useState } from 'react'
import { speak } from '../../lib/speech'
import { useT } from '../../i18n/useT'
import { GUIDE_LEN, MAX_IMAGE, maxOptions, OPEN_LEN, parseCloze, readNumber } from '../engine/questions'
import type { Question } from '../engine/types'
import { PinBoard } from './NewTypes'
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
      <p className="text-sm text-ink/60">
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
      <p className="text-sm text-ink/60 sm:col-span-3">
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

const GROUP_STYLES = ['bg-sky', 'bg-leaf', 'bg-grape', 'bg-berry']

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
              className="rounded-full bg-white p-1.5 text-berry disabled:opacity-30"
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

/** Shrinks a picture to at most 800 x 600 and saves it as a JPEG small enough for a Firestore document. */
async function shrinkImage(file: File): Promise<string | null> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => {
      const i = new Image()
      i.onload = () => ok(i)
      i.onerror = fail
      i.src = url
    })
    for (const [size, quality] of [
      [800, 0.8],
      [800, 0.6],
      [640, 0.6],
      [480, 0.55],
      [360, 0.5],
    ] as const) {
      const scale = Math.min(1, size / img.width, (size * 0.75) / img.height)
      const c = document.createElement('canvas')
      c.width = Math.max(1, Math.round(img.width * scale))
      c.height = Math.max(1, Math.round(img.height * scale))
      const g = c.getContext('2d')!
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, c.width, c.height)
      g.drawImage(img, 0, 0, c.width, c.height)
      const data = c.toDataURL('image/jpeg', quality)
      if (data.length <= MAX_IMAGE) return data
    }
    return null
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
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
              className={`emoji rounded-2xl p-1 text-3xl shadow-sm ${emoji === e && !q.image ? 'bg-sky' : 'bg-cream'}`}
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
            <button className={`${btnSoft} text-berry`} onClick={() => onChange((x) => ({ ...x, image: undefined }))}>
              <X size={18} /> {L('ছবি সরান', 'Remove picture')}
            </button>
          )}
        </div>
        {err && <p className="text-berry">{err}</p>}
        <p className="text-sm text-ink/60">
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
      <p className="text-sm text-ink/60 sm:col-span-3">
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
      <p className="text-sm text-ink/60">
        {L(
          `খেলোয়াড়েরা নিজের ভাষায় ${N(OPEN_LEN)} অক্ষর পর্যন্ত লেখে। আপনি প্রতিটি উত্তর দেখে ঠিক, আংশিক বা হয়নি দেবেন: খেলার মধ্যেই বা পরে ফলাফলের পাতায়। নম্বর না দেওয়া পর্যন্ত এটি স্কোরে যোগ হয় না, আর এখানে দ্রুততার নম্বর নেই। একা অনুশীলনে উত্তর দেওয়ার পরে শিক্ষার্থী এটি দেখে নিজেই নম্বর দেয়।`,
          `Players write up to ${OPEN_LEN} letters in their own words. You mark each answer right, partly right or not right, during the game or later on the report page. It adds to the score only once marked, and speed does not count here. In solo practice the learner sees this after answering and marks their own answer.`,
        )}
      </p>
    </div>
  )
}
