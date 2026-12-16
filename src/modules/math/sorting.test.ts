import { describe, expect, it } from 'vitest'
import { withSeed } from '../../lib/seeded'
import { CLEAN_TO_LEVEL_UP, fits, levelAfter, makeSortRound, sortKinds, sortLevels, startLevel } from './sorting'

describe('sorting game', () => {
  it('builds every level with the right number of baskets and items, each basket used', () => {
    for (let level = 0; level < sortLevels.length; level++) {
      for (let seed = 1; seed <= 40; seed++) {
        const r = withSeed(seed, () => makeSortRound(level))
        const lv = sortLevels[level]
        expect(r.mode).toBe(lv.mode)
        expect(r.baskets).toHaveLength(lv.baskets)
        expect(r.items).toHaveLength(lv.items)
        expect(new Set(r.baskets.map((b) => b.id)).size).toBe(lv.baskets)
        expect(new Set(r.items.map((i) => i.id)).size).toBe(lv.items)
        for (const b of r.baskets) expect(r.items.some((i) => i.basket === b.id)).toBe(true)
        for (const i of r.items) expect(r.baskets.some((b) => fits(i, b.id))).toBe(true)
      }
    }
  })

  it('sorts by the property of the level', () => {
    const colour = withSeed(7, () => makeSortRound(1))
    for (const i of colour.items) expect(i.basket).toBe(i.colour)
    const shape = withSeed(7, () => makeSortRound(3))
    for (const i of shape.items) expect(i.basket).toBe(i.shape)
    const kind = withSeed(7, () => makeSortRound(5))
    for (const i of kind.items) expect(sortKinds[i.basket as keyof typeof sortKinds].items.some((k) => k.emoji === i.emoji)).toBe(true)
    // No emoji twice in one round.
    expect(new Set(kind.items.map((i) => i.emoji)).size).toBe(kind.items.length)
  })

  it('two kinds means fruit and animal', () => {
    const r = withSeed(3, () => makeSortRound(4))
    expect(r.baskets.map((b) => b.id).sort()).toEqual(['animal', 'fruit'])
  })

  it('gives names in both languages and the same round for the same seed', () => {
    const a = withSeed(11, () => makeSortRound(2))
    const b = withSeed(11, () => makeSortRound(2))
    expect(a).toEqual(b)
    for (const x of [...a.items, ...a.baskets]) {
      expect(x.name.bn).toMatch(/[ঀ-৿]/)
      expect(x.name.en).toMatch(/^[a-z ]+$/)
    }
  })

  it('accepts only the right basket', () => {
    const r = withSeed(5, () => makeSortRound(0))
    const item = r.items[0]
    const wrong = r.baskets.find((b) => b.id !== item.basket)!
    expect(fits(item, item.basket)).toBe(true)
    expect(fits(item, wrong.id)).toBe(false)
  })

  it('starts by age and levels up after clean rounds, never past the last level', () => {
    expect(startLevel('1-3')).toBe(0)
    expect(startLevel('4-6')).toBe(2)
    expect(levelAfter(0, CLEAN_TO_LEVEL_UP - 1)).toBe(0)
    expect(levelAfter(0, CLEAN_TO_LEVEL_UP)).toBe(1)
    expect(levelAfter(sortLevels.length - 1, 9)).toBe(sortLevels.length - 1)
  })
})
