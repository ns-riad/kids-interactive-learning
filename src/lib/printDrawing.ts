/**
 * A drawing as one picture (the book page with the colours on top), to save or to print.
 */
import { pageUrl } from '../content/curriculum'
import type { Book } from '../content/curriculum/types'

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

/** The page with the paint layer laid over it ("multiply", as on screen). `paint` is a PNG or a canvas. */
export async function composeDrawing(book: Book, page: number, paint: Blob | HTMLCanvasElement): Promise<HTMLCanvasElement> {
  const paintUrl = paint instanceof Blob ? URL.createObjectURL(paint) : null
  try {
    const [pageImg, layer] = await Promise.all([loadImage(pageUrl(book, page)), paintUrl ? loadImage(paintUrl) : Promise.resolve(paint as HTMLCanvasElement)])
    const c = document.createElement('canvas')
    c.width = pageImg.naturalWidth
    c.height = pageImg.naturalHeight
    const g = c.getContext('2d')!
    g.fillStyle = '#fff'
    g.fillRect(0, 0, c.width, c.height)
    g.drawImage(pageImg, 0, 0)
    g.globalCompositeOperation = 'multiply'
    g.drawImage(layer, 0, 0, c.width, c.height)
    return c
  } finally {
    if (paintUrl) URL.revokeObjectURL(paintUrl)
  }
}

/** Downloads the picture as a PNG file. */
export async function savePicture(book: Book, page: number, paint: Blob | HTMLCanvasElement) {
  const c = await composeDrawing(book, page, paint)
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'))
  if (!blob) return
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${book.id}-page-${page}.png`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

/**
 * Prints the picture on one A4 page, as large as fits, from a hidden frame (the app itself is not printed).
 */
export async function printPicture(book: Book, page: number, paint: Blob | HTMLCanvasElement, title: string) {
  const c = await composeDrawing(book, page, paint)
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'))
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const frame = document.createElement('iframe')
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'
  document.body.appendChild(frame)
  const done = () => {
    frame.remove()
    URL.revokeObjectURL(url)
  }
  const doc = frame.contentDocument!
  doc.open()
  doc.write(`<!DOCTYPE html><html><head><title></title><style>
@page { size: A4 portrait; margin: 10mm; }
html, body { margin: 0; height: 100%; }
body { display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: sans-serif; }
img { display: block; max-width: 100%; max-height: calc(100% - 8mm); object-fit: contain; }
p { margin: 2mm 0 0; font-size: 10pt; color: #555; }
</style></head><body><img alt=""><p></p></body></html>`)
  doc.close()
  doc.title = title
  doc.querySelector('p')!.textContent = title
  const img = doc.querySelector('img')!
  img.onload = () => {
    const w = frame.contentWindow!
    w.addEventListener('afterprint', () => setTimeout(done, 100), { once: true })
    w.focus()
    w.print()
    // Some browsers never send "afterprint"; tidy up later anyway.
    setTimeout(done, 60_000)
  }
  img.onerror = done
  img.src = url
}
