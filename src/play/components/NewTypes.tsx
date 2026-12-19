/**
 * Player and host views of the newer question types: fill in the blanks, number answer, matching
 * pairs, sorting into groups and pins on a picture. Everything is tapped or typed; no dragging needed.
 */
import { Check, MapPin, Send, Volume2 } from 'lucide-react'
import { useState, type KeyboardEvent, type MouseEvent } from 'react'
import { PicView } from '../../components/PicView'
import { speak } from '../../lib/speech'
import { useT } from '../../i18n/useT'
import { picBook } from '../engine/fromAcademy'
import { BLANK_LEN, isValidAnswer, optionLabel, readNumber } from '../engine/questions'
import type { AnswerRow, QuestionRow } from '../engine/score'
import type { AnswerValue, PublicQuestion, Reveal, Spot } from '../engine/types'
import { btnMain, OPTION_STYLES, OptionContent } from './ui'

type PadProps = { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean }

const GROUP_STYLES = ['bg-sky-deep', 'bg-leaf-deep', 'bg-grape-deep', 'bg-berry-deep']

function SubmitButton({ disabled, onClick }: { disabled: boolean; onClick?: () => void }) {
  const { L } = useT()
  return (
    <button data-submit className={`${btnMain} self-center text-2xl`} disabled={disabled} onClick={onClick} type={onClick ? 'button' : 'submit'}>
      <Send /> {L('পাঠাও', 'Submit')}
    </button>
  )
}

// ---------- fill in the blanks ----------

export function BlanksPad({ q, onAnswer, busy }: PadProps) {
  const { L, N } = useT()
  const segs = q.segments ?? ['']
  const [words, setWords] = useState<string[]>(() => segs.slice(1).map(() => ''))
  const value = words.map((w) => w.trim())
  const ok = isValidAnswer(q, value)
  return (
    <form
      className="mx-auto flex w-full max-w-2xl flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (ok) onAnswer(value)
      }}
    >
      <p className="text-center text-lg">{L('ফাঁকা ঘরে সঠিক শব্দ লেখো', 'Type the missing words')}</p>
      <p className="rounded-3xl bg-white p-4 text-2xl leading-[2.6] shadow">
        {segs.map((s, i) => (
          <span key={i}>
            <span className="whitespace-pre-wrap">{s}</span>
            {i < segs.length - 1 && (
              <input
                data-blank={i}
                className="mx-1 inline-block w-36 max-w-[60vw] rounded-xl border-2 border-sky bg-cream px-2 py-0.5 text-center text-2xl focus:border-tiger focus:outline-none"
                value={words[i]}
                maxLength={BLANK_LEN}
                autoComplete="off"
                autoFocus={i === 0}
                aria-label={L(`ফাঁকা ঘর ${N(i + 1)}`, `Blank ${i + 1}`)}
                onChange={(e) => setWords((w) => w.map((x, j) => (j === i ? e.target.value : x)))}
              />
            )}
          </span>
        ))}
      </p>
      <SubmitButton disabled={busy || !ok} />
    </form>
  )
}

/** The text with numbered gaps (host), or with the right words filled in (after the reveal). */
export function BlanksView({ q, reveal, big }: { q: PublicQuestion; reveal?: Reveal | null; big?: boolean }) {
  const { N } = useT()
  const segs = q.segments ?? ['']
  return (
    <p className={`max-w-4xl rounded-3xl bg-white p-5 text-center shadow ${big ? 'text-4xl leading-[1.9]' : 'text-2xl leading-[1.9]'}`}>
      {segs.map((s, i) => (
        <span key={i}>
          <span className="whitespace-pre-wrap">{s}</span>
          {i < segs.length - 1 &&
            (reveal?.blanks ? (
              <span className="mx-1 inline-flex items-baseline gap-1 rounded-xl bg-leaf/15 px-2 font-extrabold text-leaf-deep">
                {reveal.blanks[i]?.a[0] ?? ''}
                {reveal.parts?.[i] !== undefined && <span className="text-base font-bold text-ink/70">{N(Math.round(reveal.parts[i]))}%</span>}
              </span>
            ) : (
              <span className="mx-1 inline-block min-w-24 border-b-4 border-ink/40 px-2 text-center text-ink/40">{N(i + 1)}</span>
            ))}
        </span>
      ))}
    </p>
  )
}

// ---------- number answer ----------

export function NumberPad({ q, onAnswer, busy }: PadProps) {
  const { L } = useT()
  const [text, setText] = useState('')
  const n = readNumber(text)
  return (
    <form
      className="mx-auto flex w-full max-w-md flex-col items-center gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (n !== null) onAnswer(n)
      }}
    >
      <span className="flex w-full items-center justify-center gap-2">
        <input
          className="w-full max-w-xs min-w-0 rounded-2xl border-2 border-ink/15 bg-white px-3 py-2 text-center text-4xl font-extrabold focus:border-sky focus:outline-none"
          inputMode="decimal"
          value={text}
          maxLength={16}
          onChange={(e) => setText(e.target.value)}
          placeholder={L('সংখ্যা', 'Number')}
          aria-label={L('উত্তর (সংখ্যা)', 'Answer (a number)')}
          autoFocus
          autoComplete="off"
        />
        {q.unit && <span className="text-2xl font-bold">{q.unit}</span>}
      </span>
      {text.trim() && n === null && <p className="text-berry-deep">{L('শুধু একটি সংখ্যা লেখো', 'Type just a number')}</p>}
      <SubmitButton disabled={busy || n === null} />
    </form>
  )
}

// ---------- matching pairs ----------

export function MatchPad({ q, onAnswer, busy }: PadProps) {
  const { L } = useT()
  const right = q.right ?? []
  // pair[i] = the right item put with left item i, or -1
  const [pair, setPair] = useState<number[]>(() => q.options.map(() => -1))
  const [left, setLeft] = useState<number | null>(null)
  const [rightPick, setRightPick] = useState<number | null>(null)
  const join = (l: number, r: number) => {
    setPair((p) => p.map((x, i) => (i === l ? r : x === r ? -1 : x)))
    setLeft(null)
    setRightPick(null)
  }
  const tapLeft = (i: number) => {
    if (rightPick !== null) return join(i, rightPick)
    if (pair[i] >= 0 && left !== i) setPair((p) => p.map((x, j) => (j === i ? -1 : x)))
    setLeft(left === i ? null : i)
  }
  const tapRight = (r: number) => {
    if (left !== null) return join(left, r)
    const owner = pair.indexOf(r)
    if (owner >= 0) setPair((p) => p.map((x) => (x === r ? -1 : x)))
    setRightPick(rightPick === r ? null : r)
  }
  const done = pair.every((x) => x >= 0)
  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-lg">{L('বাম দিকের একটিতে, তারপর ডান দিকের মিলটিতে চাপো', 'Tap one on the left, then its match on the right')}</p>
      <div className="grid grid-cols-2 gap-3">
        <ul className="flex flex-col gap-2">
          {q.options.map((o, i) => {
            const s = OPTION_STYLES[i % OPTION_STYLES.length]
            return (
              <li key={i}>
                <button
                  data-left={i}
                  disabled={busy}
                  onClick={() => tapLeft(i)}
                  aria-pressed={left === i}
                  className={`lift flex min-h-16 w-full items-center gap-2 rounded-2xl ${s.bg} p-2 text-left text-white shadow ${left === i ? 'ring-8 ring-sun' : ''}`}
                >
                  <span className="shrink-0 rounded-full bg-white/25 px-2 text-lg font-extrabold">{s.letter}</span>
                  <OptionContent o={o} q={q} />
                </button>
              </li>
            )
          })}
        </ul>
        <ul className="flex flex-col gap-2">
          {right.map((o, r) => {
            const owner = pair.indexOf(r)
            const s = owner >= 0 ? OPTION_STYLES[owner % OPTION_STYLES.length] : null
            return (
              <li key={r}>
                <button
                  data-right={r}
                  disabled={busy}
                  onClick={() => tapRight(r)}
                  aria-pressed={rightPick === r}
                  aria-label={owner >= 0 ? `${optionLabel(o, r)} = ${optionLabel(q.options[owner], owner)}` : undefined}
                  className={`lift flex min-h-16 w-full items-center gap-2 rounded-2xl p-2 text-left shadow ${s ? `${s.bg} text-white` : 'bg-white'} ${rightPick === r ? 'ring-8 ring-sun' : ''}`}
                >
                  <OptionContent o={o} q={q} />
                  {s && <span className="shrink-0 rounded-full bg-white/25 px-2 text-lg font-extrabold">{s.letter}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <SubmitButton disabled={busy || !done} onClick={() => onAnswer(pair)} />
    </div>
  )
}

/** Both sides (host), or the right pairs with the share who got each (after the reveal). */
export function MatchView({ q, reveal, big }: { q: PublicQuestion; reveal?: Reveal | null; big?: boolean }) {
  const { N } = useT()
  const right = q.right ?? []
  return (
    <div className="grid w-full max-w-4xl grid-cols-2 gap-3">
      {q.options.map((o, i) => {
        const s = OPTION_STYLES[i % OPTION_STYLES.length]
        const r = reveal ? reveal.correct[i] : i
        return (
          <div key={i} className="contents">
            <div className={`flex min-h-16 items-center gap-2 rounded-2xl ${s.bg} p-3 text-white shadow`}>
              <span className="shrink-0 rounded-full bg-white/25 px-2 text-lg font-extrabold">{s.letter}</span>
              <OptionContent o={o} q={q} big={big} />
            </div>
            <div className={`flex min-h-16 items-center gap-2 rounded-2xl p-3 shadow ${reveal ? 'bg-leaf/15' : 'bg-white'}`}>
              {right[r] && <OptionContent o={right[r]} q={q} big={big} />}
              {reveal?.parts?.[i] !== undefined && <span className="shrink-0 text-lg font-bold text-ink/70">{N(Math.round(reveal.parts[i]))}%</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ---------- sorting into groups ----------

export function ClassifyPad({ q, onAnswer, busy }: PadProps) {
  const { L } = useT()
  const groups = q.groups ?? []
  const [put, setPut] = useState<number[]>(() => q.options.map(() => -1))
  const done = put.every((g) => g >= 0)
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
      <p className="text-center text-lg">{L('প্রতিটির জন্য ঠিক দলটি বেছে নাও', 'Choose the right group for each one')}</p>
      <ul className="flex flex-col gap-2">
        {q.options.map((o, i) => (
          <li key={i} data-item={i} className="flex flex-col gap-2 rounded-2xl bg-white p-3 shadow sm:flex-row sm:items-center">
            <span className="flex min-w-0 flex-1 items-center">
              <OptionContent o={o} q={q} />
            </span>
            <span className="flex flex-wrap gap-2" role="radiogroup" aria-label={optionLabel(o, i)}>
              {groups.map((g, k) => (
                <button
                  key={k}
                  role="radio"
                  data-group={k}
                  aria-checked={put[i] === k}
                  disabled={busy}
                  onClick={() => setPut((p) => p.map((x, j) => (j === i ? k : x)))}
                  className={`lift flex items-center gap-1 rounded-full px-4 py-2 text-lg font-bold shadow-sm ${put[i] === k ? `${GROUP_STYLES[k % GROUP_STYLES.length]} text-white` : 'bg-cream'}`}
                >
                  {put[i] === k && <Check size={18} />}
                  {g}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <SubmitButton disabled={busy || !done} onClick={() => onAnswer(put)} />
    </div>
  )
}

/** The groups and the items to sort (host), or each group with its items (after the reveal). */
export function ClassifyView({ q, reveal, big }: { q: PublicQuestion; reveal?: Reveal | null; big?: boolean }) {
  const { N } = useT()
  const groups = q.groups ?? []
  if (!reveal)
    return (
      <div className="flex w-full max-w-4xl flex-col items-center gap-4">
        <div className="flex flex-wrap justify-center gap-3">
          {groups.map((g, k) => (
            <span key={k} className={`rounded-2xl ${GROUP_STYLES[k % GROUP_STYLES.length]} px-5 py-2 font-extrabold text-white shadow ${big ? 'text-4xl' : 'text-2xl'}`}>
              {g}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {q.options.map((o, i) => (
            <span key={i} className="flex items-center rounded-2xl bg-white px-4 py-2 shadow">
              <OptionContent o={o} q={q} big={big} />
            </span>
          ))}
        </div>
      </div>
    )
  return (
    <div className={`grid w-full max-w-5xl gap-3 ${groups.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
      {groups.map((g, k) => (
        <section key={k} className="flex flex-col gap-2 rounded-3xl bg-white p-3 shadow">
          <h3 className={`rounded-2xl ${GROUP_STYLES[k % GROUP_STYLES.length]} px-3 py-1 text-center font-extrabold text-white ${big ? 'text-3xl' : 'text-2xl'}`}>{g}</h3>
          {q.options.map((o, i) =>
            reveal.correct[i] === k ? (
              <div key={i} className="flex items-center gap-2 rounded-2xl bg-cream px-3 py-1">
                <OptionContent o={o} q={q} big={big} />
                {reveal.parts?.[i] !== undefined && <span className="shrink-0 font-bold text-ink/70">{N(Math.round(reveal.parts[i]))}%</span>}
              </div>
            ) : null,
          )}
        </section>
      ))}
    </div>
  )
}

// ---------- pin on a picture ----------

/**
 * The picture players put a pin on. It is always 4 wide by 3 high and the picture is fitted inside
 * the same way on every screen, so a spot means the same place on every device.
 */
export function PinBoard({
  q,
  target,
  pins,
  mine,
  onTap,
  label,
}: {
  q: Pick<PublicQuestion, 'image' | 'show' | 'source'>
  target?: Spot | null
  pins?: { x: number; y: number }[]
  mine?: { x: number; y: number } | null
  onTap?: (x: number, y: number) => void
  label?: string
}) {
  const click = (e: MouseEvent<HTMLDivElement>) => {
    if (!onTap) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))
    const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))
    onTap(Math.round(x * 10) / 10, Math.round(y * 10) / 10)
  }
  // Arrow keys move the pin, for players who do not use a pointer.
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!onTap) return
    const p = mine ?? { x: 50, y: 50 }
    const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]
    if (!d) return
    e.preventDefault()
    onTap(Math.min(100, Math.max(0, p.x + d[0])), Math.min(100, Math.max(0, p.y + d[1])))
  }
  const pic = q.show?.pic
  return (
    <div
      data-board
      className={`relative w-full overflow-hidden rounded-3xl bg-white shadow select-none ${onTap ? 'cursor-crosshair touch-manipulation' : ''}`}
      style={{ aspectRatio: '4 / 3', containerType: 'size' }}
      onClick={click}
      onKeyDown={key}
      tabIndex={onTap ? 0 : undefined}
      role={onTap ? 'application' : 'img'}
      aria-label={label}
    >
      {q.image ? (
        <img src={q.image} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-contain" />
      ) : pic && 'emoji' in pic ? (
        <span className="emoji pointer-events-none absolute inset-0 flex items-center justify-center leading-none" style={{ fontSize: '72cqh' }}>
          {pic.emoji}
        </span>
      ) : pic ? (
        <PicView pic={pic} book={picBook(q)} className="pointer-events-none absolute inset-0 h-full w-full" />
      ) : null}
      {target && (
        <span
          className="pointer-events-none absolute rounded-full border-4 border-leaf bg-leaf/25"
          style={{ left: `${target.x}%`, top: `${target.y}%`, width: `${target.r * 2}%`, aspectRatio: '1', transform: 'translate(-50%, -50%)' }}
          aria-hidden
        />
      )}
      {pins?.map((p, i) => (
        <span
          key={i}
          className="pointer-events-none absolute size-3 rounded-full border-2 border-white bg-berry-deep shadow"
          style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%, -50%)' }}
          aria-hidden
        />
      ))}
      {mine && (
        <MapPin
          className="pointer-events-none absolute text-tiger-deep drop-shadow"
          size={44}
          fill="currentColor"
          stroke="white"
          strokeWidth={1.5}
          style={{ left: `${mine.x}%`, top: `${mine.y}%`, transform: 'translate(-50%, -100%)' }}
          aria-hidden
        />
      )}
    </div>
  )
}

export function PinPad({ q, onAnswer, busy }: PadProps) {
  const { L } = useT()
  const [p, setP] = useState<{ x: number; y: number } | null>(null)
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
      <p className="text-center text-lg">{L('ছবির ঠিক জায়গায় চাপ দিয়ে পিন বসাও', 'Tap the right place on the picture to put your pin')}</p>
      <PinBoard q={q} mine={p} onTap={(x, y) => !busy && setP({ x, y })} label={L('ছবি: পিন বসাতে চাপো বা তীর চিহ্ন ব্যবহার করো', 'Picture: tap, or use the arrow keys, to place the pin')} />
      <SubmitButton disabled={busy || !p} onClick={() => p && onAnswer([p.x, p.y])} />
    </div>
  )
}

// ---------- listen and answer ----------

export function ListenButton({ q, big }: { q: PublicQuestion; big?: boolean }) {
  const { L } = useT()
  if (!q.say?.text) return null
  return (
    <button
      data-listen
      className={`lift flex items-center gap-3 self-center rounded-full bg-grape-deep font-bold text-white shadow ${big ? 'px-8 py-4 text-3xl' : 'px-6 py-3 text-2xl'}`}
      onClick={() => void speak(q.say!.text, q.say!.lang, q.say!.clip ? { clipId: q.say!.clip } : {})}
    >
      <Volume2 size={big ? 40 : 32} /> {L('শোনো', 'Listen')}
    </button>
  )
}

// ---------- report ----------

/** Extra results for the newer types on the report pages: right per blank, pair or item; distance; the pins. */
export function QuestionExtra({ row, answers }: { row: QuestionRow; answers: AnswerRow[] }) {
  const { L, N } = useT()
  const q = row.question
  const pins =
    q.type === 'pin'
      ? answers.filter((a) => a.q === row.q && a.answered && Array.isArray(a.value) && a.value.length === 2).map((a) => ({ x: Number((a.value as number[])[0]), y: Number((a.value as number[])[1]) }))
      : []
  if (!row.parts.length && row.avgOff === null && q.type !== 'pin') return null
  return (
    <div className="mt-3 flex flex-col gap-2">
      {row.parts.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={L('প্রতিটি অংশে সঠিক', 'Right per part')}>
          {row.parts.map((p, i) => (
            <li key={i} className="rounded-full bg-cream px-3 py-1">
              {q.type === 'blanks' ? L(`ফাঁকা ${N(i + 1)}`, `Blank ${i + 1}`) : optionLabel(q.options[i], i)}: <b>{N(Math.round(p))}%</b>
            </li>
          ))}
        </ul>
      )}
      {row.avgOff !== null && (
        <p className="text-ink/70">
          {L('সঠিক উত্তর থেকে গড় দূরত্ব', 'Average distance from the answer')}: <b>{N(Math.round(row.avgOff * 10) / 10)}</b>
          {q.type === 'pin' ? L(' (ছবির প্রস্থের %)', ' (% of the picture width)') : ''}
        </p>
      )}
      {q.type === 'pin' && (
        <div className="w-full max-w-sm">
          <PinBoard q={q} target={row.target} pins={pins} label={L('খেলোয়াড়দের পিন', 'Where players put their pins')} />
        </div>
      )}
    </div>
  )
}
