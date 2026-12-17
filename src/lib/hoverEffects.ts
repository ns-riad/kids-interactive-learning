/**
 * Glass drop for navigation bars, desktop with a mouse only and never when the device asks for reduced
 * motion (styles in index.css).
 *
 * In a bar marked .drop-nav (the top bar, the class tabs, tab and period switches, admin sections) a drop
 * of clear glass follows the pointer. Over an item it settles to fit the item, with the faintest tint of a
 * new colour; between items it shrinks back to a small drop. Moving to another item it glides quickly and
 * goes soft and faint on the way, then comes back into focus. data-drop-pad on the bar sets how far the
 * drop reaches around an item (in px).
 *
 * One pointer listener for the page, at most one update per frame.
 */

const DROP_COLOURS = ['#ffd9b8', '#cfe7ff', '#cdf2dc', '#ffd6e0', '#e3dbff', '#fff0b3']
const ITEMS = 'a, button, label, [role="tab"]'
const SETTLE_MS = 200

type DropState = { blob: HTMLSpanElement; item: Element | null; shown: boolean; timer: number }

export function startHoverEffects() {
  if (typeof window === 'undefined' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const drops = new WeakMap<Element, DropState>()
  let activeNav: Element | null = null
  let frame = 0
  let last: PointerEvent | null = null

  const dropFor = (nav: Element): DropState => {
    let s = drops.get(nav)
    // React may have replaced the bar's children; put the drop back if it is gone.
    if (s && !nav.contains(s.blob)) s = undefined
    if (!s) {
      const blob = document.createElement('span')
      blob.className = 'drop-blob'
      blob.setAttribute('aria-hidden', 'true')
      nav.prepend(blob)
      s = { blob, item: null, shown: false, timer: 0 }
      drops.set(nav, s)
    }
    return s
  }

  const place = (b: HTMLElement, x: number, y: number, w: number, h: number) => {
    b.style.width = `${w}px`
    b.style.height = `${h}px`
    b.style.transform = `translate(${x}px, ${y}px)`
  }

  const moveDrop = (nav: Element, ev: PointerEvent) => {
    const s = dropFor(nav)
    const b = s.blob
    const n = nav.getBoundingClientRect()
    const target = (ev.target as Element).closest(ITEMS)
    const item = target && nav.contains(target) && target !== nav ? target : null

    // Arriving in the bar: appear where the pointer is, without gliding in from the last place.
    if (!s.shown) {
      b.classList.add('snap')
      requestAnimationFrame(() => requestAnimationFrame(() => b.classList.remove('snap')))
    }

    if (item) {
      const pad = Number((nav as HTMLElement).dataset.dropPad ?? 0)
      const r = item.getBoundingClientRect()
      place(b, r.left - n.left - pad, r.top - n.top - pad, r.width + pad * 2, r.height + pad * 2)
      // Take the item's own rounding (a pill stays a pill, a rounded square stays one); square items get soft corners.
      const radius = parseFloat(getComputedStyle(item).borderTopLeftRadius) || 12
      b.style.borderRadius = `${Math.min(radius + pad, 9999)}px`
      if (item !== s.item) {
        const items = [...nav.querySelectorAll(ITEMS)]
        b.style.setProperty('--drop', DROP_COLOURS[Math.max(0, items.indexOf(item)) % DROP_COLOURS.length])
        if (s.shown) {
          b.classList.add('moving')
          clearTimeout(s.timer)
          s.timer = window.setTimeout(() => b.classList.remove('moving'), SETTLE_MS)
        }
      }
    } else {
      const d = 26
      place(b, ev.clientX - n.left - d / 2, ev.clientY - n.top - d / 2, d, d)
      b.style.borderRadius = '9999px'
    }
    s.item = item
    s.shown = true
    b.classList.add('on')
  }

  const leaveDrop = (nav: Element | null) => {
    const s = nav && drops.get(nav)
    if (!s) return
    clearTimeout(s.timer)
    s.blob.classList.remove('on', 'moving')
    s.item = null
    s.shown = false
  }

  const run = () => {
    frame = 0
    const ev = last
    const target = ev?.target as Element | null
    if (!ev || !target?.closest) return
    const nav = target.closest('.drop-nav')
    if (nav !== activeNav) {
      leaveDrop(activeNav)
      activeNav = nav
    }
    if (nav) moveDrop(nav, ev)
  }

  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return
      last = e
      if (!frame) frame = requestAnimationFrame(run)
    },
    { passive: true },
  )
  document.addEventListener(
    'pointerout',
    (e) => {
      if (activeNav && !activeNav.contains(e.relatedTarget as Node | null)) {
        leaveDrop(activeNav)
        activeNav = null
      }
    },
    { passive: true },
  )
}
