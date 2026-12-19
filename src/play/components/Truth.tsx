/** Truth table questions: the table itself, and the phone pad for filling in the outputs. */
import { Send } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { exprTex } from '../engine/expr'
import { outName, rowInputs } from '../engine/truth'
import type { AnswerValue, PublicQuestion } from '../engine/types'
import { MathText } from './MathText'
import { btnMain } from './ui'

/** The expression a fill-in table comes from, drawn as a formula. */
export function TruthExpr({ expr, vars, big }: { expr: string; vars: string[]; big?: boolean }) {
  return (
    <p className={`rounded-2xl bg-white/80 px-4 py-2 font-bold ${big ? 'text-4xl' : 'text-2xl'}`} data-truth-expr>
      <MathText text={`$${outName(vars)} = ${exprTex(expr, 'boolean') ?? expr}$`} />
    </p>
  )
}

/**
 * The table: one row per input combination, counting up from all 0. `out` holds a character per row: '0', '1'
 * or anything else for a cell still to fill. With `onPick` the output cells are 0 / 1 buttons. `right` (the
 * right column) marks wrong cells after the reveal; `parts` is the share of players right on each row.
 */
export function TruthGrid({ vars, out, onPick, right, parts, big }: { vars: string[]; out: string; onPick?: (row: number, bit: '0' | '1') => void; right?: string; parts?: number[]; big?: boolean }) {
  const { L, N } = useT()
  const rows = 1 << vars.length
  const cell = big ? 'px-4 py-1.5 text-3xl' : vars.length > 3 ? 'px-2.5 py-0.5 text-lg' : 'px-3 py-1 text-xl'
  return (
    <div className="max-w-full overflow-x-auto rounded-2xl bg-white shadow" data-truth-grid>
      <table className="border-collapse text-center font-mono font-bold tabular-nums">
        <thead>
          <tr className="bg-sky/15">
            {vars.map((v) => (
              <th key={v} scope="col" className={cell}>
                {v}
              </th>
            ))}
            <th scope="col" className={`${cell} border-l-2 border-ink/20 text-tiger-deep`}>
              {outName(vars)}
            </th>
            {parts && (
              <th scope="col" className={`${cell} font-sans text-sm text-ink/70`}>
                {L('ঠিক', 'Right')}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, r) => {
            const given = out[r]
            const shown = given === '0' || given === '1' ? given : ''
            const wrong = right !== undefined && shown !== '' && shown !== right[r]
            return (
              <tr key={r} className="border-t border-ink/10">
                {rowInputs(r, vars.length).map((b, i) => (
                  <td key={i} className={`${cell} text-ink/80`}>
                    {b}
                  </td>
                ))}
                <td className={`${cell} border-l-2 border-ink/20`} data-truth-row={r}>
                  {onPick ? (
                    <span className="inline-flex gap-1" role="radiogroup" aria-label={L(`সারি ${N(r + 1)}`, `Row ${r + 1}`)}>
                      {(['0', '1'] as const).map((bit) => (
                        <button
                          key={bit}
                          type="button"
                          role="radio"
                          aria-checked={shown === bit}
                          className={`lift h-9 w-9 rounded-xl text-lg shadow-sm ${shown === bit ? 'bg-tiger-deep text-white' : 'bg-cream text-ink/70 ring-1 ring-ink/10'}`}
                          onClick={() => onPick(r, bit)}
                          data-truth-pick={`${r}:${bit}`}
                        >
                          {bit}
                        </button>
                      ))}
                    </span>
                  ) : (
                    <span className={wrong ? 'text-berry-deep line-through' : right !== undefined ? 'text-leaf-deep' : 'text-tiger-deep'}>{shown || (right?.[r] ?? '?')}</span>
                  )}
                </td>
                {parts && <td className={`${cell} font-sans text-base ${(parts[r] ?? 0) >= 50 ? 'text-leaf-deep' : 'text-berry-deep'}`}>{N(parts[r] ?? 0)}%</td>}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** Fill mode on a phone: a 0 / 1 choice per row; Submit once every row is filled. */
export function TruthFillPad({ q, onAnswer, busy }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean }) {
  const { L, N } = useT()
  const vars = q.table?.vars ?? []
  const [out, setOut] = useState('-'.repeat(1 << vars.length))
  const left = [...out].filter((c) => c === '-').length
  return (
    <div className="flex flex-col items-center gap-3" data-truth-pad="fill">
      {q.table?.expr && <TruthExpr expr={q.table.expr} vars={vars} />}
      <TruthGrid vars={vars} out={out} onPick={(r, bit) => setOut(out.slice(0, r) + bit + out.slice(r + 1))} />
      <p className="text-sm text-ink/70" aria-live="polite">
        {left ? L(`আরও ${N(left)}টি সারি বাকি`, `${left} ${left === 1 ? 'row' : 'rows'} left`) : L('সব সারি পূরণ হয়েছে', 'Every row is filled')}
      </p>
      <button data-submit className={`${btnMain} text-2xl`} disabled={busy || left > 0} onClick={() => onAnswer(out)}>
        <Send /> {L('পাঠাও', 'Submit')}
      </button>
    </div>
  )
}
