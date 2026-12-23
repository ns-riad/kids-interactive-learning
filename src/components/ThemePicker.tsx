import { Check, Palette, X } from 'lucide-react'
import { useEffect } from 'react'
import { useT } from '../i18n/useT'
import { useProgress, useStore } from '../lib/progress/ProgressContext'
import { getThemeMeta, THEMES } from '../lib/themes'
import { TextSizeChoices } from './TextSize'

export function ThemePicker({ onClose }: { onClose: () => void }) {
  const { lang, L } = useT()
  const store = useStore()
  const activeId = getThemeMeta(useProgress().settings.theme).id

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={L('থিম গ্যালারি', 'Theme gallery')}
      onClick={onClose}
    >
      <div
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-tiger text-white shadow-sm">
              <Palette size={22} />
            </span>
            <div>
              <h2 className="text-xl font-extrabold sm:text-2xl">{L('থিম গ্যালারি', 'Theme Gallery')}</h2>
              <p className="text-sm text-ink/70">{L('পুরো সাইটের রঙের ধরন বেছে নাও', 'Choose a colour palette for the whole site')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lift flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-ink/80"
            aria-label={L('বন্ধ করো', 'Close')}
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label={L('রঙের থিম', 'Colour themes')}>
          {THEMES.map((theme) => {
            const selected = theme.id === activeId
            return (
              <button
                key={theme.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => store.updateSettings({ theme: theme.id })}
                className={`lift flex flex-col gap-2.5 rounded-2xl border-2 p-3.5 text-left transition-colors ${
                  selected ? 'border-tiger bg-cream shadow-sm' : 'border-ink/10 bg-cream/60 hover:border-ink/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {theme.swatches.map((hex, idx) => (
                      <span
                        key={idx}
                        className="h-6 w-6 rounded-full border border-black/15 shadow-xs"
                        style={{ backgroundColor: hex }}
                        aria-hidden
                      />
                    ))}
                  </div>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      selected ? 'bg-tiger text-white' : 'border border-ink/20 bg-white/50 text-transparent'
                    }`}
                  >
                    <Check size={14} strokeWidth={3} />
                  </span>
                </div>
                <div>
                  <div className="text-base font-extrabold leading-snug">{theme.name[lang]}</div>
                  <div className="text-xs text-ink/70">{theme.subtitle[lang]}</div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Phones only: the top bar has a text size button on wider screens. */}
        <div className="mt-5 sm:hidden">
          <h3 className="mb-2 text-base font-extrabold">{L('লেখার মাপ', 'Text size')}</h3>
          <TextSizeChoices />
        </div>
      </div>
    </div>
  )
}
