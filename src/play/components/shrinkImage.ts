import { MAX_IMAGE } from '../engine/questions'

/**
 * Shrinks a picture (at most `largest` pixels wide, three quarters of that high) and saves it as a JPEG of at most
 * `maxBytes` characters, small enough for a Firestore document. Null when the file is not a picture or stays too big.
 */
export async function shrinkImage(file: File, maxBytes = MAX_IMAGE, largest = 800): Promise<string | null> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => {
      const i = new Image()
      i.onload = () => ok(i)
      i.onerror = fail
      i.src = url
    })
    for (const [part, quality] of [
      [1, 0.8],
      [1, 0.6],
      [0.8, 0.6],
      [0.6, 0.55],
      [0.45, 0.5],
      [0.3, 0.5],
    ] as const) {
      const size = largest * part
      const scale = Math.min(1, size / img.width, (size * 0.75) / img.height)
      const c = document.createElement('canvas')
      c.width = Math.max(1, Math.round(img.width * scale))
      c.height = Math.max(1, Math.round(img.height * scale))
      const g = c.getContext('2d')!
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, c.width, c.height)
      g.drawImage(img, 0, 0, c.width, c.height)
      const data = c.toDataURL('image/jpeg', quality)
      if (data.length <= maxBytes) return data
    }
    return null
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}
