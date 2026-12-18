/**
 * Text with LaTeX maths between dollar signs (see engine/math.ts). KaTeX and its styles load only when a
 * text actually has maths in it, so quizzes without formulas download nothing extra. Rendering is
 * client-side and offline once loaded; bad LaTeX shows in red instead of breaking the page.
 */
import type { KatexOptions } from 'katex'
import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react'
import { hasMath, splitMath } from '../engine/math'

const PUNCT = /^[।॥,.;:?!)\]]+/

type Render = (tex: string, opts: KatexOptions) => string
let render: Render | null = null
let loading: Promise<Render> | null = null
const loadKatex = () =>
  (loading ??= Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([m]) => {
    render = m.default.renderToString
    return render
  }))

export function MathText({ text }: { text: string | undefined }) {
  const parts = useMemo(() => (hasMath(text) ? splitMath(text!) : null), [text])
  // `render` is a function, so it is wrapped: React would call a bare function as a lazy initialiser.
  const [k, setK] = useState<Render | null>(() => render)
  useEffect(() => {
    if (parts && !k) void loadKatex().then((r) => setK(() => r))
  }, [parts, k])
  if (!parts) return <>{text}</>
  const out: ReactNode[] = []
  let carry = ''
  parts.forEach((p, i) => {
    if (!p.math) {
      const rest = p.text.slice(carry.length)
      carry = ''
      if (rest) out.push(<Fragment key={i}>{rest}</Fragment>)
      return
    }
    // Punctuation right after an inline formula ("$x$।", "$x$,") stays on its line.
    const next = parts[i + 1]
    carry = !p.display && next && !next.math ? (next.text.match(PUNCT)?.[0] ?? '') : ''
    const formula = k ? (
      <span
        className={p.display ? 'my-2 block overflow-x-auto' : 'inline-block max-w-full overflow-x-auto align-middle'}
        data-math
        // KaTeX escapes the input and builds the markup itself; `trust: false` keeps links and HTML commands out.
        dangerouslySetInnerHTML={{ __html: k(p.tex, { displayMode: p.display, throwOnError: false, trust: false, strict: 'ignore', output: 'html' }) }}
      />
    ) : (
      <span className="font-mono">{p.tex}</span>
    )
    out.push(
      carry ? (
        <span key={i} className="whitespace-nowrap">
          {formula}
          {carry}
        </span>
      ) : (
        <Fragment key={i}>{formula}</Fragment>
      ),
    )
  })
  return <>{out}</>
}
