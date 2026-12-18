import { describe, expect, it } from 'vitest'
import { publish, validate } from './questions'
import { templateQuestions, TEMPLATE_TYPES } from './template'
import { SCORED } from './types'

describe('template quiz', () => {
  it('has one example of every question type', () => {
    expect([...TEMPLATE_TYPES].sort()).toEqual(Object.keys(SCORED).sort())
  })

  for (const lang of ['bn', 'en'] as const)
    it(`gives complete, playable examples in ${lang}`, () => {
      const qs = templateQuestions(lang, 20)
      for (const q of qs) {
        expect(validate(q), q.type).toEqual([])
        expect(() => publish(q, false, 1)).not.toThrow()
      }
      expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length)
      expect(qs.find((q) => q.type === 'open')!.time).toBeGreaterThanOrEqual(120)
    })

  it('gives fresh ids, and only the chosen types', () => {
    const a = templateQuestions('en', 20, ['quiz', 'pin'])
    const b = templateQuestions('en', 20, ['quiz', 'pin'])
    expect(a.map((q) => q.type)).toEqual(['quiz', 'pin'])
    expect(a[0].id).not.toBe(b[0].id)
  })
})
