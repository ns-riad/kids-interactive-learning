/**
 * The lever simulator's model (Class 5, simple machines): a plank on a pivot lifts a stone at one end with a push at
 * the other. It balances when load x load arm = push x push arm, so moving the pivot towards the stone makes the
 * push needed smaller. Weights are in kilograms of weight; the plank is PLANK long.
 */
export const PLANK = 10
export const STRENGTH = 10
export const LOADS = [10, 20, 30] as const
export const PIVOT_MIN = 1
export const PIVOT_MAX = 9

/** The push needed at the far end to lift `load`, with the pivot `pivot` from the stone's end. */
export const pushNeeded = (load: number, pivot: number) => (load * pivot) / (PLANK - pivot)

/** Whether a child who can push STRENGTH can lift it. */
export const canLift = (load: number, pivot: number) => pushNeeded(load, pivot) <= STRENGTH + 1e-9

/** Rounded to one decimal for display. */
export const shown = (x: number) => Math.round(x * 10) / 10
