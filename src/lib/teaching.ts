/**
 * A teaching session in progress: who is being taught, which lessons were planned and when
 * it started. Kept on the device so it survives moving between pages (and a reload).
 */
import { useSyncExternalStore } from 'react'

export type TeachingSession = { start: number; childIds: string[]; lessonIds: string[] }

const KEY = 'khelaghor.teach.v1'
const EVENT = 'khelaghor-teaching'

let cache: { raw: string | null; value: TeachingSession | null } = { raw: null, value: null }

export function getTeaching(): TeachingSession | null {
  const raw = localStorage.getItem(KEY)
  if (raw !== cache.raw) {
    let value: TeachingSession | null = null
    try {
      const v = JSON.parse(raw ?? 'null') as Partial<TeachingSession> | null
      if (v && typeof v.start === 'number') value = { start: v.start, childIds: v.childIds ?? [], lessonIds: v.lessonIds ?? [] }
    } catch {
      /* broken: no session */
    }
    cache = { raw, value }
  }
  return cache.value
}

export function setTeaching(s: TeachingSession | null) {
  if (s) localStorage.setItem(KEY, JSON.stringify(s))
  else localStorage.removeItem(KEY)
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(fn: () => void) {
  window.addEventListener(EVENT, fn)
  window.addEventListener('storage', fn)
  return () => {
    window.removeEventListener(EVENT, fn)
    window.removeEventListener('storage', fn)
  }
}

export const useTeaching = () => useSyncExternalStore(subscribe, getTeaching)

/** Path of a lesson id like "c1-bangla:19". */
export const lessonPath = (id: string) => {
  const [book, no] = id.split(':')
  return `/book/${book}/${no}`
}
