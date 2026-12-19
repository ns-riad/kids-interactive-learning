/**
 * Code questions: the program with syntax colours and line numbers, and the phone pad: type what it prints, or
 * write the left-out line straight into the gap.
 */
import { Send } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useT } from '../../i18n/useT'
import { CODE_ANSWER_LEN, CODE_LANG_NAMES, highlight, type CodeLang, type CodeMode, type TokKind } from '../engine/code'
import type { AnswerValue, PublicQuestion } from '../engine/types'
import { btnMain, input } from './ui'

const COLOURS: Record<TokKind, string> = {
  kw: 'text-[#c9a7ff] font-bold',
  str: 'text-[#b5e08c]',
  num: 'text-[#ffb37a]',
  com: 'text-[#9aa3b5] italic',
  fn: 'text-[#8cc8ff]',
  sys: 'text-[#ffd479]',
  plain: '',
}

type CodeSpec = { lang: CodeLang; src: string; mode: CodeMode; line?: number }

/**
 * The program. In line mode the left-out line shows `gap` (an input on the phone), else the right line after the
 * reveal (`answer`), else an empty box. `pick` makes every line a button (the editor uses it to choose the line).
 */
export function CodeBlock({ code, gap, answer, big, pick }: { code: CodeSpec; gap?: ReactNode; answer?: string; big?: boolean; pick?: (line: number) => void }) {
  const { L, N } = useT()
  const lines = highlight(code.src, code.lang)
  const hole = code.mode === 'line' ? code.line : undefined
  return (
    <figure className="w-full max-w-full min-w-0 overflow-hidden rounded-2xl bg-[#1f1d2b] text-left text-white shadow" dir="ltr" translate="no" data-code-block={code.mode}>
      <figcaption className="flex items-center justify-between bg-white/10 px-4 py-1 text-sm font-bold text-white/70">
        <span>{CODE_LANG_NAMES[code.lang]}</span>
        {hole !== undefined && <span>{L(`লাইন ${N(hole + 1)} নেই`, `Line ${hole + 1} is missing`)}</span>}
      </figcaption>
      <pre className={`overflow-x-auto py-3 font-mono leading-relaxed ${big ? 'text-2xl' : 'text-[0.95rem] sm:text-lg'}`}>
        <code className="grid min-w-max grid-cols-[auto_1fr]">
          {lines.map((toks, i) => {
            const missing = i === hole
            const indent = missing ? (code.src.split('\n')[i]?.match(/^\s*/)?.[0] ?? '') : ''
            const row = (
              <>
                <span className="pr-3 pl-3 text-right text-white/35 select-none" aria-hidden>
                  {i + 1}
                </span>
                <span className={`pr-4 whitespace-pre ${missing ? 'flex items-center' : ''}`} data-code-line={i}>
                  {missing ? (
                    <>
                      <span>{indent}</span>
                      {answer !== undefined ? (
                        <span className="rounded-md bg-leaf/30 px-1.5 text-[#d6ffd9]" data-code-answer>
                          {answer}
                        </span>
                      ) : (
                        (gap ?? (
                          <span className="inline-block min-w-[10ch] rounded-md border-2 border-dashed border-sun/80 px-2 text-sun" aria-label={L('হারানো লাইন', 'Missing line')}>
                            ?
                          </span>
                        ))
                      )}
                    </>
                  ) : toks.length ? (
                    toks.map((t, j) => (
                      <span key={j} className={COLOURS[t.k]}>
                        {t.s}
                      </span>
                    ))
                  ) : (
                    ' '
                  )}
                </span>
              </>
            )
            return pick ? (
              <button
                key={i}
                type="button"
                className={`col-span-2 grid grid-cols-subgrid text-left hover:bg-white/10 ${missing ? 'bg-sun/15' : ''}`}
                onClick={() => pick(i)}
                aria-pressed={missing}
                data-code-pick={i}
              >
                {row}
              </button>
            ) : (
              <div key={i} className={`col-span-2 grid grid-cols-subgrid ${missing ? 'bg-sun/10' : ''}`}>
                {row}
              </div>
            )
          })}
        </code>
      </pre>
    </figure>
  )
}

/** The phone: the program, then either a box for the output or an input in the gap. */
export function CodePad({ q, onAnswer, busy }: { q: PublicQuestion; onAnswer: (v: AnswerValue) => void; busy: boolean }) {
  const { L, N } = useT()
  const [text, setText] = useState('')
  if (!q.code) return null
  const lineMode = q.code.mode === 'line'
  const value = lineMode ? text.trim() : text
  const ok = value.trim().length > 0 && value.length <= CODE_ANSWER_LEN
  const plain = { autoCapitalize: 'off', autoCorrect: 'off', autoComplete: 'off', spellCheck: false } as const
  return (
    <form
      className="mx-auto flex w-full max-w-2xl flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (ok && !busy) onAnswer(value)
      }}
      data-code-pad={q.code.mode}
    >
      <CodeBlock
        code={q.code}
        gap={
          lineMode ? (
            <input
              className="w-[min(60ch,70vw)] min-w-[12ch] rounded-md border-2 border-sun bg-white/10 px-2 font-mono text-white focus:bg-white/20 focus:outline-none"
              value={text}
              maxLength={CODE_ANSWER_LEN}
              onChange={(e) => setText(e.target.value)}
              aria-label={L('হারানো লাইনটি লেখো', 'Write the missing line')}
              data-code-input
              autoFocus
              {...plain}
            />
          ) : undefined
        }
      />
      {!lineMode && (
        <label className="flex flex-col gap-1 font-bold">
          {L('প্রোগ্রামটি ঠিক যা ছাপবে তা লেখো', 'Type exactly what it prints')}
          <textarea className={`${input} min-h-24 font-mono text-xl`} value={text} maxLength={CODE_ANSWER_LEN} onChange={(e) => setText(e.target.value)} data-code-input dir="ltr" {...plain} />
        </label>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm text-ink/70" aria-live="polite">
          {L(`${N(text.length)} / ${N(CODE_ANSWER_LEN)} অক্ষর`, `${text.length} / ${CODE_ANSWER_LEN} characters`)}
        </span>
        <button data-submit className={`${btnMain} text-2xl`} disabled={busy || !ok}>
          <Send /> {L('পাঠাও', 'Submit')}
        </button>
      </div>
    </form>
  )
}

/** The output after the reveal, in a code box. */
export function CodeOutput({ text, big }: { text: string; big?: boolean }) {
  const { L } = useT()
  return (
    <figure className="w-full max-w-2xl overflow-hidden rounded-2xl bg-[#1f1d2b] text-left text-white shadow" dir="ltr" data-code-output>
      <figcaption className="bg-leaf/80 px-4 py-1 text-sm font-bold">{L('আউটপুট', 'Output')}</figcaption>
      <pre className={`overflow-x-auto px-4 py-3 font-mono whitespace-pre ${big ? 'text-2xl' : 'text-lg'}`}>{text}</pre>
    </figure>
  )
}
