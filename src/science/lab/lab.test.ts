import { describe, expect, it } from 'vitest'
import { LABS } from '../../content/science/labs'
import { SIMS } from '../../content/science/sims'
import { ITEMS } from './items'

const HALF = 34

describe('Build it benches', () => {
  it('every own simulator has exactly one bench, and every bench opens an own simulator', () => {
    const own = SIMS.filter((s) => s.kind === 'own').map((s) => s.id)
    expect(LABS.map((l) => l.sim).sort()).toEqual([...own].sort())
  })
  it('every thing is drawn and named, and the tray has no duplicates', () => {
    for (const lab of LABS) {
      const tray = [...lab.zones.map((z) => z.needs), ...lab.distractors]
      expect(new Set(tray).size, lab.sim).toBe(tray.length)
      expect(lab.distractors.length, lab.sim).toBe(2)
      for (const id of tray) {
        expect(ITEMS[id], `${lab.sim}: ${id}`).toBeDefined()
        expect(ITEMS[id].name.bn && ITEMS[id].name.en).toBeTruthy()
      }
    }
  })
  it('places are inside the bench, do not overlap, and links join real places', () => {
    for (const lab of LABS) {
      const ids = lab.zones.map((z) => z.id)
      expect(new Set(ids).size, lab.sim).toBe(ids.length)
      for (const z of lab.zones) {
        expect(z.x - HALF, `${lab.sim} ${z.id}`).toBeGreaterThanOrEqual(0)
        expect(z.x + HALF, `${lab.sim} ${z.id}`).toBeLessThanOrEqual(360)
        expect(z.y - HALF, `${lab.sim} ${z.id}`).toBeGreaterThanOrEqual(0)
        expect(z.y + HALF + 14, `${lab.sim} ${z.id}`).toBeLessThanOrEqual(220)
      }
      for (let i = 0; i < lab.zones.length; i++)
        for (let j = i + 1; j < lab.zones.length; j++) {
          const a = lab.zones[i]
          const c = lab.zones[j]
          expect(Math.abs(a.x - c.x) >= HALF * 2 + 4 || Math.abs(a.y - c.y) >= HALF * 2 + 18, `${lab.sim}: ${a.id} and ${c.id}`).toBe(true)
        }
      for (const [a, c] of lab.links ?? []) expect(ids.includes(a) && ids.includes(c), lab.sim).toBe(true)
    }
  })
})
