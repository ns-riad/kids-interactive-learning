/**
 * A book whose pages turn like paper (page-flip, StPageFlip by Oleg Litovski, MIT): the page curls after the
 * finger or mouse, with shadows on the page and along the spine. One page or two side by side.
 *
 * page-flip takes over the page elements (moves them and removes its own container when destroyed), so they are
 * plain elements made here, outside React; React draws each page's content into its element through a portal.
 * Only pages near the open one are drawn, so long books stay quick.
 */
import { PageFlip } from 'page-flip/dist/js/page-flip.module.js'
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export type FlipPage = { key: string; hard?: boolean; render: () => ReactNode }

export type FlipBookHandle = {
  next: () => void
  prev: () => void
  /** Turns to a page with the animation when it is near, else jumps. */
  go: (index: number) => void
  index: () => number
}

type Props = {
  pages: FlipPage[]
  pageW: number
  pageH: number
  twoPage: boolean
  start: number
  /** Dragging a page and the corner peek: off while a drawing tool is in use. */
  dragToFlip: boolean
  onFlip: (index: number) => void
  onTurnStart: () => void
  /** How many pages either side of the open one are drawn. */
  near?: number
}

export const FlipBook = forwardRef<FlipBookHandle, Props>(function FlipBook({ pages, pageW, pageH, twoPage, start, dragToFlip, onFlip, onTurnStart, near = 3 }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const flip = useRef<PageFlip | null>(null)
  const [els, setEls] = useState<HTMLElement[]>([])
  const [index, setIndex] = useState(start)
  const startRef = useRef(start)
  startRef.current = index
  const cb = useRef({ onFlip, onTurnStart })
  cb.current = { onFlip, onTurnStart }
  const drag = useRef(dragToFlip)
  drag.current = dragToFlip

  // Make the book again when its size, the page count or one/two pages change, opening where the reader was.
  useLayoutEffect(() => {
    const parent = host.current
    if (!parent || pageW < 40 || pageH < 40) return
    const block = document.createElement('div')
    parent.appendChild(block)
    const items = pages.map((p) => {
      const d = document.createElement('div')
      d.className = 'story-page'
      if (p.hard) d.dataset.density = 'hard'
      // With a mouse, page-flip turns the page on any click, so a click on a word to hear it would turn the page
      // and silence the word. Keep a press on a word from reaching page-flip (a phone tap never turns the page).
      d.addEventListener('mousedown', (e) => {
        if ((e.target as Element | null)?.closest?.('.story-word')) e.stopPropagation()
      })
      return d
    })
    const pf = new PageFlip(block, {
      width: Math.round(pageW),
      height: Math.round(pageH),
      size: 'fixed',
      autoSize: true,
      usePortrait: true,
      showCover: true,
      drawShadow: true,
      maxShadowOpacity: 0.55,
      flippingTime: 800,
      mobileScrollSupport: true,
      showPageCorners: drag.current,
      disableFlipByClick: true,
      startPage: Math.min(startRef.current, pages.length - 1),
      swipeDistance: 28,
    })
    pf.loadFromHTML(items)
    pf.on('flip', (e) => {
      setIndex(e.data)
      cb.current.onFlip(e.data)
    })
    pf.on('init', (e) => {
      setIndex(e.data.page)
      cb.current.onFlip(e.data.page)
    })
    pf.on('changeState', (e) => {
      if (e.data === 'flipping') cb.current.onTurnStart()
    })
    flip.current = pf
    setEls(items)
    return () => {
      flip.current = null
      setEls([])
      pf.destroy()
    }
    // pages: only the count matters here; their content is drawn through the portals below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pages.length, pageW, pageH, twoPage])

  // Turn dragging and the corner peek on or off without making the book again.
  useEffect(() => {
    const pf = flip.current
    if (!pf) return
    pf.getSettings().showPageCorners = dragToFlip
  }, [dragToFlip, els])

  useImperativeHandle(
    ref,
    () => ({
      next: () => flip.current?.flipNext('bottom'),
      prev: () => flip.current?.flipPrev('top'),
      go: (i: number) => {
        const pf = flip.current
        if (!pf) return
        const to = Math.max(0, Math.min(pages.length - 1, i))
        if (Math.abs(to - pf.getCurrentPageIndex()) <= 2) pf.flip(to)
        else {
          pf.turnToPage(to)
          setIndex(to)
          cb.current.onFlip(to)
        }
      },
      index: () => flip.current?.getCurrentPageIndex() ?? index,
    }),
    [pages.length, index],
  )

  return (
    <div ref={host} className={`story-book relative mx-auto ${dragToFlip ? '' : 'story-book--still'}`} style={{ width: Math.round(twoPage ? pageW * 2 : pageW), height: Math.round(pageH) }}>
      {els.map((el, i) => (Math.abs(i - index) <= near ? createPortal(<>{pages[i]?.render()}</>, el, pages[i]?.key) : null))}
    </div>
  )
})
