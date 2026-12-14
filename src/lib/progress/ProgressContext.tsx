import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react'
import type { ProgressStore } from './ProgressStore'

const Ctx = createContext<ProgressStore | null>(null)

export function ProgressProvider({ store, children }: { store: ProgressStore; children: ReactNode }) {
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore(): ProgressStore {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be used inside <ProgressProvider>')
  return s
}

/** Current progress data; re-renders when it changes. */
export function useProgress() {
  const store = useStore()
  return useSyncExternalStore(store.subscribe, store.get)
}
