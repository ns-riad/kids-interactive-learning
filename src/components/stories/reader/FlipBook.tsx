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
      startPage: Math.min(startRef.current, pages.length - 1),
      swipeDistance: 40,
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

  const [backCurl, setBackCurl] = useState<{ pct: number; anim: boolean } | null>(null)
  const backTimer = useRef<number | null>(null)

  const runBackCurl = () => {
    const pf = flip.current
    if (!pf) return
    const cur = pf.getCurrentPageIndex()
    if (cur <= 0) return
    if (twoPage) {
      pf.flipPrev('top')
      return
    }
    if (backTimer.current) window.clearTimeout(backTimer.current)
    cb.current.onTurnStart()
    setBackCurl((b) => b ?? { pct: 6, anim: false })
    requestAnimationFrame(() => {
      setBackCurl({ pct: 100, anim: true })
    })
    backTimer.current = window.setTimeout(() => {
      const target = Math.max(0, cur - 1)
      pf.turnToPage(target)
      setIndex(target)
      cb.current.onFlip(target)
      setBackCurl(null)
      backTimer.current = null
    }, 260)
  }

  useImperativeHandle(
    ref,
    () => ({
      next: () => flip.current?.flipNext('bottom'),
      prev: () => runBackCurl(),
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pages.length, index, twoPage],
  )

  const touch = useRef<{ x0: number; y0: number; lastDx: number; localX: number; mode: 'pending' | 'folding' | 'scroll'; dir?: 'next' | 'prev'; rect: DOMRect } | null>(null)
  type FlipCtl = { fold: (p: { x: number; y: number }) => void; stopMove: () => void }
  const flipCtl = () => (flip.current as unknown as { getFlipController?: () => FlipCtl } | null)?.getFlipController?.()

  return (
    <div
      ref={host}
      className={`story-book relative mx-auto select-none ${dragToFlip ? '' : 'story-book--still'}`}
      style={{ width: Math.round(twoPage ? pageW * 2 : pageW), height: Math.round(pageH) }}
      onTouchStartCapture={(e) => {
        if (!dragToFlip || e.touches.length !== 1 || !host.current) {
          touch.current = null
          return
        }
        const t = e.touches[0]
        const rect = host.current.getBoundingClientRect()
        touch.current = { x0: t.clientX, y0: t.clientY, lastDx: 0, localX: rect.width, mode: 'pending', rect }
      }}
      onTouchMoveCapture={(e) => {
        const st = touch.current
        if (!st || !dragToFlip || e.touches.length !== 1) return
        const t = e.touches[0]
        const dx = t.clientX - st.x0
        const dy = t.clientY - st.y0
        st.lastDx = dx
        if (st.mode === 'pending') {
          if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
            st.mode = 'scroll'
            return
          }
          if (Math.abs(dx) > 8 && Math.abs(dx) >= Math.abs(dy)) {
            st.mode = 'folding'
            st.dir = dx < 0 ? 'next' : 'prev'
          }
        }
        if (st.mode === 'folding') {
          e.stopPropagation()
          const r = st.rect
          if (st.dir === 'prev' && !twoPage) {
            const cur = flip.current?.getCurrentPageIndex() ?? index
            if (cur > 0) {
              const pct = Math.min(100, Math.max(4, (dx / (r.width * 0.6)) * 100))
              setBackCurl({ pct, anim: false })
            }
            return
          }
          const dist = Math.abs(dx) * 1.9
          const localX = st.dir === 'next' ? Math.max(8, r.width - 12 - dist) : Math.min(r.width - 8, 12 + dist)
          const localY = Math.min(r.height - 16, Math.max(16, t.clientY - r.top))
          st.localX = localX
          flipCtl()?.fold({ x: localX, y: localY })
        }
      }}
      onTouchEndCapture={(e) => {
        const st = touch.current
        touch.current = null
        if (!st || !dragToFlip) return
        if (st.mode === 'folding') {
          e.stopPropagation()
          if (st.dir === 'prev' && !twoPage) {
            if (st.lastDx >= 32) {
              runBackCurl()
            } else {
              setBackCurl({ pct: 0, anim: true })
              window.setTimeout(() => setBackCurl(null), 220)
            }
            return
          }
          flipCtl()?.stopMove()
          if (st.dir === 'next' && Math.abs(st.lastDx) >= 32 && st.localX > st.rect.width * 0.45) {
            flip.current?.flipNext('bottom')
          }
        } else if (st.mode === 'pending') {
          const relX = (st.x0 - st.rect.left) / Math.max(1, st.rect.width)
          if (relX <= 0.36) {
            e.stopPropagation()
            e.preventDefault()
            runBackCurl()
          } else if (relX >= 0.64) {
            e.stopPropagation()
            e.preventDefault()
            flip.current?.flipNext('bottom')
          }
        }
      }}
      onTouchCancelCapture={() => {
        if (touch.current?.mode === 'folding') {
          if (touch.current.dir === 'prev' && !twoPage) setBackCurl(null)
          else flipCtl()?.stopMove()
        }
        touch.current = null
      }}
    >
      {els.map((el, i) => (Math.abs(i - index) <= near ? createPortal(<>{pages[i]?.render()}</>, el, pages[i]?.key) : null))}
      {backCurl && !twoPage && index > 0 && (
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 z-30 overflow-hidden shadow-[10px_0_24px_rgba(30,15,5,0.45)] ${
            backCurl.anim ? 'transition-[width] duration-250 ease-out' : ''
          }`}
          style={{ width: `${backCurl.pct}%` }}
          aria-hidden
        >
          <div className="h-full" style={{ width: Math.round(pageW) }}>
            {pages[index - 1]?.render()}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-black/25 via-white/30 to-transparent" />
        </div>
      )}
    </div>
  )
})
