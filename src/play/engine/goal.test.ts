import { describe, expect, it } from 'vitest'
import { goalProgress } from './goal'

describe('class goal', () => {
  it('measures the class average against the best possible score so far', () => {
    expect(goalProgress([1000, 500, 0], 1000, 50, false)).toEqual({ percent: 50, target: 50, state: 'onTrack', players: 3 })
    expect(goalProgress([1000, 500, 0], 1000, 50, true).state).toBe('reached')
  })

  it('says "close" within 10 points of the target, otherwise "behind"', () => {
    expect(goalProgress([650], 1000, 70, false).state).toBe('close')
    expect(goalProgress([590], 1000, 70, false).state).toBe('behind')
    expect(goalProgress([650], 1000, 70, true).state).toBe('behind')
  })

  it('copes with no players, no maximum and a streak bonus above the maximum', () => {
    expect(goalProgress([], 1000, 70, false).percent).toBe(0)
    expect(goalProgress([500], 0, 70, false).percent).toBe(0)
    expect(goalProgress([1200], 1000, 70, false).percent).toBe(100)
  })
})
