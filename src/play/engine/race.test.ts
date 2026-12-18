import { describe, expect, it } from 'vitest'
import { raceLanes, raceTop, VEHICLES, vehicleFor } from './race'

describe('race lanes', () => {
  it('places each token by its share of the best possible score, starting from before the last question', () => {
    const lanes = raceLanes(
      [
        { key: 'a', score: 1500, last: 500 },
        { key: 'b', score: 0 },
      ],
      3000,
    )
    expect(lanes.map((l) => [l.from, l.to])).toEqual([
      [1000 / 3000, 0.5],
      [0, 0],
    ])
  })

  it('never runs off the track, and uses the leader as the finish when there is no maximum', () => {
    expect(raceLanes([{ key: 'a', score: 5000, last: 9000 }], 3000)[0]).toMatchObject({ from: 0, to: 1 })
    expect(
      raceLanes(
        [
          { key: 'a', score: 400 },
          { key: 'b', score: 100 },
        ],
        0,
      ).map((l) => l.to),
    ).toEqual([1, 0.25])
  })

  it('keeps the same vehicle for a player', () => {
    expect(vehicleFor('uid-1')).toBe(vehicleFor('uid-1'))
    expect(vehicleFor('uid-1')).toBeGreaterThanOrEqual(0)
    expect(vehicleFor('uid-1')).toBeLessThan(VEHICLES)
  })

  it('adds the player to the lanes when they are below the top', () => {
    const top = ['a', 'b', 'c'].map((uid) => ({ uid }))
    expect(raceTop(top, { uid: 'z' }, 2).map((e) => e.uid)).toEqual(['a', 'b', 'z'])
    expect(raceTop(top, { uid: 'b' }, 2).map((e) => e.uid)).toEqual(['a', 'b'])
    expect(raceTop(top, undefined, 2)).toHaveLength(2)
  })

  it('gives every lane its own vehicle while there are enough', () => {
    const keys = Array.from({ length: VEHICLES }, (_, i) => `p${i}`)
    const v = raceLanes(
      keys.map((key) => ({ key, score: 0 })),
      10,
    ).map((l) => l.vehicle)
    expect(new Set(v).size).toBe(VEHICLES)
  })
})
