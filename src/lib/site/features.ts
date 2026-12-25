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
const HIDDEN_KEY = 'khelaghor.hidden.v1'
const STORY_PIN_HASHES_KEY = 'khelaghor.storyPinHashes.v1'
const STORY_PIN_UNLOCKED_KEY = 'khelaghor.storyPinUnlocked.v1'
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

function readHidden(): Locks {
  try {
    return cleanLocks(JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? '{}'))
  } catch {
    return {}
  }
}

function readPinHashes(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORY_PIN_HASHES_KEY) ?? '[]')
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string' && x.length > 0) : []
  } catch {
    return []
  }
}

function readUnlockedPinHash(): string {
  try {
    return localStorage.getItem(STORY_PIN_UNLOCKED_KEY) ?? ''
  } catch {
    return ''
  }
}

let state = read()
let locksState: Locks = readLocks()
let hiddenState: Locks = readHidden()
let storyPinHashesState: string[] = readPinHashes()
let unlockedStoryPinHash: string = readUnlockedPinHash()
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

/** Puts in the hierarchical hidden map (from the server, or at once after the administrator changed one). */
export function setHidden(next: Locks) {
  hiddenState = cleanLocks(next)
  try {
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(hiddenState))
  } catch {
    /* storage blocked */
  }
  subs.forEach((f) => f())
}

/** Updates the active Story Books PIN hashes (from the server or admin UI). */
export function setStoryPinHashes(hashes: string[]) {
  storyPinHashesState = hashes.filter((x) => typeof x === 'string' && x.length > 0)
  try {
    localStorage.setItem(STORY_PIN_HASHES_KEY, JSON.stringify(storyPinHashesState))
  } catch {
    /* storage blocked */
  }
  subs.forEach((f) => f())
}

/** Salted SHA-256 hex digest for a Story Books access PIN. */
export async function hashStoryPin(pin: string): Promise<string> {
  const normalized = pin.trim()
  const data = new TextEncoder().encode(`khelaghor:story:${normalized}`)
  if (globalThis.crypto?.subtle) {
    const buf = await globalThis.crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
  }
  // Fallback pure-JS SHA-256 for non-secure HTTP contexts during local LAN testing.
  return sha256HexFallback(data)
}

function sha256HexFallback(bytes: Uint8Array): string {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]
  const bitLen = bytes.length * 8
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64
  const pad = new Uint8Array(paddedLen)
  pad.set(bytes)
  pad[bytes.length] = 0x80
  const view = new DataView(pad.buffer)
  view.setUint32(paddedLen - 4, bitLen >>> 0, false)
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false)
  const w = new Int32Array(64)
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n))
  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getInt32(off + i * 4, false)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + S1 + ch + K[i] + w[i]) | 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (S0 + maj) | 0
      h = g
      g = f
      f = e
      e = (d + temp1) | 0
      d = c
      c = b
      b = a
      a = (temp1 + temp2) | 0
    }
    H[0] = (H[0] + a) | 0
    H[1] = (H[1] + b) | 0
    H[2] = (H[2] + c) | 0
    H[3] = (H[3] + d) | 0
    H[4] = (H[4] + e) | 0
    H[5] = (H[5] + f) | 0
    H[6] = (H[6] + g) | 0
    H[7] = (H[7] + h) | 0
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('')
}

/** Verifies a user-entered PIN against active Story Books PIN hashes and unlocks on match. */
export async function verifyAndUnlockStoryPin(pin: string): Promise<boolean> {
  const clean = pin.trim()
  if (!clean) return false
  const hash = await hashStoryPin(clean)
  if (!storyPinHashesState.includes(hash)) return false
  unlockedStoryPinHash = hash
  try {
    localStorage.setItem(STORY_PIN_UNLOCKED_KEY, hash)
  } catch {
    /* storage blocked */
  }
  subs.forEach((f) => f())
  return true
}

/** Clears the locally remembered Story Books PIN unlock on this device. */
export function clearStoryPinUnlock() {
  unlockedStoryPinHash = ''
  try {
    localStorage.removeItem(STORY_PIN_UNLOCKED_KEY)
  } catch {
    /* storage blocked */
  }
  subs.forEach((f) => f())
}

const docUrl = () => {
  const path = `projects/${firebaseConfig.projectId}/databases/(default)/documents/site_settings/features`
  return import.meta.env.VITE_FIREBASE_EMULATOR ? `http://127.0.0.1:8080/v1/${path}` : `https://firestore.googleapis.com/v1/${path}?key=${firebaseConfig.apiKey}`
}

type FsField = {
  booleanValue?: boolean
  mapValue?: { fields?: Record<string, { booleanValue?: boolean }> }
  arrayValue?: { values?: { stringValue?: string }[] }
}

/** Asks the server for the switches (no more than once in a few minutes unless forced). Offline: the kept state stays. */
export function refreshFeatures(force = false) {
  if (!force && Date.now() - lastLoad < GAP) return
  lastLoad = Date.now()
  fetch(docUrl())
    .then(async (r) => {
      if (r.status === 404) {
        setFeatures(CLOSED)
        setLocks({})
        setHidden({})
        setStoryPinHashes([])
        return
      }
      if (!r.ok) return
      const fields = ((await r.json()) as { fields?: Record<string, FsField> }).fields ?? {}
      setFeatures(Object.fromEntries(FEATURES.map((k) => [k, fields[k]?.booleanValue === true])))
      const lockFields = fields.locks?.mapValue?.fields ?? {}
      const nextLocks: Locks = {}
      for (const [k, v] of Object.entries(lockFields)) if (v.booleanValue === true) nextLocks[k] = true
      setLocks(nextLocks)
      const hiddenFields = fields.hidden?.mapValue?.fields ?? {}
      const nextHidden: Locks = {}
      for (const [k, v] of Object.entries(hiddenFields)) if (v.booleanValue === true) nextHidden[k] = true
      setHidden(nextHidden)
      const pinValues = fields.storyPinHashes?.arrayValue?.values ?? []
      setStoryPinHashes(pinValues.map((v) => v.stringValue ?? '').filter(Boolean))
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

/** Hierarchical locks & visibility from site_settings/features, plus helpers that respect admin preview and Story PIN unlock. */
export function useLocks() {
  const locks = useSyncExternalStore(subscribe, () => locksState)
  const hidden = useSyncExternalStore(subscribe, () => hiddenState)
  const pinHashes = useSyncExternalStore(subscribe, () => storyPinHashesState)
  const unlockedHash = useSyncExternalStore(subscribe, () => unlockedStoryPinHash)
  const admin = useIsAdmin()
  useEffect(() => refreshFeatures(), [])
  const storyPinUnlocked = !!unlockedHash && pinHashes.includes(unlockedHash)
  return {
    locks,
    hidden,
    rawLocked: (key: string) => isPathLocked(key, locks),
    rawHidden: (key: string) => isPathLocked(key, hidden),
    isLocked: (key: string) => {
      if (admin) return false
      if ((key === 'stories' || key.startsWith('stories.')) && storyPinUnlocked) return false
      return isPathLocked(key, locks)
    },
    isHidden: (key: string) => !admin && isPathLocked(key, hidden),
  }
}

/** Access state for Story Books (`#/stories` or a specific class/book key), including PIN unlock state. */
export function useStoryAccess(lockKey = 'stories') {
  const locks = useSyncExternalStore(subscribe, () => locksState)
  const pinHashes = useSyncExternalStore(subscribe, () => storyPinHashesState)
  const unlockedHash = useSyncExternalStore(subscribe, () => unlockedStoryPinHash)
  const admin = useIsAdmin()
  useEffect(() => refreshFeatures(), [])
  const rawLocked = isPathLocked(lockKey, locks)
  const hasPins = pinHashes.length > 0
  const pinUnlocked = !!unlockedHash && pinHashes.includes(unlockedHash)
  return {
    admin,
    rawLocked,
    hasPins,
    pinUnlocked,
    locked: !admin && rawLocked && !pinUnlocked,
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
