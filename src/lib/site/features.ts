/**
 * Parts of the site the owner opens and closes from the admin portal (#/admin/features). The switches live in
 * site_settings/features, which anyone may read and only an administrator may change (firestore.rules).
 *
 * The read is one small REST request, so a child's device downloads no Firebase code for it. The last answer
 * is kept on the device, so a page draws at once; until the first answer every section listed here is closed.
 * An administrator signed in on the device can still open a closed section, to check it before opening it.
 */
import { useEffect, useState, useSyncExternalStore } from 'react'
import { useCloud } from '../cloud/CloudContext'
import { firebaseConfig } from '../cloud/config'

export const FEATURES = ['science'] as const
export type Feature = (typeof FEATURES)[number]
export type Features = Record<Feature, boolean>
export type Locks = Record<string, boolean>

const KEY = 'khelaghor.features.v1'
const LOCKS_KEY = 'khelaghor.locks.v1'
const CLOSED: Features = { science: false }
/** A fresh read at most this often per page (the home page asks each time it opens). */
const GAP = 5 * 60_000

const only = (o: unknown): Partial<Features> => {
  const out: Partial<Features> = {}
  if (o && typeof o === 'object') for (const k of FEATURES) if (typeof (o as Record<string, unknown>)[k] === 'boolean') out[k] = (o as Record<string, boolean>)[k]
  return out
}

const cleanLocks = (o: unknown): Locks => {
  const out: Locks = {}
  if (o && typeof o === 'object') {
    for (const [k, v] of Object.entries(o as Record<string, unknown>)) if (v === true) out[k] = true
  }
  return out
}

function read(): Features {
  try {
    return { ...CLOSED, ...only(JSON.parse(localStorage.getItem(KEY) ?? '{}')) }
  } catch {
    return CLOSED
  }
}

function readLocks(): Locks {
  try {
    return cleanLocks(JSON.parse(localStorage.getItem(LOCKS_KEY) ?? '{}'))
  } catch {
    return {}
  }
}

let state = read()
let locksState: Locks = readLocks()
let lastLoad = 0
const subs = new Set<() => void>()

/** True if `key` or any dot-separated parent prefix of `key` is locked in `locks`. */
export function isPathLocked(key: string, locks: Locks): boolean {
  if (locks[key]) return true
  const parts = key.split('.')
  for (let i = 1; i < parts.length; i++) {
    if (locks[parts.slice(0, i).join('.')]) return true
  }
  return false
}

/** Puts in the switches (from the server, or at once after the administrator changed one). */
export function setFeatures(next: Partial<Features>) {
  state = { ...state, ...only(next) }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage blocked: the switches hold for this page only */
  }
  subs.forEach((f) => f())
}

/** Puts in the hierarchical lock map (from the server, or at once after the administrator changed one). */
export function setLocks(next: Locks) {
  locksState = cleanLocks(next)
  try {
    localStorage.setItem(LOCKS_KEY, JSON.stringify(locksState))
  } catch {
    /* storage blocked */
  }
  subs.forEach((f) => f())
}

const docUrl = () => {
  const path = `projects/${firebaseConfig.projectId}/databases/(default)/documents/site_settings/features`
  return import.meta.env.VITE_FIREBASE_EMULATOR ? `http://127.0.0.1:8080/v1/${path}` : `https://firestore.googleapis.com/v1/${path}?key=${firebaseConfig.apiKey}`
}

type FsField = { booleanValue?: boolean; mapValue?: { fields?: Record<string, { booleanValue?: boolean }> } }

/** Asks the server for the switches (no more than once in a few minutes unless forced). Offline: the kept state stays. */
export function refreshFeatures(force = false) {
  if (!force && Date.now() - lastLoad < GAP) return
  lastLoad = Date.now()
  fetch(docUrl())
    .then(async (r) => {
      if (r.status === 404) {
        setFeatures(CLOSED)
        setLocks({})
        return
      }
      if (!r.ok) return
      const fields = ((await r.json()) as { fields?: Record<string, FsField> }).fields ?? {}
      setFeatures(Object.fromEntries(FEATURES.map((k) => [k, fields[k]?.booleanValue === true])))
      const lockFields = fields.locks?.mapValue?.fields ?? {}
      const nextLocks: Locks = {}
      for (const [k, v] of Object.entries(lockFields)) if (v.booleanValue === true) nextLocks[k] = true
      setLocks(nextLocks)
    })
    .catch(() => {})
}

const subscribe = (f: () => void) => {
  subs.add(f)
  return () => subs.delete(f)
}

/** The switches, fresh from the server soon after the first use. */
export function useFeatures(): Features {
  const f = useSyncExternalStore(subscribe, () => state)
  useEffect(() => refreshFeatures(), [])
  return f
}

/** Hierarchical locks from site_settings/features, plus helper that respects admin preview. */
export function useLocks() {
  const locks = useSyncExternalStore(subscribe, () => locksState)
  const admin = useIsAdmin()
  useEffect(() => refreshFeatures(), [])
  return {
    locks,
    rawLocked: (key: string) => isPathLocked(key, locks),
    isLocked: (key: string) => !admin && isPathLocked(key, locks),
  }
}

/** Administrators seen on this device, by account id, for this page's life. */
const adminCache = new Map<string, Promise<boolean>>()

/** Is the grown-up signed in on this device a site administrator? False while unknown and for everyone else. */
export function useIsAdmin(): boolean {
  const { user, fb } = useCloud()
  const [admin, setAdmin] = useState<{ uid: string; yes: boolean } | null>(null)
  const uid = user?.uid
  useEffect(() => {
    if (!uid) return
    let live = true
    if (!adminCache.has(uid))
      adminCache.set(
        uid,
        Promise.all([fb(), import('firebase/firestore')])
          .then(([m, fs]) => fs.getDoc(fs.doc(m.fbDb, 'admins', uid)))
          .then((s) => s.exists())
          .catch(() => false),
      )
    void adminCache.get(uid)!.then((yes) => live && setAdmin({ uid, yes }))
    return () => {
      live = false
    }
  }, [uid, fb])
  return !!uid && admin?.uid === uid && admin.yes
}

/**
 * Whether a section opens for whoever is using the device: `open` when it is switched on, or when an administrator
 * is checking it (`preview`, so the page can say it is still closed for everyone else).
 */
export function useFeature(key: Feature): { open: boolean; preview: boolean } {
  const on = useFeatures()[key]
  const admin = useIsAdmin()
  return { open: on || admin, preview: !on && admin }
}
