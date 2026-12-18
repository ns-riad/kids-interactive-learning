import { describe, expect, it } from 'vitest'
import { blankQuestion, correctText, evaluate, isValidAnswer, partMarks, publish, validate } from './questions'
import { isTableAnswer, rowInputs, tableOf, truthSpec } from './truth'
import { practiceReveal } from './practice'
import { parseCsv, rowsToQuestions, templateCsv } from './importRows'

describe('truth tables', () => {
  it('builds the inputs and the output column from an expression', () => {
    expect(truthSpec('AB + C')).toEqual({ ok: true, vars: ['A', 'B', 'C'], table: '01010111' })
    expect(truthSpec("A'")).toEqual({ ok: true, vars: ['A'], table: '10' })
    expect(truthSpec('1').ok).toBe(false)
    expect(truthSpec('A + B + C + D + E').ok).toBe(false)
    expect(truthSpec('A +').ok).toBe(false)
    expect(rowInputs(5, 3)).toEqual([1, 0, 1])
  })

  it('reads a written expression over the table inputs only', () => {
    expect(tableOf('A xor B', ['A', 'B'])).toBe('0110')
    expect(tableOf('A', ['A', 'B'])).toBe('0011')
    expect(tableOf('A + Z', ['A', 'B'])).toBeNull()
    expect(isTableAnswer('0110', 2)).toBe(true)
    expect(isTableAnswer('011', 2)).toBe(false)
    expect(isTableAnswer('0112', 2)).toBe(false)
  })

  it('fill mode: shows the expression, keeps the outputs secret and marks row by row', () => {
    const q = { ...blankQuestion('truth'), prompt: 'Fill in', accepted: ['AB + C'] }
    expect(validate(q)).toEqual([])
    const { pub, key } = publish(q, false, 1)
    expect(pub.table).toEqual({ mode: 'fill', vars: ['A', 'B', 'C'], expr: 'AB + C' })
    expect(JSON.stringify(pub)).not.toContain('01010111')
    expect(key.table).toBe('01010111')
    expect(evaluate(pub, key, '01010111', true)).toEqual({ correct: true, fraction: 1 })
    expect(evaluate(pub, key, '01010110', true)).toEqual({ correct: false, fraction: 7 / 8 })
    expect(evaluate(pub, key, '01010110', false).fraction).toBe(0)
    expect(evaluate(pub, key, '0101', true).fraction).toBe(0)
    expect(partMarks(pub, key, '11010111')).toEqual([false, true, true, true, true, true, true, true])
    expect(isValidAnswer(pub, '01010111')).toBe(true)
    expect(isValidAnswer(pub, 'A + B')).toBe(false)
    expect(correctText(pub, key)).toBe('01010111')
    expect(practiceReveal(pub, key, 0, '11010111').parts).toEqual([0, 100, 100, 100, 100, 100, 100, 100])
  })

  it('fill mode can hide the expression when the question says what to work out', () => {
    const hidden = { ...blankQuestion('truth'), prompt: '', accepted: ['A + B'], truth: { mode: 'fill' as const, hideExpr: true } }
    expect(validate(hidden).length).toBeGreaterThan(0)
    const { pub } = publish({ ...hidden, prompt: 'Fill in the table for the circuit.' }, false, 1)
    expect(pub.table?.expr).toBeUndefined()
    expect(JSON.stringify(pub)).not.toContain('A + B')
  })

  it('write mode: shows the table and accepts any expression with the same table', () => {
    const q = { ...blankQuestion('truth'), prompt: 'Write it', accepted: ["A'B + AB'"], truth: { mode: 'write' as const } }
    const { pub, key } = publish(q, false, 1)
    expect(pub.table).toEqual({ mode: 'write', vars: ['A', 'B'], out: '0110' })
    expect(JSON.stringify(pub)).not.toContain("A'B")
    for (const s of ['A xor B', "(A+B)(AB)'", "A'B+AB'"]) expect(evaluate(pub, key, s, true).correct, s).toBe(true)
    expect(evaluate(pub, key, 'A + B', true).correct).toBe(false)
    expect(isValidAnswer(pub, 'A + C')).toBe(false)
    expect(isValidAnswer(pub, 'A + B')).toBe(true)
    expect(correctText(pub, key)).toBe("A'B + AB'")
  })

  it('rejects a table that cannot be built', () => {
    expect(validate({ ...blankQuestion('truth'), prompt: 'x', accepted: [''] })).toContain('Write the expression the table comes from.')
    expect(validate({ ...blankQuestion('truth'), prompt: 'x', accepted: ['A+B+C+D+E'] })[0]).toMatch(/At most 4/)
  })

  it('imports from a spreadsheet: the expression in Accepted, "write" in Unit for write mode', () => {
    const { questions, problems } = rowsToQuestions(parseCsv(templateCsv()), 20)
    expect(problems).toEqual([])
    const truths = questions.filter((x) => x.type === 'truth')
    expect(truths.map((x) => [x.truth?.mode, x.accepted[0]])).toEqual([
      ['fill', 'AB + C'],
      ['write', 'A xor B'],
    ])
    expect(questions.find((x) => x.type === 'expr')?.accepted).toEqual(["A'B + AB'"])
  })
})
