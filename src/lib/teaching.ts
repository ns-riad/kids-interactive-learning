/**
 * A teaching session in progress: who is being taught, which lessons were planned and when
 * it started. Kept on the device so it survives moving between pages (and a reload).
 */
import { useSyncExternalStore } from 'react'
import { activities, modules, type Activity } from '../content/activities'
import { lessonById } from '../content/curriculum'
import { classTitle, subjectStyle } from '../content/curriculum/subjects'
import type { Lesson } from '../content/curriculum/types'
import { lessonTitle } from './learning'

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

/**
 * What can be taught: a textbook lesson ("c1-bangla:19") or a Pre-School game
 * ("pre:math-count"). Both kinds sit in the same list of a session.
 */
export const PRE = 'pre:'
export const preTeachId = (activityId: string) => PRE + activityId
export const activityOfTeach = (id: string): Activity | undefined =>
  id.startsWith(PRE) ? activities.find((a) => a.id === id.slice(PRE.length)) : undefined

/** Page of a lesson or Pre-School game id. */
export const lessonPath = (id: string) => {
  const a = activityOfTeach(id)
  if (a) return a.path
  const [book, no] = id.split(':')
  return `/book/${book}/${no}`
}

type Tr = { L: (bn: string, en: string) => string; N: (n: number) => string; pick: (b: { bn: string; en: string }) => string }

/** Names of a lesson or game for chips and the log; undefined when the id is unknown. */
export function teachLabel(id: string, { L, N, pick }: Tr): { short: string; long: string } | undefined {
  const a = activityOfTeach(id)
  if (a) {
    const m = modules.find((x) => x.id === a.module)!
    return { short: pick(a.title), long: `${pick(classTitle(0))}, ${pick(m.title)}: ${pick(a.title)}` }
  }
  const l: Lesson | undefined = lessonById(id)
  if (!l) return undefined
  const subject = pick(subjectStyle[l.book.subject].title)
  return {
    short: `${subject} ${L(`পাঠ ${N(l.no)}`, `L${l.no}`)}`,
    long: `${subject} ${N(l.book.classNo)}: ${lessonTitle(l, L, N, pick)}`,
  }
}
