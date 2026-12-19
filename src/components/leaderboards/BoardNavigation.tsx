import { ChevronDown, MapPin, Radio, Trophy } from 'lucide-react'
import type { ReactNode } from 'react'
import { useT } from '../../i18n/useT'
import type { Bi } from '../../lib/types'

type Option = { id: string; title: Bi }

/**
 * Which leaderboard: the live rating (default) or the nightly points boards of this week, this month or all time.
 * One row of radio buttons styled as a switch.
 */
export function ViewSwitch({ views, view, onView }: { views: Option[]; view: string; onView: (id: string) => void }) {
  const { L, pick } = useT()
  return (
    <fieldset className="drop-nav mt-3 grid min-w-0 grid-cols-4 gap-1 rounded-[1.25rem] bg-white p-1 shadow">
      <legend className="sr-only">{L('কোন লিডারবোর্ড', 'Which leaderboard')}</legend>
      {views.map((v) => (
        <label
          key={v.id}
          className="flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-2xl px-1 text-center text-[15px] leading-tight font-bold text-ink/70 transition-colors has-[:checked]:bg-grape has-[:checked]:text-white has-[:checked]:shadow has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-grape/50 sm:text-base"
        >
          <input type="radio" name="board-view" value={v.id} checked={view === v.id} onChange={() => onView(v.id)} className="sr-only" />
          {v.id === 'live' && <Radio size={16} className="hidden shrink-0 sm:block" aria-hidden />}
          {pick(v.title)}
        </label>
      ))}
    </fieldset>
  )
}

/** The nightly points boards' choices: which board and where, as two menus. */
export function BoardControls({
  categories,
  cat,
  onCat,
  scopes,
  scope,
  onScope,
}: {
  categories: Option[]
  cat: string
  onCat: (id: string) => void
  scopes: Option[]
  scope: string
  onScope: (id: string) => void
}) {
  const { L, pick } = useT()
  return (
    <div className="board-controls mt-3 grid grid-cols-2 gap-2 rounded-[1.75rem] bg-white p-2 shadow">
      <Menu icon={<Trophy size={18} className="text-sun" />} label={L('কিসের লিডারবোর্ড', 'Which board')} name="board-cat" value={cat} options={categories} onChange={onCat} pick={pick} />
      <Menu icon={<MapPin size={18} className="text-berry" />} label={L('কোথায়', 'Where')} name="board-scope" value={scope} options={scopes} onChange={onScope} pick={pick} />
    </div>
  )
}

export function Menu({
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
