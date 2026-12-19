/** How a player answers each kind of question. Big targets; no dragging needed. */
import { ArrowDown, ArrowUp, Check, Send } from 'lucide-react'
import { useRef, useState } from 'react'
import { useT } from '../../i18n/useT'
import { EXPR_LEN, exprTex, parseExpr } from '../engine/expr'
import { isValidAnswer, OPEN_LEN } from '../engine/questions'
import type { AnswerValue, PublicQuestion } from '../engine/types'
import { BlanksPad, ClassifyPad, ListenButton, MatchPad, NumberPad, PinPad } from './NewTypes'
import { MathText } from './MathText'
import { TruthFillPad, TruthGrid } from './Truth'
import { NumberLinePad } from './NumberLine'
import { CodePad } from './Code'
import { AudiencePad } from './Audience'
import { btnMain, input, OPTION_STYLES, OptionBadge, OptionContent } from './ui'

export function AnswerPad({ q, onAnswer, busy, solo }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean; solo?: boolean }) {
  switch (q.type) {
    case 'quiz':
    case 'poll':
    case 'truefalse':
      return <Tiles q={q} onPick={(i) => onAnswer(i)} busy={busy} />
    case 'multi':
      return <Multi q={q} onAnswer={onAnswer} busy={busy} />
    case 'type':
    case 'wordcloud':
      return <Typed q={q} onAnswer={onAnswer} busy={busy} />
    case 'slider':
      return <Slider q={q} onAnswer={onAnswer} busy={busy} />
    case 'order':
      return <Order q={q} onAnswer={onAnswer} busy={busy} />
    case 'blanks':
      return <BlanksPad q={q} onAnswer={onAnswer} busy={busy} />
    case 'number':
      return <NumberPad q={q} onAnswer={onAnswer} busy={busy} />
    case 'expr':
      return <ExprPad q={q} onAnswer={onAnswer} busy={busy} />
    case 'truth':
      return q.table?.mode === 'write' ? (
        <div className="flex flex-col items-center gap-3">
          <TruthGrid vars={q.table.vars} out={q.table.out ?? ''} />
          <ExprPad q={q} onAnswer={onAnswer} busy={busy} only={q.table.vars} />
        </div>
      ) : (
        <TruthFillPad q={q} onAnswer={onAnswer} busy={busy} />
      )
    case 'numline':
      return <NumberLinePad q={q} onAnswer={onAnswer} busy={busy} />
    case 'code':
      return <CodePad q={q} onAnswer={onAnswer} busy={busy} />
    case 'match':
      return <MatchPad q={q} onAnswer={onAnswer} busy={busy} />
    case 'classify':
      return <ClassifyPad q={q} onAnswer={onAnswer} busy={busy} />
    case 'pin':
      return <PinPad q={q} onAnswer={onAnswer} busy={busy} />
    case 'audio':
      return (
        <div className="flex flex-col gap-4">
          <ListenButton q={q} />
          <Tiles q={q} onPick={(i) => onAnswer(i)} busy={busy} />
        </div>
      )
    case 'open':
      return <LongAnswer q={q} onAnswer={onAnswer} busy={busy} solo={solo} />
    case 'rating':
    case 'likert':
    case 'brainstorm':
      return <AudiencePad q={q} onAnswer={onAnswer} busy={busy} />
    case 'slide':
      return null
  }
}

/** A few sentences in the player's own words; the teacher marks them later. */
function LongAnswer({ q, onAnswer, busy, solo }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean; solo?: boolean }) {
  const { L, N } = useT()
  const [text, setText] = useState('')
  const ok = isValidAnswer(q, text.trim())
  return (
    <form
      className="mx-auto flex w-full max-w-2xl flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (ok) onAnswer(text.trim())
      }}
    >
      <textarea
        className={`${input} min-h-40 text-xl leading-relaxed`}
        value={text}
        maxLength={OPEN_LEN}
        onChange={(e) => setText(e.target.value)}
        placeholder={L('নিজের ভাষায় লেখো', 'Write in your own words')}
        aria-label={L('উত্তর', 'Answer')}
        aria-describedby="open-count"
        autoFocus
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span id="open-count" className="text-sm text-ink/70" aria-live="polite">
          {L(`${N(text.length)} / ${N(OPEN_LEN)} অক্ষর`, `${text.length} / ${OPEN_LEN} letters`)}
        </span>
        <button data-submit className={`${btnMain} text-2xl`} disabled={busy || !ok}>
          <Send /> {L('পাঠাও', 'Submit')}
        </button>
      </div>
      <p className="text-center text-base text-ink/70">
        {solo
          ? L('পাঠানোর পরে ভালো উত্তরের সাথে মিলিয়ে নিজেই নম্বর দেবে।', 'After sending, compare with a good answer and mark it yourself.')
          : L('শিক্ষক তোমার উত্তর পড়ে নম্বর দেবেন।', 'Your teacher will read your answer and mark it.')}
      </p>
    </form>
  )
}

function labelsOf(q: PublicQuestion, L: (bn: string, en: string) => string) {
  return q.type === 'truefalse' ? [{ text: L('সত্য', 'True') }, { text: L('মিথ্যা', 'False') }] : q.options
}

function Tiles({ q, onPick, busy, picked }: { q: PublicQuestion; onPick: (i: number) => void; busy: boolean; picked?: number[] }) {
  const { L } = useT()
  const opts = labelsOf(q, L)
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label={L('উত্তর', 'Answers')}>
      {opts.map((o, i) => {
        const s = OPTION_STYLES[i % OPTION_STYLES.length]
        const on = picked?.includes(i)
        return (
          <button
            key={i}
            disabled={busy}
            onClick={() => onPick(i)}
            data-option={i}
            aria-pressed={picked ? on : undefined}
            className={`lift flex min-h-24 items-center gap-3 rounded-3xl ${s.bg} p-4 text-left text-white shadow-[0_6px_0_rgba(0,0,0,0.18)] ${on ? 'ring-8 ring-sun' : ''} disabled:opacity-60`}
          >
            <OptionBadge i={i} />
            <OptionContent o={o} q={q} />
            {on && <Check size={32} strokeWidth={3} />}
          </button>
        )
      })}
    </div>
  )
}

function Multi({ q, onAnswer, busy }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean }) {
  const { L } = useT()
  const [picked, setPicked] = useState<number[]>([])
  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-lg">{L('এক বা একাধিক উত্তর বেছে নাও', 'Pick one or more answers')}</p>
      <Tiles q={q} busy={busy} picked={picked} onPick={(i) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))} />
      <button data-submit className={`${btnMain} self-center text-2xl`} disabled={busy || !picked.length} onClick={() => onAnswer([...picked].sort())}>
        <Send /> {L('পাঠাও', 'Submit')}
      </button>
    </div>
  )
}

function Typed({ q, onAnswer, busy }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean }) {
  const { L } = useT()
  const [text, setText] = useState('')
  const ok = isValidAnswer(q, text)
  return (
    <form
      className="mx-auto flex w-full max-w-lg flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (ok) onAnswer(text.trim())
      }}
    >
      <input
        className={`${input} text-center text-3xl`}
        value={text}
        maxLength={60}
        onChange={(e) => setText(e.target.value)}
        placeholder={q.type === 'wordcloud' ? L('একটি শব্দ লেখো', 'Type a word') : L('উত্তর লেখো', 'Type your answer')}
        aria-label={L('উত্তর', 'Answer')}
        autoFocus
        autoComplete="off"
      />
      <button data-submit className={`${btnMain} self-center text-2xl`} disabled={busy || !ok}>
        <Send /> {L('পাঠাও', 'Submit')}
      </button>
    </form>
  )
}

function Slider({ q, onAnswer, busy }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean }) {
  const { L, N } = useT()
  const s = q.slider!
  const [v, setV] = useState(Math.round((s.min + s.max) / 2 / s.step) * s.step)
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4">
      <span className="text-6xl font-extrabold">{N(v)}</span>
      <input
        type="range"
        min={s.min}
        max={s.max}
        step={s.step}
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
        className="h-4 w-full accent-tiger"
        aria-label={L('মান বেছে নাও', 'Choose a value')}
      />
      <div className="flex w-full justify-between text-lg text-ink/70">
        <span>{N(s.min)}</span>
        <span>{N(s.max)}</span>
      </div>
      <button data-submit className={`${btnMain} text-2xl`} disabled={busy} onClick={() => onAnswer(v)}>
        <Send /> {L('পাঠাও', 'Submit')}
      </button>
    </div>
  )
}

function Order({ q, onAnswer, busy }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean }) {
  const { L } = useT()
  const [order, setOrder] = useState(() => q.options.map((_, i) => i))
  const move = (pos: number, d: number) =>
    setOrder((o) => {
      const n = [...o]
      ;[n[pos], n[pos + d]] = [n[pos + d], n[pos]]
      return n
    })
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
      <p className="text-center text-lg">{L('তীর চেপে সঠিক ক্রমে সাজাও', 'Use the arrows to put them in order')}</p>
      <ol className="flex flex-col gap-2">
        {order.map((i, pos) => {
          const s = OPTION_STYLES[i % OPTION_STYLES.length]
          return (
            <li key={i} data-item={i} className={`flex items-center gap-2 rounded-3xl ${s.bg} p-3 text-white shadow`}>
              <span className="w-8 text-center text-2xl font-extrabold">{pos + 1}</span>
              <OptionContent o={q.options[i]} q={q} />
              <button className="rounded-full bg-white/25 p-2 disabled:opacity-30" data-move="up" disabled={pos === 0} onClick={() => move(pos, -1)} aria-label={L('উপরে', 'Move up')}>
                <ArrowUp />
              </button>
              <button
                className="rounded-full bg-white/25 p-2 disabled:opacity-30"
                data-move="down"
                disabled={pos === order.length - 1}
                onClick={() => move(pos, 1)}
                aria-label={L('নিচে', 'Move down')}
              >
                <ArrowDown />
              </button>
            </li>
          )
        })}
      </ol>
      <button data-submit className={`${btnMain} self-center text-2xl`} disabled={busy} onClick={() => onAnswer(order)}>
        <Send /> {L('পাঠাও', 'Submit')}
      </button>
    </div>
  )
}

/** Keys that are awkward to type on a phone, per mode. */
const EXPR_KEYS = {
  boolean: ["'", '+', '·', '⊕', '(', ')', '0', '1'],
  algebra: ['+', '−', '×', '÷', '^', '(', ')', '√', 'π'],
}

/** Maths answer: the player types an expression and sees it as a formula before sending. */
function ExprPad({ q, onAnswer, busy, only }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean; only?: string[] }) {
  const { L } = useT()
  const mode = q.exprMode ?? 'boolean'
  const [text, setText] = useState('')
  const ref = useRef<HTMLInputElement>(null)
  const read = text.trim() ? parseExpr(text, mode) : null
  // A truth table answer may use only the table's inputs.
  const stray = read?.ok && only ? read.vars.filter((v) => !only.includes(v)) : []
  const parsed = stray.length ? ({ ok: false, error: L(`শুধু ${only!.join(', ')} ব্যবহার করো।`, `Use only ${only!.join(', ')}.`) } as const) : read
  const tex = parsed?.ok ? exprTex(text, mode) : null
  const put = (k: string) => {
    const el = ref.current
    const at = el?.selectionStart ?? text.length
    const end = el?.selectionEnd ?? at
    setText((text.slice(0, at) + k + text.slice(end)).slice(0, EXPR_LEN))
    requestAnimationFrame(() => {
      el?.focus()
      el?.setSelectionRange(at + k.length, at + k.length)
    })
  }
  return (
    <form
      className="mx-auto flex w-full max-w-lg flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (parsed?.ok) onAnswer(text.trim())
      }}
      data-expr-pad={mode}
    >
      <input
        ref={ref}
        className={`${input} text-center font-mono text-2xl`}
        value={text}
        maxLength={EXPR_LEN}
        onChange={(e) => setText(e.target.value)}
        placeholder={mode === 'boolean' ? "A'B + AB'" : '2(x + 1)'}
        aria-label={L('রাশি', 'Expression')}
        autoFocus
        autoComplete="off"
        autoCapitalize={mode === 'boolean' ? 'characters' : 'off'}
        spellCheck={false}
        data-expr-input
      />
      <div className="flex flex-wrap justify-center gap-1.5">
        {EXPR_KEYS[mode].map((k) => (
          <button key={k} type="button" className="lift h-10 min-w-10 rounded-xl bg-white px-2 font-mono text-xl font-bold shadow-sm" onClick={() => put(k)}>
            {k}
          </button>
        ))}
      </div>
      <div className="flex min-h-14 items-center justify-center rounded-2xl bg-white/70 px-3 text-2xl" aria-live="polite" data-expr-preview>
        {tex ? (
          <MathText text={`$${tex}$`} />
        ) : parsed && !parsed.ok ? (
          <span className="text-base text-berry-deep">{parsed.error}</span>
        ) : (
          <span className="text-base text-ink/70">{mode === 'boolean' ? "NOT: A'   AND: AB   OR: A + B   XOR: A ⊕ B" : L('যেমন 2(x + 1), x^2, sqrt(x), 1/2', 'e.g. 2(x + 1), x^2, sqrt(x), 1/2')}</span>
        )}
      </div>
      <button data-submit className={`${btnMain} self-center text-2xl`} disabled={busy || !parsed?.ok}>
        <Send /> {L('পাঠাও', 'Submit')}
      </button>
    </form>
  )
}
