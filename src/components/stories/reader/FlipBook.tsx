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

/** Makes page-flip forget the finger it is tracking, so it neither swipes nor folds a corner from it. */
function forgetTouch(pf: PageFlip | null) {
  const ui = (pf as unknown as { ui?: { touchPoint: unknown } } | null)?.ui
  if (ui) ui.touchPoint = null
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
  // Whether the browser's own pinch zoom is in: then one finger pans the page instead of turning it.
  const [pinched, setPinched] = useState(false)
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const on = () => setPinched(vv.scale > 1.05)
    vv.addEventListener('resize', on)
    return () => vv.removeEventListener('resize', on)
  }, [])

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

  type FlipCtl = { fold: (p: { x: number; y: number }) => void; stopMove: () => void }
  const flipCtl = () => (flip.current as unknown as { getFlipController?: () => FlipCtl } | null)?.getFlipController?.()

  /** Moves a fold to x over a short time, then lets page-flip settle it (finish the turn, or lay the page flat). */
  const foldTo = (from: { x: number; y: number }, toX: number, ms = 180) => {
    const ctl = flipCtl()
    if (!ctl) return
    const t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      const e = 1 - (1 - k) * (1 - k)
      ctl.fold({ x: from.x + (toX - from.x) * e, y: from.y })
      if (k < 1) requestAnimationFrame(step)
      else ctl.stopMove()
    }
    requestAnimationFrame(step)
  }

  /**
   * Going back on one page, as in a real book: the previous page is opened at once, lying turned over to the left,
   * and is then pulled back across (page-flip's forward curl run backwards). So going back looks exactly like
   * going forward, mirrored. Returns the fold's start, or null on the first page.
   */
  const openBackFold = (y: number): { x: number; y: number } | null => {
    const pf = flip.current
    const w = host.current?.getBoundingClientRect().width ?? pageW
    if (!pf) return null
    const cur = pf.getCurrentPageIndex()
    if (cur <= 0) return null
    pf.turnToPage(cur - 1)
    setIndex(cur - 1)
    cb.current.onFlip(cur - 1)
    const ctl = flipCtl()
    ctl?.fold({ x: w - 12, y }) // starts a forward fold of the page now open
    const p = { x: -w * 0.15, y }
    ctl?.fold(p)
    return p
  }

  const runBackCurl = () => {
    const pf = flip.current
    if (!pf || pf.getCurrentPageIndex() <= 0) return
    if (twoPage) {
      pf.flipPrev('bottom')
      return
    }
    const h = host.current?.getBoundingClientRect().height ?? pageH
    const w = host.current?.getBoundingClientRect().width ?? pageW
    const p = openBackFold(h - 16)
    if (!p) return
    cb.current.onTurnStart()
    foldTo(p, w + 4, 520)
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

  const pinching = useRef(false)
  const touch = useRef<{ x0: number; y0: number; lastDx: number; localX: number; localY: number; mode: 'pending' | 'folding' | 'scroll'; dir?: 'next' | 'prev'; back?: boolean; rect: DOMRect } | null>(
    null,
  )
  return (
    <div
      ref={host}
      className={`story-book relative mx-auto select-none ${twoPage ? '' : 'story-book--one'} ${dragToFlip ? '' : 'story-book--still'} ${pinched ? 'story-book--pinched' : ''}`}
      style={{ width: Math.round(twoPage ? pageW * 2 : pageW), height: Math.round(pageH) }}
      onTouchStartCapture={(e) => {
        if (e.touches.length > 1 || pinching.current) {
          // A second finger: this is a pinch, for the browser to zoom. page-flip would take the moving fingers for a
          // page drag and cancel the touch, which stops the zoom, so it is kept out until every finger is lifted.
          pinching.current = true
          const st = touch.current
          touch.current = null
          if (st?.mode === 'folding') {
            if (st.back) foldTo({ x: st.localX, y: st.localY }, -st.rect.width * 0.2)
            else flipCtl()?.stopMove()
          }
          forgetTouch(flip.current)
          e.stopPropagation()
          return
        }
        if (!dragToFlip || e.touches.length !== 1 || !host.current) {
          touch.current = null
          return
        }
        // Pinched in with two fingers (the browser's own zoom): one finger moves around the page, as on any
        // website, and page-flip is kept out of it. Pinch back out to turn pages by swiping again.
        if (pinched || (window.visualViewport?.scale ?? 1) > 1.05) {
          touch.current = null
          e.stopPropagation()
          return
        }
        const t = e.touches[0]
        const rect = host.current.getBoundingClientRect()
        touch.current = { x0: t.clientX, y0: t.clientY, lastDx: 0, localX: rect.width, localY: rect.height / 2, mode: 'pending', rect }
      }}
      onTouchMoveCapture={(e) => {
        if (pinching.current) {
          e.stopPropagation()
          return
        }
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
            if (st.dir === 'prev' && !twoPage) {
              // One page: open the previous page folded over to the left, then unfold it with the finger.
              const y = Math.min(st.rect.height - 16, Math.max(16, t.clientY - st.rect.top))
              if (!openBackFold(y)) {
                st.mode = 'scroll'
                return
              }
              st.back = true
            }
          }
        }
        if (st.mode === 'folding') {
          e.stopPropagation()
          const r = st.rect
          const dist = Math.abs(dx) * 1.9
          const localX = st.back ? Math.min(r.width - 8, -r.width * 0.15 + dist) : st.dir === 'next' ? Math.max(8, r.width - 12 - dist) : Math.min(r.width - 8, 12 + dist)
          const localY = Math.min(r.height - 16, Math.max(16, t.clientY - r.top))
          st.localX = localX
          st.localY = localY
          flipCtl()?.fold({ x: localX, y: localY })
        }
      }}
      onTouchEndCapture={(e) => {
        if (pinching.current) {
          e.stopPropagation()
          if (e.touches.length === 0) pinching.current = false
          return
        }
        const st = touch.current
        touch.current = null
        if (!st || !dragToFlip) return
        if (st.mode === 'folding') {
          e.stopPropagation()
          const decisive = st.dir === 'next' ? st.lastDx <= -32 : st.lastDx >= 32
          const w = st.rect.width
          const from = { x: st.localX, y: st.localY }
          // A finger drag folds the page by hand, which page-flip does not count as a turn, so the paper sound is
          // played here once the turn is certain.
          if (decisive) cb.current.onTurnStart()
          if (st.back)
            foldTo(from, decisive ? w + 4 : -w * 0.2) // lay the page flat, or let it fall back
          else if (decisive) foldTo(from, st.dir === 'next' ? -w * 0.2 : w * 1.2)
          else flipCtl()?.stopMove()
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
      onTouchCancelCapture={(e) => {
        if (pinching.current) {
          e.stopPropagation()
          if (e.touches.length === 0) pinching.current = false
          return
        }
        const st = touch.current
        if (st?.mode === 'folding') {
          if (st.back) foldTo({ x: st.localX, y: st.localY }, -st.rect.width * 0.2)
          else flipCtl()?.stopMove()
        }
        touch.current = null
      }}
    >
      {els.map((el, i) => (Math.abs(i - index) <= near ? createPortal(<>{pages[i]?.render()}</>, el, pages[i]?.key) : null))}
    </div>
  )
})
