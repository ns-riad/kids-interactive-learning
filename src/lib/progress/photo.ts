import { useSyncExternalStore } from 'react'

/**
 * A learner's own photo, chosen by a grown-up. It stays on this device only: it is never synced to an
 * account, never sent to the site and never shown on leaderboards (those use the chosen cartoon picture).
 */
const KEY = 'khelaghor.photos'
const listeners = new Set<() => void>()
let cache: Record<string, string> | null = null

function read(): Record<string, string> {
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, string>
  } catch {
    cache = {}
  }
  return cache
}

export function setPhoto(id: string, dataUrl: string | null) {
  const next = { ...read() }
  if (dataUrl) next[id] = dataUrl
  else delete next[id]
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage full: the photo is kept for this visit only */
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** The photo for a learner on this device, if any. */
export function usePhoto(id: string | undefined) {
  return useSyncExternalStore(subscribe, () => (id ? read()[id] : undefined))
}

/** Crops the middle square of an image file and shrinks it to 256 by 256, as a small WebP (JPEG where WebP is missing). */
export async function squarePhoto(file: File, size = 256): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('not-image'))
      i.src = url
    })
    const side = Math.min(img.naturalWidth, img.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('no-canvas')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size)
    const webp = canvas.toDataURL('image/webp', 0.85)
    return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.85)
  } finally {
    URL.revokeObjectURL(url)
  }
}
