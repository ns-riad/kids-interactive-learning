/**
 * The seed germination simulator: four pots, each with water, air and warmth switched on or off. A seed sprouts only
 * when it has all three. Growth stage by day: 0 seed, 1 swollen, 2 root, 3 shoot, 4 first leaves, 5 seedling.
 */
export type Factor = 'water' | 'air' | 'warm'
export const FACTORS: Factor[] = ['water', 'air', 'warm']
export type Pot = Record<Factor, boolean>
export const DAYS = 8

/** The growth stage of a pot's seed on a day. Water alone only swells the seed. */
export function stage(p: Pot, day: number) {
  if (!(p.water && p.air && p.warm)) return p.water && day >= 1 ? 1 : 0
  return day >= 7 ? 5 : day >= 5 ? 4 : day >= 3 ? 3 : day >= 2 ? 2 : day >= 1 ? 1 : 0
}

export const sprouted = (p: Pot, day: number) => stage(p, day) >= 2

/**
 * Fair tests in a set of pots: pairs that differ in exactly one factor, where one sprouts and the other does not,
 * by the day given. Each one shows that factor is needed.
 */
export function proven(pots: Pot[], day: number): Factor[] {
  const out = new Set<Factor>()
  pots.forEach((a, i) =>
    pots.slice(i + 1).forEach((b) => {
      const diff = FACTORS.filter((f) => a[f] !== b[f])
      if (diff.length === 1 && sprouted(a, day) !== sprouted(b, day)) out.add(diff[0])
    }),
  )
  return FACTORS.filter((f) => out.has(f))
}
