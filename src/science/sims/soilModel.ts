/**
 * The soil simulator's model (Class 3, which soil holds water): the same water is poured on three soils. Water runs
 * through sand fast and little stays; clay lets it through slowly and keeps the most; garden soil (loam) is between.
 * Water through by time t: (poured - held) * (1 - e^(-t / tau)).
 */
export type Soil = 'sand' | 'loam' | 'clay'
export const SOILS: Soil[] = ['sand', 'loam', 'clay']

/** Share of the poured water the soil keeps, and how slowly the rest runs through (seconds). */
export const SOIL: Record<Soil, { holds: number; tau: number }> = {
  sand: { holds: 0.15, tau: 1.2 },
  loam: { holds: 0.4, tau: 3.5 },
  clay: { holds: 0.65, tau: 9 },
}

/** Millilitres that have dripped into the glass after t seconds. */
export const drained = (soil: Soil, poured: number, t: number) => Math.round(poured * (1 - SOIL[soil].holds) * (1 - Math.exp(-Math.max(0, t) / SOIL[soil].tau)))

/** Millilitres still in the soil after t seconds. */
export const held = (soil: Soil, poured: number, t: number) => poured - drained(soil, poured, t)

/** How long the slowest soil takes to (nearly) finish dripping. */
export const SETTLE = 4 * SOIL.clay.tau

/** A fair test pours the same amount on every soil. */
export const fair = (amounts: number[]) => amounts.every((a) => a === amounts[0])
