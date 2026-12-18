/**
 * Maths in question text: LaTeX between dollar signs, as in most maths software.
 *   $x^2 + 1$          inline maths
 *   $$\frac{a}{b}$$    maths on its own line
 *   \$                 a plain dollar sign
 * To keep prices such as "$5 and $10" as text, an inline formula may not start or end with a space, and
 * may not be followed straight away by a digit (the same rule as Pandoc).
 */

export type MathPart = { math: false; text: string } | { math: true; tex: string; display: boolean }

export function splitMath(s: string): MathPart[] {
  const out: MathPart[] = []
  let text = ''
  const flush = () => {
    if (text) out.push({ math: false, text })
    text = ''
  }
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (c === '\\' && s[i + 1] === '$') {
      text += '$'
      i += 2
      continue
    }
    if (c === '$' && s[i + 1] === '$') {
      const end = s.indexOf('$$', i + 2)
      if (end > i + 2) {
        flush()
        out.push({ math: true, tex: s.slice(i + 2, end).trim(), display: true })
        i = end + 2
        continue
      }
    } else if (c === '$' && s[i + 1] && !/\s/.test(s[i + 1])) {
      let j = i + 1
      while (j < s.length && !(s[j] === '$' && s[j - 1] !== '\\')) j++
      if (j < s.length && !/\s/.test(s[j - 1]) && !/\d/.test(s[j + 1] ?? '')) {
        flush()
        out.push({ math: true, tex: s.slice(i + 1, j), display: false })
        i = j + 1
        continue
      }
    }
    text += c
    i++
  }
  flush()
  return out
}

/** True when the text has any maths in it (so the maths renderer is worth loading). */
export const hasMath = (s: string | undefined) => !!s && s.includes('$') && splitMath(s).some((p) => p.math)

/** The text with the dollar signs taken away, for places that cannot show formulas (CSV, speech). */
export const plainMath = (s: string) =>
  splitMath(s)
    .map((p) => (p.math ? p.tex : p.text))
    .join('')
