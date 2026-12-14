import { emptyProgress, type ProgressData, type ProgressStore } from './ProgressStore'

const KEY = 'khelaghor.progress.v1'

function load(): ProgressData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyProgress()
    const parsed = JSON.parse(raw) as Partial<ProgressData>
    const base = emptyProgress()
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...parsed.settings },
    }
  } catch {
    return emptyProgress()
  }
}

export function createLocalStore(): ProgressStore {
  let data = load()
  const listeners = new Set<() => void>()

  const commit = (next: ProgressData) => {
    data = next
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
      /* storage full or blocked (private mode) — keep working in memory */
    }
    listeners.forEach((l) => l())
  }

  // Keep several open tabs in step.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      data = load()
      listeners.forEach((l) => l())
    }
  })

  return {
    get: () => data,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    addStar(activityId, count = 1) {
      commit({ ...data, stars: { ...data.stars, [activityId]: (data.stars[activityId] ?? 0) + count } })
    },
    markCompleted(itemId) {
      if (data.completed[itemId]) return
      commit({ ...data, completed: { ...data.completed, [itemId]: true } })
    },
    updateSettings(patch) {
      commit({ ...data, settings: { ...data.settings, ...patch } })
    },
    reset() {
      commit({ ...emptyProgress(), settings: data.settings })
    },
  }
}
