import { describe, expect, it } from 'vitest'
import { hasMath, plainMath, splitMath } from './math'

describe('maths in question text', () => {
  it('finds inline and display formulas', () => {
    expect(splitMath('Simplify $x^2 + 2x$ please')).toEqual([
      { math: false, text: 'Simplify ' },
      { math: true, tex: 'x^2 + 2x', display: false },
      { math: false, text: ' please' },
    ])
    expect(splitMath('$$\\frac{a}{b}$$')).toEqual([{ math: true, tex: '\\frac{a}{b}', display: true }])
    expect(splitMath('$\\overline{A}B + A\\overline{B}$')).toEqual([{ math: true, tex: '\\overline{A}B + A\\overline{B}', display: false }])
  })

  it('keeps prices and escaped dollars as text', () => {
    expect(hasMath('It costs $5 and $10 today')).toBe(false)
    expect(hasMath('Pay $ 5 now')).toBe(false)
    expect(splitMath('a \\$ sign')).toEqual([{ math: false, text: 'a $ sign' }])
    expect(hasMath('no maths here')).toBe(false)
    expect(hasMath(undefined)).toBe(false)
  })

  it('leaves an unclosed dollar as text, and gives plain text without the signs', () => {
    expect(splitMath('$x + 1')).toEqual([{ math: false, text: '$x + 1' }])
    expect(plainMath('Area = $\\pi r^2$')).toBe('Area = \\pi r^2')
  })
})
