import { ALargeSmall, Check } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useT } from '../i18n/useT'
import { TEXT_SIZES, setTextSize, useTextSize } from '../lib/textSize'

/** The four sizes, named, each with a letter drawn at its own size. */
function useSizeNames() {
  const { L, N } = useT()
  const names = [L('ছোট', 'Small'), L('সাধারণ', 'Normal'), L('বড়', 'Large'), L('আরও বড়', 'Extra large')]
  return TEXT_SIZES.map((s, i) => ({ s, name: names[i], pct: `${N(Math.round(s * 100))}%`, letter: L('অ', 'A'), px: 12 + i * 3.5 }))
}

/** On a phone the top bar has no room, so the theme sheet carries the text size as a row of four choices. */
export function TextSizeChoices() {
  const { L } = useT()
  const size = useTextSize()
  const sizes = useSizeNames()
  return (
    <div role="radiogroup" aria-label={L('লেখার মাপ', 'Text size')} className="grid grid-cols-4 gap-2">
      {sizes.map(({ s, name, letter, px }) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={size === s}
          onClick={() => setTextSize(s)}
          className={`flex flex-col items-center gap-0.5 rounded-2xl border-2 px-1 py-2 font-bold ${size === s ? 'border-tiger bg-cream' : 'border-ink/10 bg-cream/60'}`}
        >
          <span className="leading-none font-extrabold" style={{ fontSize: px + 4 }} aria-hidden>
            {letter}
          </span>
          <span className="text-[12px] leading-tight text-ink/75">{name}</span>
        </button>
      ))}
    </div>
  )
}

/** The site's text size: a button with a small menu of four sizes, each shown at its own size. */
export function TextSizeButton() {
  const { L } = useT()
  const size = useTextSize()
  const sizes = useSizeNames()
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
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        title={label}
        className={`lift flex h-12 w-12 items-center justify-center rounded-full shadow ${size === 1 ? 'bg-white text-ink' : 'bg-grape/10 text-grape'}`}
      >
        <ALargeSmall size={22} />
      </button>
      {open && (
        <div role="menu" aria-label={label} className="absolute top-full right-0 z-30 mt-2 w-48 rounded-2xl border border-ink/10 bg-white p-1.5 shadow-xl">
          <p className="px-3 pt-1 pb-1.5 text-xs font-bold text-ink/55">{label}</p>
          {sizes.map(({ s, name, pct, letter, px }) => (
            <button
              key={s}
              type="button"
              role="menuitemradio"
              aria-checked={size === s}
              onClick={() => {
                setTextSize(s)
                setOpen(false)
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left font-bold ${size === s ? 'bg-cream text-ink' : 'text-ink/80 hover:bg-cream/60'}`}
            >
              <span className="w-7 text-center font-extrabold" style={{ fontSize: px }} aria-hidden>
                {letter}
              </span>
              <span className="flex-1 text-sm">
                {name} <span className="text-ink/45">{pct}</span>
              </span>
              {size === s && <Check size={16} className="text-leaf-deep" aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
