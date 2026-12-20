import type { CSSProperties } from 'react'
import type { SceneState } from '../../content/science/types'

/** Sizes, colours and small helpers the scene drawings share (kit.tsx has the drawing parts). */

export const W = 320
export const H = 200
export const BENCH = 172

export const C = {
  ink: '#2b1a10',
  water: '#8fd0ff',
  red: '#e9677a',
  glass: '#7aa7c7',
  wood: '#e3b98a',
  leaf: '#4fa34a',
  stem: '#5fae5a',
  metal: '#9aa4ad',
  sun: '#ffcf4a',
  berry: '#e0526b',
  sky: '#4aa8ff',
  grape: '#8e6cf0',
  skin: '#f2c29b',
}

/** The animated properties every moving part shares. */
export const tr: CSSProperties = {
  transition: 'transform 900ms ease, opacity 600ms ease, fill 900ms ease, stroke 900ms ease, stroke-dasharray 1200ms ease, transform-origin 900ms ease',
}

/** A number from the state (true counts as 1). */
export const n = (s: SceneState, key: string, d = 0) => {
  const v = s[key]
  return typeof v === 'number' ? v : v === true ? 1 : d
}
export const on = (s: SceneState, key: string) => !!s[key]

/** Repeatable scatter of points, so a drawing looks the same on every render. */
export function scatter(count: number, seed: number, x: number, y: number, w: number, h: number) {
  let t = seed
  const rnd = () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648
  return Array.from({ length: count }, () => [x + rnd() * w, y + rnd() * h] as const)
}
