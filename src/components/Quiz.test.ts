import { describe, expect, it } from 'vitest'
import { withSeed } from '../lib/seeded'
import { now } from '../lib/clock'
import { countsToday, pickOne, pickSeeds, type QuizRound } from './Quiz'

const shapes = ['circle', 'square', 'triangle', 'star']
const makeRound = (): QuizRound => {
  const answer = pickOne(shapes)
  return { prompt: answer, options: shapes.map((s) => ({ key: s, content: s, correct: s === answer })) }
}

describe('Pre-School game sets', () => {
  it('never asks the same question twice in a set, and stops when there are no more', () => {
    const seeds = pickSeeds(makeRound, 10)
    expect(seeds).toHaveLength(4)
    const answers = seeds.map((s) => withSeed(s, makeRound).options.find((o) => o.correct)!.key)
    expect(new Set(answers).size).toBe(4)
  })

  it('uses a round id when the right answer alone does not tell questions apart', () => {
    const seeds = pickSeeds(() => ({ ...makeRound(), id: String(Math.floor(Math.random() * 6)) }), 10)
    expect(seeds).toHaveLength(6)
  })

  it('counts the first set of a game each day and makes later sets practice', () => {
    expect(countsToday(undefined)).toBe(true)
    expect(countsToday(now() - 2 * 86_400_000)).toBe(true)
    expect(countsToday(now())).toBe(false)
  })
})
