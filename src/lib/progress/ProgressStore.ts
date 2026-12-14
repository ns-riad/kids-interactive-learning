import type { AgeBand, Lang } from '../types'

/**
 * Everything the app remembers about a child.
 * Phase 1 keeps it in the browser (localStore). Phase 2 can add a Supabase-backed
 * store with the same interface so parents can log in and sync devices.
 */
export type ProgressData = {
  version: 1
  /** Stars earned per activity id. */
  stars: Record<string, number>
  /** Item ids the child has seen/completed, e.g. "bangla-letter:অ". */
  completed: Record<string, true>
  settings: {
    uiLang: Lang
    ageBand: AgeBand | null
    /** Minutes before a gentle "time for a break" screen; 0 = off. */
    breakMinutes: number
  }
}

export interface ProgressStore {
  get(): ProgressData
  subscribe(listener: () => void): () => void
  addStar(activityId: string, count?: number): void
  markCompleted(itemId: string): void
  updateSettings(patch: Partial<ProgressData['settings']>): void
  reset(): void
}

export const emptyProgress = (): ProgressData => ({
  version: 1,
  stars: {},
  completed: {},
  settings: { uiLang: 'bn', ageBand: null, breakMinutes: 20 },
})

export function totalStars(p: ProgressData) {
  return Object.values(p.stars).reduce((a, b) => a + b, 0)
}
