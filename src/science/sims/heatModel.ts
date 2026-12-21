/**
 * The heating and cooling simulator: one pot holding a block of ice that starts at -10 degrees. Heat energy is counted
 * in kid-sized units. Ice warms, then melts at 0 degrees while the temperature stays flat, water warms to 100,
 * then boils at 100 while the temperature stays flat again. The room (25 degrees) slowly cools or warms the pot.
 */
export const ROOM = 25
const ICE_C = 0.5 // energy per degree for ice
const MELT = 40 // energy to melt all the ice
const WATER_C = 1 // energy per degree for water
const BOIL = 120 // energy to boil all the water away
export const E_MELT = 10 * ICE_C // ice reaches 0 degrees
export const E_WATER = E_MELT + MELT // all melted
export const E_BOIL = E_WATER + 100 * WATER_C // water reaches 100 degrees
export const E_END = E_BOIL + BOIL // all boiled away
export const LOSS = 0.01
export const POWER = { off: 0, low: 1, high: 2.5 } as const
export type Heat = keyof typeof POWER

export type PotState = { temp: number; ice: number; water: number; steam: number; phase: 'ice' | 'melting' | 'water' | 'boiling' | 'dry' }

/** What is in the pot for a given energy. Fractions add up to 1. */
export function stateOf(e: number): PotState {
  const E = Math.min(E_END, Math.max(0, e))
  if (E < E_MELT) return { temp: -10 + E / ICE_C, ice: 1, water: 0, steam: 0, phase: 'ice' }
  if (E < E_WATER) {
    const f = (E - E_MELT) / MELT
    return { temp: 0, ice: 1 - f, water: f, steam: 0, phase: 'melting' }
  }
  if (E < E_BOIL) return { temp: (E - E_WATER) / WATER_C, ice: 0, water: 1, steam: 0, phase: 'water' }
  const f = (E - E_BOIL) / BOIL
  return { temp: 100, ice: 0, water: 1 - f, steam: f, phase: f >= 1 ? 'dry' : 'boiling' }
}

/** One tick: the stove adds energy, the room takes some away (or gives some, when the pot is colder than the room). */
export function tick(e: number, heat: Heat) {
  const { temp } = stateOf(e)
  return Math.min(E_END, Math.max(0, e + POWER[heat] - LOSS * (temp - ROOM)))
}
