/**
 * Float or sink (src/science/sims/FloatSink.tsx): a thing floats when it is less dense than the liquid, and then the
 * share of it under the surface equals its density divided by the liquid's (Archimedes). Densities in g/cm³, rounded
 * typical values that a primary book would accept.
 */
import type { Bi } from '../../lib/types'

export type Thing = { id: string; name: Bi; density: number; color: string; shape: 'block' | 'ball' | 'egg' | 'nail' | 'stone' | 'coin' | 'apple' }

export const THINGS: Thing[] = [
  { id: 'wood', name: { bn: 'কাঠ', en: 'Wood' }, density: 0.6, color: '#c8894a', shape: 'block' },
  { id: 'cork', name: { bn: 'কর্ক', en: 'Cork' }, density: 0.24, color: '#d9b27c', shape: 'block' },
  { id: 'apple', name: { bn: 'আপেল', en: 'Apple' }, density: 0.85, color: '#e0526b', shape: 'apple' },
  { id: 'ice', name: { bn: 'বরফ', en: 'Ice' }, density: 0.92, color: '#cfeefe', shape: 'block' },
  { id: 'egg', name: { bn: 'ডিম', en: 'Egg' }, density: 1.08, color: '#f6e7cf', shape: 'egg' },
  { id: 'stone', name: { bn: 'পাথর', en: 'Stone' }, density: 2.6, color: '#8d8f99', shape: 'stone' },
  { id: 'nail', name: { bn: 'লোহার পেরেক', en: 'Iron nail' }, density: 7.9, color: '#6b7280', shape: 'nail' },
  { id: 'coin', name: { bn: 'পয়সা', en: 'Coin' }, density: 8.9, color: '#e0a83a', shape: 'coin' },
]

export const MAX_SALT = 6
/** Each spoon of salt in the tank makes the water a little denser (about 1.21 with six spoons). */
export const liquidDensity = (spoons: number) => Math.round((1 + 0.035 * Math.max(0, Math.min(MAX_SALT, spoons))) * 1000) / 1000

/** Where a thing comes to rest: floating with this share under the surface, or sunk to the bottom. */
export function settle(thing: number, liquid: number): { floats: boolean; under: number } {
  if (thing < liquid) return { floats: true, under: thing / liquid }
  return { floats: false, under: 1 }
}
