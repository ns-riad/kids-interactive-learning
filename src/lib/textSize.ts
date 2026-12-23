import { useSyncExternalStore } from 'react'

/**
 * Text size for the whole site, chosen from the top bar and kept on this device. It sets the root font size,
 * so everything measured in rem (text, buttons, spacing) grows or shrinks together.
 */
export const TEXT_SIZES = [0.9, 1, 1.12, 1.25] as const
export type TextSize = (typeof TEXT_SIZES)[number]

const KEY = 'khelaghor.textSize'
const listeners = new Set<() => void>()

function read(): TextSize {
  try {
    const n = Number(localStorage.getItem(KEY))
    return (TEXT_SIZES as readonly number[]).includes(n) ? (n as TextSize) : 1
  } catch {
    return 1
  }
}

let current: TextSize = typeof localStorage === 'undefined' ? 1 : read()

function apply(size: TextSize) {
  if (typeof document !== 'undefined') document.documentElement.style.fontSize = size === 1 ? '' : `${size * 100}%`
}

/** Puts the saved size on the page; call once at start. */
export function applyTextSize() {
  apply(current)
}

export function setTextSize(size: TextSize) {
  current = size
  try {
    if (size === 1) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, String(size))
  } catch {
    // storage may be off; the size still applies for this visit
  }
  apply(size)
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
