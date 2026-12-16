import { describe, expect, it } from 'vitest'
import { practiceReveal, practiceRound } from './practice'
import { blankQuestion } from './questions'
import { defaultSettings, type Question } from './types'

const q = (over: Partial<Question>): Question => ({ ...blankQuestion(over.type ?? 'quiz'), prompt: 'Q', ...over })
const opts = (...t: string[]) => t.map((text) => ({ text }))
const questions = [
  q({ options: opts('a', 'b'), correct: [1] }),
  q({ type: 'type', accepted: [''] }), // unfinished: left out
  q({ type: 'pin', show: { pic: { emoji: '🐘' } }, target: { x: 40, y: 40, r: 10 } }),
  q({ type: 'blanks', cloze: 'a [b] [c]' }),
]

describe('solo practice', () => {
  it('plays only finished questions, keeping the answers out of the public part', () => {
    const r = practiceRound({ questions, settings: defaultSettings }, 1)
    expect(r.questions.map((x) => x.type)).toEqual(['quiz', 'pin', 'blanks'])
    expect(r.keys[1].target).toEqual({ x: 40, y: 40, r: 10 })
    expect(r.questions[1]).not.toHaveProperty('target')
  })

  it('uses the question pool and shuffling settings', () => {
    const r = practiceRound({ questions, settings: { ...defaultSettings, pool: 2 } }, 5)
    expect(r.questions).toHaveLength(2)
  })

  it('reveals the right answer next to the player’s own', () => {
    const r = practiceRound({ questions, settings: defaultSettings }, 1)
    expect(practiceReveal(r.questions[0], r.keys[0], 0, 0).counts).toEqual([1, 0])
    expect(practiceReveal(r.questions[0], r.keys[0], 0, 0).correct).toEqual([1])
    const pin = practiceReveal(r.questions[1], r.keys[1], 1, [41, 42])
    expect(pin.pins).toEqual([{ x: 41, y: 42 }])
    expect(pin.counts).toEqual([1])
    const blanks = practiceReveal(r.questions[2], r.keys[2], 2, ['b', 'x'])
    expect(blanks.parts).toEqual([100, 0])
    expect(blanks.counts).toEqual([0])
    expect(practiceReveal(r.questions[0], r.keys[0], 0, undefined).answered).toBe(0)
  })
})
