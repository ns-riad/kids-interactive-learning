/**
 * Learner photos. A photo chosen by a grown-up is part of the learner's profile (see Profile.photo).
 * The first version kept photos on the device only, in their own storage key: `takeDevicePhotos` hands
 * those over once so they move into the profiles.
 */
const OLD_KEY = 'khelaghor.photos'

export function takeDevicePhotos(): Record<string, string> {
  try {
    const raw = localStorage.getItem(OLD_KEY)
    if (!raw) return {}
    localStorage.removeItem(OLD_KEY)
    return JSON.parse(raw) as Record<string, string>
  } catch {
    return {}
  }
}

/** A photo as stored: a WebP or JPEG data URL of at most about 60 KB (the registry rules allow 60,000 characters). */
export const isPhoto = (x: unknown): x is string => typeof x === 'string' && x.length <= 60000 && /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(x)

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
