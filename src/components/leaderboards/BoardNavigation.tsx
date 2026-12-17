import { ChevronDown, Gauge, MapPin, Trophy } from 'lucide-react'
import type { ReactNode } from 'react'
import { useT } from '../../i18n/useT'
import type { Bi } from '../../lib/types'

type Option = { id: string; title: Bi }

/**
 * Every choice on the leaderboards page in one card: when (this week, this month, all time or the
 * all-time rating) as a switch, then which board and where as two menus. Two lines on a phone, one on a
 * wide screen.
 */
export function BoardControls({
  views,
  view,
  onView,
  categories,
  cat,
  onCat,
  scopes,
  scope,
  onScope,
}: {
  views: Option[]
  view: string
  onView: (id: string) => void
  categories: Option[]
  cat: string
  onCat: (id: string) => void
  scopes: Option[]
  scope: string
  onScope: (id: string) => void
}) {
  const { L, pick } = useT()
  return (
    <div className="board-controls mt-3 flex flex-col gap-2 rounded-[1.75rem] bg-white p-2 shadow lg:flex-row lg:items-center">
      <fieldset className="grid min-w-0 flex-[1.4] grid-cols-4 gap-1 rounded-[1.25rem] bg-cream p-1">
        <legend className="sr-only">{L('সময়', 'When')}</legend>
        {views.map((v) => (
          <label
            key={v.id}
            className="flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-2xl px-1 text-center text-[15px] leading-tight font-bold text-ink/70 transition-colors hover:bg-white/70 has-[:checked]:bg-grape has-[:checked]:text-white has-[:checked]:shadow has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-grape/50 sm:text-base"
          >
            <input type="radio" name="board-view" value={v.id} checked={view === v.id} onChange={() => onView(v.id)} className="sr-only" />
            {v.id === 'rating' && <Gauge size={16} className="hidden shrink-0 sm:block" aria-hidden />}
            {pick(v.title)}
          </label>
        ))}
      </fieldset>
      <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">
        <Menu icon={<Trophy size={18} className="text-sun" />} label={L('কিসের লিডারবোর্ড', 'Which board')} name="board-cat" value={cat} options={categories} onChange={onCat} pick={pick} />
        <Menu icon={<MapPin size={18} className="text-berry" />} label={L('কোথায়', 'Where')} name="board-scope" value={scope} options={scopes} onChange={onScope} pick={pick} />
      </div>
    </div>
  )
}

function Menu({
  icon,
  label,
  name,
  value,
  options,
  onChange,
  pick,
}: {
  icon: ReactNode
  label: string
  name: string
  value: string
  options: Option[]
  onChange: (id: string) => void
  pick: (b: Bi) => string
}) {
  return (
    <label className="lift relative flex min-h-11 min-w-0 items-center rounded-2xl border border-ink/10 bg-white focus-within:ring-2 focus-within:ring-grape/50">
      <span className="pointer-events-none absolute left-3 flex" aria-hidden>
        {icon}
      </span>
      <span className="sr-only">{label}</span>
      <select
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-full min-h-11 w-full min-w-0 cursor-pointer appearance-none truncate rounded-2xl bg-transparent py-2 pr-8 pl-9 text-base font-bold text-ink outline-none"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {pick(o.title)}
          </option>
        ))}
      </select>
      <ChevronDown size={18} className="pointer-events-none absolute right-2.5 text-ink/50" aria-hidden />
    </label>
  )
}
