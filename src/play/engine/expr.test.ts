import { describe, expect, it } from 'vitest'
import { equivalent, exprTex, parseExpr, truthTable } from './expr'

describe('boolean expressions (digital logic)', () => {
  it('accepts every common way of writing NOT, AND, OR and XOR', () => {
    const xor = "A'B + AB'"
    for (const s of ['A xor B', 'A ^ B', 'A ⊕ B', '~A&B | A&~B', '!A*B + A*!B', "(A+B)(A'+B')", 'NOT A AND B OR A AND NOT B', "a'b+ab'", "A.B' + A'.B"])
      expect(equivalent(s, xor, 'boolean'), s).toBe(true)
  })

  it('tells different functions apart', () => {
    expect(equivalent('A + B', "A'B + AB'", 'boolean')).toBe(false)
    expect(equivalent("(AB)'", "A' + B'", 'boolean')).toBe(true) // De Morgan
    expect(equivalent("(AB)'", "A'B'", 'boolean')).toBe(false)
    expect(equivalent('A + AB', 'A', 'boolean')).toBe(true) // absorption
    expect(equivalent('AB + AC', 'A(B + C)', 'boolean')).toBe(true)
    expect(equivalent("A + A'", '1', 'boolean')).toBe(true)
  })

  it('builds the truth table with the first variable as the high bit', () => {
    const p = parseExpr("A'B", 'boolean')
    expect(p.ok && truthTable(p.node, p.vars)).toEqual([false, true, false, false])
  })

  it('rejects malformed input with a reason', () => {
    for (const s of ['A +', '(A + B', 'A + 2', 'A # B', '']) expect(parseExpr(s, 'boolean').ok, s).toBe(false)
    expect(equivalent('A +', 'A', 'boolean')).toBe(false)
  })

  it('writes NOT as an overline in LaTeX', () => {
    expect(exprTex("A'B + AB'", 'boolean')).toBe('\\overline{A}B + A\\overline{B}')
    expect(exprTex("(A+B)'", 'boolean')).toBe('\\overline{A + B}')
    expect(exprTex('A xor B', 'boolean')).toBe('A \\oplus B')
  })
})

describe('algebra expressions', () => {
  it('accepts equivalent forms', () => {
    for (const [a, b] of [
      ['2x+2', '2(x+1)'],
      ['x^2-1', '(x-1)(x+1)'],
      ['x²+2x+1', '(x+1)^2'],
      ['1/2', '0.5'],
      ['sin(x)^2 + cos(x)^2', '1'],
      ['2pir', '2·π·r'],
      ['sqrt(x^2)', 'abs(x)'],
      ['৩x', '3x'],
      ['sinx', 'sin(x)'],
      ['xy', 'yx'],
    ])
      expect(equivalent(a, b, 'algebra'), `${a} = ${b}`).toBe(true)
  })

  it('tells different expressions apart, including where they are undefined', () => {
    expect(equivalent('2x+1', '2(x+1)', 'algebra')).toBe(false)
    expect(equivalent('x', 'x^2/x', 'algebra')).toBe(true)
    expect(equivalent('x^3', 'x^2', 'algebra')).toBe(false)
    expect(equivalent('sqrt(x)', 'x^0.5', 'algebra')).toBe(true)
    expect(equivalent('1/x', 'x', 'algebra')).toBe(false)
  })

  it('reads functions, powers and minus signs', () => {
    expect(exprTex('x^2/2', 'algebra')).toBe('\\frac{{x}^{2}}{2}')
    expect(exprTex('sqrt(x+1)', 'algebra')).toBe('\\sqrt{x + 1}')
    expect(parseExpr('2 * * x', 'algebra').ok).toBe(false)
    expect(parseExpr('x'.repeat(61), 'algebra').ok).toBe(false)
  })
})

describe('marking a maths answer question', () => {
  it('marks any equivalent answer right, in the mode the teacher chose', async () => {
    const { publish, evaluate, isValidAnswer, blankQuestion, validate } = await import('./questions')
    const q = { ...blankQuestion('expr'), prompt: 'XOR', accepted: ["A'B + AB'"] }
    expect(validate(q)).toEqual([])
    const { pub, key } = publish(q, false, 1)
    expect(pub.exprMode).toBe('boolean')
    expect('accepted' in pub).toBe(false)
    expect(evaluate(pub, key, 'A xor B', true).correct).toBe(true)
    expect(evaluate(pub, key, "(A+B)(AB)'", true).correct).toBe(true)
    expect(evaluate(pub, key, 'A + B', true).correct).toBe(false)
    expect(evaluate(pub, key, 'A +', true).correct).toBe(false)
    expect(isValidAnswer(pub, 'A +')).toBe(false)
    expect(isValidAnswer(pub, "A'B")).toBe(true)
    const alg = publish({ ...blankQuestion('expr'), prompt: 'Expand', accepted: ['2(x+1)'], exprMode: 'algebra' }, false, 1)
    expect(evaluate(alg.pub, alg.key, '2x + 2', true).correct).toBe(true)
    expect(validate({ ...blankQuestion('expr'), prompt: 'x', accepted: ['A +'] })[0]).toMatch(/A \+/)
  })
})
