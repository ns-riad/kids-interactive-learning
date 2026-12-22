/**
 * Full screen that works on every device. Browsers differ:
 *  - Chrome, Edge, Firefox and Android: the standard Fullscreen API on any element;
 *  - Safari on a Mac and on iPad: the same API, older versions only with the `webkit` prefix;
 *  - Safari on iPhone: no Fullscreen API for anything but a video.
 * `useFullscreen` asks for real full screen where there is one, and otherwise (iPhone, or a refusal) fills the
 * window with the element itself ("in-page" full screen), with the caller showing a close button.
 */
import { useCallback, useEffect, useState, type RefObject } from 'react'

type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void }
type WebkitDocument = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void }

/** Whether the browser can put this element in real full screen (false on iPhone). */
export function canFullscreen(el: HTMLElement = document.documentElement): boolean {
  const e = el as WebkitElement
  return typeof e.requestFullscreen === 'function' || typeof e.webkitRequestFullscreen === 'function'
}

/** The element in real full screen now, if any. */
export function fullscreenElement(): Element | null {
  const d = document as WebkitDocument
  return d.fullscreenElement ?? d.webkitFullscreenElement ?? null
}

/** Asks for real full screen; true when the browser agreed. */
export async function requestFullscreen(el: HTMLElement): Promise<boolean> {
  const e = el as WebkitElement
  try {
    if (typeof e.requestFullscreen === 'function') await e.requestFullscreen()
    else if (typeof e.webkitRequestFullscreen === 'function') await e.webkitRequestFullscreen()
    else return false
    return true
  } catch {
    return false
  }
}

export async function exitFullscreen(): Promise<void> {
  const d = document as WebkitDocument
  try {
    if (!fullscreenElement()) return
    if (typeof d.exitFullscreen === 'function') await d.exitFullscreen()
    else if (typeof d.webkitExitFullscreen === 'function') await d.webkitExitFullscreen()
  } catch {
    /* already left */
  }
}

/**
 * Full screen for one element. `mode` is 'real' (the browser's full screen), 'page' (the element fills the window,
 * for iPhone) or null. In 'page' mode the page behind does not scroll, and Escape or the back gesture closes it.
 */
export function useFullscreen(ref: RefObject<HTMLElement | null>) {
  const [mode, setMode] = useState<'real' | 'page' | null>(null)

  useEffect(() => {
    const onChange = () => setMode((m) => (fullscreenElement() ? 'real' : m === 'real' ? null : m))
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('webkitfullscreenchange', onChange)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('webkitfullscreenchange', onChange)
    }
  }, [])

  useEffect(() => {
    if (mode !== 'page') return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMode(null)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
    }
  }, [mode])

  const enter = useCallback(async () => {
    const el = ref.current
    if (!el) return
    if (canFullscreen(el) && (await requestFullscreen(el)) && fullscreenElement()) setMode('real')
    else setMode('page')
  }, [ref])

  const exit = useCallback(async () => {
    if (fullscreenElement()) await exitFullscreen()
    setMode(null)
  }, [])

  return { mode, full: mode !== null, enter, exit }
}
