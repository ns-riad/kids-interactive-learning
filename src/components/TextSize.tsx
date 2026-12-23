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

/**
 * The button's mark: a small letter beside a large one on one baseline, the sign people know for text size (as on
 * the iPhone browser's "AA" button). It means neither a grade (A+) nor search (a magnifier). In English the two A's
 * are strokes at the weight of the other top bar icons; in Bangla they are two অ in the site's font. The large
 * letter grows a little on hover.
 */
function TextSizeIcon({ bn }: { bn: boolean }) {
  if (bn) {
    return (
      <span className="flex items-baseline gap-[3px] leading-none font-extrabold" aria-hidden>
        <span className="text-[14px]">অ</span>
        <span className="origin-bottom text-[23px] transition-transform duration-200 ease-out group-hover:scale-110">অ</span>
      </span>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2.5 20 6 11l3.5 9M3.7 17h4.6" />
      <path className="origin-[16px_20px] transition-transform duration-200 ease-out group-hover:scale-110" d="M10.8 20 16 4.5 21.2 20M12.6 15h6.8" />
    </svg>
  )
}

/** The site's text size: a button with a 75%-150% slider menu. */
export function TextSizeButton() {
  const { L, lang } = useT()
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
  return (
    <div ref={box} className="relative hidden shrink-0 sm:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label}
        title={label}
        className={`lift group relative flex h-12 w-12 items-center justify-center rounded-full shadow ${size === 1 ? 'bg-white text-ink' : 'bg-grape/10 text-grape'}`}
      >
        <TextSizeIcon bn={lang === 'bn'} />
      </button>
      {open && (
        <div role="dialog" aria-label={label} className="absolute top-full right-0 z-30 mt-2 w-64 rounded-2xl border border-ink/10 bg-white p-2 shadow-xl">
          <SizeSlider />
        </div>
      )}
    </div>
  )
}
