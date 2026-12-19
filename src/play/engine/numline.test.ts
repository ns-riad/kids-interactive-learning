import { describe, expect, it } from 'vitest'
import { blankQuestion, correctText, evaluate, isValidAnswer, publish, validate } from './questions'
import { asFraction, labelChars, labelled, lineText, marks, placeAt, readLineValue, stepDen } from './numline'
import { practiceReveal } from './practice'
import { buildReport } from './score'
import { parseCsv, rowsToQuestions, templateCsv } from './importRows'
import type { Question } from './types'

const line = (patch: Partial<NonNullable<Question['line']>> = {}): Question => ({
  ...blankQuestion('numline'),
  prompt: 'Place it',
  line: { min: 0, max: 2, step: 0.25, answer: 0.75, margin: 0, frac: true, ...patch },
})

describe('number line', () => {
  it('lays out marks and labels', () => {
    expect(marks({ min: 0, max: 1, step: 0.25 })).toEqual([0, 0.25, 0.5, 0.75, 1])
    expect(marks({ min: 0, max: 1, step: 0.3 })).toEqual([])
    // 20 gaps: every 2nd mark labelled, both ends always.
    const l = labelled({ min: 0, max: 20, step: 1 })
    expect(l.filter(Boolean).length).toBe(11)
    expect(labelled({ min: 0, max: 20, step: 1, ends: true }).filter(Boolean).length).toBe(2)
    // 7 gaps with every 1: all labelled.
    expect(labelled({ min: 0, max: 7, step: 1 }).every(Boolean)).toBe(true)
    // A narrow line (room for 4 gaps between labels) labels every 2nd quarter: 0, 1/2, 1, 1 1/2, 2.
    const quarters = { min: 0, max: 2, step: 0.25, frac: true }
    expect(labelChars(quarters)).toBe(3)
    expect(labelled(quarters, 4)).toEqual([true, false, true, false, true, false, true, false, true])
    expect(labelChars({ min: 0, max: 100, step: 10 })).toBe(3)
    // Room for 2.7 gaps: every 4th (0, 1, 2) rather than every 3rd (0, 3/4, 1 1/2, 2).
    expect(labelled(quarters, 3)).toEqual([true, false, false, false, true, false, false, false, true])
    // 7 gaps cannot be split evenly: every 2nd, and the end.
    expect(labelled({ min: 0, max: 7, step: 1 }, 4)).toEqual([true, false, true, false, true, false, false, true])
  })

  it('writes values as fractions or decimals, and reads them back', () => {
    expect(stepDen(1 / 3)).toBe(3)
    expect(stepDen(0.3)).toBe(0)
    expect(asFraction(1.5, 4)).toEqual({ neg: false, whole: 1, num: 1, den: 2 })
    expect(lineText(0.75, true, 0.25)).toBe('3/4')
    expect(lineText(1.5, true, 0.25)).toBe('1 1/2')
    expect(lineText(-2, true, 0.5)).toBe('-2')
    expect(lineText(0.1 + 0.2)).toBe('0.3')
    expect(readLineValue('3/4')).toBe(0.75)
    expect(readLineValue('1 1/2')).toBe(1.5)
    expect(readLineValue('−২.৫')).toBe(-2.5)
    expect(readLineValue('1/0')).toBeNull()
    expect(readLineValue('abc')).toBeNull()
  })

  it('snaps a placed point to a mark, or rounds it when placing anywhere', () => {
    const l = { min: 0, max: 2, step: 0.25 }
    expect(placeAt(l, 40)).toBe(0.75)
    expect(placeAt(l, 120)).toBe(2)
    expect(placeAt({ ...l, free: true }, 40.04)).toBe(0.8)
    expect(placeAt({ min: -10, max: 10, step: 5, free: true }, 33.33)).toBe(-3.34)
  })

  it('keeps the answer secret and marks within the margin, with partial credit', () => {
    const q = line()
    expect(validate(q)).toEqual([])
    const { pub, key } = publish(q, false, 1)
    expect(pub.line).toEqual({ min: 0, max: 2, step: 0.25, frac: true })
    expect(JSON.stringify(pub)).not.toContain('answer')
    expect(key.number).toEqual({ answer: 0.75, tolerance: 0 })
    expect(evaluate(pub, key, 0.75, true)).toEqual({ correct: true, fraction: 1 })
    // A quarter of the line away (0.5) earns nothing; one mark off earns a little.
    expect(evaluate(pub, key, 1.25, true).fraction).toBe(0)
    expect(evaluate(pub, key, 1, true).fraction).toBeCloseTo(0.25)
    expect(evaluate(pub, key, 1, false).fraction).toBe(0)
    expect(isValidAnswer(pub, 1)).toBe(true)
    expect(isValidAnswer(pub, 3)).toBe(false)
    expect(isValidAnswer(pub, '1' as never)).toBe(false)
    expect(correctText(pub, key)).toBe('3/4')
    expect(practiceReveal(pub, key, 0, 1).placed).toEqual([1])
  })

  it('a margin lets an estimate count', () => {
    const q = line({ min: 0, max: 100, step: 10, answer: 37, margin: 3, free: true, frac: false })
    expect(validate(q)).toEqual([])
    const { pub, key } = publish(q, false, 1)
    expect(evaluate(pub, key, 39.5, false).correct).toBe(true)
    expect(evaluate(pub, key, 41, false).correct).toBe(false)
    expect(correctText(pub, key)).toBe('37 ± 3')
  })

  it('reports how far off players were on average', () => {
    const q = line()
    const { pub, key } = publish(q, false, 1)
    const r = buildReport({
      questions: [pub],
      keys: [key],
      settings: { scoring: 'accuracy', partial: true, negative: 0, streak: false, passPercent: 0 },
      players: [
        { uid: 'a', nickname: 'A', studentId: '', custom: '', joinedAt: 0, approved: true, removed: false },
        { uid: 'b', nickname: 'B', studentId: '', custom: '', joinedAt: 0, approved: true, removed: false },
      ],
      answers: [
        { uid: 'a', q: 0, value: 0.75, at: 1000, anchor: 0, usedMs: 0 },
        { uid: 'b', q: 0, value: 1.25, at: 1000, anchor: 0, usedMs: 0 },
      ],
      played: 1,
      logs: [{ q: 0, startedAt: 0, endedAt: 5000, limitMs: 20000, skipped: false }],
    })
    expect(r.questions[0].correctCount).toBe(1)
    expect(r.questions[0].avgOff).toBeCloseTo(0.25)
  })

  it('refuses lines that cannot be played', () => {
    expect(validate(line({ max: 0 }))[0]).toMatch(/bigger/)
    expect(validate(line({ step: 0.3, frac: false }))[0]).toMatch(/whole number/)
    expect(validate(line({ max: 100, step: 1, frac: false }))[0]).toMatch(/At most 40/)
    expect(validate(line({ answer: 3 }))[0]).toMatch(/on the line/)
    expect(validate(line({ answer: 0.8 }))[0]).toMatch(/on a mark/)
    expect(validate(line({ answer: 0.8, margin: 0.05 }))).toEqual([])
    expect(validate(line({ step: 0.4, answer: 0.8 }))[0]).toMatch(/Fraction labels/)
    expect(validate(line({ margin: 1 }))[0]).toMatch(/half the line/)
  })

  it('imports from a spreadsheet, with fractions and flags', () => {
    const { questions, problems } = rowsToQuestions(parseCsv(templateCsv()), 20)
    expect(problems).toEqual([])
    expect(questions.find((x) => x.type === 'numline')?.line).toEqual({ min: 0, max: 2, step: 0.25, answer: 0.5, margin: 0, frac: true })
  })
})
