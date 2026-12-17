/**
 * Desktop hover effects, for a mouse only and never when the device asks for reduced motion. Both look
 * like clear glass (styles in index.css).
 *
 * Glass ripples: on a card or button marked .lift or .liquid, rings of glass spread out from the pointer,
 * as if the surface were touched on water. A new ripple starts when the pointer enters and again each time
 * it has moved a little, a few at most per element.
 *
 * Glass drop: in a bar marked .drop-nav (the top bar, the class tabs), a drop of glass follows the pointer.
 * Over an item it pops out to fit the item, with the faintest tint of a new colour; between items it
 * shrinks back to a small drop. data-drop-pad on the bar sets how far it reaches around an item (in px).
 *
 * One pointer listener for the page, at most one update per frame.
 */

const DROP_COLOURS = ['#ffd9b8', '#cfe7ff', '#cdf2dc', '#ffd6e0', '#e3dbff', '#fff0b3']
const WAVE_GAP = 56
const WAVE_MS = 260
const WAVES_MAX = 4

type DropState = { blob: HTMLSpanElement; item: Element | null }

export function startHoverEffects() {
  if (typeof window === 'undefined' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const lastWave = new WeakMap<Element, { x: number; y: number; at: number }>()
  const drops = new WeakMap<Element, DropState>()
  let activeNav: Element | null = null
  let frame = 0
  let last: PointerEvent | null = null

  const wave = (el: HTMLElement, x: number, y: number) => {
    let box = el.querySelector<HTMLSpanElement>(':scope > .wave-box')
    if (!box) {
      box = document.createElement('span')
      box.className = 'wave-box'
      box.setAttribute('aria-hidden', 'true')
      el.append(box)
    }
    if (box.childElementCount >= WAVES_MAX) return
    const r = el.getBoundingClientRect()
    const px = x - r.left
    const py = y - r.top
    const reach = Math.min(340, Math.hypot(Math.max(px, r.width - px), Math.max(py, r.height - py)) * 0.85)
    const w = document.createElement('span')
    w.className = 'wave'
    w.style.cssText = `left:${px - reach}px;top:${py - reach}px;width:${reach * 2}px;height:${reach * 2}px`
    w.addEventListener('animationend', () => w.remove(), { once: true })
    box.append(w)
  }

  const dropFor = (nav: Element): DropState => {
    let s = drops.get(nav)
    if (!s) {
      const blob = document.createElement('span')
      blob.className = 'drop-blob'
      blob.setAttribute('aria-hidden', 'true')
      nav.prepend(blob)
      s = { blob, item: null }
      drops.set(nav, s)
    }
    return s
  }

  const moveDrop = (nav: Element, ev: PointerEvent) => {
    const s = dropFor(nav)
    const n = nav.getBoundingClientRect()
    const target = (ev.target as Element).closest('a, button, [role="tab"]')
    const item = target && nav.contains(target) && target !== nav ? target : null
    const b = s.blob
    if (item) {
      const pad = Number((nav as HTMLElement).dataset.dropPad ?? 0)
      const r = item.getBoundingClientRect()
      b.style.width = `${r.width + pad * 2}px`
      b.style.height = `${r.height + pad * 2}px`
      b.style.transform = `translate(${r.left - n.left - pad}px, ${r.top - n.top - pad}px)`
      if (item !== s.item) {
        const items = [...nav.querySelectorAll('a, button, [role="tab"]')]
        b.style.setProperty('--drop', DROP_COLOURS[Math.max(0, items.indexOf(item)) % DROP_COLOURS.length])
        b.classList.remove('pop')
        void b.offsetWidth
        b.classList.add('pop')
      }
    } else {
      const d = 26
      b.style.width = `${d}px`
      b.style.height = `${d}px`
      b.style.transform = `translate(${ev.clientX - n.left - d / 2}px, ${ev.clientY - n.top - d / 2}px)`
    }
    s.item = item
    b.classList.add('on')
  }

  const leaveDrop = (nav: Element | null) => {
    const s = nav && drops.get(nav)
    if (!s) return
    s.blob.classList.remove('on', 'pop')
    s.item = null
  }

  const run = () => {
    frame = 0
    const ev = last
    if (!ev) return
    const target = ev.target as Element | null
    if (!target?.closest) return

    const nav = target.closest('.drop-nav')
    if (nav !== activeNav) {
      leaveDrop(activeNav)
      activeNav = nav
    }
    if (nav) moveDrop(nav, ev)

    const el = target.closest('.lift, .liquid')
    if (el instanceof HTMLElement && !el.closest('.drop-nav')) {
      const prev = lastWave.get(el)
      const now = performance.now()
      if (!prev || (Math.hypot(ev.clientX - prev.x, ev.clientY - prev.y) > WAVE_GAP && now - prev.at > WAVE_MS)) {
        lastWave.set(el, { x: ev.clientX, y: ev.clientY, at: now })
        wave(el, ev.clientX, ev.clientY)
      }
    }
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
  // A wave starts again when the pointer comes back into an element.
  document.addEventListener(
    'pointerout',
    (e) => {
      const from = (e.target as Element | null)?.closest?.('.lift, .liquid')
      if (from && !from.contains(e.relatedTarget as Node | null)) lastWave.delete(from)
      if (activeNav && !activeNav.contains(e.relatedTarget as Node | null)) {
        leaveDrop(activeNav)
        activeNav = null
      }
    },
    { passive: true },
  )
}
