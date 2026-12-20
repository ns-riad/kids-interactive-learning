import { describe, expect, it } from 'vitest'
import { MAX_SALT, THINGS, liquidDensity, settle } from './floatModel'

const d = (id: string) => THINGS.find((t) => t.id === id)!.density

describe('float or sink model', () => {
  it('fresh water: light things float, heavy things and the egg sink', () => {
    const w = liquidDensity(0)
    expect(w).toBe(1)
    for (const id of ['wood', 'cork', 'apple', 'ice']) expect(settle(d(id), w).floats).toBe(true)
    for (const id of ['egg', 'stone', 'nail', 'coin']) expect(settle(d(id), w).floats).toBe(false)
  })

  it('enough salt makes the egg float, and nothing else changes side', () => {
    expect(settle(d('egg'), liquidDensity(2)).floats).toBe(false)
    expect(settle(d('egg'), liquidDensity(3)).floats).toBe(true)
    expect(settle(d('stone'), liquidDensity(MAX_SALT)).floats).toBe(false)
    expect(liquidDensity(99)).toBe(liquidDensity(MAX_SALT))
  })

  it('the share under water is the density ratio: ice floats mostly under, cork mostly above', () => {
    expect(settle(d('ice'), 1).under).toBeCloseTo(0.92)
    expect(settle(d('cork'), 1).under).toBeCloseTo(0.24)
    expect(settle(d('ice'), liquidDensity(MAX_SALT)).under).toBeLessThan(settle(d('ice'), 1).under)
  })
})
