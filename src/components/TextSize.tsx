import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useT } from '../i18n/useT'
import { MAX_TEXT_PCT, MIN_TEXT_PCT, STEP_TEXT_PCT, setTextSize, useTextSize } from '../lib/textSize'

function SizeSlider({ compact = false }: { compact?: boolean }) {
  const { L, N } = useT()
  const size = useTextSize()
  const pct = Math.round(size * 100)
  const smallSample = L('অ', 'A')
  const largeSample = L('অ', 'A')

  return (
    <div className={compact ? 'space-y-2' : 'space-y-2.5 p-2'}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-ink/60">{L('লেখার মাপ', 'Text size')}</span>
        <div className="flex items-center gap-1.5">
          <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-extrabold text-ink tabular-nums">{N(pct)}%</span>
          {pct !== 100 && (
            <button
              type="button"
              onClick={() => setTextSize(1)}
              aria-label={L('সাধারণ মাপ (১০০%)', 'Reset to 100%')}
              title={L('সাধারণ মাপ (১০০%)', 'Reset to 100%')}
              className="flex size-6 items-center justify-center rounded-full bg-cream text-ink/70 hover:bg-ink/10 hover:text-ink"
            >
              <RotateCcw size={12} />
            </button>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2.5">
        <span className="text-xs font-extrabold text-ink/60" aria-hidden>
          {smallSample}
        </span>
        <input
          type="range"
          min={MIN_TEXT_PCT}
          max={MAX_TEXT_PCT}
          step={STEP_TEXT_PCT}
          value={pct}
          onChange={(e) => setTextSize(Number(e.target.value) / 100)}
          aria-label={L('লেখার মাপ', 'Text size')}
          className="h-2 w-full cursor-pointer accent-tiger"
        />
        <span className="text-lg leading-none font-extrabold text-ink" aria-hidden>
          {largeSample}
        </span>
      </div>
      <div className="flex justify-between text-[11px] font-bold text-ink/45 tabular-nums">
        <span>{N(MIN_TEXT_PCT)}%</span>
        <span>{N(100)}%</span>
        <span>{N(MAX_TEXT_PCT)}%</span>
      </div>
    </div>
  )
}

/** On a phone the top bar has no room, so the theme sheet carries the text-size slider. */
export function TextSizeChoices() {
  return (
    <div className="rounded-2xl border border-ink/10 bg-cream/60 p-3">
      <SizeSlider compact />
    </div>
  )
}

/** The site's text size: a button with a 75%-150% slider menu. */
export function TextSizeButton() {
  const { L } = useT()
  const size = useTextSize()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  const label = L('লেখার মাপ', 'Text size')
  const ch = L('অ', 'A')
  return (
    <div ref={box} className="relative hidden shrink-0 sm:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label}
        title={label}
        className={`lift flex h-12 min-w-12 flex-col items-center justify-center rounded-full px-2 shadow ${size === 1 ? 'bg-white text-ink' : 'bg-grape/10 text-grape'}`}
      >
        <span className="flex items-baseline gap-0.5 leading-none font-extrabold" aria-hidden>
          <span className="text-[0.75rem] opacity-75">{ch}</span>
          <span className="text-[1.1rem]">{ch}</span>
        </span>
        <span className="mt-0.5 text-[9px] leading-none font-extrabold tracking-tighter text-ink/55" aria-hidden>
          − / +
        </span>
      </button>
      {open && (
        <div role="dialog" aria-label={label} className="absolute top-full right-0 z-30 mt-2 w-64 rounded-2xl border border-ink/10 bg-white p-2 shadow-xl">
          <SizeSlider />
        </div>
      )}
    </div>
  )
}
