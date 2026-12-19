/**
 * Every ladder is split into class bands of 20 levels: Pre-school, then Class 1 to Class 5.
 * The last level of a band is that class's champion level. When books for higher classes arrive,
 * enable the next band and give each game's level function a case for it.
 */
import type { Bi } from '../lib/types'

export type Band = { classNo: number; title: Bi; short: Bi; color: string }

export const PER_BAND = 20

export const BANDS: Band[] = [
  { classNo: 0, title: { bn: 'প্রাক-প্রাথমিক', en: 'Pre-school' }, short: { bn: 'প্রাক-প্রাথমিক', en: 'Pre-school' }, color: '#3bb273' },
  { classNo: 1, title: { bn: 'প্রথম শ্রেণি', en: 'Class 1' }, short: { bn: 'শ্রেণি ১', en: 'Class 1' }, color: '#4aa8ff' },
  { classNo: 2, title: { bn: 'দ্বিতীয় শ্রেণি', en: 'Class 2' }, short: { bn: 'শ্রেণি ২', en: 'Class 2' }, color: '#8e6cf0' },
  { classNo: 3, title: { bn: 'তৃতীয় শ্রেণি', en: 'Class 3' }, short: { bn: 'শ্রেণি ৩', en: 'Class 3' }, color: '#ff8a3d' },
  { classNo: 4, title: { bn: 'চতুর্থ শ্রেণি', en: 'Class 4' }, short: { bn: 'শ্রেণি ৪', en: 'Class 4' }, color: '#e0526b' },
  { classNo: 5, title: { bn: 'পঞ্চম শ্রেণি', en: 'Class 5' }, short: { bn: 'শ্রেণি ৫', en: 'Class 5' }, color: '#d18f00' },
]

export const ACTIVE_BANDS = 6
export const LEVELS = ACTIVE_BANDS * PER_BAND

/** Where a level sits: its band, its place in the band (0..19), how far through (0..1), and champion or not. */
export function place(level: number) {
  const band = Math.min(BANDS.length - 1, Math.floor(level / PER_BAND))
  const j = level - band * PER_BAND
  return { band, j, t: j / (PER_BAND - 1), champion: j === PER_BAND - 1 }
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** A whole number between a and b at t. */
export const step = (a: number, b: number, t: number) => Math.round(lerp(a, b, t))
/** An even number between a and b at t (for grids split in halves). */
export const even = (a: number, b: number, t: number) => 2 * Math.round(lerp(a, b, t) / 2)
