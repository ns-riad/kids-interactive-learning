/** Keyboard control for presenter mode: most presentation clickers send these keys. */
import { useEffect, useRef } from 'react'

/** Calls `onNext` for Right arrow, Space, Page Down or Enter, unless the person is typing in a field. */
export function usePresenterKeys(onNext: (() => void) | null) {
  const ref = useRef(onNext)
  useEffect(() => {
    ref.current = onNext
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      // A focused button already answers Space and Enter by itself.
      if (t?.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ' || e.key === 'Enter') {
        if (!ref.current) return
        e.preventDefault()
        ref.current()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
}
