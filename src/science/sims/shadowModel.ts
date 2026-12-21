/**
 * The shadow simulator's geometry: a torch at x = 0, a wall at x = WALL, an object of height OBJECT at distance d.
 * Light travels in straight lines, so the shadow is the object's height times WALL / d (similar triangles).
 */
export const WALL = 100
export const OBJECT = 20
export const MIN_D = 15
export const MAX_D = 90

export type Material = 'opaque' | 'translucent' | 'transparent'

export const shadowHeight = (d: number) => (OBJECT * WALL) / Math.min(MAX_D, Math.max(MIN_D, d))

/** How dark the shadow is: opaque things block all light, translucent some, transparent almost none. */
export const darkness = (m: Material) => (m === 'opaque' ? 1 : m === 'translucent' ? 0.4 : 0.06)

/** How many times taller the shadow is than the object, to one decimal. */
export const times = (d: number) => Math.round((shadowHeight(d) / OBJECT) * 10) / 10
