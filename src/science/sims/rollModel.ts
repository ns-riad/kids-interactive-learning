/**
 * The rolling simulator's model (Class 5, friction): a ball pushed along a surface slows down because of friction.
 * With starting speed v and a friction number mu it stops after v^2 / (2 mu g). The numbers are chosen so a child
 * can feel the difference, not measured from real balls.
 */
export type Surface = 'ice' | 'floor' | 'carpet' | 'grass' | 'sand'
export const SURFACES: Surface[] = ['ice', 'floor', 'carpet', 'grass', 'sand']

export const MU: Record<Surface, number> = { ice: 0.03, floor: 0.08, carpet: 0.15, grass: 0.3, sand: 0.6 }

const G = 10
export const LANE = 10
/** The target zone, in metres from the start. */
export const ZONE: [number, number] = [4, 5.5]
export const PUSH_MIN = 1
export const PUSH_MAX = 10

/** Starting speed (m/s) for a push of 1..10. */
export const speed = (push: number) => push / 2

/** Where the ball stops, in metres (it may roll past the end of the lane). */
export const distance = (surface: Surface, push: number) => speed(push) ** 2 / (2 * MU[surface] * G)

export const inZone = (d: number) => d >= ZONE[0] && d <= ZONE[1]
