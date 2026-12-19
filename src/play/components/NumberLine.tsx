/**
 * Number line questions: the line with its marks and labels, the phone pad where a player places a point (tap,
 * drag or arrow keys), and the reveal with the right value, the allowed margin and where everyone placed theirs.
 */
import { MapPin, Send } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useT } from '../../i18n/useT'
import { asFraction, keyStep, labelChars, labelled, linePct, marks, placeAt, stepDen, type PublicLine } from '../engine/numline'
import type { AnswerValue, PublicQuestion } from '../engine/types'
import { btnMain } from './ui'

/** A value as the line labels it: a stacked fraction when the line uses fractions, else a number. */
export function LineValue({ v, line }: { v: number; line: PublicLine }) {
  const { N } = useT()
  const den = line.frac ? stepDen(line.step) : 0
  if (!den) return <span className="tabular-nums">{N(Math.round(v * 1e6) / 1e6)}</span>
  const f = asFraction(v, den)
  return (
    <span className="inline-flex items-center gap-0.5 tabular-nums">
      {f.neg && '−'}
      {(f.whole > 0 || !f.num) && <span>{N(f.whole)}</span>}
      {f.num > 0 && (
        <span className="inline-flex flex-col items-center text-[0.85em] leading-none">
          <span>{N(f.num)}</span>
          <span className="my-px h-px w-full min-w-[1.1em] bg-current" />
          <span>{N(f.den)}</span>
        </span>
      )}
    </span>
  )
}

/**
 * The line. `value` is the player's own point; `onPlace` makes it answerable. After the reveal, `answer` and
 * `margin` show the right stretch and `placed` where players put their points (equal places counted together).
 */
export function NumberLineBoard({
  line,
  value,
  onPlace,
  answer,
  margin = 0,
  placed,
  big,
  label,
}: {
  line: PublicLine
  value?: number | null
  onPlace?: (v: number) => void
  answer?: number
  margin?: number
  placed?: number[]
  big?: boolean
  label?: string
}) {
  const { L } = useT()
  const track = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const all = marks(line)
  // Fewer labels on a narrow line, so they never run into each other.
  const [width, setWidth] = useState(600)
  useEffect(() => {
    const el = track.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const labels = labelled(line, Math.floor(width / ((labelChars(line) * 12 + 18) * (big ? 1.7 : 1))))
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const r = track.current!.getBoundingClientRect()
    onPlace?.(placeAt(line, ((e.clientX - r.left) / r.width) * 100))
  }
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!onPlace) return
    const s = keyStep(line)
    const from = value ?? line.min
    const to = { ArrowLeft: from - s, ArrowDown: from - s, ArrowRight: from + s, ArrowUp: from + s, Home: line.min, End: line.max }[e.key]
    if (to === undefined) return
    e.preventDefault()
    onPlace(placeAt(line, linePct(line, value === null || value === undefined ? line.min : to)))
  }
  // Players' points grouped by place (to the nearest percent), with how many are there.
  const groups = new Map<number, number>()
  for (const v of placed ?? []) {
    const p = Math.round(linePct(line, v))
    groups.set(p, (groups.get(p) ?? 0) + 1)
  }
  const text = big ? 'text-3xl' : 'text-lg'
  return (
    <div className={`w-full rounded-3xl bg-white px-7 pb-3 shadow ${big ? 'pt-16' : 'pt-12'}`} data-numline>
      <div
        ref={track}
        className={`relative ${big ? 'h-28' : 'h-20'} ${onPlace ? 'cursor-pointer touch-none' : ''}`}
        onPointerDown={(e) => {
          if (!onPlace) return
          dragging.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          at(e)
        }}
        onPointerMove={(e) => dragging.current && at(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        onKeyDown={key}
        tabIndex={onPlace ? 0 : undefined}
        role={onPlace ? 'slider' : 'img'}
        aria-label={label ?? L('সংখ্যারেখা', 'Number line')}
        aria-valuemin={onPlace ? line.min : undefined}
        aria-valuemax={onPlace ? line.max : undefined}
        aria-valuenow={onPlace && value !== null && value !== undefined ? value : undefined}
        data-numline-track
      >
        {/* the line itself */}
        <div className="absolute inset-x-0 top-6 h-1.5 -translate-y-1/2 rounded-full bg-ink/80" />
        {answer !== undefined && margin > 0 && (
          <div
            className="absolute top-6 h-4 -translate-y-1/2 rounded-full bg-leaf/30"
            style={{ left: `${Math.max(0, linePct(line, answer - margin))}%`, right: `${Math.max(0, 100 - linePct(line, answer + margin))}%` }}
            aria-hidden
          />
        )}
        {all.map((v, k) => (
          <div key={k} className="absolute top-6 -translate-x-1/2" style={{ left: `${linePct(line, v)}%` }} aria-hidden>
            <div className={`mx-auto w-0.5 -translate-y-1/2 bg-ink/80 ${labels[k] ? 'h-6' : 'h-3.5'}`} />
            {labels[k] && (
              <div className={`absolute top-4 left-1/2 -translate-x-1/2 font-bold whitespace-nowrap ${text}`}>
                <LineValue v={v} line={line} />
              </div>
            )}
          </div>
        ))}
        {[...groups].map(([p, n]) => (
          <span
            key={p}
            className="absolute top-6 flex min-w-6 -translate-x-1/2 -translate-y-[170%] items-center justify-center rounded-full bg-berry-deep px-1 text-xs font-bold text-white shadow"
            style={{ left: `${p}%`, height: '1.5rem' }}
            aria-hidden
            data-numline-placed={n}
          >
            {n > 1 ? n : ''}
          </span>
        ))}
        {answer !== undefined && (
          <span
            className="absolute top-6 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-leaf-deep shadow"
            style={{ left: `${linePct(line, answer)}%` }}
            data-numline-answer
            aria-hidden
          />
        )}
        {value !== null && value !== undefined && (
          <MapPin
            className="pointer-events-none absolute top-6 text-tiger-deep drop-shadow"
            size={big ? 52 : 40}
            fill="currentColor"
            stroke="white"
            strokeWidth={1.5}
            style={{ left: `${linePct(line, value)}%`, transform: 'translate(-50%, -100%)' }}
            data-numline-mine
            aria-hidden
          />
        )}
      </div>
    </div>
  )
}

/** The phone: tap or drag to place the point, then send. The value itself is not shown, so estimating stays a task. */
export function NumberLinePad({ q, onAnswer, busy }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean }) {
  const { L } = useT()
  const [v, setV] = useState<number | null>(null)
  if (!q.line) return null
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3" data-numline-pad>
      <p className="text-center text-lg">{L('রেখায় চাপ দাও বা টেনে নিয়ে বিন্দুটি বসাও', 'Tap or drag on the line to place your point')}</p>
      <NumberLineBoard line={q.line} value={v} onPlace={(x) => !busy && setV(x)} label={L('সংখ্যারেখা: চাপ দাও, টানো বা তীর চিহ্ন ব্যবহার করো', 'Number line: tap, drag or use the arrow keys')} />
      <button data-submit className={`${btnMain} self-center text-2xl`} disabled={busy || v === null} onClick={() => v !== null && onAnswer(v)}>
        <Send /> {L('পাঠাও', 'Submit')}
      </button>
    </div>
  )
}
