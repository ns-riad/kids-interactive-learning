/** What every dashboard tab shares: the period picked in the filter row, and layout pieces. */
import { createContext, useContext, type ReactNode } from 'react'
import type { Daily, Rolling } from './data'

export type Preset = '7' | '30' | '90' | 'all' | 'custom'
type Period = { days: Daily[]; sum: Daily }
export type RangeCtx = {
  preset: Preset
  from: string
  to: string
  cur: Period
  prev: Period | null
  compare: boolean
  rolling: Rolling | null
  loading: boolean
  error: string | null
  /** Short label for deltas: "vs previous 30 days". */
  vsLabel: string
}
export const RangeContext = createContext<RangeCtx | null>(null)
export const useRange = () => useContext(RangeContext)!

/** Cards in a responsive grid. */
export function Grid({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const c = { 2: 'lg:grid-cols-2', 3: 'md:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }[cols]
  return <div className={`mb-4 grid grid-cols-1 gap-4 ${c}`}>{children}</div>
}

/** A note under a section, for what the data cannot show. */
export function Note({ children }: { children: ReactNode }) {
  return <p className="mt-2 mb-4 text-xs text-[var(--text-secondary)]">{children}</p>
}
