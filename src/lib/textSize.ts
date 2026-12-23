import { useSyncExternalStore } from 'react'

/**
 * Text size for the whole site, chosen from the top bar and kept on this device. It sets the root font size,
 * so everything measured in rem (text, buttons, spacing) grows or shrinks together.
 */
export const MIN_TEXT_PCT = 75
export const MAX_TEXT_PCT = 150
export const STEP_TEXT_PCT = 5
export type TextSize = number

const KEY = 'khelaghor.textSize'
const listeners = new Set<() => void>()

export function clampTextPct(pct: number): number {
  if (!Number.isFinite(pct)) return 100
  const stepped = Math.round(pct / STEP_TEXT_PCT) * STEP_TEXT_PCT
  return Math.min(MAX_TEXT_PCT, Math.max(MIN_TEXT_PCT, stepped))
}

function read(): TextSize {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return 1
    const n = Number(raw)
    if (!Number.isFinite(n)) return 1
    return clampTextPct(n * 100) / 100
  } catch {
    return 1
  }
}

let current: TextSize = typeof localStorage === 'undefined' ? 1 : read()

/** At 100% (normal), fonts sit at 1.12x for comfortable desk reading without enlarging component boxes. */
const BASE_FONT_SCALE = 1.12

function apply(size: TextSize) {
  if (typeof document === 'undefined') return
  document.documentElement.style.fontSize = ''
  document.documentElement.style.setProperty('--font-scale', String(Math.round(size * BASE_FONT_SCALE * 1000) / 1000))
}

/** Puts the saved size on the page; call once at start. */
export function applyTextSize() {
  apply(current)
}

export function setTextSize(size: TextSize) {
  const next = clampTextPct(size * 100) / 100
  current = next
  try {
    if (next === 1) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, String(next))
  } catch {
    // storage may be off; the size still applies for this visit
  }
  apply(next)
  listeners.forEach((l) => l())
}

export function useTextSize(): TextSize {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
    () => 1,
  )
}
