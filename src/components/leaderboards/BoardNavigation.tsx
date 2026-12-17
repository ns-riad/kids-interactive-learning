import { ChevronDown } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useT } from '../../i18n/useT'
import type { Bi } from '../../lib/types'

type Option = { id: string; title: Bi }

export function BoardNavigation({ categories, selected, onSelect }: { categories: Option[]; selected: string; onSelect: (id: string) => void }) {
  const { L, pick } = useT()
  const more = useRef<HTMLDetailsElement>(null)
  const primary = categories.slice(0, 4)
  const extra = categories.slice(4)
  const activeExtra = extra.find((c) => c.id === selected)
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (more.current && !more.current.contains(event.target as Node)) more.current.open = false
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])
  const choose = (id: string) => {
    onSelect(id)
    if (more.current) {
      const wasOpen = more.current.open
      more.current.open = false
      if (wasOpen) more.current.querySelector('summary')?.focus()
    }
  }
  const button = (active: boolean) =>
    `min-h-12 rounded-xl px-4 py-2 text-base font-bold transition-colors ${active ? 'bg-sky/15 text-sky-800 ring-1 ring-sky/30' : 'text-ink/70 hover:bg-ink/5 hover:text-ink'}`
  return (
    <nav aria-label={L('কিসের লিডারবোর্ড', 'Which board')} className="board-navigation mt-4 rounded-2xl border border-ink/10 bg-white p-2 shadow-sm">
      <label className="flex flex-col gap-1 px-1 text-sm font-bold text-ink/65 lg:hidden">
        {L('বিভাগ বাছাই', 'Choose a category')}
        <select value={selected} onChange={(event) => choose(event.target.value)} className="min-h-12 w-full min-w-0 rounded-xl border border-ink/15 bg-white px-3 text-base font-bold text-ink">
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {pick(c.title)}
            </option>
          ))}
        </select>
      </label>
      <div className="hidden items-center gap-1 lg:flex">
        {primary.map((c) => (
          <button key={c.id} aria-current={selected === c.id ? 'page' : undefined} onClick={() => choose(c.id)} className={button(selected === c.id)}>
            {pick(c.title)}
          </button>
        ))}
        <details
          ref={more}
          className="relative ml-auto"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              more.current!.open = false
              more.current?.querySelector('summary')?.focus()
            }
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) event.currentTarget.open = false
          }}
        >
          <summary className={`${button(!!activeExtra)} flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden`}>
            {activeExtra ? `${L('আরও', 'More')}: ${pick(activeExtra.title)}` : L('আরও', 'More')} <ChevronDown size={18} className="shrink-0" aria-hidden />
          </summary>
          <div className="absolute right-0 top-full z-30 mt-2 grid w-72 gap-1 rounded-2xl border border-ink/10 bg-white p-2 shadow-xl">
            {extra.map((c) => (
              <button key={c.id} aria-current={selected === c.id ? 'page' : undefined} onClick={() => choose(c.id)} className={`${button(selected === c.id)} text-left`}>
                {pick(c.title)}
              </button>
            ))}
          </div>
        </details>
      </div>
    </nav>
  )
}

export function BoardFilters({ periods, period, scopes, scope, onChange }: { periods: Option[]; period: string; scopes: Option[]; scope: string; onChange: (key: string, value: string) => void }) {
  const { L, pick } = useT()
  return (
    <div className="board-filters mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 rounded-2xl bg-white/70 px-3 py-2">
      {[
        { name: 'period', label: L('সময়', 'Period'), options: periods, value: period },
        { name: 'scope', label: L('কোথায়', 'Where'), options: scopes, value: scope },
      ]
        .filter((group) => group.options.length)
        .map((group) => (
          <fieldset key={group.name} className="flex min-w-0 flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <legend className="sr-only">{group.label}</legend>
            {group.options.map((option) => (
              <label key={option.id} className={`flex min-h-10 cursor-pointer items-center gap-2 text-sm sm:text-base ${group.value === option.id ? 'font-bold text-sky-800' : 'text-ink/65'}`}>
                {pick(option.title)}
                <input
                  type="radio"
                  name={`board-${group.name}`}
                  value={option.id}
                  checked={group.value === option.id}
                  onChange={() => onChange(group.name, option.id)}
                  className="size-4 shrink-0 accent-sky-700"
                />
              </label>
            ))}
          </fieldset>
        ))}
    </div>
  )
}
