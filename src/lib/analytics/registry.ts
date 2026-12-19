/**
 * Student registry (analytics phase A, docs/archive/analytics-and-leaderboards.md).
 *
 * Every learner created on any device, signed in or not, is recorded in `students/{childId}` for the
 * site's administrator: nickname, picture, class, optional age, country and district, when and on
 * which kind of device it was created, and a history of changes (renamed, class changed, progress
 * reset, deleted) that is kept even after the learner's progress is cleared. The privacy page lists
 * all of it.
 *
 * This file has no Firebase code. It notes what happened in a small queue in localStorage, so it
 * works offline, and a few seconds later hands the queue to registryCloud.ts, which is loaded only
 * then. The first time a device runs this version, each learner already on it is registered with a
 * one-time summary of the progress saved so far (the backfill).
 */
import { now } from '../clock'
import { importOrReload } from '../newVersion'
import type { KidProgress, Profile, ProgressData, ProgressStore } from '../progress/ProgressStore'
import { releaseDate } from '../../content/site/releases'

const KEY = 'khelaghor.registry.v1'
const FLUSH_DELAY = 4000
const MAX_PENDING = 300
/** A learner that arrives on this device more than this long after it was made was made elsewhere. */
const JUST_MADE = 10 * 60_000

/** The profile fields kept in the registry. */
export type StudentFields = {
  nickname: string
  avatar: string
  color: string
  classNo: number
  age: number | null
  country: string
  district: string | null
  /** Left out of the leaderboards (Parental control). */
  hidden: boolean
  /** The grown-up's photo of the learner, if any (never on leaderboards). */
  photo: string | null
}

export type HistoryEvent =
  | { type: 'created' | 'registered' | 'seenOnDevice' | 'progressReset' | 'deleted'; at: number }
  | { type: 'renamed'; at: number; from: string; to: string }
  | { type: 'classChanged'; at: number; from: number; to: number }
  | { type: 'edited'; at: number; fields: string[] }

/** What the device had saved for a learner before the registry existed. */
export type Backfill = {
  xp: number
  streak: KidProgress['streak']
  lessons: KidProgress['lessons']
  log: KidProgress['log']
  /** Per quiz item: [times asked, times wrong]. */
  items: Record<string, [number, number]>
  play: NonNullable<KidProgress['play']>
  stars: KidProgress['stars']
  completed: number
  resetAt: number | null
}

export type Op = { childId: string; createdAt: number; fields: StudentFields; events: HistoryEvent[]; backfill?: Backfill }

type State = { known: Record<string, { fields: StudentFields; resetAt: number }>; pending: Op[] }

export const toFields = (p: Profile): StudentFields => ({
  nickname: p.name,
  avatar: p.avatar,
  color: p.color,
  classNo: p.classNo,
  age: p.age ?? null,
  country: p.country ?? 'BD',
  district: p.district ?? null,
  hidden: !!p.hideFromBoards,
  photo: p.photo ?? null,
})

export function toBackfill(k: KidProgress): Backfill {
  const items: Backfill['items'] = {}
  for (const [id, c] of Object.entries(k.cards)) items[id] = [c.seen, c.lapses]
  return {
    xp: k.xp,
    streak: k.streak,
    lessons: k.lessons,
    log: k.log,
    items,
    play: k.play ?? {},
    stars: k.stars,
    completed: Object.keys(k.completed).length,
    resetAt: k.resetAt ?? null,
  }
}

/** What changed between the last known fields and the new ones, as history events. */
export function changeEvents(before: StudentFields, after: StudentFields, at: number): HistoryEvent[] {
  const out: HistoryEvent[] = []
  if (before.nickname !== after.nickname) out.push({ type: 'renamed', at, from: before.nickname, to: after.nickname })
  if (before.classNo !== after.classNo) out.push({ type: 'classChanged', at, from: before.classNo, to: after.classNo })
  const other: string[] = (['avatar', 'color', 'age', 'country', 'district'] as const).filter((f) => before[f] !== after[f])
  // Learners registered before photos have no photo field: that is the same as none.
  if ((before.photo ?? null) !== after.photo) other.push('photo')
  // Learners known before the leaderboards have no "hidden" yet: that is the same as shown.
  if ((before.hidden ?? false) !== after.hidden) other.push('hidden')
  if (other.length) out.push({ type: 'edited', at, fields: [...other] })
  return out
}

/**
 * Compares the learners now on the device with the ones last seen and gives the registry updates.
 * `deleted` lists learners a grown-up removed with the delete button (not learners that left the
 * device when someone signed out). With no earlier state, every learner is registered with a backfill.
 */
export function diff(prev: State | null, data: ProgressData, at: number, deleted: Set<string>): { ops: Op[]; known: State['known'] } {
  const ops: Op[] = []
  const known: State['known'] = {}
  for (const p of data.profiles) {
    const fields = toFields(p)
    const kid = data.kids[p.id]
    const resetAt = kid?.resetAt ?? 0
    known[p.id] = { fields, resetAt }
    if (!prev) {
      ops.push({ childId: p.id, createdAt: p.createdAt, fields, events: [{ type: 'registered', at }], backfill: kid ? toBackfill(kid) : undefined })
      continue
    }
    const old = prev.known[p.id]
    if (!old) {
      const made = at - p.createdAt < JUST_MADE
      ops.push({ childId: p.id, createdAt: p.createdAt, fields, events: [{ type: made ? 'created' : 'seenOnDevice', at }], backfill: made || !kid ? undefined : toBackfill(kid) })
      continue
    }
    const events = changeEvents(old.fields, fields, at)
    if (resetAt > old.resetAt) events.push({ type: 'progressReset', at })
    if (events.length) ops.push({ childId: p.id, createdAt: p.createdAt, fields, events })
  }
  if (prev) for (const [id, old] of Object.entries(prev.known)) if (!known[id] && deleted.has(id)) ops.push({ childId: id, createdAt: 0, fields: old.fields, events: [{ type: 'deleted', at }] })
  return { ops, known }
}

function load(): State | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as State
      if (s && typeof s.known === 'object' && Array.isArray(s.pending)) return s
    }
  } catch {
    /* unreadable: treat as the first run */
  }
  return null
}

function save(s: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* storage full or blocked: the queue lives in memory until the next visit */
  }
}

/** Learners a grown-up is deleting on purpose (not a teacher unlinking, not a sign-out). */
const deleted = new Set<string>()

/** Call just before `store.removeProfile(id)` when the learner is being deleted, not only unlinked. */
export function willDelete(id: string) {
  deleted.add(id)
}

/** Starts the registry for this device and watches the store for changes to learners. */
export function startRegistry(store: ProgressStore) {
  if (typeof window === 'undefined' || import.meta.env.MODE === 'test') return
  // Local development sends nothing to the real database; with the emulators it does (tests).
  if (import.meta.env.DEV && !import.meta.env.VITE_FIREBASE_EMULATOR) return
  const saved = load()
  const firstRun = saved === null
  let state: State = saved ?? { known: {}, pending: [] }
  let timer: ReturnType<typeof setTimeout> | null = null
  let busy = false

  const note = (prev: State | null) => {
    const { ops, known } = diff(prev, store.get(), now(), deleted)
    deleted.clear()
    state = { known, pending: [...state.pending, ...ops].slice(-MAX_PENDING) }
    save(state)
    if (ops.length || state.pending.length) schedule(FLUSH_DELAY)
  }

  const schedule = (ms: number) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => void flush(), ms)
  }

  const flush = async () => {
    timer = null
    if (busy || !state.pending.length || !navigator.onLine) return
    busy = true
    const batch = state.pending.slice()
    try {
      const cloud = await importOrReload(() => import('./registryCloud'))
      await cloud.sendOps(batch, deviceInfo())
      // Keep anything queued while sending.
      state = { ...state, pending: state.pending.slice(batch.length) }
      save(state)
    } catch (e) {
      // Offline, blocked or a rules change: try again on the next change, visit or reconnect.
      console.warn('registry: not sent yet', e)
    } finally {
      busy = false
    }
  }

  // The first run registers everyone; later runs catch changes made while the site was closed.
  note(firstRun ? null : state)
  store.subscribe(() => note(state))
  window.addEventListener('online', () => schedule(1000))
}

export type DeviceInfo = { device: 'phone' | 'tablet' | 'desktop'; os: string; lang: string; appVersion: string; screen: string }

export function deviceInfo(): DeviceInfo {
  const ua = navigator.userAgent
  const w = Math.min(screen.width, screen.height)
  const touch = navigator.maxTouchPoints > 1
  const os = /iPhone|iPod/.test(ua)
    ? 'iOS'
    : /iPad/.test(ua) || (/Macintosh/.test(ua) && touch)
      ? 'iPadOS'
      : /Android/.test(ua)
        ? 'Android'
        : /Windows/.test(ua)
          ? 'Windows'
          : /CrOS/.test(ua)
            ? 'ChromeOS'
            : /Macintosh/.test(ua)
              ? 'macOS'
              : /Linux/.test(ua)
                ? 'Linux'
                : 'other'
  const device = !touch && (os === 'Windows' || os === 'macOS' || os === 'Linux' || os === 'ChromeOS') ? 'desktop' : w < 600 ? 'phone' : touch ? 'tablet' : 'desktop'
  return { device, os, lang: document.documentElement.lang || 'bn', appVersion: releaseDate, screen: `${screen.width}x${screen.height}` }
}
