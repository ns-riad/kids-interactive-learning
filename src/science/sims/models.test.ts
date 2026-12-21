import { describe, expect, it } from 'vitest'
import { ITEMS, brightness, current, glowLevel } from './circuitModel'
import { DAYS, proven, sprouted, stage } from './germModel'
import { E_BOIL, E_END, E_MELT, E_WATER, ROOM, stateOf, tick } from './heatModel'
import { MATERIALS, facing, moves, reach } from './magnetModel'
import { LOADS, PIVOT_MIN, canLift, pushNeeded } from './leverModel'
import { PUSH_MAX, PUSH_MIN, SURFACES, distance, inZone } from './rollModel'
import { MAX_D, MIN_D, darkness, shadowHeight, times } from './shadowModel'
import { SETTLE, SOILS, drained, fair, held, type Soil } from './soilModel'

const item = (id: string) => ITEMS.find((i) => i.id === id)!

describe('circuit model', () => {
  it('one cell and one bulb with a wire is the normal brightness', () => {
    expect(brightness(current(1, 1, item('wire'), true))).toBeCloseTo(1)
  })
  it('an open switch or an insulator gives no current', () => {
    expect(current(2, 1, item('wire'), false)).toBe(0)
    for (const id of ['eraser', 'ruler', 'wood', 'glass']) expect(current(2, 1, item(id), true)).toBe(0)
  })
  it('two cells brighten, two bulbs and pencil lead dim', () => {
    expect(glowLevel(brightness(current(2, 1, item('wire'), true)))).toBe('very')
    expect(glowLevel(brightness(current(1, 2, item('wire'), true)))).toBe('dim')
    expect(glowLevel(brightness(current(1, 1, item('lead'), true)))).toBe('dim')
    expect(glowLevel(brightness(current(1, 1, item('spoon'), true)))).toBe('bright')
  })
})

describe('shadow model', () => {
  it('the shadow grows as the object nears the torch', () => {
    expect(shadowHeight(MIN_D)).toBeGreaterThan(shadowHeight(MAX_D))
    expect(times(50)).toBe(2)
    expect(times(100)).toBe(times(MAX_D))
  })
  it('opaque is darkest, transparent nearly none', () => {
    expect(darkness('opaque')).toBeGreaterThan(darkness('translucent'))
    expect(darkness('translucent')).toBeGreaterThan(darkness('transparent'))
  })
})

describe('magnet model', () => {
  it('pulls only magnetic things, and only when near', () => {
    const nail = MATERIALS.find((m) => m.id === 'nail')!
    const can = MATERIALS.find((m) => m.id === 'can')!
    expect(moves(nail, 'small', 1)).toBe(true)
    expect(moves(nail, 'small', 5)).toBe(false)
    expect(moves(nail, 'big', 3)).toBe(true)
    expect(moves(can, 'big', 1)).toBe(false)
    expect(reach('small')).toBe(1)
    expect(reach('big')).toBe(3)
  })
  it('like poles repel, unlike poles attract', () => {
    expect(facing(false)).toBe('repel')
    expect(facing(true)).toBe('attract')
  })
})

describe('heat model', () => {
  it('the temperature stays flat while melting and boiling', () => {
    expect(stateOf(0).temp).toBe(-10)
    expect(stateOf((E_MELT + E_WATER) / 2)).toMatchObject({ temp: 0, phase: 'melting' })
    expect(stateOf((E_BOIL + E_END) / 2)).toMatchObject({ temp: 100, phase: 'boiling' })
    expect(stateOf(E_END).phase).toBe('dry')
  })
  it('with the heat off, hot water cools and ice warms toward the room', () => {
    let hot = E_BOIL
    let cold = 0
    for (let i = 0; i < 3000; i++) {
      hot = tick(hot, 'off')
      cold = tick(cold, 'off')
    }
    expect(stateOf(hot).temp).toBeCloseTo(ROOM, 0)
    expect(stateOf(cold).temp).toBeCloseTo(ROOM, 0)
  })
  it('low and high heat both boil the water in the end', () => {
    for (const heat of ['low', 'high'] as const) {
      let e = 0
      for (let i = 0; i < 4000; i++) e = tick(e, heat)
      expect(stateOf(e).phase).toBe('dry')
    }
  })
})

describe('germination model', () => {
  const all = { water: true, air: true, warm: true }
  it('a seed sprouts only with water, air and warmth', () => {
    expect(sprouted(all, DAYS - 1)).toBe(true)
    expect(sprouted(all, 0)).toBe(false)
    expect(sprouted({ ...all, water: false }, DAYS - 1)).toBe(false)
    expect(stage({ ...all, air: false }, 3)).toBe(1)
  })
  it('finds fair tests that differ in one thing only', () => {
    const pots = [all, { ...all, water: false }, { ...all, air: false }, { ...all, warm: false }]
    expect(proven(pots, 1)).toEqual([])
    expect(proven(pots, 5)).toEqual(['water', 'air', 'warm'])
    expect(
      proven(
        [
          { ...all, water: false },
          { ...all, warm: false },
        ],
        5,
      ),
    ).toEqual([])
  })
})

describe('soil model', () => {
  it('sand lets most water through and clay keeps the most', () => {
    const end = (s: Soil) => drained(s, 100, SETTLE * 3)
    expect(end('sand')).toBeGreaterThan(end('loam'))
    expect(end('loam')).toBeGreaterThan(end('clay'))
    for (const s of SOILS) expect(held(s, 100, 0)).toBe(100)
  })
  it('a fair test pours the same on each', () => {
    expect(fair([100, 100, 100])).toBe(true)
    expect(fair([100, 50, 100])).toBe(false)
  })
})

describe('rolling model', () => {
  it('more friction means a shorter roll for the same push', () => {
    for (let i = 1; i < SURFACES.length; i++) expect(distance(SURFACES[i], 5)).toBeLessThan(distance(SURFACES[i - 1], 5))
  })
  it('every surface but sand can reach the target zone with some push', () => {
    const pushes = Array.from({ length: (PUSH_MAX - PUSH_MIN) * 2 + 1 }, (_, i) => PUSH_MIN + i / 2)
    for (const s of SURFACES)
      expect(
        pushes.some((p) => inZone(distance(s, p))),
        s,
      ).toBe(s !== 'sand')
  })
})

describe('lever model', () => {
  it('moving the pivot towards the stone makes the push smaller', () => {
    expect(pushNeeded(30, 2)).toBeLessThan(pushNeeded(30, 5))
    expect(pushNeeded(20, 5)).toBe(20)
  })
  it('the heaviest stone can be lifted, but only with the pivot close to it', () => {
    expect(canLift(30, 2.5)).toBe(true)
    expect(canLift(30, 3)).toBe(false)
    for (const load of LOADS) expect(canLift(load, PIVOT_MIN)).toBe(true)
  })
})
